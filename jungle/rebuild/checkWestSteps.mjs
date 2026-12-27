import assert from 'node:assert/strict'
import * as T from 'three'
import {banks} from './banks.js'
import {gorge} from './gorge.js'
import {forest} from './forest.js'
import {descent} from './riverRoute.js'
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
// Keep only individual rocks near the trail. Raycasting every copy in a
// full forest batch for every probe would dominate the test.
const region=new T.Box3(new T.Vector3(-15,-1,9),new T.Vector3(-5,5,13))
const probes=[]
for(const parent of [land,trees])parent.traverse(mesh=>{
  if(!mesh.isMesh||mesh.material.customProgramCacheKey?.()!=='rock')return
  const bounds=new T.Box3().setFromBufferAttribute(mesh.geometry.attributes.position)
  for(let i=0;i<(mesh.isInstancedMesh?mesh.count:1);i++){
    const ref=new T.Mesh(mesh.geometry,mesh.material)
    if(mesh.isInstancedMesh)mesh.getMatrixAt(i,ref.matrix)
    ref.matrixWorld.multiplyMatrices(mesh.matrixWorld,ref.matrix)
    if(bounds.clone().applyMatrix4(ref.matrixWorld).intersectsBox(region))probes.push(ref)
  }
})
assert(probes.length>0,'Missing rock geometry')
const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,2.4)

// Sample a 1.1 m tread through the bend with downward rays from 2.25 m.
// Ignore stones buried in soil. Logs and loose gravel are intentional.
const trail=land.getObjectByName('West descent')
let samples=0
const worst=new Map()
let underwater=0,highestSubmerged=-Infinity
for(let j=0;j<=110;j++){
  const t=.74+.25*j/110,p=descent.getPointAt(t),dir=descent.getTangentAt(t)
  const side=new T.Vector3(-dir.z,0,dir.x).normalize()
  for(let k=-5;k<=5;k++){
    const u=k*.11
    ray.ray.origin.copy(p).addScaledVector(side,u).y+=2.25
    const soil=ray.intersectObject(trail,false)[0]
    assert(soil,'No tread below '+p.toArray())
    const hit=ray.intersectObjects(probes,false)[0]
    samples++
    if(!hit)continue
    // The descent continues below the pool after the walk becomes a swim.
    // Report underwater rock separately from stone breaking the tread.
    if(soil.point.y<0&&hit.point.y<0){
      underwater++
      highestSubmerged=Math.max(highestSubmerged,hit.point.y)
      continue
    }
    const rise=hit.point.y-soil.point.y
    if(rise>(worst.get(hit.object)?.rise??.085))
      worst.set(hit.object,{rise,u,x:hit.point.x,z:hit.point.z})
  }
}
console.log({samples,underwater,highestSubmerged,obstructions:[...worst.values()]})
assert.equal(worst.size,0,'Exposed stone above tread')

// Check actual transformed shrub bases against the graded river bank.
// Roots may extend through a rock into soil, but never start above both.
const ridge=trees.children.find(o=>o.isMesh&&o.geometry.parameters?.width===54&&o.geometry.parameters?.height===22)
const stems=trees.getObjectByName('West shrub stems')
assert(stems.geometry.parameters.radiusTop<=.15,'Oversized terminal node')
const timbers=land.children.find(o=>o.isInstancedMesh&&o.material.customProgramCacheKey()==='step-wood')
assert(ridge&&stems&&timbers,'Missing bank, shrubs or tread timbers')
const matrix=new T.Matrix4(),point=new T.Vector3()
const down=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0))
let bases=0,raised=0,maxBase=-Infinity
for(let i=0;i<stems.count;i++){
  stems.getMatrixAt(i,matrix)
  point.set(0,-.5,0).applyMatrix4(matrix)
  if(point.x< -9.5||point.x> -5||point.z<11||point.z>14||point.y>3)continue
  down.ray.origin.set(point.x,8,point.z)
  const hit=down.intersectObjects([ridge,trail,land.getObjectByName('West hillside'),...probes])[0]
  assert(hit)
  bases++
  const gap=point.y-hit.point.y
  maxBase=Math.max(maxBase,gap)
  if(gap>0)raised++
}
// Sample the lowest vertex at each ring along the actual irregular bark.
const {radialSegments,heightSegments}=timbers.geometry.parameters
const positions=timbers.geometry.attributes.position
let logs=0,bearings=0,maxGap=-Infinity
for(let i=0;i<timbers.count;i++){
  timbers.getMatrixAt(i,matrix)
  point.setFromMatrixPosition(matrix)
  if(point.z<9||point.x< -14||point.x> -6)continue
  logs++
  for(let j=0;j<=heightSegments;j++){
    let bottom=Infinity
    for(let k=0;k<radialSegments;k++){
      point.fromBufferAttribute(positions,j*(radialSegments+1)+k).applyMatrix4(matrix)
      if(point.y>=bottom)continue
      bottom=point.y
      down.ray.origin.set(point.x,8,point.z)
    }
    const hit=down.intersectObject(trail)[0]
    assert(hit)
    maxGap=Math.max(maxGap,bottom-hit.point.y)
    bearings++
  }
}
console.log({bases,raised,maxBase,logs,bearings,maxGap})
assert(bases>0&&raised===0,'Unsupported shrubs')
assert(logs>0&&maxGap<0,'Unsupported riser')

// The packed shoulders overlap the tread on both sides, with an exposed
// strip near the wood. Double-sided terrain must still face up for shadows.
const deposits=land.getObjectByName('West riser soil').geometry
const soilVertices=deposits.attributes.position
let shoulders=0,highest=-Infinity,edgeGap=-Infinity
for(let i=0;i<soilVertices.count;i++){
  point.fromBufferAttribute(soilVertices,i)
  down.ray.origin.set(point.x,8,point.z)
  const ground=down.intersectObject(trail)[0]
  assert(ground)
  const height=point.y-ground.point.y
  const row=Math.floor(i/65)%6
  if(row===0||row===5)edgeGap=Math.max(edgeGap,height)
  highest=Math.max(highest,height)
  if(height>0)shoulders++
}
console.log({shoulders,highest,edgeGap})
assert(edgeGap<=0&&highest<.06&&shoulders>0,'Invalid riser soil overlap')
const westMeshes=[...land.children,...trees.children].filter(m=>m.geometry?.userData.westBlade)
assert(westMeshes.length>=3)
for(const m of westMeshes){
  const pos=m.geometry.attributes.position
  const center=(row)=>new T.Vector3().fromBufferAttribute(pos,11*row+5)
  assert(center(26).length()<.001,'Petiole misses the shrub')
  assert(center(13).y>center(0).y+.15,'Missing leaf arch')
  assert([...pos.array].every(Number.isFinite))
}
console.log('Detailed west blades',westMeshes.reduce((n,m)=>n+m.count,0))
// The trail cull is per instance. Confirm that at least one blade still
// starts at the end of each exposed shrub branch around the bend.
const nodes=[]
trees.traverse(m=>{
  if(!m.isInstancedMesh||m.material.customProgramCacheKey()!=='leaf')return
  for(let i=0;i<m.count;i++){
    m.getMatrixAt(i,matrix)
    point.setFromMatrixPosition(matrix)
    if(point.x>=-14&&point.x<=-4&&point.z>7&&point.z<16)nodes.push(point.clone())
  }
})
let ends=0,bare=0
for(let i=0;i<stems.count;i++){
  stems.getMatrixAt(i,matrix)
  point.set(0,.5,0).applyMatrix4(matrix)
  if(point.x< -13||point.x> -5||point.z<8||point.z>15||point.y>4)continue
  ends++
  if(!nodes.some(p=>p.distanceToSquared(point)<1e-8))bare++
}
console.log({ends,bare})
assert(ends>0&&bare===0,'Shrub tip without a crown')

// A socket can be attached yet pierce an adjacent blade further down.
const leaves=trees.children.filter(o=>o.geometry?.userData.westBlade||
  (o.isInstancedMesh&&o.geometry.parameters?.widthSegments===2&&o.material.customProgramCacheKey()==='leaf'))
const probe=new T.Raycaster()
let tested=0,crossings=0
for(let i=0;i<stems.count;i++){
  stems.getMatrixAt(i,matrix)
  const tip=new T.Vector3(0,.5,0).applyMatrix4(matrix)
  if(tip.x< -9||tip.x> -6||tip.z<11||tip.z>14||tip.y>2.2)continue
  const base=new T.Vector3(0,-.5,0).applyMatrix4(matrix)
  probe.set(base,tip.clone().sub(base).normalize())
  probe.far=base.distanceTo(tip)-.007
  tested++
  if(probe.intersectObjects(leaves,false).length)crossings++
}
console.log({tested,crossings})
assert(tested>0&&crossings===0,'Stem crossing a neighboring blade')
