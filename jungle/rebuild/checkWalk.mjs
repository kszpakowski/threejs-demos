import {world,local} from './stationLayout.js'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {footstep} from './walk.js'
import {deck} from './layout.js'
import {riverWalk,westMargin} from './riverRoute.js'
import {bedField} from './bedField.js'
import {RepeatWrapping} from 'three'

const eye=new Vector3(-8.3,0,0)
for(const direction of [1,-1]){
  for(let i=0;i<800;i++){
    footstep(eye,eye,direction*.1,0)
    if(Math.abs(eye.x)<6){
      assert.ok(Math.abs(eye.z)<=.34)
      assert.equal(eye.y,deck(eye.x)+1.65)
    }
  }
  if(direction===1)assert.equal(eye.x,29.65)
  else assert.ok(eye.x< -23&&westMargin(eye.x,eye.z).distance<=.621)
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

const {west,basin,cave,climb,pools}=riverWalk
const reverse=points=>[...points].reverse()
const crossing=basin.slice(0,3)
const route=[...west,...crossing.slice(0,2),...cave,...reverse(cave),crossing[2],
  ...climb,...pools,...reverse(pools),...reverse(climb),...reverse(crossing),...reverse(west)]
for(const height of [.5,1.65]){
  eye.copy(west[0])
  eye.y+=height
  for(const p of route){
    const d=p.clone().sub(eye).setY(0)
    const n=Math.ceil(d.length()/.08)
    if(!n)continue
    d.divideScalar(n)
    for(let i=0;i<n;i++){
      const before=eye.clone()
      footstep(eye,eye,d.x,d.z,height)
      assert.ok(eye.distanceTo(before)<.12,'Discontinuous walk at '+before.toArray())
      assert.ok(eye.y>=.5)
    }
    assert.ok(Math.hypot(p.x-eye.x,p.z-eye.z)<.001,'Unreachable '+p.toArray())
  }
}
const field=bedField(128)
assert.equal(field.wrapS,RepeatWrapping)
assert.equal(field.wrapT,RepeatWrapping)
console.log('Verified both directions through the river fork, cenote and terraces at both heights and periodic riverbed sampling.')

// Walk across the overlapping corridors, including diagonal approaches to
// shore. A change of nearest segment must not snap the player up a ledge.
for(const path of Object.values(riverWalk))for(const point of path){
  for(let i=0;i<20;i++){
    const angle=i*Math.PI/10
    eye.copy(point)
    eye.y+=1.65
    for(let j=0;j<48;j++){
      const before=eye.clone()
      footstep(eye,eye,.05*Math.cos(angle),.05*Math.sin(angle))
      assert.ok(eye.distanceTo(before)<.11,'Abrupt lateral step at '+before.toArray())
    }
  }
}
console.log('Verified lateral steps at the trail and water boundaries.')
