import {strict as assert} from 'node:assert'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright'

const [file] = process.argv.slice(2)
assert(file, 'Usage: node check.mjs output.html')
const browser = await chromium.launch({channel:'chrome'})
try {
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.context().setOffline(true)
  await page.goto(pathToFileURL(file).href)
  const buttons = await page.locator('nav button').all()
  assert(buttons.length > 0)
  const range = page.locator('#range')
  for (const width of [1280, 360]) {
    await page.setViewportSize({width,height:820})
    for (const button of buttons) {
      await button.click()
      await page.waitForFunction(() => document.querySelector('#status').textContent !== 'Loading images…'
        || document.querySelector('#status').hidden, null, {timeout:10000})
      assert(await page.locator('#stage').isVisible(), await page.locator('#status').textContent())
      assert.equal(await button.getAttribute('aria-pressed'), 'true')
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      if (await range.isVisible()) {
        const a = await page.locator('#before').boundingBox()
        const b = await page.locator('#after').boundingBox()
        assert.deepEqual(a,b)
        await range.scrollIntoViewIfNeeded()
        const box = await range.boundingBox()
        const y = box.y + box.height / 2
        await page.mouse.move(box.x + box.width / 2,y)
        await page.mouse.down()
        await page.mouse.move(box.x + box.width / 4,y,{steps:6})
        await page.mouse.up()
        const value = Number(await range.inputValue())
        assert(Math.abs(value - 25) < 6, 'Dragging should move the divider to the first quarter')
        await range.focus()
        for (const [key,value] of [['Home','0'],['End','100'],['ArrowLeft','99']]) {
          await range.press(key)
          assert.equal(await range.inputValue(), value)
          assert.equal(await page.locator('#stage').evaluate(el => el.style.getPropertyValue('--split')), value+'%')
        }
        await page.locator('[data-split="50"]').click()
        assert.equal(await range.inputValue(),'50')
      } else {
        assert(await page.locator('.controls').isHidden())
        assert(await page.locator('#before').isHidden())
      }
    }
  }
  assert.deepEqual(errors, [])
  console.log('Verified', buttons.length, 'views offline at desktop and mobile widths')
} finally {
  await browser.close()
}
