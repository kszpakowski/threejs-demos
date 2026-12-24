import assert from 'node:assert/strict'
import * as T from 'three'
import {wreck} from '@jungle/three-assets/wreck'
import {canopy} from './wreckForest.js'
import {layers} from './surfaceMaps.js'
import {wingPoint} from '@jungle/three-assets/wreckWing'
import {mount} from './wreckLayout.js'
import {wreckSequence} from './wreckSequence.js'

const plane=mount(new T.Group())
const rig={plane,rotors:[]}
wreck(plane,{add(){}},()=>new T.MeshStandardMaterial(),undefined,false,0,rig)
const load=T.TextureLoader.prototype.load
try{
  T.TextureLoader.prototype.load=()=>new T.Texture()
  for(const name of ['bark','bark-normal','bark-surface'])layers[name]=new T.Texture()
  canopy(plane.parent,rig)
}finally{
  T.TextureLoader.prototype.load=load
}
assert.equal(rig.forks.length,5)
assert.equal(plane.getObjectByName('Airframe vegetation').parent,plane)
const button={dataset:{},closest:()=>({dataset:{}}),setAttribute(){}}
let reduced=false
const sequence=wreckSequence(rig,button,()=>reduced,()=>{})
const origin=plane.position.clone()
assert.equal(rig.rotors.length,2)
for(const rotor of rig.rotors){
  rotor.geometry.computeBoundingBox()
  assert.ok(rotor.geometry.boundingBox.getSize(new T.Vector3()).length()>1)
}
for(const t of [0,20]){
  assert.equal(button.dataset.step,'power')
  sequence.advance(t)
  sequence.update(t+.5,false)
  assert.equal(rig.rotors[0].rotation.z,0)
  sequence.advance(t+1)
  sequence.update(t+2,false)
  assert.ok(rig.rotors.every(r=>r.rotation.z&&r.rotation.y))
  sequence.advance(t+2)
  assert.equal(sequence.update(t+2.4,false),false)
  assert.ok(rig.lever.rotation.x>.5)
  assert.equal(sequence.update(t+2.8,false),true)
  sequence.update(t+8,true)
  assert.ok(plane.position.distanceTo(origin)<.02)
  sequence.update(t+9,false)
  sequence.update(t+10.7,false)
  assert.ok(Math.abs(plane.rotation.z+.32)>.001)
  sequence.update(t+11.8,false)
  assert.ok(plane.position.y<origin.y-1)
  sequence.update(t+14,false)
  assert.equal(button.dataset.step,'down')
  assert.ok(plane.position.y<origin.y-16)
  sequence.reset()
  assert.ok(plane.position.equals(origin))
  assert.equal(rig.lever.rotation.x,0)
}
console.log('Two complete wreck runs passed')

// Fast inputs must not bypass ignition or the exit through the tail.
function sample(hz,quiet=false){
  reduced=quiet
  const run=sequence
  run.advance(0)
  run.advance(0)
  run.advance(0)
  run.update(.1,false)
  assert.ok(Math.abs(rig.rotors[0].rotation.z)<.1)
  assert.equal(Math.abs(rig.rotors[1].rotation.z),0)
  assert.equal(run.update(1,false),true)
  run.update(10,true)
  assert.ok(plane.position.distanceTo(origin)<.02)
  run.update(11,false)
  for(let i=1;i<=3*hz;i++)run.update(11+i/hz,false)
  const pose=()=>[...plane.position,...plane.quaternion,...rig.rotors.flatMap(r=>r.quaternion.toArray())]
  const mid=pose()
  run.update(14,false)
  assert.deepEqual(pose(),mid)
  run.update(17,false)
  const end=pose()
  assert.equal(button.dataset.step,'down')
  run.update(18,false)
  assert.deepEqual(pose(),end)
  run.reset()
  for(const {pivot} of rig.forks)assert.equal(pivot.quaternion.w,1)
  return {mid,end}
}
assert.deepEqual(sample(15),sample(60))
assert.deepEqual(sample(1),sample(60))
sample(30,true)

// Compare both wing surfaces with the installed cradle mesh during release.
reduced=false
for(let i=0;i<3;i++)sequence.advance(0)
sequence.update(1,true)
sequence.update(2,false)
const brace=rig.forks.at(-1).pivot.getObjectByName('Canopy forks and lianas')
const vertices=brace.geometry.attributes.position
const wing=[]
for(let x=1.15;x<5.12;x+=.08)for(let j=0;j<=16;j++){
  for(const side of [-1,1])wing.push(wingPoint(1,x,j/16,side))
}
let gap=Infinity
const vertex=new T.Vector3()
for(let frame=36;frame<=75;frame++){
  sequence.update(2+frame/20,false)
  plane.updateWorldMatrix(true,false)
  brace.updateWorldMatrix(true,false)
  const local=plane.matrixWorld.clone().invert().multiply(brace.matrixWorld)
  // The first tube is the cradle, followed by its vines.
  for(let i=0;i<25*13;i++){
    vertex.fromBufferAttribute(vertices,i).applyMatrix4(local)
    for(const point of wing)gap=Math.min(gap,point.distanceToSquared(vertex))
  }
}
console.log('Sampled wing to cradle gap (m)',Math.sqrt(gap))
assert.ok(gap>.3**2)
