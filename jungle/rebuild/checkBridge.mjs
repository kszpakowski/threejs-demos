import {waitForAssets} from './waitForAssets.mjs'
import {launchBrowser} from './browser.mjs'
import {pathToFileURL} from 'node:url'
import {strict as assert} from 'node:assert'
import {writeFileSync,mkdirSync} from 'node:fs'

const browser=await launchBrowser()
try{
  const path=process.env.QA_OUTPUT?pathToFileURL(process.env.QA_OUTPUT+'/bridge/'):new URL('./reviews/bridge-load/',import.meta.url)
  mkdirSync(path,{recursive:true})
  const page=await browser.newPage({viewport:{width:800,height:800}})
  page.setDefaultTimeout(180000)
  const errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.goto(new URL('/jungle/rebuild/?still&load=4.3#landing',process.env.BASE_URL||'http://127.0.0.1:4173').href)
  await page.waitForSelector('nav button:visible')
  await page.waitForLoadState('networkidle')
  await waitForAssets(page)
  const play=page.locator('#play')
  const capture=async name=>{
    const data=await page.locator('canvas').evaluate(canvas=>canvas.toDataURL())
    if(name)writeFileSync(new URL(name+'.png',path),Buffer.from(data.split(',')[1],'base64'))
    return data
  }
  assert.equal(await play.getAttribute('aria-pressed'),'false')
  const loaded=await capture('loaded')
  for(const key of ['ropes','planks','landing']){
    await page.selectOption('#study',key)
    await capture(key+'-loaded')
  }
  await page.keyboard.press('r')
  const still=await capture('rest')
  for(const key of ['ropes','planks','landing']){
    await page.selectOption('#study',key)
    await capture(key+'-rest')
  }
  assert(loaded!==still,'No visible bridge deflection')
  await page.locator('#more').click()
  await page.locator('#load').click()
  assert.equal(await play.getAttribute('aria-pressed'),'true')
  await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
  await page.keyboard.press('m')
  const paused=await capture()
  assert(paused!==still && paused===await capture())
  await page.keyboard.press('r')
  assert(await capture()===still)
  await page.keyboard.press('f')
  assert.equal(await play.getAttribute('aria-pressed'),'true')
  assert.deepEqual(errors,[])
  console.log('Verified bridge deflection, test command, pause, reset and keyboard shortcut.')
}finally{
  await browser.close()
}
