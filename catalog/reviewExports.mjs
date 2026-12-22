import {mkdirSync,writeFileSync,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {models} from '@jungle/three-assets'
import {launchBrowser} from '../jungle/rebuild/browser.mjs'

const output=process.env.QA_OUTPUT||mkdtempSync(join(tmpdir(),'glb-review-'))
mkdirSync(output,{recursive:true})
console.log(output)
const save=(name,url)=>writeFileSync(join(output,name+'.jpg'),Buffer.from(url.split(',')[1],'base64'))
const browser=await launchBrowser()
try{
  const page=await browser.newPage()
  page.on('pageerror',console.error)
  await page.route('**/catalog/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><title>Review</title>'}))
  await page.goto(new URL('catalog/',process.env.BASE_URL||'http://127.0.0.1:5173/').href)
  const requested=process.argv.slice(2)
  const ids=requested.length?requested:Object.keys(models)
  for(const id of ids)if(!Object.hasOwn(models,id))throw Error('Unknown model '+id)
  for(const shapes of [false,true]){
    if(shapes&&!process.env.REVIEW_SHAPES)continue
    for(const [index,id] of ids.entries()){
      const images=await page.evaluate(async ({index,id,shapes})=>{
        const review=await import('/catalog/reviewExports.js')
        await review.load(id)
        if(shapes)return review.shapeRow(id,index%5)
        return review.row(id,index%5)
      },{index,id,shapes})
      images?.forEach((url,i)=>save(id+'-'+'ABC'[i],url))
      if(index%5===4||index===ids.length-1)
        save((shapes?'shape-':'sheet-')+Math.floor(index/5),await page.evaluate(async ()=>(await import('/catalog/reviewExports.js')).contactSheet()))
      if(!shapes&&id==='butterfly'){
        save('butterfly-folded',await page.evaluate(async ()=>{
          const review=await import('/catalog/reviewExports.js')
          await review.load('butterfly',{angle:78})
          return review.frame(Math.PI/2,.08,2.38)
        }))
      }
      console.log(id)
    }
  }
}finally{await browser.close()}
