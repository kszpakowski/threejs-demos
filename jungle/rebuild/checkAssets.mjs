import {launchBrowser} from './browser.mjs'
import assert from 'node:assert/strict'
import { waitForAssets } from './waitForAssets.mjs'

const browser=await launchBrowser()
try{
  const page=await browser.newPage({viewport:{width:480,height:480}})
  page.setDefaultTimeout(120000)
  const url=new URL('/jungle/rebuild/?still',process.env.BASE_URL||'http://127.0.0.1:4173')
  await page.addInitScript(()=>{
    window.steps=[]
    new MutationObserver(()=>{
      const bar=document.querySelector('#loader progress')
      if(bar && window.steps.at(-1)!==bar.value)window.steps.push(bar.value)
    }).observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:['value']})
  })
  let accepted=0
  async function capture(){
    await page.goto(url.href)
    const assets=await waitForAssets(page)
    await page.locator('canvas').screenshot()
    accepted++
    return assets
  }
  const assets=await capture()
  for(const name of ['karst.png','moss.png','karst-detail.png','calcite.png','calcite-normal.png','calcite-surface.png'])assert.equal(assets[name],'ready')
  const steps=await page.evaluate(()=>window.steps)
  assert.equal(steps[0],0)
  assert.equal(steps.at(-1),100)
  assert(steps.length>=7&&steps.every((v,i)=>!i||v>steps[i-1]))
  assert.equal(await page.locator('main').evaluate(el=>el.inert),false)
  let intercepted=false
  await page.route(/\/moss(?:-[\w-]+)?\.png(?:\?.*)?$/,route=>{
    intercepted=true
    return route.fulfill({status:200,contentType:'image/png',body:'invalid PNG'})
  })
  await assert.rejects(capture(),/undecodable material maps: moss\.png/)
  assert(intercepted)
  assert.equal(accepted,1)
  console.log('Verified decoded maps and rejected HTTP 200 invalid moss.png before capture')
}finally{
  await browser.close()
}
