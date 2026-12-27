import {pathY,pathZ} from '@jungle/three-assets/riverTerrain'
import assert from 'node:assert/strict'
import * as T from 'three'
import {headCollision} from './headCollision.js'
import {banks} from './banks.js'
import {gorge} from './gorge.js'
import {forest} from './forest.js'
import {layers} from './surfaceMaps.js'

const load=T.TextureLoader.prototype.load
T.TextureLoader.prototype.load=()=>new T.Texture()
for(const name of ['wood','wood-normal','wood-surface','bark','bark-normal','bark-surface'])layers[name]=new T.Texture()
const land=new T.Group(),trees=new T.Group()
const trails=banks(land)
forest(trees,()=>{},gorge(land),trails)
T.TextureLoader.prototype.load=load
land.updateMatrixWorld()
trees.updateMatrixWorld()

const steps=land.getObjectByName('Station risers')
const {ground}=trails.get(1)
const {radialSegments,heightSegments}=steps.geometry.parameters
const pos=steps.geometry.attributes.position
const matrix=new T.Matrix4(),point=new T.Vector3(),low=new T.Vector3()
let gap=-Infinity,bearings=0
for(let i=0;i<steps.count;i++){
  steps.getMatrixAt(i,matrix)
  for(let j=0;j<=heightSegments;j++){
    low.y=Infinity
    for(let k=0;k<radialSegments;k++){
      point.fromBufferAttribute(pos,j*(radialSegments+1)+k)
      if(j===0||j===heightSegments)assert(Math.abs(Math.abs(point.y)-.5)<.007,'Splintered cap')
      point.applyMatrix4(matrix)
      if(point.y<low.y)low.copy(point)
    }
    gap=Math.max(gap,low.y-ground(low.x,low.z).y)
    bearings++
  }
}
console.log({logs:steps.count,bearings,gap})
assert(steps.count>=19&&gap<0,'Unseated timber')

// Probe the centerline and shoulder either side at walking height.
// Only keep instances that could intersect a ray on the eastern flight.
const candidates=[],box=new T.Box3()
for(const m of [...trees.children,...land.children]){
  if(!m.isInstancedMesh)continue
  if(!m.geometry.boundingBox)m.geometry.computeBoundingBox()
  for(let i=0;i<m.count;i++){
    m.getMatrixAt(i,matrix)
    box.copy(m.geometry.boundingBox).applyMatrix4(matrix)
    if(box.max.x<9||box.min.x>19||box.max.z< -1||box.min.z>5||box.max.y<6||box.min.y>12)continue
    const copy=new T.Mesh(m.geometry,m.material)
    copy.matrixWorld.copy(matrix)
    candidates.push({copy,bounds:box.clone()})
  }
}
const ray=new T.Raycaster()
// Avoid testing all triangles of distant merged meshes at every probe.
const hit=new T.Vector3()
function distance(limit){
  ray.far=limit
  const nearby=[]
  for(const {copy,bounds} of candidates){
    if(bounds.containsPoint(ray.ray.origin)||
       (ray.ray.intersectBox(bounds,hit)&&ray.ray.origin.distanceTo(hit)<=limit))nearby.push(copy)
  }
  return ray.intersectObjects(nearby)[0]?.distance??limit
}
let headroom=Infinity,forward=Infinity,probes=0
for(let i=0;i<=60;i++){
  const d=4.5+.1*i
  // The documented low tree beyond 003 requires crouching.
  const eye=d>9.75?.5:1.65
  for(const shift of [-.23,0,.23]){
    ray.ray.origin.set(5.99+d,pathY(d)+eye,pathZ(d,1)+shift)
    ray.ray.direction.set(0,1,0)
    headroom=Math.min(headroom,distance(3))
    for(const dir of [-1,1]){
      ray.ray.direction.set(dir,dir*.32,pathZ(d+dir,1)-pathZ(d,1)).normalize()
      forward=Math.min(forward,distance(2))
    }
    probes++
  }
}
console.log({probes,headroom,forward})
assert(headroom>.16&&forward>.16,'Foliage enters the walking view')

// Use the same swept head volume as a request to stand during the walk.
const eye=new T.Vector3(17,pathY(11.01)+.5,pathZ(11.01,1))
const lens=new T.Box3().set(eye,eye).expandByScalar(.14)
const rise=headCollision(true)(trees,eye,[new T.Vector3(0,1.15,0)],lens)
console.log({permittedRise:rise*1.15})
assert(rise>0&&rise<1,'Crossing must admit a crouched walker and prevent standing')
