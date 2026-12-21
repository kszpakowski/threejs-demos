import {strict as assert} from 'node:assert'
import {frameLoop,refreshSchedule} from './frameLoop.js'

const queue=new Map(),history=[]
let serial=0,pose=0
globalThis.requestAnimationFrame=cb=>{queue.set(++serial,cb);return serial}
globalThis.cancelAnimationFrame=id=>queue.delete(id)
const loop=frameLoop((now,dt,dirty,playing)=>history.push({pose,dt,dirty,playing}))
function next(now){
  assert.equal(queue.size,1)
  const [callback]=queue.values()
  queue.clear()
  callback(now)
}
function drag(){
  for(let i=0;i<60;i++){
    pose++
    loop.invalidate()
  }
}
drag()
assert.equal(history.length,0)
next(100)
assert.deepEqual(history.pop(),{pose:60,dt:0,dirty:true,playing:false})
assert.equal(queue.size,0)
loop.playback(true)
drag()
next(120)
assert.deepEqual(history.pop(),{pose:120,dt:0,dirty:true,playing:true})
next(136)
assert.deepEqual(history.pop(),{pose:120,dt:0.016,dirty:false,playing:true})
drag()
loop.playback(false)
next(152)
assert.deepEqual(history.pop(),{pose:180,dt:0,dirty:true,playing:false})
assert.equal(queue.size,0)
drag()
loop.select()
assert.equal(history.length,1)
assert.equal(history.pop().pose,240)
assert.equal(queue.size,0)
loop.playback(true)
next(168)
loop.playback(false)
assert.equal(queue.size,0)
console.log('Verified input coalescing, latest pose, pause, final drag and still captures.')

import {suspension} from './suspension.js'
const bridge=suspension(),reference=suspension()
bridge.cross()
reference.cross()
loop.playback(true)
next(1000)
let elapsed=0
for(let now=1200;now<=19000;now+=200){
  next(now)
  elapsed+=history.pop().dt
  assert(Math.abs(elapsed-(now-1000)/1000)<1e-10)
  bridge.update(elapsed,30)
  reference.update(elapsed)
  assert.deepEqual(bridge.state,reference.state)
}
bridge.update(1e6,30)
assert(bridge.state.every(v=>Number.isFinite(v)&&Math.abs(v)<0.24))
loop.playback(false)
loop.playback(true)
next(24000)
assert.equal(history.pop().dt,0)
next(24200)
assert.equal(history.pop().dt,0.2)
loop.resetClock()
next(27000)
assert.equal(history.pop().dt,0)
loop.playback(false)
console.log('Verified 5 FPS scene clock, loaded suspension, long stall and clock resets.')

const touch=refreshSchedule(6)
assert(touch(0,true,false,true).shadows)
assert(!touch(0.1,true,false,true).reflection)
assert(touch(0.12,true,true,true).reflection)
assert(!touch(0.18,true,false,true).shadows)
assert(touch(0.34,true,false,true).shadows)

for(const fps of [30,60,120]){
  let time=0,mirrors=0,lights=0
  const schedule=refreshSchedule()
  const run=frameLoop((now,dt,dirty,playing)=>{
    time+=dt
    const pass=schedule(time,playing,dirty,true)
    if(pass.reflection)mirrors++
    if(pass.lighting)lights++
  })
  run.playback(true)
  for(let i=0;i<60*fps;i++)next(i*1000/fps)
  run.playback(false)
  assert.equal(mirrors,720)
  assert.equal(lights,360)
  console.log({fps,mirrors,lights})
}
const schedule=refreshSchedule()
schedule(0,true,false,true)
assert.deepEqual(schedule(0.02,true,true,true),{reflection:true,lighting:true,shadows:false})
assert.equal(schedule(1/12,true,false,true).reflection,true)
assert.deepEqual(schedule(0.1,false,true,false),{reflection:false,lighting:true,shadows:false})
assert.equal(schedule(0.1,false,true,true).reflection,true)
