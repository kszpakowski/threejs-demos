import {launchBrowser} from './browser.mjs'
import {waitForAssets} from './waitForAssets.mjs'
import {assertShot,validateViews} from './capture.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
const [, ,label,...views]=process.argv
assert.match(label,/^[a-z0-9-]+$/)
const study=process.env.STUDY ?? 'cascade'
validateViews(study,views)
const path=new URL('./reviews/'+label+'/',import.meta.url)
mkdirSync(path)
const browser=await launchBrowser()
try {
  const page=await browser.newPage({viewport:{width:800,height:800}})
  page.setDefaultTimeout(120000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.goto(new URL('/jungle/rebuild/?still#'+study,process.env.BASE_URL||'http://127.0.0.1:4173').href)
  await page.waitForSelector('nav button:visible')
  await page.waitForLoadState('networkidle')
  await waitForAssets(page)
  for(const key of [study,...views]){
    if(key!==study)await page.keyboard.press(key)
    await assertShot(page,key)
    assert.deepEqual(errors,[])
    const data=await page.locator('canvas').evaluate(c=>c.toDataURL())
    writeFileSync(new URL(key+'.png',path),Buffer.from(data.split(',')[1],'base64'))
    if(errors.length)throw Error(errors.join('\n'))
  }
  if(process.env.MOTION){
    const read=()=>page.locator('canvas').evaluate(c=>c.toDataURL())
    const initial=await read()
    await page.keyboard.press('m')
    await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
    await page.keyboard.press('m')
    const moving=await read()
    assert(moving!==initial,'Water did not move')
    assert((await read())===moving,'Paused view changed')
    await page.keyboard.press('r')
    assert((await read())===initial,'Reset did not reproduce the first frame')
    assert.deepEqual(errors,[])
    console.log('Motion, pause and reset passed')
  }
} finally {await browser.close()}
