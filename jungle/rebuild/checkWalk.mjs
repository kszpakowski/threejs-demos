import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {footstep} from './walk.js'
import {deck} from './layout.js'
import {trailZ} from './stationGround.js'

const eye=new Vector3(-8.3,0,0)
for(const direction of [1,-1]){
  for(let i=0;i<800;i++){
    footstep(eye,eye,direction*.1,0)
    if(Math.abs(eye.x)<6){
      assert.ok(Math.abs(eye.z)<=.34)
      assert.equal(eye.y,deck(eye.x)+1.65)
    }
  }
  assert.equal(eye.x,direction===1?29.65:-21)
  assert.ok(Math.abs(eye.z-direction*trailZ(Math.abs(eye.x)))<=2.21)
}
for(const side of [-1,1]){
  eye.set(0,0,0)
  for(let i=0;i<50;i++)footstep(eye,eye,0,side*.1)
  assert.equal(eye.z,side*.34)
}
console.log('Verified walking surface, bridge rail limits and both trail endpoints.')
