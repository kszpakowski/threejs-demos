import {mkdirSync,writeFileSync,readFileSync,existsSync,renameSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {join} from 'node:path'
import {launchBrowser} from './browser.mjs'
import {waitForAssets} from './waitForAssets.mjs'

const source=process.argv[2]||'photo-walk'
const root=process.argv[3]||join(source,'360')
const survey=JSON.parse(readFileSync(join(source,'manifest.json')))
const y=[0,1,0]
const faces={east:[[1,0,0],y],south:[[0,0,1],y],west:[[-1,0,0],y],north:[[0,0,-1],y],up:[y,[0,0,1]],down:[[0,-1,0],[0,0,-1]]}
const stops=survey.frames.map(({file,minute,eye,distance})=>({id:file.slice(0,-4),minute,eye,distance}))
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'})
const hash=data=>createHash('sha256').update(data).digest('hex')
const meta={commit:git('rev-parse','HEAD').trim(),diff:hash(git('diff','HEAD')),script:hash(readFileSync(new URL(import.meta.url))),size:2880,quality:.98,fov:90,weather:'clear',animation:0,faces,stops}
mkdirSync(root,{recursive:true})
const manifest=join(root,'manifest.json')
const browser=await launchBrowser()
try{
  const page=await browser.newPage({viewport:{width:meta.size,height:meta.size}})
  page.setDefaultTimeout(240000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}})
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
      window.photograph=({eye,axis,up,minute,quality})=>{
        const hour=document.querySelector('#hour')
        if(hour.valueAsNumber!==minute||!window.fixedClock){
          hour.value=minute
          hour.dispatchEvent(new Event('input',{bubbles:true}))
          window.fixedClock=true
        }
        camera.position.set(...eye)
        camera.up.set(...up)
        camera.lookAt(new T.Vector3(...eye).add(new T.Vector3(...axis)))
        camera.fov=90
        framing(camera,null,innerWidth,innerHeight)
        render(performance.now(),0,true,false)
        if(canvas.width!==2880||canvas.height!==2880||!detail.visible||elapsed||renderer.getContext().isContextLost()||
          camera.getWorldDirection(new T.Vector3()).dot(new T.Vector3(...axis))<.99999)throw Error('Invalid render')
        return canvas.toDataURL('image/jpeg',quality).split(',')[1]
      }`})
  })
  await page.goto((process.env.BASE_URL||'http://127.0.0.1:5187')+'/jungle/rebuild/?still&full#view-1')
  await waitForAssets(page)
  Object.assign(meta,await page.evaluate(()=>window.photoInfo()))
  console.log(meta.renderer)
  if(existsSync(manifest)&&JSON.stringify(JSON.parse(readFileSync(manifest)))!==JSON.stringify(meta))throw Error('Use a new output directory')
  writeFileSync(manifest,JSON.stringify(meta,null,2))
  const order=[...stops].sort((a,b)=>Number(b.id.includes('bridge/003'))-Number(a.id.includes('bridge/003')))
  for(const stop of order){
    if(process.env.STOP&&stop.id!==process.env.STOP)continue
    const dir=join(root,stop.id)
    mkdirSync(dir,{recursive:true})
    for(const [name,[axis,up]] of Object.entries(faces)){
      const file=join(dir,name+'.jpg')
      if(existsSync(file))continue
      const jpg=Buffer.from(await page.evaluate(p=>window.photograph(p),{...stop,axis,up,quality:meta.quality}),'base64')
      if(errors.length||jpg.readUInt16BE(jpg.length-2)!==0xffd9)throw Error(errors.join('\n')||'Truncated image')
      writeFileSync(file+'.part',jpg)
      renameSync(file+'.part',file)
    }
    console.log(new Date().toISOString(),stop.id)
  }
}finally{await browser.close()}
