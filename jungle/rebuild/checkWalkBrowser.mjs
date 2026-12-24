import {launchBrowser} from './browser.mjs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import assert from 'node:assert/strict'
// Run against the Vite development server to inspect the unbundled camera.
const browser=await launchBrowser()
try{
  const page=await browser.newPage({viewport:{width:720,height:450}})
  page.setDefaultTimeout(300000)
  page.on('pageerror',console.error)
  page.on('console',m=>{if(m.type()==='error')console.error(m.text())})
  await page.route('**/rebuild/main.js*',async route=>{
    const response=await route.fetch()
    await route.fulfill({response,body:await response.text()+'\nwindow.readEye=()=>camera.position.toArray();window.heading=()=>camera.quaternion.toArray()'})
  })
  await page.goto((process.env.BASE_URL||'http://localhost:5173')+'/jungle/rebuild/?still')
  await page.waitForSelector('main:not([inert])')
  const eye=()=>page.evaluate(()=>window.readEye())
  const start=await eye()
  await page.click('#walk')
  await page.keyboard.down('Shift')
  for(const [key,direction] of [['w',1],['s',-1]]){
    await page.keyboard.down(key)
    await page.waitForFunction(sign=>sign*window.readEye()[0]>7, direction,{timeout:30000})
    await page.keyboard.up(key)
    await page.screenshot({path:join(process.env.QA_OUTPUT||tmpdir(),'walk-'+key+'.png')})
  }
  await page.keyboard.up('Shift')
  const heading=await page.evaluate(()=>window.heading())
  await page.mouse.move(300,220)
  await page.mouse.down()
  await page.mouse.move(400,200)
  await page.mouse.up()
  await page.waitForFunction(before=>window.heading().some((v,i)=>v!==before[i]),heading,{timeout:5000})
  await page.keyboard.press('Escape')
  await page.waitForSelector('nav button:visible')
  assert.deepEqual(await eye(),start)
  console.log('Walked across the bridge and back, looked around and restored the starting camera.')
}finally{await browser.close()}
