import {instrumentPool} from './profilePool.mjs'
import {materialBlock,instrumentMaterials} from './profileMaterials.mjs'
import {profileGPU,isolateGPU,summarizeGPU,profileCadence} from './profileGPU.mjs'
import {build,preview} from 'vite'
import {writeFileSync,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {launchBrowser} from './browser.mjs'
import {waitForAssets} from './waitForAssets.mjs'
import {strict as assert} from 'node:assert'

const lightsOnly=process.argv.includes('--lights')
const poolOnly=process.argv.includes('--pool')
const poolMatrix=process.argv.includes('--pool-matrix')
const matrix=poolMatrix||process.argv.includes('--materials')
const reference=process.argv.includes('--stock-materials')
assert([poolMatrix,process.argv.includes('--materials'),reference].filter(Boolean).length<=1,'Choose one material or Pool probe')
if(matrix)assert(!['--gpu','--isolate-gpu','--sweep','--no-prepass','--late-mist'].some(flag=>process.argv.includes(flag)),'Run per-pass probes separately from the matrix')
const benchmark=matrix||reference||process.argv.includes('--benchmark')
if(process.argv.includes('--cadence'))assert(poolMatrix||process.argv.includes('--gpu'),'Use --cadence with --gpu or --pool-matrix')
if(process.argv.includes('--gpu')||process.argv.includes('--isolate-gpu'))assert(benchmark,'GPU probes require --benchmark')
assert([poolOnly,lightsOnly,benchmark].filter(Boolean).length<=1,'Choose one isolation experiment')
const dir=mkdtempSync(join(tmpdir(),'jungle-profile-'))
const outDir=join(dir,'dist')
console.log(dir)
// Instrument only the disposable production build. Sum Three counters across
// all passes rather than reading the final full-screen quad in isolation.
await build({logLevel:'error',build:{outDir},plugins:[(matrix||reference)&&{
  name:'material-probe',enforce:'pre',transform(code,id){
    if(id.includes('/jungle/')&&id.endsWith('.js'))return poolMatrix?instrumentPool(code,id):instrumentMaterials(code,id)
  }
},{
  name:'passage-probe',enforce:'pre',transform(code,id){
    // Object creation consumes random UUIDs. Keep later procedural noise
    // identical even when the spatial partition changes the object count.
    if(id.endsWith('/jungle/rebuild/lighting.js')){
      assert(code.includes('setupSoftShadows(models,sun,poolFilter)'))
      const aoDraw='ao.render(renderer,mist.enabled,poolDepth,poolDepth&&mist.enabled?prepareMist:null)'
      assert(code.includes(aoDraw))
      if(process.argv.includes('--no-prepass'))code=code.replace(aoDraw,'ao.render(renderer,mist.enabled)')
      else if(process.argv.includes('--late-mist'))code=code.replace(aoDraw,'ao.render(renderer,mist.enabled,poolDepth)')
      if(process.argv.includes('--stock-shadows'))code=code.replace('setupSoftShadows(models,sun,poolFilter)','setupSoftShadows(models,sun)')
      assert(code.includes('  exteriorLighting(models,'))
      return code.replace('  exteriorLighting(models,','  window.seedNoise?.();exteriorLighting(models,')
    }
    if(id.endsWith('/jungle/rebuild/crownLOD.js')&&process.argv.includes('--coarse-crowns')){
      assert(code.includes('pixels<=40')&&code.includes('smoothstep(pixels,40,90)'))
      return code.replace('pixels<=40','pixels<=55').replace('smoothstep(pixels,40,90)','smoothstep(pixels,55,90)')
    }
    if(!id.endsWith('/jungle/rebuild/main.js'))return
    assert(code.includes('frameLoop(render)'))
    code+='\nwindow.isWalking=()=>walk.active'
    if(benchmark)code+=`
      window.poolPrepass=${!process.argv.includes('--no-prepass')}
      window.poolRenderer=renderer
      window.movePool=async()=>{
        reset()
        const origin=camera.position.clone(),rows=[]
        for(let i=-5;i<=40;i++){
          const now=await new Promise(requestAnimationFrame)
          camera.position.z=origin.z-Math.max(0,20-Math.abs(20-i))*.04
          window.counts={}
          renderer.info.reset()
          const start=performance.now()
          window.drawPool()
          if(i>=0)rows.push({now,start,end:performance.now(),z:camera.position.z,...window.counts,...renderer.info.render})
        }
        return rows
      }
      window.poolSweep=()=>{
        reset()
        const origin=camera.position.clone(),aim=orbit.target.clone()
        const bind=renderer.setRenderTarget
        let mirror
        renderer.setRenderTarget=function(target,...rest){
          if(target?.width===768&&target.height===768)mirror=target
          return bind.call(this,target,...rest)
        }
        window.samplePool=t=>{
          camera.position.copy(origin).lerp(aim,t*.55)
          renderer.shadowMap.needsUpdate=true
          renderer.info.reset()
          render(0,0,true,false)
          const image=canvas.toDataURL()
          function read(target){
            const {width:w,height:h}=target
            const data=new Uint8Array(w*h*4)
            if(target===mirror){
              const half=new Uint16Array(data.length)
              renderer.readRenderTargetPixels(target,0,0,w,h,half)
              for(let i=0;i<data.length;i++)data[i]=i%4===3?255:Math.min(255,255*Math.sqrt(Math.max(0,T.DataUtils.fromHalfFloat(half[i]))))
            }else renderer.readRenderTargetPixels(target,0,0,w,h,data)
            const c=document.createElement('canvas')
            c.width=w;c.height=h
            c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(data.buffer),w,h),0,0)
            return c.toDataURL()
          }
          return {image,reflection:read(mirror),shadow:read(sun.shadow.map)}
        }
        window.endSweep=()=>{renderer.setRenderTarget=bind}
      }
      window.stepPool=()=>render(0,1/30,false,true)
      window.drawPool=()=>{renderer.shadowMap.needsUpdate=true;render(0,0,true,false)}
      window.capturePose=(i,offset,seconds)=>{
        reset()
        select(i,undefined,false)
        camera.position.x+=offset
        renderer.shadowMap.needsUpdate=true
        render(0,seconds,true,seconds>0)
      }
    `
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
      window.trace?.push({now,start,end,ms:move?now-move.start:null,moving:!!travel,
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
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(0,600))}})
 page.setDefaultTimeout(180000)
 await page.addInitScript(()=>{
   let seed=1234567
   window.seedNoise=()=>{seed=87654321}
   Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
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
         if(name==='bufferSubData'){
           const [,,array,start=0,length]=args
           const bytes=array.BYTES_PER_ELEMENT?(length||array.length-start)*array.BYTES_PER_ELEMENT:array.byteLength
           counts.uploadBytes=(counts.uploadBytes||0)+bytes
         }
         if(name==='clear')key=screen?'screen':'offscreen'
         window.counts[key]=(window.counts[key]||0)+1
       }
       return original.apply(this,args)
     }
   }
 })
 await page.goto(server.resolvedUrls.local[0]+'jungle/rebuild/?full#view-1')
 await waitForAssets(page)
 await page.evaluate(()=>{
   const hour=document.querySelector('#hour')
   hour.value='720'
   hour.dispatchEvent(new Event('input'))
 })
 async function effect(name,on){
   await page.evaluate(({name,on})=>{
     const field=document.querySelector('#graphics [name="'+name+'"]')
     if(name==='water')field.value=on?'high':'off'
     else field.checked=on
     field.dispatchEvent(new Event('change'))
     if(isWalking()||(name==='water'?field.value!==(on?'high':'off'):field.checked!==on))
       throw Error('Effect isolation failed: '+name)
   },{name,on})
 }
 const meta=await page.evaluate(()=>{
   const c=document.querySelector('canvas'),g=c.getContext('webgl2')
   const debug=g.getExtension('WEBGL_debug_renderer_info')
   return {gpu:debug?g.getParameter(debug.UNMASKED_RENDERER_WEBGL):'unavailable',
     viewport:[innerWidth,innerHeight],buffer:[c.width,c.height],browser:navigator.userAgent,
     ready:performance.now(),first:trace[0],quality:document.querySelector('[data-preset=quality]').ariaPressed}
 })
 meta.flags=process.argv.slice(2)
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
 if(matrix){
   if(poolMatrix&&process.argv.includes('--cadence')){
     const results=[]
     for(const mode of [0,2,2,0]){
       await page.evaluate(mode=>window.changeMaterials(false,mode===2),mode)
       results.push({mode,rows:await page.evaluate(profileCadence)})
       writeFileSync(join(dir,'paired-cadence.json'),JSON.stringify(results))
     }
   }
   const blocks=[]
   for(const [i,order] of ['0123','0132','1203','2310','3021'].entries()){
     for(const digit of order){
       const {image,...block}=await page.evaluate(materialBlock,{mode:Number(digit),warm:i===0})
       assert.deepEqual(errors,[])
       if(image)writeFileSync(join(dir,'mode-'+digit+'.png'),Buffer.from(image.split(',')[1],'base64'))
       else {
         assert(block.gpu.length)
         blocks.push(block)
         writeFileSync(join(dir,'materials.json'),JSON.stringify(blocks))
         console.log(i,digit,block.gpu.map(r=>Math.round(r.ms)))
       }
     }
   }
 }else if(benchmark){
   const poses=[
     ['pool',0,0],['east',1,0],['reverse',5,0],['upstream',6,0],
     ['left',0,-.8],['right',0,.8],['wind',0,0,1.25],['control',0,0]
   ]
   for(const [name,i,offset,seconds=0] of poses){
     const image=await page.evaluate(({i,offset,seconds})=>{
       capturePose(i,offset,seconds)
       if(location.hash!=='#view-'+(i+1)||isWalking())throw Error('Incorrect pose')
       return document.querySelector('canvas').toDataURL()
     },{i,offset,seconds})
     writeFileSync(join(dir,name+'.png'),Buffer.from(image.split(',')[1],'base64'))
   }
   for(const name of ['water','ao','mist']){
     for(const on of [false,true])await effect(name,on)
   }
   await page.click('#play')
   for(let i=0;i<3;i++){
     const frames=await page.evaluate(async()=>{
       const frame=()=>new Promise(requestAnimationFrame)
       for(let j=0;j<5;j++)await frame()
       trace.length=0
       while(trace.length<26)await frame()
       return trace.slice()
     })
     writeFileSync(join(dir,'idle-'+i+'.json'),JSON.stringify(frames))
     console.log('Pool FPS',1000*(frames.length-1)/(frames.at(-1).now-frames[0].now),frames.at(-1).triangles)
   }
   const stationary=process.argv.includes('--stationary')
   if(!stationary){
     await run('cenote-a')
     await run('1')
   }
   if(process.argv.includes('--gpu')){
     for(let i=0;!stationary&&i<3;i++){
       const rows=await page.evaluate(()=>window.movePool())
       writeFileSync(join(dir,'move-'+i+'.json'),JSON.stringify(rows))
     }
     const samples=await page.evaluate(profileGPU)
     writeFileSync(join(dir,'gpu.json'),JSON.stringify(samples))
     const {wholeMs,splitMs,passes}=summarizeGPU(samples)
     assert(wholeMs>0&&splitMs>0,'Missing timer results')
     console.log({wholeMs,splitMs},'Pass queries may overlap. Do not add them to estimate frame cost.')
     console.table(passes)
     if(process.argv.includes('--cadence')){
       const cadence=await page.evaluate(profileCadence)
       writeFileSync(join(dir,'cadence.json'),JSON.stringify(cadence))
     }
   }
   // Attribute one reset frame after timing. Cells sharing a template
   // use the same position buffer. IDs are local to this capture.
   const breakdown=await page.evaluate(()=>{
     const renderer=window.poolRenderer,draw=renderer.renderBufferDirect
     const templates=new Map(),rows=[]
     capturePose(0,0,0)
     renderer.renderBufferDirect=function(...args){
       const [camera,,geometry,material,object]=args
       const before=this.info.render.triangles
       draw.apply(this,args)
       const triangles=this.info.render.triangles-before
       if(!triangles)return
       const position=geometry.attributes.position
       if(!templates.has(position))templates.set(position,templates.size)
       const target=this.getRenderTarget()
       let parent=object
       while(parent&&!parent.name)parent=parent.parent
       rows.push({target:target?[target.width,target.height]:null,
         prepass:!target&&camera.layers.mask===16,
         material:material.customProgramCacheKey().split(':')[0].slice(0,40),
         name:parent?.name,template:templates.get(position),vertices:position.count,
         instances:object.isInstancedMesh?object.count:1,triangles})
     }
     try{
       renderer.info.reset()
       // Avoid the extra renders performed by reset and select.
       window.drawPool()
       return {triangles:renderer.info.render.triangles,rows}
     }finally{
       renderer.renderBufferDirect=draw
     }
   })
   assert.equal(breakdown.rows.reduce((sum,row)=>sum+row.triangles,0),breakdown.triangles)
   writeFileSync(join(dir,'breakdown.json'),JSON.stringify(breakdown))
   if(process.argv.includes('--sweep')){
     await page.evaluate(()=>window.poolSweep())
     for(let i=0;i<=24;i++){
       const sample=await page.evaluate(t=>window.samplePool(t),1-Math.abs(12-i)/12)
       for(const [name,url] of Object.entries(sample))
         writeFileSync(join(dir,name+'-'+i+'.png'),Buffer.from(url.split(',')[1],'base64'))
     }
     await page.evaluate(()=>window.endSweep())
   }
   if(process.argv.includes('--isolate-gpu')){
     const samples=await page.evaluate(isolateGPU)
     writeFileSync(join(dir,'isolation.json'),JSON.stringify(samples))
     assert(samples.every(s=>s.name==='full'||s.skipped>0))
   }
   assert.deepEqual(errors,[])
 }else if(poolOnly){
   for(const mode of ['base','meshes','restore','lights','restore2','mirror','restore3']){
     if(mode==='mirror'||mode==='restore3')await effect('water',mode==='restore3')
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
   for(const key of ['water','ao','mist']){
     await effect(key,false)
     await run('1',key)
     await run(a,key)
     await effect(key,true)
   }
   await run('1')
   await run(a)
 }
}finally{
 await browser?.close()
 server.httpServer.close()
}
