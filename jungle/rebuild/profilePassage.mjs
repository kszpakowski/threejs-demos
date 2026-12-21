import {build,preview} from 'vite'
import {writeFileSync,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {launchBrowser} from './browser.mjs'
import {waitForAssets} from './waitForAssets.mjs'
import {strict as assert} from 'node:assert'

const lightsOnly=process.argv.includes('--lights')
const poolOnly=process.argv.includes('--pool')
assert(!(poolOnly&&lightsOnly),'Choose one isolation experiment')
const dir=mkdtempSync(join(tmpdir(),'jungle-profile-'))
const outDir=join(dir,'dist')
console.log(dir)
// Instrument only the disposable production build. Sum Three counters across
// all passes rather than reading the final full-screen quad in isolation.
await build({logLevel:'error',build:{outDir},plugins:[{
  name:'passage-probe',enforce:'pre',transform(code,id){
    if(!id.endsWith('/jungle/rebuild/main.js'))return
    assert(code.includes('frameLoop(render)'))
    if(lightsOnly)code+='\nwindow.lights=on=>chamber.group.traverse(o=>{if(o.isLight)o.visible=on})'
    if(poolOnly)code+='\nwindow.isolate=mode=>{chamber.group.traverse(o=>{if(o.isMesh)o.visible=mode!=="meshes";if(o.isLight)o.visible=mode!=="lights"});reset()}'
    return code.replace('frameLoop(render)',`frameLoop((now,...args)=>{
      const start=performance.now(),move=travel
      renderer.info.autoReset=false
      renderer.info.reset()
      render(now,...args)
      const end=performance.now()
      const {calls,triangles}=renderer.info.render
      const {textures,geometries}=renderer.info.memory
      const {x,y,z}=camera.position
      window.trace.push({now,start,end,ms:move?now-move.start:null,moving:!!travel,
        x,y,z,calls,triangles,textures,geometries,programs:renderer.info.programs.length,...window.counts})
      window.counts={}
    })`)
  }
}]})
const server=await preview({build:{outDir},preview:{host:'127.0.0.1',port:0,open:false}})
let browser
try{
 browser=await launchBrowser()
 const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1.5,reducedMotion:'no-preference'})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 page.setDefaultTimeout(180000)
 await page.addInitScript(()=>{
   window.trace=[]
   window.counts={}
   const gl=WebGL2RenderingContext.prototype
   let screen=true
   for(const name of ['bindFramebuffer','clear','compileShader','texImage2D','texSubImage2D','bufferData','bufferSubData']){
     const original=gl[name]
     gl[name]=function(...args){
       let key=name
       if(name==='bindFramebuffer'){
         if(args[0]!==this.READ_FRAMEBUFFER)screen=!args[1]
       }else if(name!=='clear'||args[0]&this.COLOR_BUFFER_BIT){
         if(name==='clear')key=screen?'screen':'offscreen'
         window.counts[key]=(window.counts[key]||0)+1
       }
       return original.apply(this,args)
     }
   }
 })
 await page.goto(server.resolvedUrls.local[0]+'jungle/rebuild/?full#view-1')
 await waitForAssets(page)
 const meta=await page.evaluate(()=>{
   const c=document.querySelector('canvas'),g=c.getContext('webgl2')
   const debug=g.getExtension('WEBGL_debug_renderer_info')
   return {gpu:debug?g.getParameter(debug.UNMASKED_RENDERER_WEBGL):'unavailable',
     viewport:[innerWidth,innerHeight],buffer:[c.width,c.height],browser:navigator.userAgent,
     ready:performance.now(),first:trace[0],quality:document.querySelector('[data-preset=quality]').ariaPressed}
 })
 console.log(meta)
 assert.equal(meta.quality,'true')
 writeFileSync(join(dir,'meta.json'),JSON.stringify(meta))
 let from='1',seq=0
 async function run(to,mode='full'){
   const data=await page.evaluate(async({from,to,mode})=>{
     const frame=()=>new Promise(requestAnimationFrame)
     const fields=()=>Object.fromEntries([...document.querySelectorAll('#graphics [name]')].map(e=>[e.name,e.type==='checkbox'?e.checked:e.value]))
     await frame()
     const before=performance.now()
     while(performance.now()-before<1200)await frame()
     const idle=trace.filter(f=>f.start>=before)
     const pin=document.querySelector('[data-shot="'+to+'"]')
     if(!pin.getClientRects().length)throw Error('Missing pin '+to)
     const t=performance.now()
     pin.click()
     const click=performance.now()-t
     const hash=location.hash
     if(hash!=='#'+(to==='1'?'view-1':to))throw Error(hash)
     for(let i=0;i<2000;i++){
       await frame()
       if(trace.at(-1)?.ms!=null&&!trace.at(-1).moving)break
       if(performance.now()-t>25000)throw Error('Flight timeout')
     }
     const stop=performance.now()
     while(performance.now()-stop<700)await frame()
     const frames=trace.filter(f=>f.start>=t&&f.ms!=null)
     const recovery=trace.filter(f=>f.start>=stop&&f.ms==null)
     trace.length=0
     return {from,to,mode,settings:fields(),t,click,idle,frames,recovery}
   },{from,to,mode})
   assert(data.frames.length>1&&!data.frames.at(-1).moving)
   assert.deepEqual(errors,[])
   const file=String(++seq).padStart(2,'0')+'.json'
   writeFileSync(join(dir,file),JSON.stringify(data))
   const dt=data.frames.slice(1).map((f,i)=>f.now-data.frames[i].now).sort((a,b)=>a-b)
   const mid=Math.floor(dt.length/2)
   const median=(dt[mid]+dt[Math.floor((dt.length-1)/2)])/2
   console.log(file,mode,from,to,{frames:dt.length+1,median,p95:dt[Math.ceil(dt.length*.95)-1],max:dt.at(-1)})
   from=to
 }
 if(poolOnly){
   for(const mode of ['base','meshes','restore','lights','restore2','mirror','restore3']){
     if(mode==='mirror'||mode==='restore3')await page.keyboard.press('p')
     const sample=await page.evaluate(async mode=>{
       window.isolate(mode)
       const frame=()=>new Promise(requestAnimationFrame)
       await frame()
       await frame()
       const t=performance.now()
       const image=document.querySelector('canvas').toDataURL()
       const readback=performance.now()-t
       document.querySelector('#play').click()
       for(let i=0;i<5;i++)await frame()
       trace.length=0
       while(trace.length<18)await frame()
       return {image,readback,frames:trace.slice()}
     },mode)
     assert.deepEqual(errors,[])
     const {image,...data}=sample
     writeFileSync(join(dir,mode+'.png'),Buffer.from(image.split(',')[1],'base64'))
     writeFileSync(join(dir,mode+'.json'),JSON.stringify(data))
     console.log(mode,(data.frames.at(-1).now-data.frames[0].now)/(data.frames.length-1))
   }
 }else if(lightsOnly){
   for(const mode of ['warm','on','warm-off','off','on']){
     await page.evaluate(on=>window.lights(on),!mode.endsWith('off'))
     await run('cenote-a',mode)
     await run('1',mode)
   }
 }else{
   const a='cenote-a'
   await run(a,'first')
   await run('1','first')
   for(const route of [['station-a','terraces-a','1'],['1','terraces-a','station-a']]){
     for(const target of route){
       if(from!==a)await run(a)
       await run(target)
     }
   }
   await run(a)
   for(const key of ['p','a','h']){
     await page.keyboard.press(key)
     await run('1',key)
     await run(a,key)
     await page.keyboard.press(key)
   }
   await run('1')
   await run(a)
 }
}finally{
 await browser?.close()
 server.httpServer.close()
}
