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
