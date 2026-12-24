import {world,local} from './stationLayout.js'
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

// Approach the treads from both edges, cross the sill and reverse out.
const step=world(0,0,-.05).sub(world(0,0,0))
for(const height of [.5,1.65]){
  for(const x of [-.42,.24,.92]){
    eye.copy(world(x,height,2.85))
    for(const direction of [1,-1]){
      for(let i=0;i<126;i++){
        const before=eye.clone()
        footstep(eye,eye,direction*step.x,direction*step.z,height)
        assert.ok(eye.distanceTo(before)<.08)
        const p=local(eye)
        if(p.z<1.48)assert.ok(Math.abs(p.y-height-.72)<1e-6)
        if(Math.abs(p.z)<.25)assert.ok(Math.abs(p.x-.24)<.18)
      }
      assert.ok(direction===1?local(eye).z<-3.4:local(eye).z>2.8)
    }
  }
}
eye.copy(world(1.3,1.65,2.85))
for(let i=0;i<30;i++)footstep(eye,eye,step.x,step.z)
assert.ok(Math.abs(local(eye).x-1.3)<1e-6)
assert.ok(Math.abs(local(eye).z-2.6)<1e-6)
console.log('Verified station stairs, doorway and return at both walking heights.')
