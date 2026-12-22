import {wallSockets,chamberShell,wallPlant,flowstone} from '@jungle/three-assets/chamberGeometry'
import {strict as assert} from 'node:assert'
import * as T from 'three'
import {rootBoulders,rootCollar} from './cenoteStone.js'
import {bedLevel,rootStones,cenoteShots,origin,cenoteDistance} from './cenoteLayout.js'
import {terraceBanks} from './terraceBanks.js'
import {canopy} from './wreckForest.js'
import {layers} from './surfaceMaps.js'
import {highlands} from './highlands.js'
import {crownSprays} from './crowns.js'
import {batch} from '../instances.js'

// The west wall continues behind the calcite apron. Reject leaves that
// touch even one of its triangles, including tips outside the public frame.
let plantSeed=857271764
const sockets=wallSockets(()=> (plantSeed=plantSeed*16807%2147483647)/2147483647,chamberShell().attributes.position)
assert.equal(sockets.length,56)
const curtain=flowstone(),points=curtain.attributes.position
const limit=new T.Box3()
for(let i=0;i<points.count;i++){
  const p=new T.Vector3().fromBufferAttribute(points,i)
  if(p.y<3.5)limit.expandByPoint(p)
}

for(const [i,p] of sockets.entries()){
  const plant=wallPlant(p,i)
  plant.computeBoundingBox()
  const bounds=plant.boundingBox
  assert(bounds.max.y<3.4)
  if(bounds.intersectsBox(limit)){
    const triangle=new T.Triangle()
    for(let k=0;k<curtain.index.count;k+=3){
      triangle.setFromAttributeAndIndices(points,...curtain.index.array.subarray(k,k+3))
      assert(!bounds.intersectsTriangle(triangle),'Plant '+i+' intersects the calcite apron')
    }
  }
  plant.dispose()
}
curtain.dispose()

// Sample actual displaced triangles in chamber coordinates. A central
// overlap plus nearby bearings rules out a single point of contact.
const stones=rootBoulders()
const footing=stones.getObjectByName('Submerged limestone footing')
assert(footing)
stones.updateMatrixWorld()
const ray=new T.Raycaster()
function surface(mesh,x,z,up){
  ray.set(new T.Vector3(x,up?-3:2,z),new T.Vector3(0,up?1:-1,0))
  return ray.intersectObject(mesh,false)[0]?.point.y
}
for(const [x,,z] of rootStones){
  let overlap=Infinity
  for(const [dx,dz] of [[0,0],[.09,0],[-.09,0],[0,.09],[0,-.09]]){
    const low=surface(stones,x+dx,z+dz,true)
    const top=surface(footing,x+dx,z+dz,false)
    const bottom=surface(footing,x+dx,z+dz,true)
    assert(bottom<bedLevel,'Footing must reach the floor at each bearing')
    overlap=Math.min(overlap,top-low)
  }
  assert(overlap>.035,'Unsupported stone at '+[x,z]+', overlap '+overlap)
  console.log('Minimum sampled overlap (m)',x,z,overlap)
}

// Probe the three merged atlas shells independently. Each root crosses
// the upper shoulder above the surface before entering the lower face.
for(const [index,stone] of rootStones.entries()){
  const center=new T.Vector3(...stone)
  for(const turn of [.07,.34,.62,.85]){
    const path=rootCollar(stones,index,turn)
    assert(path.length>20)
    const clearance=point=>{
      const dir=point.clone().sub(center).normalize()
      ray.set(center.clone().addScaledVector(dir,2),dir.negate())
      const hit=ray.intersectObject(stones,false).find(h=>
        Math.floor(h.faceIndex*3*rootStones.length/stones.geometry.index.count)===index)
      assert(hit)
      return center.distanceTo(point)-center.distanceTo(hit.point)
    }
    for(const point of path.slice(0,-9))assert(clearance(point)>-.001,'Buried root shoulder')
    assert(clearance(path.at(-1))<0,'Root tip must enter the stone')
  }
}

// Keep the composition of the square references across future framing edits.
for(const [index,u] of [[0,.61],[2,.32]]){
  const [,eye,look,fov]=cenoteShots[index]
  const camera=new T.PerspectiveCamera(fov,1,.055,135)
  camera.position.set(...eye)
  camera.lookAt(...look)
  camera.updateMatrixWorld()
  const p=new T.Vector3(...origin).project(camera)
  assert(Math.abs((p.x+1)/2-u)<.05)
}

// A turn can bring exterior batches back into the frustum. Check the actual
// terrain, branches and leaf corners, not just the planting coordinates.
const exterior=new T.Group()
const load=T.TextureLoader.prototype.load
try{
  T.TextureLoader.prototype.load=()=>new T.Texture()
  for(const name of ['bark','bark-normal','bark-surface'])layers[name]=new T.Texture()
  terraceBanks(exterior)
  canopy(exterior)
  const sprays=crownSprays(exterior,batch,()=>{})
  let seed=341
  highlands(exterior,sprays,()=>{},()=>new T.Color(),
    ()=> (seed=seed*16807%2147483647)/2147483647)
  sprays.finish()
}finally{
  T.TextureLoader.prototype.load=load
}
exterior.updateMatrixWorld(true)
const instance=new T.Matrix4(),point=new T.Vector3()
exterior.traverse(mesh=>{
  if(!mesh.isMesh)return
  const positions=mesh.geometry.attributes.position
  for(let k=0;k<(mesh.isInstancedMesh?mesh.count:1);k++){
    if(mesh.isInstancedMesh)mesh.getMatrixAt(k,instance)
    for(let i=0;i<positions.count;i++){
      point.fromBufferAttribute(positions,i)
      if(mesh.isInstancedMesh)point.applyMatrix4(instance)
      point.applyMatrix4(mesh.matrixWorld)
      if(point.y>=-2&&point.y<9&&cenoteDistance(point.x,point.z)<10.5)
        assert.fail('Exterior geometry inside cenote clearance at '+point.toArray())
    }
  }
})
