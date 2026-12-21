import {strict as assert} from 'node:assert'
import {Vector3} from 'three'
import {trunkGeometry} from './trunkGeometry.js'

// A straight test axis isolates changes to the cross section.
for(const near of [false,true])for(let i=0;i<6;i++){
  const g=trunkGeometry(i,()=>[0,0],near)
  for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite))
  const {position,normal}=g.attributes
  const {radialSegments:sides,heightSegments:rows}=g.parameters
  const first=new Vector3(),last=new Vector3()
  for(let j=0;j<=rows;j++){
    const k=j*(sides+1)
    for(const a of [position,normal]){
      first.fromBufferAttribute(a,k)
      last.fromBufferAttribute(a,k+sides)
      assert(first.distanceTo(last)<1e-5,'Open trunk seam')
    }
    const radii=Array.from({length:sides},(_,s)=>Math.hypot(position.getX(k+s),position.getZ(k+s)))
    assert(Math.min(...radii)>0.2)
    assert(Math.max(...radii)-Math.min(...radii)>(j===rows?0.46:0.03))
  }
}
console.log('Verified closed seams and noncircular profiles on all twelve trunk meshes.')
