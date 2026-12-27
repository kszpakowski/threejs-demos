import {readFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {launchBrowser} from '../../../jungle/rebuild/browser.mjs'
import {waitForAssets} from '../../../jungle/rebuild/waitForAssets.mjs'
const dir=fileURLToPath(new URL('.',import.meta.url))
const {stop}=JSON.parse(readFileSync(dir+'../reference/poses.json'))
mkdirSync(dir+'motion',{recursive:true})
const browser=await launchBrowser()
try{
 const page=await browser.newPage({viewport:{width:960,height:600}})
 page.setDefaultTimeout(300000)
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.route('**/rebuild/main.js*',async request=>{
   const response=await request.fetch()
   await request.fulfill({response,body:await response.text()+`
     window.frameAtWest=({eye,minute},index)=>{
       if(!index){
         const hour=document.querySelector('#hour')
         hour.value=minute
         hour.dispatchEvent(new Event('input',{bubbles:true}))
         renderer.shadowMap.needsUpdate=true
       }
       camera.position.set(...eye)
       camera.lookAt(-3.2,.35,5.5)
       camera.fov=55
       framing(camera,null,innerWidth,innerHeight)
       render(index*1000/24,index?1/24:0,true,true)
       return canvas.toDataURL('image/jpeg',.97).split(',')[1]
     }`})
 })
 await page.goto('http://127.0.0.1:5187/jungle/rebuild/?still&full#view-2')
 await waitForAssets(page)
 for(let i=0;i<72;i++){
   const data=await page.evaluate(([pose,i])=>window.frameAtWest(pose,i),[stop,i])
   if(errors.length)throw Error(errors.join('\n'))
   writeFileSync(dir+'motion/'+i+'.jpg',Buffer.from(data,'base64'))
 }
}finally{await browser.close()}
execFileSync('ffmpeg',['-v','error','-y','-framerate','24','-i',dir+'motion/%d.jpg','-pix_fmt','yuv420p','-c:v','libx264','-crf','16','-movflags','+faststart',dir+'pool.mp4'])
