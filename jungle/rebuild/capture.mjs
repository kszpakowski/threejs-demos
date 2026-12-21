import {strict as assert} from 'node:assert'
import {studies} from './studies.js'
import {shots} from './cameras.js'

export function validateViews(study,views){
  assert(Object.hasOwn(studies,study),'Unknown study: '+study)
  for(const key of views)assert(/^[1-8]$/.test(key),'Unknown view: '+key)
}

export async function assertShot(page,key){
  const study=studies[key]
  const n=study?study.frame+1:Number(key)
  const expected=study?key:'view-'+n
  assert.equal(new URL(page.url()).hash,'#'+expected)
  assert.equal(await page.locator('#study').inputValue(),study?key:'')
  assert.equal(await page.locator('#shot').textContent(),'0'+n+' · '+(study?.label??shots[n-1][0]))
}

// A key press schedules a draw. Wait across the next paint before reading.
export async function afterPaint(page){
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
}
