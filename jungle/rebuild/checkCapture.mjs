import {strict as assert} from 'node:assert'
import {validateViews,assertShot} from './capture.mjs'
assert.throws(()=>validateViews('casacde',[]),/Unknown study/)
assert.throws(()=>validateViews('pool',['1','9']),/Unknown view/)
validateViews('pool',['1','8'])
const page={url:()=> 'http://localhost/#pool',locator:()=>({inputValue:()=> 'pool',textContent:()=> '08 · Pool'})}
await assertShot(page,'pool')
await assert.rejects(assertShot(page,'cascade'))
await assert.rejects(assertShot(page,'8'))
console.log('Verified shot labels and rejected invalid requests')
