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
import {cabinOrbit} from './wreckLayout.js'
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
const forks=forest.getObjectByName('Canopy forks and lianas')
group.add(forks)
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
group.traverse(m=>{
  if(!m.isMesh)return
  const g=m.geometry,p=g.attributes.position
  const v=i=>new T.Vector3().fromBufferAttribute(p,g.index?g.index.getX(i):i).applyMatrix4(m.matrixWorld)
  for(let i=0;i<(g.index??p).count;i+=3){
    const tri=new T.Triangle(v(i),v(i+1),v(i+2))
    const bounds=new T.Box3().setFromPoints([tri.a,tri.b,tri.c])
    const low=bounds.min.clone().addScalar(-radius).floor()
    const high=bounds.max.clone().addScalar(radius).floor()
    const entry={tri,bounds}
    for(let z=low.z;z<=Math.min(-18,high.z);z++){
      for(let y=low.y;y<=high.y;y++)for(let x=low.x;x<=high.x;x++){
        const id=key(x,y,z)
        if(!cells.has(id))cells.set(id,[])
        cells.get(id).push(entry)
      }
    }
  }
})
const c=new T.PerspectiveCamera(60,1,.055,135)
let gap=.3
const near=new T.Vector3()
const [,eye,look,fov]=zones.wreck[0]
const aim=new T.Vector3(...look)
const orbitRadius=new T.Vector3(...eye).distanceTo(aim)
const orbits=[]
for(let i=0;i<6;i++)for(let j=0;j<6;j++){
  const position=new T.Vector3().setFromSphericalCoords(orbitRadius,.72+j*.1534,.985+i*.09).add(aim)
  orbits.push(['Wreck orbit '+i+'-'+j,position.toArray(),look,fov])
}
for(const a of [...zones.terraces,...zones.wreck,...orbits])for(const b of [...zones.terraces,...zones.wreck]){
  if(orbits.includes(a)&&b!==zones.terraces[0])continue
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
      for(const {tri,bounds} of cells.get(key(...c.position.toArray().map(Math.floor)))??[]){
        if(bounds.distanceToPoint(c.position)>gap+.19)continue
        for(const p of samples)gap=Math.min(gap,p.distanceTo(tri.closestPointToPoint(p,near)))
      }
    }
    if(done){
      if(transfer)assert(ms<=3400&&length<42)
      break
    }
  }
}
console.log('Minimum eye and near corner clearance (m)',gap)
assert(gap>.09)
