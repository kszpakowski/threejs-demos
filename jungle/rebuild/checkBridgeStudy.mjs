import assert from 'node:assert/strict'
import * as T from 'three'
import {gorge} from './gorge.js'
import {banks} from './banks.js'
import {crossing} from './span.js'
import {layers} from './surfaceMaps.js'

const land=new T.Group()
const load=T.TextureLoader.prototype.load
try{
  T.TextureLoader.prototype.load=()=>new T.Texture()
  for(const name of ['wood','wood-normal','wood-surface','bark','bark-normal','bark-surface'])layers[name]=new T.Texture()
  banks(land)
  gorge(land)
}finally{T.TextureLoader.prototype.load=load}
land.updateMatrixWorld()
const sheet=land.children.find(m=>m.material?.customProgramCacheKey()==='cascade-filaments')
const rocks=land.children.filter(m=>m.isMesh&&m.material.customProgramCacheKey()==='rock')
const eye=new T.Vector3(0,6.3,0)
const ray=new T.Raycaster()
const {position,uv}=sheet.geometry.attributes
// Each sheet resets u at the start of a row. The compact branch
// uses 14 segments across, and the head and tail meet the main run.
const rows=[]
for(let i=position.count-8;i>=0&&uv.getX(i)===.5&&uv.getX(i-7)===0;i-=15)
  rows.unshift(new T.Vector3().fromBufferAttribute(position,i))
assert(rows.length>60)
let exposed=0
for(const [i,p] of rows.entries()){
  assert(Number.isFinite(p.length()))
  if(i)assert(p.distanceTo(rows[i-1])<.25,'Discontinuous branch')
  ray.set(eye,p.clone().sub(eye).normalize())
  ray.far=eye.distanceTo(p)-.015
  if(!ray.intersectObjects(rocks,false).length)exposed++
}
console.log('Upper branch samples clear of rock from 003',exposed,'of',rows.length)
assert(exposed/rows.length>.90,'Rock obscures too much of the upper branch from 003')
// Cross-stream excursion relative to the chord of the middle drop.
// Measuring in metres filters out the apparent bend from a tilted view.
function excursion(points){
  const reach=points.filter(p=>p.y>=2.55&&p.y<=4.65)
  assert(reach.length>10)
  const chord=new T.Line3(reach[0],reach.at(-1)),foot=new T.Vector3()
  const offsets=reach.map(p=>p.x-chord.closestPointToPoint(p,true,foot).x)
  return Math.max(...offsets)-Math.min(...offsets)
}
const main=[]
for(let i=22;i<position.count&&uv.getY(i)<8;i+=45)
  main.push(new T.Vector3().fromBufferAttribute(position,i))
const mainBend=excursion(main),forkBend=excursion(rows)
console.log('Middle drop lateral excursions (m)',{mainBend,forkBend})
assert(mainBend>.35&&forkBend>.18,'Middle channels lost their deflection')
for(const z of [-.71,.71]){
  ray.far=1
  ray.set(new T.Vector3(6,5,z),new T.Vector3(0,-1,0))
  const top=ray.intersectObjects(rocks,false)[0]?.point.y
  console.log('East abutment post seating depth (m)',z,top-4.71)
  assert(top>4.71&&top<4.96,'Post must enter stone below the deck')
}
const bridge=new T.Group()
crossing(bridge)
const litter=bridge.children.find(m=>m.count===217)
assert.equal(litter.geometry.attributes.plankX.count,litter.count)
const anchors=litter.geometry.attributes.plankX
const matrix=new T.Matrix4()
let inside=0
for(let i=0;i<litter.count;i++){
  litter.getMatrixAt(i,matrix)
  const p=new T.Vector3().setFromMatrixPosition(matrix)
  assert(Math.abs(anchors.getX(i)-p.x)<.115)
  if(Math.abs(p.z)<.4)inside++
}
assert(inside>20&&inside<100)
console.log('Litter beyond fastener bands',inside)

// Validate the advancing flow and soft join without changing the paired
// water and gravel vertices used by the upstream terrace.
const {flowClock,streamJoin}=sheet.geometry.attributes
assert.equal(flowClock.count,position.count)
assert.equal(streamJoin.count,position.count)
let resets=0
for(let i=0;i<position.count;i++){
  const t=flowClock.getX(i)
  assert(Number.isFinite(t)&&t>=0)
  assert(streamJoin.getX(i)>=0&&streamJoin.getX(i)<=1)
  if(uv.getX(i)===0&&t===0)resets++
}
assert.equal(resets,4)
assert.equal(streamJoin.getX(position.count-8),0)
const spray=land.children.find(o=>o.isPoints&&o.geometry.attributes.velocity)
assert(spray?.userData.water)
const {velocity,seed}=spray.geometry.attributes
assert(velocity.count>1000&&velocity.count===seed.count)
for(let i=0;i<velocity.count;i++){
  const t=seed.getY(i)
  assert(t>0&&t<.3)
  const d=new T.Vector3().fromBufferAttribute(velocity,i).multiplyScalar(t)
  d.y-=4.905*t*t
  assert(d.length()<1.6,'Droplet escapes the culling margin')
}
console.log('Checked four flow clocks and',velocity.count,'ballistic spray paths')
// Check the whole curled blade against the displayed board triangles,
// including vertices that overhang the seam. Distances are in metres.
const planks=bridge.children.find(m=>m.geometry.attributes.timberPoint)
const board=planks.geometry.attributes
const triangles=new Map()
for(let i=0;i<board.position.count;i+=3){
  if(board.timberPoint.getW(i))continue
  const x=board.plankX.getX(i)
  if(!triangles.has(x))triangles.set(x,[])
  triangles.get(x).push(new T.Triangle().setFromAttributeAndIndices(board.position,i,i+1,i+2))
}
const cast=new T.Ray(new T.Vector3(),new T.Vector3(0,-1,0))
const contact=new T.Vector3(),blade=litter.geometry.attributes.position
let worst=0
for(let i=0;i<litter.count;i++){
  litter.getMatrixAt(i,matrix)
  let min=Infinity
  const faces=triangles.get(anchors.getX(i))
  for(let j=0;j<blade.count;j++){
    cast.origin.fromBufferAttribute(blade,j).applyMatrix4(matrix)
    cast.origin.y+=.08
    for(const {a,b,c} of faces){
      if(cast.intersectTriangle(a,b,c,true,contact))min=Math.min(min,cast.origin.y-.08-contact.y)
    }
  }
  worst=Math.max(worst,Math.abs(min))
  assert(Math.abs(min)<.0006,'Unseated blade '+i+' gap '+min)
}
console.log('Checked',litter.count,'blade contacts, largest absolute gap (mm)',worst*1000)

// Both fitted parts are rigid in the plank frame. Test the actual lower
// washer rim rather than relying on the centre of its hole.
const hardware=bridge.children.filter(m=>m.userData.bridgeHardware)
assert.equal(hardware.length,2)
const washers=hardware.find(m=>m.geometry.type==='LatheGeometry')
const heads=hardware.find(m=>m!==washers)
assert.equal(washers.count,120)
assert.equal(heads.count,120)
let largestGap=-Infinity,deepest=Infinity
const ring=washers.geometry.attributes.position
for(let i=0;i<washers.count;i++){
  washers.getMatrixAt(i,matrix)
  const other=new T.Matrix4()
  heads.getMatrixAt(i,other)
  assert(matrix.equals(other))
  const faces=triangles.get(washers.geometry.attributes.plankX.getX(i))
  let min=Infinity
  for(let j=0;j<ring.count;j++){
    if(ring.getY(j)>0)continue
    cast.origin.fromBufferAttribute(ring,j).applyMatrix4(matrix)
    cast.origin.y+=.04
    for(const {a,b,c} of faces){
      if(cast.intersectTriangle(a,b,c,true,contact))min=Math.min(min,cast.origin.y-.04-contact.y)
    }
  }
  largestGap=Math.max(largestGap,min)
  deepest=Math.min(deepest,min)
  assert(min<.0005,'Unseated washer '+i+' gap '+min)
}
console.log('Washer minimum contact range (mm)',deepest*1000,largestGap*1000)

// The projected footprints must stay disjoint even where an edge is
// hidden by the washer in a straight-down view.
const rim=new T.Matrix4(),point=new T.Vector3()
let closest=Infinity
for(let i=0;i<litter.count;i++){
  litter.getMatrixAt(i,matrix)
  for(let k=0;k<washers.count;k++){
    washers.getMatrixAt(k,rim)
    const x=rim.elements[12],z=rim.elements[14]
    if(Math.hypot(matrix.elements[12]-x,matrix.elements[14]-z)>.2)continue
    for(let j=0;j<blade.count;j++){
      point.fromBufferAttribute(blade,j).applyMatrix4(matrix)
      closest=Math.min(closest,Math.hypot(point.x-x,point.z-z))
    }
  }
}
assert(closest>.03,'Litter crosses a deck fitting')
console.log('Minimum projected blade vertex distance to a fastener axis (mm)',closest*1000)

// The contact map must resolve close passes without fading the open run.
const gaps=sheet.geometry.attributes.bankGap
assert.equal(gaps.count,position.count)
let touching=0,clear=0
for(const d of gaps.array){
  assert(d>=0&&d<=.10501,'Invalid rock clearance')
  if(d<.024)touching++
  if(d>.1)clear++
}
assert(touching>100&&clear>100)
console.log('Water samples within 24 mm of stone and beyond 100 mm',touching,clear)

// Guard the seam beneath the lower lip in the reviewer's oblique view J.
const oblique=new T.PerspectiveCamera(65,510/322,.03,100)
oblique.position.set(4,3.8,-1.7)
oblique.lookAt(2,1.8,-3.3)
oblique.updateMatrixWorld()
for(const y of [243,252,258]){
  ray.far=Infinity
  ray.setFromCamera(new T.Vector2(294/255-1,1-y/161),oblique)
  const hit=ray.intersectObjects(rocks,false)[0]
  assert(hit?.point.y>1.1,'Exposed pool beneath channel return')
}
console.log('Lower bed seam covered from oblique J')
