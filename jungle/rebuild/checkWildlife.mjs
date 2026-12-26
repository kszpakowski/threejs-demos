import {riverWalk} from './riverRoute.js'
import {strict as assert} from 'node:assert'
import {Group,Matrix4,Vector3,Ray,Box3} from 'three'
import {fish,swim} from './shoal.js'
import {butterflies} from './butterflies.js'
import {limbGeometry} from './limbs.js'

for(const primary of [true,false]){
  const g=limbGeometry(primary)
  const {position:p,normal:n}=g.attributes
  assert(p.array.every(Number.isFinite)&&n.array.every(Number.isFinite))
  const {heightSegments:h,radialSegments:r}=g.parameters
  const diameter=j=>{
    let total=0
    for(let i=0;i<r;i++){
      const k=j*(r+1)+i
      total+=Math.hypot(p.getX(k+1)-p.getX(k),p.getZ(k+1)-p.getZ(k))
    }
    return total/Math.PI
  }
  for(let i=0;i<h;i++)assert(diameter(i)/diameter(i+1)>0.76)
}
const group=new Group()
const flutter=butterflies(group)
const [wings,body]=group.children
const original=fish.slice(),poses=wings.instanceMatrix.array.slice()
const m=new Matrix4(),b=new Matrix4()
let separation=Infinity
for(let step=1;step<3600;step++){
  const t=step/30
  flutter(t)
  swim(t)
  for(let i=0;i<body.count;i++){
    body.getMatrixAt(i,b)
    for(const j of [2*i,2*i+1]){
      wings.getMatrixAt(j,m)
      assert(m.elements.every(Number.isFinite))
      assert.deepEqual(m.elements.slice(12),b.elements.slice(12))
    }
  }
  for(let i=0;i<fish.length;i+=4){
    const x=fish[i],z=fish[i+1],depth=fish[i+3]
    assert(Math.abs(x)<2.2&&z>3.3&&z<6.85&&depth>0.15&&depth<0.25)
    for(let k=0;k<i;k+=4)separation=Math.min(separation,Math.hypot(x-fish[k],z-fish[k+1]))
  }
}
assert.notDeepEqual(fish,original)
assert.notDeepEqual(wings.instanceMatrix.array,poses)
flutter(0)
swim(0)
assert.deepEqual(fish,original)
assert.deepEqual(wings.instanceMatrix.array,poses)
console.log('Verified branch taper, wing hinges, swimming bounds and reset.',{separation})

// Broad phase around each thorax, then test both sets of triangle edges.
const {position}=wings.geometry.attributes
const indices=wings.geometry.index.array
const vertices=Array.from({length:position.count},(_,i)=>new Vector3().fromBufferAttribute(position,i))
const radius=Math.max(...vertices.map(v=>v.length()))
const ray=new Ray(),hit=new Vector3()
function pierces(a,b){
  for(let i=0;i<3;i++){
    ray.origin.copy(a[i])
    const length=ray.direction.subVectors(a[(i+1)%3],a[i]).length()
    if(!length)continue
    ray.direction.normalize()
    if(ray.intersectTriangle(...b,false,hit)
      &&hit.distanceTo(ray.origin)<=length)return true
  }
  return false
}
function triangles(i){
  wings.getMatrixAt(i,m)
  const points=vertices.map(v=>v.clone().applyMatrix4(m)),faces=[]
  for(let j=0;j<indices.length;j+=3){
    const tri=[points[indices[j]],points[indices[j+1]],points[indices[j+2]]]
    faces.push({tri,box:new Box3().setFromPoints(tri)})
  }
  return faces
}
const centers=Array.from({length:body.count},()=>new Vector3()),radii=[]
// Include both stances and the entire near-plane margin along the new
// route. A swept sphere around each thorax bounds either wing at any beat.
const corridor=[]
for(const path of Object.values(riverWalk)){
  for(let i=1;i<path.length;i++){
    const box=new Box3().setFromPoints([path[i-1],path[i]])
    box.min.y=Math.max(.52,box.min.y+.5)
    box.max.y+=1.65
    corridor.push(box.expandByScalar(.14))
  }
}
let clearance=Infinity
function collision(t){
  flutter(t)
  for(let i=0;i<body.count;i++){
    body.getMatrixAt(i,b)
    centers[i].setFromMatrixPosition(b)
    radii[i]=b.getMaxScaleOnAxis()*radius+1e-6
    for(const box of corridor){
      clearance=Math.min(clearance,box.distanceToPoint(centers[i])-radii[i])
    }
    for(let j=0;j<i;j++){
      if(centers[i].distanceTo(centers[j])>radii[i]+radii[j])continue
      for(const left of [2*i,2*i+1])for(const right of [2*j,2*j+1]){
        const second=triangles(right)
        for(const a of triangles(left))for(const b of second){
          if(a.box.intersectsBox(b.box)&&(pierces(a.tri,b.tri)||pierces(b.tri,a.tri)))
            return {t,i,j,point:hit.toArray()}
        }
      }
    }
  }
  return null
}
assert.equal(collision(65.77),null)
for(let sample=0;sample<=14400;sample++)assert.equal(collision(sample/120),null)
console.log('Verified disjoint butterfly wings over 120 seconds at 120 Hz.')
assert.ok(clearance>0,'Butterfly enters walking camera volume')
console.log('Minimum wing clearance from the walking corridor (m)',clearance)
