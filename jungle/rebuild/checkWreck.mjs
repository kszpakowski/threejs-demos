import {spillGeometry} from '@jungle/three-assets/wreckCanopy'
import {headCollision} from './headCollision.js'
import {headView} from './headView.js'
import {motor} from '@jungle/three-assets/wreckWing'
import {strict as assert} from 'node:assert'
import * as T from 'three'
import {terraceWood} from './terraceWood.js'
import {terraceRock} from './terraceRock.js'
import {terraceGround} from './terraceBanks.js'
import {zones} from './cameras.js'
import {flight} from './travel.js'
import {framing} from './viewer.js'
import {wreck} from './wreck.js'
import {cabinOrbit,canopyOrbit,cargoOrbit,lookoutBounds,cargoBounds,airframe,wreckProxy} from './wreckLayout.js'
import {canopy} from './wreckForest.js'
import {layers} from './surfaceMaps.js'
import {actions} from './actions.js'

const group=new T.Group()
terraceWood(group)
terraceRock(group)
wreck(group,actions())
// Build the actual support mesh without fetching the crown atlas in Node.
const forest=new T.Group()
const load=T.TextureLoader.prototype.load
try{
  T.TextureLoader.prototype.load=()=>new T.Texture()
  for(const name of ['bark','bark-normal','bark-surface'])layers[name]=new T.Texture()
  canopy(forest)
}finally{
  T.TextureLoader.prototype.load=load
}
// Check the installed waterfall separately from the standalone catalog mesh.
// Its head must start over the shelf and its lower rows must still hit the
// original deflection and plunge pool at the registered spray coordinates.
let spill
forest.traverse(o=>{if(o.isMesh&&o.material.customProgramCacheKey()==='ravine-spill')spill=o})
assert(spill,'Missing canopy waterfall')
const source=spillGeometry()
const flow=spill.geometry.attributes
const lip=new T.Box3()
for(let i=0;i<flow.position.count;i++){
  const p=new T.Vector3().fromBufferAttribute(flow.position,i)
  if(flow.uv.getY(i)===1)lip.expandByPoint(p)
  if(flow.uv.getY(i)<.5)assert(p.equals(new T.Vector3().fromBufferAttribute(source.attributes.position,i)),
    'The installed fall moved away from its splash emitters')
}
assert(!lip.isEmpty()&&lip.min.z> -42.4&&lip.max.z< -41.7,'Water must emerge over the upper shelf')
source.dispose()
const forks=forest.getObjectByName('Canopy forks and lianas')
group.add(forest)
const proxy=new T.Group()
wreckProxy(proxy)
group.add(proxy)
const plane=group.getObjectByName('Canopy freighter')
const branch=forks.geometry.attributes.position
const vertex=new T.Vector3()
let engineGap=Infinity
for(let i=0;i<branch.count;i++){
  const {x,y,z}=plane.worldToLocal(vertex.fromBufferAttribute(branch,i))
  if(z<motor.front-.08||z>motor.back)continue
  engineGap=Math.min(engineGap,Math.hypot(Math.abs(x)-motor.span,y-motor.y)-motor.radius-.05)
}
console.log('Minimum radial gap at engine casing (m)',engineGap)
assert(engineGap>.02&&Number.isFinite(engineGap))
group.updateMatrixWorld(true)
// OrbitControls may propose a position several metres outside the cabin.
// The correction must preserve the direction and length of the view vector.
const [,cockpitEye,cockpitTarget]=zones.wreck[2]
const target=new T.Vector3(...cockpitTarget)
const offset=new T.Vector3(...cockpitEye).sub(target)
for(let i=0;i<36;i++){
  const delta=offset.clone().applyAxisAngle(new T.Vector3(0,1,0),i*Math.PI/18)
  const aim=target.clone(),eye=aim.clone().add(delta)
  cabinOrbit(eye,aim)
  assert(eye.clone().sub(aim).distanceTo(delta)<1e-8)
  if(i===0)assert(aim.equals(target))
  const p=plane.worldToLocal(eye)
  assert(Math.abs(p.x)<.18&&p.y>.22&&p.y<.75&&p.z> -1.63&&p.z<-.71)
}
// Expand each triangle by the largest clearance of interest plus the
// wide lens corner radius. Index on all axes to skip distant fine detail.
const cells=new Map()
const key=(x,y,z)=>x+128*y+16384*z
const radius=.51
const region=new T.Box3(new T.Vector3(4,7,-37),new T.Vector3(25,18,-17))
const matrix=new T.Matrix4(),bounds=new T.Box3(),face=new T.Triangle()
const outside=lookoutBounds.clone().expandByScalar(.2)
const cargo=cargoBounds.clone().expandByScalar(.2)
const toLocal=plane.matrixWorld.clone().invert()
const worldCargo=cargo.clone().applyMatrix4(plane.matrixWorld)
group.traverse(m=>{
  if(!m.isMesh)return
  const g=m.geometry,p=g.attributes.position
  g.computeBoundingBox()
  for(let k=0;k<(m.isInstancedMesh?m.count:1);k++){
    if(m.isInstancedMesh)m.getMatrixAt(k,matrix)
    else matrix.identity()
    matrix.premultiply(m.matrixWorld)
    if(!bounds.copy(g.boundingBox).applyMatrix4(matrix).intersectsBox(region))continue
    const v=(out,i)=>out.fromBufferAttribute(p,g.index?g.index.getX(i):i).applyMatrix4(matrix)
    for(let i=0;i<(g.index??p).count;i+=3){
      v(face.a,i)
      v(face.b,i+1)
      v(face.c,i+2)
      bounds.setFromPoints([face.a,face.b,face.c])
      if(!bounds.intersectsBox(region))continue
      if(bounds.intersectsBox(outside))assert(!outside.intersectsTriangle(face),'Obstructed lookout')
      if(bounds.intersectsBox(worldCargo)){
        const local=face.clone()
        for(const v of [local.a,local.b,local.c])v.applyMatrix4(toLocal)
        assert(!cargo.intersectsTriangle(local),'Obstructed cargo orbit')
      }
      const low=bounds.min.clone().addScalar(-radius).floor()
      const high=bounds.max.clone().addScalar(radius).floor()
      const entry={tri:face.clone(),bounds:bounds.clone(),label:m.name||m.parent.name+' '+g.type}
      for(let z=low.z;z<=Math.min(-18,high.z);z++){
        for(let y=low.y;y<=high.y;y++)for(let x=low.x;x<=high.x;x++){
          const id=key(x,y,z)
          if(!cells.has(id))cells.set(id,[])
          cells.get(id).push(entry)
        }
      }
    }
  }
})
const c=new T.PerspectiveCamera(60,1,.055,135)
let gap=.3
const near=new T.Vector3()
// Exercise the original lookout sweep through the same limits as dragging.
const orbits=[]
const [,eye,look,fov]=zones.wreck[0]
const focus=new T.Vector3(...look)
const orbitRadius=new T.Vector3(...eye).distanceTo(focus)
for(let i=0;i<6;i++)for(let j=0;j<6;j++){
  const p=new T.Vector3().setFromSphericalCoords(orbitRadius,.72+j*.1534,.985+i*.09).add(focus)
  const aim=focus.clone()
  canopyOrbit(p,aim)
  orbits.push(['Lookout sweep',p.toArray(),aim.toArray(),fov])
}
for(const [i,limit,box] of [[0,canopyOrbit,lookoutBounds],[1,cargoOrbit,cargoBounds]]){
  const [name,eye,look,fov]=zones.wreck[i]
  const saved=new T.Vector3(...eye),target=new T.Vector3(...look)
  limit(saved,target)
  assert.deepEqual(saved.toArray(),eye)
  assert.deepEqual(target.toArray(),look)
  for(const x of [-50,50])for(const y of [-50,50])for(const z of [-50,50]){
    const p=i?airframe(x,y,z):new T.Vector3(x,y,z)
    const aim=p.clone().add(new T.Vector3(1,2,3))
    limit(p,aim)
    assert(aim.clone().sub(p).distanceTo(new T.Vector3(1,2,3))<1e-8)
    assert(box.distanceToPoint(i?plane.worldToLocal(p.clone()):p)<1e-8)
    orbits.push([name+' orbit',p.toArray(),aim.toArray(),fov])
  }
}
// Rejoin from both sides of the tail and from the ridge during a turn.
for(const a of zones.wreck)for(const b of [...zones.wreck,zones.terraces[0]]){
  if(a===b)continue
  c.position.set(...a[1])
  c.fov=a[3]
  const aim=new T.Vector3(...a[2])
  const move=flight(c,aim,null,b)
  const {duration}=move(0)
  for(const t of [.2,.35,.5,.65,.8]){
    move(duration*t)
    if(c.position.z< -17)orbits.push(['Redirect '+a[0]+' to '+b[0],c.position.toArray(),aim.toArray(),c.fov])
  }
}
let closest
for(const a of [...zones.terraces,...zones.wreck,...orbits])for(const b of [...zones.terraces,...zones.wreck]){
  if(orbits.includes(a)&&zones.terraces.includes(b)&&b!==zones.terraces[0])continue
  if(a===b||[a,b].every(s=>zones.terraces.includes(s)))continue
  c.position.set(...a[1])
  c.fov=a[3]
  const move=flight(c,new T.Vector3(...a[2]),null,b)
  const transfer=zones.terraces.includes(a)||zones.terraces.includes(b)
  const cabin=transfer&&[a,b].some(s=>zones.wreck.slice(1).includes(s))
  let length=0
  const previous=c.position.clone()
  for(let ms=0;;ms+=10){
    const {done}=move(ms)
    const step=previous.distanceTo(c.position)
    if(transfer)assert(step<.18,'Excessive camera speed on '+a[0]+' to '+b[0])
    length+=step
    previous.copy(c.position)
    if(cabin)assert(c.position.x<14,'Unexpected detour to the exterior lookout')
    framing(c,null,1920,850)
    c.updateMatrixWorld()
    if(c.position.z< -18){
      const samples=[c.position]
      for(const x of [-1,1])for(const y of [-1,1])samples.push(new T.Vector3(x,y,-1).unproject(c))
      // terraceBank ends at x=18 and z=-32. Extrapolation beyond the mesh
      // would measure an imaginary slope underneath the exterior orbit.
      for(const p of samples){
        if(p.x>=-4&&p.x<=18&&p.z>=-32)gap=Math.min(gap,p.y-terraceGround(p.x,p.z))
      }
      for(const {tri,bounds,label} of cells.get(key(...c.position.toArray().map(Math.floor)))??[]){
        if(bounds.distanceToPoint(c.position)>gap+.19)continue
        for(const p of samples){
          const d=p.distanceTo(tri.closestPointToPoint(p,near))
          if(d<gap){gap=d;closest=[a[0],b[0],label,p.toArray(),a[1]]}
        }
      }
    }
    if(done){
      if(transfer)assert(ms<=3400&&length<42)
      break
    }
  }
}
console.log('Minimum eye and near corner clearance (m)',gap)
assert(gap>.09,JSON.stringify(closest))

// Sweep both sides of each interior with a wide, asymmetric frustum.
const sweep=headCollision()
const limit=(eye,paths,lens)=>sweep(group,eye,paths,lens)
for(const shot of zones.wreck.slice(1)){
  const focus=new T.Vector3(...shot[2])
  c.position.set(...shot[1])
  c.lookAt(focus)
  c.fov=shot[3]
  framing(c,null,1920,850)
  const lens=new T.Box3()
  let clearance=.5
  for(const gain of [0,1,2])for(const z of [-.2,0,.2])for(let i=-22;i<=22;i++){
    const request=new T.Vector3(i*.02,0,z).clampLength(0,.44)
    headView(c,request,limit,shot,()=>{
      lens.setFromPoints([c.position])
      for(const x of [-1,1])for(const y of [-1,1])lens.expandByPoint(new T.Vector3(x,y,-1).unproject(c))
      const nearby=cells.get(key(...c.position.toArray().map(Math.floor)))??[]
      for(const {tri,bounds,label} of nearby){
        if(bounds.distanceToPoint(c.position)>Math.max(.2,clearance))continue
        assert(!lens.intersectsTriangle(tri),shot[0]+' lens intersects '+label)
        clearance=Math.min(clearance,c.position.distanceTo(tri.closestPointToPoint(c.position,near)))
      }
    },undefined,gain)
  }
  assert(clearance>.09)
  console.log(shot[0],'tracked eye clearance lower bound (m)',clearance)
}
