import fs from 'node:fs'
const root=process.cwd()+'/jungle/rebuild/'
const {launchBrowser}=await import(root+'browser.mjs')
const {waitForAssets}=await import(root+'waitForAssets.mjs')
const {views,stop}=JSON.parse(fs.readFileSync('photo-walk/west-017/reference/poses.json'))
const b=await launchBrowser()
try{
const p=await b.newPage({viewport:{width:800,height:800}})
p.setDefaultTimeout(180000)
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
await p.route('**/rebuild/main.js*',async r=>{const response=await r.fetch();await r.fulfill({response,body:await response.text()+`
window.scatterState=()=>[settings.scatter,lighting.scatterEnabled.value,elapsed]
window.probe=({eye,d,u,film=true})=>{
 settings.film=film
 const hour=document.querySelector('#hour')
 hour.value=615;hour.dispatchEvent(new Event('input',{bubbles:true}))
 camera.position.set(...eye);camera.up.set(...u);camera.lookAt(...eye.map((x,i)=>x+d[i]));camera.fov=90
 framing(camera,null,innerWidth,innerHeight)
 renderer.shadowMap.needsUpdate=true;render(performance.now(),0,true,false)
 return canvas.toDataURL('image/jpeg',.95).split(',')[1]
}`})})
await p.goto('http://127.0.0.1:5187/jungle/rebuild/?still&full#view-2')
await waitForAssets(p)
for(const [id,eye] of Object.entries({F:[-8.1,2.38,10.72],G:[-9.85,2.08,11.03],H:[-10.15,1.65,11.38],I:[-10.45,1.94,11.02],A:stop.eye,B:[-10.65,3.98,10.98],C:[-8.32,1.93,11.6],D:[-9.15,3.95,12.13]})){
for(const [k,[d,u]] of Object.entries(views))fs.writeFileSync(new URL(id+k+'.jpg',import.meta.url),Buffer.from(await p.evaluate(v=>window.probe(v),{eye,d,u}),'base64'))
console.log(id)
}
const pairs={under:{eye:[-7.95,1.64,11.83],d:[1,.34,1]},waterline:{eye:[-5.65,.53,9],d:[-1,.17,.59]},bank:{eye:[-8.32,1.93,11.6],d:[1,.11,.86]},canopy:{eye:stop.eye,d:[.4,1,-.28]},north:{eye:[-10.65,3.98,10.98],d:[0,-.17,-1]},shore:{eye:[-6.28,.74,9.52],d:[-1,.16,.66]}}
for(const state of ['on','off','restored']){
 if(state!=='on')await p.keyboard.press('k')
 const settings=await p.evaluate(()=>window.scatterState())
 console.log(state,settings)
 if(settings[0]!==settings[1]||settings[0]!== (state!=='off')||settings[2]!==0)throw Error('Incorrect scattering state')
 for(const [id,pose] of Object.entries(pairs)){
   const jpg=Buffer.from(await p.evaluate(v=>window.probe(v),{...pose,u:[0,1,0]}),'base64')
   const file=new URL(id+'-'+state+'.jpg',import.meta.url)
   if(state==='restored'){
     const original=fs.readFileSync(new URL(id+'-on.jpg',import.meta.url))
     if(!original.equals(jpg))throw Error('Frame did not restore '+id)
   }else fs.writeFileSync(file,jpg)
 }
}
for(const [id,[d,u]] of Object.entries(views)){
 const frames=[]
 for(const film of [false,true]){
   const jpg=Buffer.from(await p.evaluate(v=>window.probe(v),{eye:stop.eye,d,u,film}),'base64')
   fs.writeFileSync(new URL('film-'+id+(film?'-on':'-off')+'.jpg',import.meta.url),jpg)
   frames.push(jpg)
 }
 if(frames[0].equals(frames[1]))throw Error('Missing film response '+id)
}
if(errors.length)throw Error(errors.join('\n'))
}finally{await b.close()}
