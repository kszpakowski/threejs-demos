import {Vector3,CurvePath,LineCurve3} from 'three'
import {mkdirSync,writeFileSync,readFileSync,existsSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {join} from 'node:path'
import {launchBrowser} from './browser.mjs'
import {waitForAssets} from './waitForAssets.mjs'
import {zones} from './cameras.js'
import {footstep} from './walk.js'
import {riverWalk} from './riverRoute.js'
import {cave,basin} from './swimChecks.js'
import {world} from './stationLayout.js'
import {trailZ,pathZ} from '@jungle/three-assets/riverTerrain'

const root=process.argv[2]||'photo-walk'
const frames=[],up=new Vector3(0,1,0)
const clock=m=>String(Math.floor(m/60)).padStart(2,'0')+String(m%60).padStart(2,'0')
function add(folder,id,eye,target,fov,minute,distance){
  const file=folder+'/'+id+'-'+clock(minute)+'.png'
  frames.push({file,eye,target,fov,minute,distance})
}
for(const [zone,list] of Object.entries(zones)){
  list.forEach(([,eye,target,fov,key],i)=>add(zone,key||'view-'+(i+1),eye,target,fov,[720,510,960,600,915,1040,750,450][i]))
}
function route(name,points){
  const path=new CurvePath()
  points.slice(1).forEach((p,i)=>{if(p.distanceTo(points[i])>0)path.add(new LineCurve3(points[i],p))})
  const length=path.getLength(),n=Math.ceil(length/3)
  for(let i=0;i<=n;i++){
    const t=i/n,eye=path.getPoint(t)
    for(const back of [false,true]){
      const dir=path.getPoint(Math.min(1,t+2/length)).sub(path.getPoint(Math.max(0,t-2/length))).normalize()
      if(back)dir.negate()
      dir.y=Math.max(-.38,Math.min(.32,dir.y-.06))
      dir.applyAxisAngle(up,[0,.33,-.28,.13][(i+Number(back))%4])
      add('paths/'+name,String(i).padStart(3,'0')+(back?'-reverse':'-forward'),eye.toArray(),eye.clone().add(dir).toArray(),62,
        (back?[960,1035,855]:[510,720,615])[i%3],t*length)
    }
  }
}
const {west,climb,pools,wreck}=riverWalk
const raised=points=>points.map(p=>p.clone().addScaledVector(up,1.65))
const trail=Array.from({length:145},(_,i)=>{
  const x=i/4-8,z=x<0?pathZ(-x-5.99,-1):trailZ(x)
  return footstep(new Vector3(),new Vector3(x,0,z),0,0)
})
route('bridge',trail.slice(0,65))
route('station-trail',trail.slice(64))
route('station-entry',[trail.at(-1),...[3.8,2.6,2.4,1.45,0,-1.5,-2.5].map(z=>world(.24,1.65+Math.max(0,Math.min(.72,(2.44-z)*.24/.315)),z))])
route('west-descent',raised(west))
route('pool',raised([west.at(-1),...basin.slice(0,3),climb[0]]))
route('cenote',raised([...cave,cave.at(-2),new Vector3(-14,-.8,-24),new Vector3(-15,-.8,-27)]))
route('terraces',raised([...climb,...pools.slice(1)]))
route('wreck',[...raised(pools.slice(-1)),...wreck.map(p=>footstep(new Vector3(),p.clone().addScaledVector(up,1.65),0,0,1.28))])
// Let location planning use today's route without rendering the entire survey.
if(root==='--list-frames'){
  await new Promise(resolve=>process.stdout.write(JSON.stringify({frames}),resolve))
  process.exit(0)
}
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'})
const hash=data=>createHash('sha256').update(data).digest('hex')
const meta={commit:git('rev-parse','HEAD').trim(),diff:hash(git('diff','HEAD')),script:hash(readFileSync(new URL(import.meta.url))),width:3840,height:2160,weather:'clear',animation:0,frames}
console.log(frames.length,'frames')
mkdirSync(root,{recursive:true})
const manifest=join(root,'manifest.json')
if(existsSync(manifest)){
  const previous=JSON.parse(readFileSync(manifest))
  if(Object.keys(meta).some(k=>JSON.stringify(meta[k])!==JSON.stringify(previous[k])))throw Error('Use a new output directory')
}
const browser=await launchBrowser()
try{
  const page=await browser.newPage({viewport:{width:meta.width,height:meta.height}})
  page.setDefaultTimeout(240000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.route('**/rebuild/graphics.js*',async request=>{
    const response=await request.fetch()
    await request.fulfill({response,body:(await response.text()).replace('1650000','8294400')})
  })
  await page.route('**/rebuild/main.js*',async request=>{
    const response=await request.fetch()
    await request.fulfill({response,body:await response.text()+`
      window.photoInfo=()=>{
        const gl=renderer.getContext()
        return {settings,renderer:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}
      }
      window.photograph=({eye,target,fov,minute})=>{
        const hour=document.querySelector('#hour')
        hour.value=minute
        hour.dispatchEvent(new Event('input',{bubbles:true}))
        camera.position.set(...eye)
        camera.lookAt(...target)
        camera.fov=fov
        framing(camera,null,innerWidth,innerHeight)
        renderer.shadowMap.needsUpdate=true
        render(performance.now(),0,true,false)
        if(canvas.width!==3840||canvas.height!==2160||!detail.visible||elapsed||renderer.getContext().isContextLost())throw Error('Invalid render')
        return canvas.toDataURL().split(',')[1]
      }`})
  })
  await page.goto((process.env.BASE_URL||'http://127.0.0.1:5187')+'/jungle/rebuild/?still&full#view-1')
  await waitForAssets(page)
  Object.assign(meta,await page.evaluate(()=>window.photoInfo()))
  console.log(meta.renderer)
  writeFileSync(manifest,JSON.stringify(meta,null,2))
  for(const frame of frames){
    const file=join(root,frame.file)
    if(existsSync(file))continue
    const png=Buffer.from(await page.evaluate(p=>window.photograph(p),frame),'base64')
    if(errors.length)throw Error(errors.join('\n'))
    mkdirSync(join(file,'..'),{recursive:true})
    writeFileSync(file,png)
    console.log(frame.file,png.length)
  }
}finally{await browser.close()}
