import {launchBrowser} from './browser.mjs'
import {pathToFileURL} from 'node:url'
import {waitForAssets} from './waitForAssets.mjs'
import {assertShot,afterPaint} from './capture.mjs'
import { studies } from './studies.js'
import { mkdirSync, writeFileSync } from 'node:fs'
import { strict as assert } from 'node:assert'

const label = process.argv[2]
assert.match(label ?? '', /^[a-z0-9][a-z0-9-]*$/, 'Supply a new review label')
const folder=process.env.QA_OUTPUT?pathToFileURL(process.env.QA_OUTPUT+'/views/'):new URL(`./reviews/${label}/`, import.meta.url)
mkdirSync(folder,{recursive:false})
const browser = await launchBrowser()
try {
  const page = await browser.newPage({viewport:{width:800,height:800},timezoneId:'Asia/Kathmandu'})
  // Keep the noon baseline while exercising a non-whole-hour browser offset.
  await page.clock.setFixedTime(new Date('2026-06-01T06:15:00Z'))
  page.setDefaultTimeout(120000)
  const errors = []
  page.on('pageerror', e => {console.error(e.message);errors.push(e.message)})
  page.on('console', m => { if (m.type() === 'error') {console.error(m.text());errors.push(m.location().url+' '+m.text())} })
  await page.goto(new URL('/jungle/rebuild/?still', process.env.BASE_URL || 'http://127.0.0.1:4173').href)
  await page.waitForSelector('nav button:visible')
  await page.waitForLoadState('networkidle')
  await waitForAssets(page)
  const revision=await page.evaluate(()=>({
    bundle:[...document.scripts].find(s=>s.type==='module')?.src.split('/').pop(),
    browser:navigator.userAgent,
    viewport:[innerWidth,innerHeight],
    renderer:document.querySelector('canvas').getContext('webgl2').getParameter(0x1F01)
  }))
  const canvas = page.locator('canvas')
  const pixels = () => canvas.evaluate(c => c.toDataURL())
  const save=(name,data)=>{
    assert.deepEqual(errors,[])
    writeFileSync(new URL(name,folder),Buffer.from(data.split(',')[1],'base64'))
  }
  if(process.env.WIDE_BANK){
    await page.setViewportSize({width:1440,height:810})
    await page.keyboard.press('3')
    await assertShot(page,'3')
    save('bank-03.png',await pixels())
    await page.setViewportSize({width:800,height:800})
  }
  const reference = page.locator('img')
  assert.equal(await page.locator('#clock').textContent(),'12:00')
  const noon=await pixels()
  await page.click('#more')
  await page.check('#rain')
  await afterPaint(page)
  const rain=await pixels()
  assert(rain!==noon,'Rain did not change the paused scene')
  await page.locator('#hour').press('Home')
  await afterPaint(page)
  assert.equal(await page.locator('#clock').textContent(),'00:00')
  const night=await pixels()
  assert(night!==rain,'Time of day did not change lighting')
  await afterPaint(page)
  assert(night===await pixels(),'Paused rain moved')
  await page.click('#sync-time')
  assert.equal(await page.locator('#clock').textContent(),'12:00')
  assert(await page.isDisabled('#sync-time'))
  assert(await page.isChecked('#rain'))
  await page.uncheck('#rain')
  await afterPaint(page)
  const restored=await pixels()
  if(noon!==restored){
    save('initial-noon.png',noon)
    save('restored-noon.png',restored)
    await page.keyboard.press('r')
    await afterPaint(page)
    save('reset-noon.png',await pixels())
  }
  assert(noon===restored,'Dry noon did not restore the original frame')
  await page.keyboard.press('Escape')
  // Escape returns focus to the options button, which consumes Space.
  await page.locator('#more').blur()
  for (const [label, {frame}] of Object.entries(studies)) {
    await page.click('#more')
    await page.selectOption('#study',label)
    await assertShot(page,label)
    const rendered=await pixels()
    save(label+'.png',rendered)
    if(label==='pool'){
      await page.keyboard.press('p')
      await afterPaint(page)
      const off=await pixels()
      save('pool-no-reflections.png',off)
      assert.notEqual(rendered===off,true,'The reflection switch did not change the pool')
      await page.keyboard.press('p')
      await afterPaint(page)
      assert.equal(rendered===await pixels(),true,'Restoring reflections changed the still frame')
    }
    await page.keyboard.press("Space")
    await reference.evaluate(i=>i.decode())
    assert((await reference.getAttribute('src')).endsWith(`high-res/frame-0${frame+1}.png`))
    assert(await reference.isVisible())
    assert.equal(await page.locator('#study').inputValue(),label)
  }
  await page.keyboard.press('b')
  for (let n = 1; n <= 8; n++) {
    await page.keyboard.press(String(n))
    await assertShot(page,String(n))
    const block = await pixels()
    save(`block-0${n}.png`, block)
    await page.keyboard.press('b')
    const detail = await pixels()
    assert(detail !== block, 'Blockout did not change')
    save(`view-0${n}.png`, detail)
    await page.keyboard.press("Space")
    const image = page.locator('img')
    await image.evaluate(i => i.decode())
    assert(await image.isVisible())
    assert((await image.getAttribute('src')).endsWith(`frame-0${n}.png`))
    await page.keyboard.press('b')
    await page.keyboard.press('r')
    assert(await image.isHidden())
  }
  await page.locator('#more').click()
  await page.getByText('Details', { exact: true }).click()
  await page.waitForLoadState('networkidle')
  assert.deepEqual(errors, [])
  writeFileSync(new URL('revision.json',folder),JSON.stringify({label,...revision},null,2)+'\n')
  console.log('Checked rain, time of day, eight details, eight cameras, blockouts, references and the detail viewer.')
} finally {
  await browser.close()
}
