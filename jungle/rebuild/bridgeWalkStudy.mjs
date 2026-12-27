import {mkdirSync,writeFileSync,mkdtempSync} from 'node:fs'
import {launchBrowser} from './browser.mjs'
import {waitForAssets} from './waitForAssets.mjs'
import {execFileSync} from 'node:child_process'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {deck} from './layout.js'

const label=process.argv[2]
if(!/^pass-\d+$/.test(label))throw Error('Use a pass number')
const shoreline=process.argv[3]==='shore'
const motion=process.argv[3]==='motion'||shoreline
const east=process.env.BRIDGE_STEP==='004'
const dir=(east?'photo-walk/004/':'photo-walk/003/')+label+'/walk'
const frames=motion?mkdtempSync(join(tmpdir(),'bridge-frames-')):null
mkdirSync(dir,{recursive:true})
const browser=await launchBrowser()
try{
 const page=await browser.newPage({viewport:motion?{width:1280,height:720}:{width:2000,height:1200}})
 page.setDefaultTimeout(240000)
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.route('**/rebuild/graphics.js*',async req=>{
   const res=await req.fetch()
   await req.fulfill({response:res,body:(await res.text()).replace('1650000','2400000')})
 })
 await page.route('**/rebuild/main.js*',async req=>{
   const res=await req.fetch()
   await req.fulfill({response:res,body:await res.text()+`
    window.study=({eye,axis,fov,minute,probe,frame})=>{
      const hour=document.querySelector('#hour')
      if(hour.valueAsNumber!==minute){
        hour.value=minute
        hour.dispatchEvent(new Event('input',{bubbles:true}))
      }
      camera.position.set(...eye)
      camera.lookAt(new T.Vector3(...eye).add(new T.Vector3(...axis)))
      camera.fov=fov
      framing(camera,null,innerWidth,innerHeight)
      render(performance.now(),frame?1/30:0,true,!!frame)
      const hits=[]
      for(const [x,y] of probe){
        const ray=new T.Raycaster()
        ray.setFromCamera(new T.Vector2(2*x-1,1-2*y),camera)
        const hit=ray.intersectObject(detail).filter(h=>!h.object.material.alphaTest)[0]
        if(!hit)continue
        const {point,object:m,instanceId:i}=hit
        const mat=new T.Matrix4()
        if(i!==undefined)m.getMatrixAt(i,mat)
        hits.push([x,y,m.name,m.parent.name,m.material.customProgramCacheKey().slice(0,42),m.geometry.attributes.position.count,i,point.toArray().map(n=>n.toFixed(2)),mat.elements.slice(12,15).map(n=>n.toFixed(2))])
      }
      return {hits,image:canvas.toDataURL('image/jpeg',.98).split(',')[1]}
    }`})
 })
 await page.goto((process.env.BASE_URL||'http://127.0.0.1:5187')+'/jungle/rebuild/?still&full#view-1')
 await waitForAssets(page)
 const poses={}
 const noon=720,late=1035
 if(east&&!motion){
   for(const [id,x,axis,fov,minute=noon] of [
     ['landing',2.67482514173,[1,-.18,0],62],
     ['landing-late',2.67482514173,[1,-.18,0],62,late],
     ['post',4.55,[1,-.48,-.55],45],
     ['edge',3.34,[1,-.55,.61],42],
     ['treads',5.48,[1,-.19,.06],56],
     ['canopy',3.1,[1,.91,0],65],
     ['cascade',2.675,[.48,-.55,-1],55],
     ['pool',2.675,[-.21,-.54,1],67],
     ['return',5.75,[-1,-.18,0],68,late],
     ['deck',2.675,[.32,-1,0],62]
   ]){
     const pose={eye:[x,deck(x)+1.65,0],axis,minute,fov,probe:[]}
     const {image}=await page.evaluate(p=>window.study(p),pose)
     if(errors.length)throw Error(errors.join('\n'))
     poses[id]=pose
     writeFileSync(dir+'/'+id+'.jpg',Buffer.from(image,'base64'))
   }
   writeFileSync(dir+'/poses.json',JSON.stringify(poses,null,2))
 }else{
 for(const [name,x,axis,fov,probe=[]] of [
  ['span',.08,[1,.027,-.60],70,[[.13,.45],[.42,.46],[.45,.38],[.47,.5],[.4,.51],[.38,.67]]],
  ['west',-3.85,[-1,.32,-.09],70,[[.43,.37],[.54,.26],[.55,.29],[.46,.4]]],
  ['fork',-5.8,[-1,.54,-.14],48],
  ['stairs',3.65,[1,.32,.115],70,[[.43,.37],[.54,.26],[.55,.29]]],
  ['ledge',1.45,[1,-.04,-.78],36],
  ['canopy',4.7,[1,.59,.08],45],
  ['palm',1.4,[.23,.06,-1],35],
  ['rail',2.2,[1,-.41,-.43],39],
  ['falls',2.96,[.48,-.5,-1],41],
  ['reverse',4,[-1,-.05,-.16],70]
 ]){
  if(motion){
    if(name!=='falls')continue
    for(let frame=0;frame<120;frame++){
      const pose=shoreline&&east
        ?{eye:[2.675,deck(2.675)+1.65,0],axis:[-.21,-.54,1],minute:noon,fov:67,probe:[],frame}
        :shoreline
        ?{eye:[-1.6,2.4,-1.6],axis:[-1,-.38,0],minute:510,fov:65,probe:[],frame}
        :east?{eye:[2.675,deck(2.675)+1.65,0],axis:[.48,-.55,-1],minute:noon,fov:55,probe:[],frame}
        :{eye:[x,deck(x)+1.65,0],axis,minute:510,fov,probe:[],frame}
      const {image}=await page.evaluate(p=>window.study(p),pose)
      if(errors.length)throw Error(errors.join('\n'))
      writeFileSync(join(frames,frame+'.jpg'),Buffer.from(image,'base64'))
    }
    execFileSync('ffmpeg',['-loglevel','error','-framerate','30','-i',join(frames,'%d.jpg'),
      '-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart','-n',dir+(shoreline?'/shore.mp4':'/falls.mp4')])
    break
  }
  for(const minute of (['west','span','stairs','rail','falls'].includes(name)?[510,30]:[510])){
    const id=name+(minute===30?'-night':'')
    const pose={eye:[x,deck(x)+1.65,0],axis,minute,fov,probe:minute===510?probe:[]}
    const {hits,image}=await page.evaluate(p=>window.study(p),pose)
    if(errors.length)throw Error(errors.join('\n'))
    if(hits.length)console.log(id,JSON.stringify(hits))
    poses[id]=pose
    writeFileSync(dir+'/'+id+'.jpg',Buffer.from(image,'base64'))
  }
 }
 if(!motion){
   writeFileSync(dir+'/poses.json',JSON.stringify(poses,null,2))
   // Reproduce the off-route diagnostics separately from the walking survey.
   const review=join(dir,'..','review')
   mkdirSync(review,{recursive:true})
   for(const [name,eye,axis,fov] of [
     ['N',[2.3,6.76,-.38],[0,0,-1],78],
     ['W',[-5.8,7.2,0],[-1,.54,-.14],48],
     ['F',[-2.2,1.15,-.65],[-1,-.28,0],60]
   ]){
     const {image}=await page.evaluate(p=>window.study(p),{eye,axis,fov,minute:510,probe:[]})
     if(errors.length)throw Error(errors.join('\n'))
     writeFileSync(join(review,name+'.jpg'),Buffer.from(image,'base64'))
   }
 }
 }
}finally{await browser.close()}
