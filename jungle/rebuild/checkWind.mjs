import {launchBrowser} from './browser.mjs'
import {strict as assert} from 'node:assert'
import {Vector3} from 'three'
import {sprayAt} from './wind.js'

const near=sprayAt(new Vector3(4.45,0.5,0.87))
assert(near.length()>0.8 && near.z>0)
assert.equal(sprayAt(new Vector3(-5,2,-3)).length(),0)
assert.equal(sprayAt(new Vector3(4.45,10,0.87)).length(),0)
const browser=await launchBrowser()
try{
  const page=await browser.newPage({viewport:{width:800,height:800}})
  const errors=[]
  page.setDefaultTimeout(180000)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.goto(new URL('/jungle/rebuild/#canopy',process.env.BASE_URL||'http://127.0.0.1:4173').href,{timeout:180000})
  await page.waitForSelector('nav button:visible')
  await page.waitForLoadState('networkidle')
  assert.equal(await page.locator('#play').getAttribute('aria-pressed'),'true')
  // Only sample the top of the crown. The river cannot affect the result.
  const read=()=>page.locator('canvas').evaluate(canvas=>{
    const crop=document.createElement('canvas')
    crop.width=540
    crop.height=310
    crop.getContext('2d').drawImage(canvas,-50,0)
    return crop.toDataURL()
  })
  const before=await read()
  await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
  await page.keyboard.press('m')
  const after=await read()
  assert(after!==before,'Stationary canopy')
  assert.equal(await page.locator('#play').getAttribute('aria-pressed'),'false')
  assert((await read())===after,'Canopy moved while paused')
  assert.deepEqual(errors,[])
  console.log('Verified autoplay, canopy motion, pause and spray falloff.')
}finally{
  await browser.close()
}
