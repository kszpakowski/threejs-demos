import assert from 'node:assert/strict'
import * as T from 'three'
import {catalogPlants} from './catalogPlants.js'

// Sample the backstay from span.js, including the full width of every
// transparent leaf card. Sweep the range of bank heights at the seven bases.
const group=new T.Group()
catalogPlants(group,{get:()=>({ground:(x,z)=>new T.Vector3(x,5.27,z),stamp(){}})})
assert.equal(group.children.length,7)
for(const plant of group.children){
  const dir=Math.sign(plant.position.x),side=Math.sign(plant.position.z)
  const path=new T.CatmullRomCurve3([[6.058,6.14,0.857],[6.27,5.99,0.84],[7.19,5.13,1.25]]
    .map(([x,y,z])=>new T.Vector3(dir*x,y,side*z)))
  const points=path.getSpacedPoints(90)
  const tri=new T.Triangle(),q=new T.Vector3()
  let minimum=Infinity
  for(let j=0;j<=5;j++){
    plant.position.y=5.20+0.035*j
    plant.updateMatrixWorld()
    for(const mesh of plant.children){
      const {attributes:{position},index}=mesh.geometry
      for(let i=0;i<index.count;i+=3){
        tri.setFromAttributeAndIndices(position,index.getX(i),index.getX(i+1),index.getX(i+2))
        for(const a of [tri.a,tri.b,tri.c])a.applyMatrix4(mesh.matrixWorld)
        for(const v of points)minimum=Math.min(minimum,tri.closestPointToPoint(v,q).distanceTo(v))
      }
    }
  }
  // 14 mm rope radius plus allowance for spacing of the test samples.
  console.log(plant.name,'minimum sampled distance to backstay axis',minimum)
  assert(minimum>0.045)
}
