import fs from 'node:fs'
const root=process.cwd()+'/jungle/rebuild/'
const {launchBrowser}=await import(root+'browser.mjs')
const {waitForAssets}=await import(root+'waitForAssets.mjs')
const {views,stop}=JSON.parse(fs.readFileSync('photo-walk/west-007/reference/poses.json'))
const b=await launchBrowser()
try{
const p=await b.newPage({viewport:{width:960,height:960}})
p.setDefaultTimeout(196000)
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
await p.route('**/rebuild/main.js*',async r=>{const response=await r.fetch();await r.fulfill({response,body:await response.text()+`
window.probe=({eye,d,u,film=true})=>{
 settings.film=film
 const hour=document.querySelector('#hour')
 hour.value=720;hour.dispatchEvent(new Event('input',{bubbles:true}))
 camera.position.set(...eye);camera.up.set(...u);camera.lookAt(...eye.map((x,i)=>x+d[i]));camera.fov=90
 framing(camera,null,innerWidth,innerHeight)
 renderer.shadowMap.needsUpdate=true;render(performance.now(),0,true,false)
 return canvas.toDataURL('image/jpeg',.95).split(',')[1]
}`})})
await p.goto('http://127.0.0.1:5187/jungle/rebuild/?still&full#view-2')
await waitForAssets(p)
// Reuse a single loaded scene for all matched eyes in a review round.
const groups=process.argv.includes('--all')?['diagnostics','close','detail','shoulder','elbow']:['diagnostics']
for(const group of groups){
  const out=new URL('./'+process.argv[2]+'/'+group+'/',import.meta.url)
  fs.mkdirSync(out,{recursive:true})
  const eyes=group==='diagnostics'?{toe:[-26.1,10.27,-5.7],side:[-25.49,11.02,-5.69],top:[-24.76,11.57,-6.8],low:[-26.58,10.13,-4.24],control:[-9.46,2.76,11.3]}
    :group==='close'?{behind:[-28.68,10.64,-8.32],edge:[-26.97,10.07,-4.41]}
    :group==='elbow'?{ankle:[-26.32,10.48,-5.24],reverse:[-30.65,11.52,-5.82],joint:[-28.68,11.31,-4.06]}
    :group==='shoulder'?{bank:[-25.24,10.71,-6.27]}
    :{drop:[-26.68,10.68,-6.84]}
  for(const [id,eye] of Object.entries(eyes)){
    for(const [k,[d,u]] of Object.entries(views)){
      const data=await p.evaluate(v=>window.probe(v),{eye,d,u})
      fs.writeFileSync(new URL(id+'-'+k+'.jpg',out),Buffer.from(data,'base64'))
    }
  }
  fs.writeFileSync(new URL('poses.json',out),JSON.stringify({eyes,views},null,2))
}
if(errors.length)throw Error(errors.join('\n'))
}finally{await b.close()}
