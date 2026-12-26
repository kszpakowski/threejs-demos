import {basin,cave} from './swimChecks.js'
import {plantContact,walker,wake} from './plantContact.js'
import {headCollision} from './headCollision.js'
import {Box3,CylinderGeometry,Group,InstancedMesh,Matrix4,MeshStandardMaterial} from 'three'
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

const {west,climb,pools,wreck}=riverWalk
const reverse=points=>[...points].reverse()
const crossing=basin.slice(0,3)
const route=[...west,...crossing.slice(0,2),...cave,...reverse(cave),crossing[2],
  ...climb,...pools,...wreck,...reverse(wreck),...reverse(pools),...reverse(climb),...reverse(crossing),...reverse(west)]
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

// No horizontal attraction to the old crossing or cave centerlines.
for(const [x,z] of [[-2,6],[4,6],[-14,-24],[-6,-29],[-11,-32]]){
  eye.set(x,.85,z)
  for(let i=0;i<32;i++){
    const dx=.18*Math.sin(i),dz=.18*Math.cos(i)
    const expected=eye.clone().add(new Vector3(dx,0,dz))
    footstep(eye,eye,dx,dz)
    assert.ok(eye.distanceTo(expected)<1e-6)
  }
}
const plants=new Group()
const branches=new InstancedMesh(new CylinderGeometry(1,1,1),new MeshStandardMaterial(),2)
plants.add(branches)
branches.userData.branch=true
branches.setMatrixAt(0,new Matrix4().makeScale(.035,1,.035).setPosition(.35,1,0))
branches.setMatrixAt(1,new Matrix4().makeScale(.13,1,.13).setPosition(1,1,0))
const sweep=headCollision(true)
eye.set(0,1,0)
const pass=x=>sweep(plants,eye,[new Vector3(x,0,0)],new Box3(eye.clone(),eye.clone()))
assert.equal(pass(.6),1)
assert.ok(pass(1.2)<.7)
plantContact(eye,1)
plantContact(eye.setX(.5),1,.05)
assert.equal(walker.value.x,.5)
assert.ok(wake.value.x>0&&wake.value.x<.5)
plantContact(eye,1,1)
assert.ok(Math.abs(wake.value.x-.5)<.001)
plantContact(null)
assert.equal(walker.value.w,0)
console.log('Verified free swimming, passable twigs, solid wood and contact recovery.')
