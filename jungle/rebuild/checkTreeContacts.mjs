import {strict as assert} from 'node:assert'
import * as T from 'three'
import {forest} from './forest.js'
import {banks} from './banks.js'
import {gorge} from './gorge.js'
import {layers} from './surfaceMaps.js'

const land=new T.Group(),trees=new T.Group()
const load=T.TextureLoader.prototype.load
try{
  T.TextureLoader.prototype.load=()=>new T.Texture()
  for(const name of ['wood','wood-normal','wood-surface','bark','bark-normal','bark-surface'])layers[name]=new T.Texture()
  const trails=banks(land)
  forest(trees,()=>{},gorge(land),trails)
}finally{
  T.TextureLoader.prototype.load=load
}

// Reconstruct the unpadded joint positions from the actual instance matrices.
// Test the sockets after all planting and walking-clearance exclusions.
const primaries=[],children=[],stems=[]
const mat=new T.Matrix4(),v=new T.Vector3()
for(const mesh of trees.children){
  if(mesh.material?.customProgramCacheKey()==='stem'){
    mesh.material.side=T.BackSide
    stems.push(mesh)
  }
  if(!mesh.userData.branch)continue
  // The seven-ring shrubs grow from soil, not primary tree forks.
  // checkWestSteps measures their buried bases and leaf sockets.
  if(mesh.name==='West shrub stems'){
    assert(mesh.count>0&&mesh.geometry.parameters.radiusTop<=.15)
    continue
  }
  const sides=mesh.geometry.parameters.radialSegments
  if(mesh.geometry.parameters.heightSegments<5)continue
  for(let i=0;i<mesh.count;i++){
    mesh.getMatrixAt(i,mat)
    const radius=v.setFromMatrixColumn(mat,0).length()
    const length=v.setFromMatrixColumn(mat,1).length()
    const end=.5*Math.max(1/1.12,1-.52*radius/length)
    const start=new T.Vector3(0,-end,0).applyMatrix4(mat)
    const tip=new T.Vector3(0,end,0).applyMatrix4(mat)
    if(sides===9)primaries.push({start,tip})
    else children.push(start)
  }
}
assert(primaries.length>2000&&children.length>3000)
const loose=children.filter(base=>!primaries.some(p=>base.distanceToSquared(p.tip)<1e-8))
assert.equal(loose.length,0,'Detached secondary branches')
const nearby=primaries.filter(({start:p})=>Math.abs(p.x)<22&&Math.abs(p.z)<8)
const ray=new T.Raycaster()
ray.far=.52
const missing=nearby.filter(({start})=>{
  ray.set(start,v.set(.71,.03,.69).normalize())
  return !ray.intersectObjects(stems,false).length
})
console.log('Children, approach forks and unseated roots',children.length,nearby.length,missing.length,missing.slice(0,2))
assert(nearby.length>100)
assert.equal(missing.length,0,'Approach limb without a supporting trunk')

// Exercise both outcomes of a curved fork clearance decision. A rejected
// fork must advance the same tint sequence without installing its sprays.
const {fork}=await import('./crowns.js')
function testFork(accept){
  const sockets=[]
  let colors=0
  fork({sweep:()=>true,acceptSweep:g=>{
    assert.equal(g.attributes.branchRadius.count,g.attributes.position.count)
    assert(g.attributes.position.array.every(Number.isFinite))
    return accept
  }},(_,x,y,z)=>sockets.push(new T.Vector3(x,y,z)),0x615448,()=>colors++,
    new T.Vector3(-9,9,1),.7,1.02,2.4,.28)
  return {sockets,colors}
}
const rejected=testFork(false),kept=testFork(true)
assert.equal(rejected.sockets.length,0)
assert.equal(rejected.colors,kept.colors)
assert(kept.sockets.length>=2)
assert.equal(kept.sockets.length,kept.colors)
let nearest=Infinity
for(const mesh of trees.children){
  if(!mesh.userData.crownShoot)continue
  const p=mesh.geometry.attributes.position
  for(let i=0;i<mesh.count;i++){
    mesh.getMatrixAt(i,mat)
    v.setFromMatrixPosition(mat)
    if(v.x< -2||v.x>4||v.z< -7||v.z> -2.6)continue
    for(let j=0;j<p.count;j++){
      v.fromBufferAttribute(p,j).applyMatrix4(mat)
      const h=v.y-2.52
      if(h<2.4||h>8.39)continue
      nearest=Math.min(nearest,Math.hypot(v.x-1.32-.33*(h/8.39)**2,v.z+4.32))
    }
  }
}
console.log('Nearest modeled north-bank blade vertex to palm axis (m)',nearest)
assert(nearest>=.29&&Number.isFinite(nearest))
