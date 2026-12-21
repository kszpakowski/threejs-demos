import {strict as assert} from 'node:assert'
import {suspension} from './suspension.js'
import {hanger,postHitch} from './lashings.js'

const bridge=suspension(),empty=suspension()
bridge.cross()
let peak=0,roll=0
for(let n=1;n<=120*18;n++){
  const t=n/120
  bridge.update(t)
  empty.update(t)
  const s=bridge.state
  assert(s.every(v=>Number.isFinite(v)&&Math.abs(v)<0.24))
  assert(s.slice(0,4).every(v=>v===0)&&s.slice(-4).every(v=>v===0))
  peak=Math.max(peak,empty.state[40]-s[40])
  roll=Math.max(roll,Math.abs(s[40]-s[41]))
  if(n===516){
    const repeat=suspension()
    repeat.cross()
    repeat.update(t)
    assert.deepEqual(s,repeat.state)
    assert(empty.state[40]-s[40]>0.08)
  }
}
assert(peak>0.1&&peak<0.2&&roll>0.001)
assert(bridge.state.every((v,i)=>Math.abs(v-empty.state[i])<0.001))
bridge.reset()
assert(bridge.state.every(v=>v===0))
bridge.update(1)
empty.reset()
empty.update(1)
assert.deepEqual(bridge.state,empty.state)
for(const side of [-1,1]){
  for(const x of [-6,6])for(const h of [0.46,0.98]){
    const path=postHitch(x,side,h,()=>0.5)
    assert(Math.abs(path[0][1]-(5.2+h))<1e-6)
    assert(path.every(p=>Math.hypot(p[0]-x,p[2]-side*0.71)>0.128))
  }
  for(const x of [-5.4,0,5.4]){
    const path=hanger(x,side,()=>0.5)
    assert(path.flat().every(Number.isFinite))
  }
}
console.log({peak,roll})

// Extreme board offsets, widths and camber must not leave the return floating.
for(const side of [-1,1])for(const end of [0.69,0.76,0.83]){
  for(const top of [4.634,4.666]){
    const path=hanger(0,side,()=>0.5,{end,top})
    const [x,y,z]=path[7]
    assert(Math.abs(x)<1e-6)
    assert(Math.abs(y-top+0.041)<1e-6)
    assert(Math.abs(side*z-end-0.0105)<0.001)
    assert(Math.abs(path[9][1]-top-0.0105)<0.002)
  }
}
