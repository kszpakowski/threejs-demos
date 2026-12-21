import {launchBrowser} from './browser.mjs'
import { strict as assert } from 'node:assert'
import { studies, reviewFolder, previousFolder } from './studies.js'
const browser = await launchBrowser()
try {
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('response', r => { if (!r.ok() && r.status() >= 400) errors.push(r.url()) })
  const root = new URL('/jungle/rebuild/', process.env.BASE_URL || 'http://127.0.0.1:4173')
  await page.goto(new URL('reviews/', root).href)
  await page.waitForSelector('#canopy')
  assert.equal(await page.locator('section').count(), 16)
  assert.equal(await page.locator('figure img').count(), 48)
  await page.locator('figure img').evaluateAll(images => Promise.all(images.map(i => i.decode())))
  const metadata=await page.request.get(new URL('reviews/'+reviewFolder+'/revision.json',root).href)
  assert.equal((await metadata.json()).label,reviewFolder)
  for(const key of [...Object.keys(studies),...Array.from({length:8},(_,i)=>'view-'+(i+1))]){
    const src=await page.locator('#'+key+' figure:last-child img').getAttribute('src')
    const file=key.replace('view-','view-0')+'.png'
    assert.equal(src,reviewFolder+'/'+file)
    const previous=await page.request.get(new URL('reviews/'+previousFolder+'/'+file,root).href)
    assert(previous.ok()&&previous.headers()['content-type']==='image/png')
  }
  const comparison=await page.getByRole('link',{name:'Reflections off'}).evaluate(link=>link.href)
  const response=await page.request.get(comparison)
  assert(response.ok() && response.headers()['content-type']==='image/png')
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 800 })
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    if (process.env.PREVIEW_DIR) {
      await page.screenshot({path: process.env.PREVIEW_DIR+'/gallery-'+width+'.png'})
    }
  }
  await page.goto(new URL('../reference/study/details/', root).href)
  for (const [key, {label}] of Object.entries(studies)) {
    await page.getByRole('button', {name: label, exact: true}).click()
    assert.equal(await page.locator('header a').evaluate(a => a.hash), '#'+key)
  }
  assert.deepEqual(errors, [])
  console.log('Checked 48 comparison images, two viewport widths and all detail links.')
} finally {
  await browser.close()
}
