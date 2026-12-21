import {preview} from 'vite'
import {launchBrowser} from './browser.mjs'
import {waitForAssets} from './waitForAssets.mjs'
import {mkdtempSync,readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'

// Replay the exact instrumented build after timing. Readback and the
// controlled clock must never enter the performance measurements.
assert(process.argv[2],'Pass a directory printed by profilePassage.mjs')
const dir=mkdtempSync(join(tmpdir(),'jungle-frames-'))
const server=await preview({build:{outDir:resolve(process.argv[2],'dist')},preview:{host:'127.0.0.1',port:0,open:false}})
const b=await launchBrowser()
try{
 const p=await b.newPage({viewport:{width:720,height:480},reducedMotion:'no-preference'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 p.setDefaultTimeout(180000)
 await p.addInitScript(()=>{
   window.trace=[]
   window.counts={}
   let s=654321
   Math.random=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)
 })
 const time=new Date('2026-01-02T10:00:00Z')
 await p.clock.install({time})
 await p.goto(server.resolvedUrls.local[0]+'jungle/rebuild/?full#view-1')
 await waitForAssets(p)
 await p.clock.pauseAt(new Date(time.getTime()+120000))
 await p.keyboard.press('r')
 const poses={}
 const tunnel=Array.from({length:28},(_,j)=>(j+1)*200)
 async function save(k){
  const [image,pose]=await p.evaluate(()=>[document.querySelector('canvas').toDataURL(),window.trace.at(-1)])
  assert(pose&&Number.isFinite(pose.x))
  poses[k]=pose
  writeFileSync(dir+'/'+k+'.png',Buffer.from(image.split(',')[1],'base64'))
 }
 await save('pool')
 for(const [i,id] of ['cenote-a','1','station-a','1','terraces-a','1','cenote-a','cenote-b','cenote-c'].entries()){
  await p.locator('[data-shot="'+id+'"]').evaluate(b=>b.click())
  assert(p.url().endsWith('#'+(id==='1'?'view-1':id)))
  let t=0
  for(const ms of (i<2?tunnel:i<6?[800,2000]:[5800])){
   await p.clock.fastForward(ms-t)
   t=ms
   await save(i+'-'+String(t).padStart(4,'0'))
  }
 }
 assert.deepEqual(errors,[])
 writeFileSync(dir+'/poses.json',JSON.stringify(poses))
 console.log(dir,Object.keys(poses).length)
 if(process.argv[3]){
   const reference=resolve(process.argv[3])
   const original=JSON.parse(readFileSync(join(reference,'poses.json'),'utf8'))
   assert.deepEqual(Object.keys(poses).sort(),Object.keys(original).sort())
   const changes=[]
   for(const [key,pose] of Object.entries(poses)){
     for(const axis of ['x','y','z'])assert(Math.abs(original[key][axis]-pose[axis])<1e-5,key)
     const diff=await p.evaluate(async urls=>{
       const [a,b]=await Promise.all(urls.map(async url=>{
         const img=new Image()
         img.src=url
         await img.decode()
         const w=img.naturalWidth,h=img.naturalHeight
         if(w!==720||h!==480)throw Error('Unexpected image size')
         const c=new OffscreenCanvas(w,h).getContext('2d')
         c.drawImage(img,0,0)
         return c.getImageData(0,0,w,h).data
       }))
       let pixels=0,peak=0,total=0
       for(let i=0;i<a.length;i+=4){
         const r=Math.abs(a[i]-b[i]),g=Math.abs(a[i+1]-b[i+1]),bDiff=Math.abs(a[i+2]-b[i+2])
         if(r||g||bDiff)pixels++
         peak=Math.max(peak,r,g,bDiff)
         total+=r+g+bDiff
       }
       return {pixels,peak,mean:total/(a.length*.75)}
     },[reference,dir].map(d=>'data:image/png;base64,'+readFileSync(join(d,key+'.png'),'base64')))
     if(diff.pixels)changes.push({key,...diff})
   }
   console.table(changes.sort((a,b)=>b.mean-a.mean))
   console.log('Changed frames',changes.length)
 }
}finally{await b.close();server.httpServer.close()}
