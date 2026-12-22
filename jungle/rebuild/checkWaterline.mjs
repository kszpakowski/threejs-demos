import {leafDrift,bladeRows,bladeCols,stemVertices} from '@jungle/three-assets/riverWater'
import {poolBed,shelfHeight} from '@jungle/three-assets/chamberGeometry'
import {spillGeometry,spillPool} from '@jungle/three-assets/wreckCanopy'
import {bedLevel} from './cenoteLayout.js'
import { strict as assert } from 'node:assert'
import * as T from 'three'
import { gorge } from './gorge.js'
import { shoreMap,waterGrid,foamParticles } from './waterline.js'

const group=new T.Group()
gorge(group)
const shore=shoreMap(group)
const {width,height,data}=shore.image
const sample=(x,z)=>data[Math.floor((z+9)*height/20)*width+Math.floor((x+10)*width/20)]
assert.equal(sample(0,5),255,'An open part of the pool should have no edge foam')
let contacts=0
for(let x=-5.4;x<-2.9;x+=0.03)for(let z=-1.7;z<1.1;z+=0.03){
  if(sample(x,z)<10)contacts++
}
assert(contacts>100,'Missing waterline in the entrance shallows')
foamParticles(group,{shore:{value:shore}})
const {position}=group.children.at(-1).geometry.attributes
assert(position.count>0)
for(let i=0;i<position.count;i++){
  const d=sample(position.getX(i),position.getZ(i))
  assert(d>=7 && d<=46,'Surface particle outside its launch band')
}
const grid=waterGrid()
assert(grid.index.count/3>100000)
console.log({contacts,particles:position.count,triangles:grid.index.count/3})

// Both drift layouts retain curled edges on either side of the midrib.
for(const full of [false,true]){
  const drift=leafDrift(full)
  const p=drift.attributes.position
  const stride=bladeRows*bladeCols+stemVertices
  assert.equal(p.count,(full?46:10)*stride)
  for(let i=0;i<p.count;i+=stride){
    const row=i+9*bladeCols
    assert(p.getY(row)+p.getY(row+8)>2*p.getY(row+4))
    const start=i+bladeRows*bladeCols
    const foot=new T.Vector3().fromBufferAttribute(p,start-5)
    assert(foot.distanceTo(new T.Vector3().fromBufferAttribute(p,start))<.0012)
  }
  drift.dispose()
}

// Check the physical shelf under the stones and the flat tunnel overlap.
const bed=poolBed().attributes.position
let relief=0
for(let i=0;i<bed.count;i++){
  const x=bed.getX(i),z=bed.getZ(i),y=bed.getY(i)
  assert(Math.abs(y-shelfHeight(x,z))<1e-5)
  if(z>8.9&&x>1&&x<5)assert(Math.abs(y-bedLevel)<1e-5)
  relief=Math.max(relief,y-bedLevel)
}
assert(relief>.3)
const ribbons=spillGeometry().attributes.position
const landing=spillPool().attributes.position
const levels=Array.from(landing.array).filter((_,i)=>i%3===1)
assert(Math.max(...levels)-Math.min(...levels)>.08)
const toes=[]
for(let i=0;i<ribbons.count;i++){
  if(ribbons.getY(i)<-4.25)toes.push(ribbons.getX(i))
}
assert(Math.max(...toes)-Math.min(...toes)>1.4)
