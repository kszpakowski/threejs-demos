import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
import {launchBrowser} from './browser.mjs'
import assert from 'node:assert/strict'
const root=process.argv[2]||'photo-walk/360'
const {stops,faces,size}=JSON.parse(readFileSync(join(root,'manifest.json')))
const browser=await launchBrowser()
try{
 const page=await browser.newPage()
 await page.context().setOffline(true)
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(pathToFileURL(join(root,'index.html')).href)
 const ready=()=>page.waitForFunction(()=>document.querySelector('#status').textContent.includes('2880'))
 await ready()
 for(const width of [1360,390]){
   await page.setViewportSize({width,height:840})
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   await page.click('#reset')
   await page.screenshot({path:join(root,'preview-'+width+'.jpg'),quality:92,fullPage:true})
   for(const name of ['E','S','W','N','Up','Down','NE']){
     await page.getByRole('button',{name,exact:true}).click()
     assert.equal(await page.locator('#angles [aria-pressed=true]').textContent(),name)
     assert.equal(await page.evaluate(()=>new Set(Array.from(document.querySelectorAll('.cube'),x=>x.style.transform)).size),1)
   }
   await page.keyboard.press('ArrowDown')
   assert.match(await page.locator('#bearing').textContent(),/-10°/)
   await page.click('#next')
   await ready()
   assert.equal(await page.locator('.scene:visible').count(),1)
   await page.click('#study')
   await ready()
   assert.equal(await page.locator('.scene:visible').count(),2)
 }
 assert.deepEqual(errors,[])
 if(!process.env.QUICK){
   const hashes=[]
   for(const [i,s] of stops.entries()){
     const files=Object.keys(faces).map(k=>s.id+'/'+k+'.jpg')
     const paths=files.map(f=>pathToFileURL(join(root,f)).href)
     await page.evaluate(async({paths,size})=>{
       for(const p of paths){
         const img=new Image()
         img.src=p
         try{await img.decode()}catch(e){throw Error(p+' '+e.message)}
         if(img.naturalWidth!==size||img.naturalHeight!==size)throw Error(p)
       }
     },{paths,size})
     const checks=files.map(f=>createHash('sha256').update(readFileSync(join(root,f))).digest('hex'))
     assert.equal(new Set(checks).size,6,s.id)
     files.forEach((f,j)=>hashes.push(checks[j]+'  '+f))
     if(i%20===0)console.log(i,s.id)
   }
   writeFileSync(join(root,'SHA256SUMS'),hashes.join('\n')+'\n')
   console.log(hashes.length,'faces verified')
 }
}finally{await browser.close()}
