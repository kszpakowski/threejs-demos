import {trailSteps} from '@jungle/three-assets/steps'
import {strict as assert} from 'node:assert'
import {stationForest} from './stationForest.js'
import {stationOrbit} from './stationLayout.js'
import {TextureLoader,Texture,Matrix4,Triangle,Box3,CylinderGeometry,CatmullRomCurve3,Group,Vector3,Raycaster,PerspectiveCamera} from 'three'
import {banks} from './banks.js'
import {stationGround,trailZ,elevation} from './stationGround.js'
import {stationHouse} from './stationHouse.js'
import {stationProps,conduit} from './stationProps.js'
import {stationShots,site,world,supports} from './stationLayout.js'
import {flight} from './travel.js'
import {shots} from './cameras.js'

const scene=new Group(),east=banks(scene).get(1)
const mesh=stationGround(scene,east)
const p=mesh.geometry.attributes.position
east.edge.forEach((v,i)=>assert.deepEqual(new Vector3().fromBufferAttribute(p,i),v))
const group=site(scene)
const shell=stationHouse(group)
stationProps(group)
scene.updateMatrixWorld()
const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0))
function height(mesh,x,z){
  ray.ray.origin.set(x,25,z)
  const hit=ray.intersectObject(mesh,false)[0]
  assert(hit,'Missing surface at '+[x,z])
  return hit.point.y
}
const start=east.edge[44].x
let previous=east.edge[44].y
for(let x=start+.02;x<=29.7;x+=.05){
  const y=height(mesh,x,trailZ(x))
  assert(Math.abs(previous-y)<.065,'Break in path')
  previous=y
}
for(const x of supports)for(const z of [-4.9,-2.5,-.1,1.34]){
  const base=world(x,-.31,z)
  const ground=height(mesh,base.x,base.z)
  assert(ground>base.y && ground<base.y+.715,'Footing outside terrain')
}
for(const [z,y] of [[2.274,.24],[1.959,.48],[1.644,.72]]){
  const pt=world(.24,y,z)
  assert(Math.abs(height(shell,pt.x,pt.z)-pt.y)<.005)
}
for(const shot of stationShots)for(const [a,b] of [[shots[4],shot],[shot,shots[4]]]){
  const camera=new PerspectiveCamera(a[3])
  camera.position.set(...a[1])
  const target=new Vector3(...a[2])
  const move=flight(camera,target,null,b)
  for(let t=0;t<=4000;t+=10){
    move(t)
    const {x,y,z}=camera.position
    if(x>=23)assert(y>elevation(x,z)+0.4,'Camera below trail')
  }
}
console.log('Verified 89 seam vertices, approach grade, 16 foundations, three treads and bidirectional camera clearance above the terrain.')

// A flight may clear the terrain and still pass through a post or roof.
for(const a of [shots[4],...stationShots])for(const b of [shots[4],...stationShots]){
  if(a===b)continue
  const camera=new PerspectiveCamera(a[3])
  camera.position.set(...a[1])
  const target=new Vector3(...a[2])
  const move=flight(camera,target,null,b)
  for(let t=10;t<=4000;t+=10){
    ray.ray.origin.copy(camera.position)
    const {done}=move(t)
    ray.ray.direction.subVectors(camera.position,ray.ray.origin)
    ray.far=ray.ray.direction.length()
    ray.ray.direction.normalize()
    if(camera.position.x>23){
      const hit=ray.intersectObject(group,true)[0]
      assert(!hit,a[0]+' to '+b[0]+' intersects '+hit?.object.name)
    }
    if(done)break
  }
}
console.log('Verified camera paths against the station shell and equipment.')

// Use the production placement seed without loading browser textures.
const forest=new Group(),load=TextureLoader.prototype.load
try{
  TextureLoader.prototype.load=()=>new Texture()
  stationForest(forest,()=>{},mesh.material)
}finally{
  TextureLoader.prototype.load=load
}
const obstacles=[]
for(const m of forest.children){
  if(!m.isInstancedMesh)continue
  const g=m.geometry
  g.computeBoundingBox()
  for(let i=0;i<m.count;i++){
    const matrix=new Matrix4()
    m.getMatrixAt(i,matrix)
    const bounds=g.boundingBox.clone().applyMatrix4(matrix)
    if(bounds.max.y<11.8||bounds.min.y>15||bounds.min.x>31||bounds.max.x<21)continue
    obstacles.push({bounds,g,matrix})
  }
}
// A sphere around the eye includes the wide near-plane corners.
const closest=new Vector3()
let gap=.4
for(const shot of stationShots)for(const x of [-50,50])for(const y of [-50,50])for(const z of [-50,50]){
  const eye=new Vector3(x,y,z),aim=eye.clone().add(new Vector3(1,2,3))
  stationOrbit(eye,aim,shot)
  assert(aim.clone().sub(eye).distanceTo(new Vector3(1,2,3))<1e-10)
  for(const end of stationShots){
    const c=new PerspectiveCamera(shot[3])
    c.position.copy(eye)
    const sample=flight(c,aim.clone(),null,end)
    for(let ms=0;ms<4000;ms+=10){
      const {done}=sample(ms)
      for(const item of obstacles){
        if(item.bounds.distanceToPoint(c.position)>=gap)continue
        if(!item.triangles){
          const {g,matrix}=item,p=g.attributes.position
          const v=i=>new Vector3().fromBufferAttribute(p,g.index?g.index.getX(i):i).applyMatrix4(matrix)
          item.triangles=[]
          for(let i=0;i<(g.index??p).count;i+=3)item.triangles.push(new Triangle(v(i),v(i+1),v(i+2)))
        }
        for(const tri of item.triangles){
          gap=Math.min(gap,tri.closestPointToPoint(c.position,closest).distanceTo(c.position))
          assert(gap>.16,[shot[0],end[0],c.position.toArray(),gap].join(' '))
        }
      }
      if(done)break
    }
  }
}
console.log('Station forest eye clearance (m, capped at 0.4)',gap)

// A clear camera path alone does not ensure a readable facade. Test the
// projected landmarks against the porch posts and braces in the final shell.
for(const [name,eye,target,fov,id] of stationShots){
  const camera=new PerspectiveCamera(fov,1,.05,100)
  camera.position.set(...eye)
  camera.lookAt(...target)
  camera.updateMatrixWorld()
  const landmarks=[
    ['knob',.668,1.79,.18],
    ['cable',1.22,2.38,.21],
    ['trunk handle',-1.72,1.16,.87]
  ]
  if(id==='station-c')landmarks.push(['trunk side',-1.02,1.14,.47])
  for(const [label,x,y,z] of landmarks){
    const point=world(x,y,z),screen=point.clone().project(camera)
    assert(Math.max(Math.abs(screen.x),Math.abs(screen.y),Math.abs(screen.z))<1,
      name+' crops '+label+' at '+screen.toArray())
    ray.ray.origin.copy(camera.position)
    ray.ray.direction.subVectors(point,camera.position)
    ray.far=ray.ray.direction.length()
    ray.ray.direction.normalize()
    assert(!ray.intersectObject(shell,false).length,name+' shell obscures '+label)
  }
}
console.log('Verified station sightlines in the square reference frames.')

// Sample the tube centre lines at finer spacing than their rendered rings.
const runs=[-1,0,1].map(i=>new CatmullRomCurve3(conduit(i).map(p=>new Vector3(...p))).getSpacedPoints(256))
let clearance=Infinity
for(let i=1;i<runs.length;i++)for(const a of runs[i-1])for(const b of runs[i])
  clearance=Math.min(clearance,a.distanceTo(b)-.044)
assert(clearance>.015,'Mast conduits overlap or pinch')
console.log('Minimum sampled conduit gap (mm)',(clearance*1000).toFixed(1))

// Side-wall blades must turn about their own axle when the door slams.
const {position,normal}=shell.geometry.attributes
const rest=position.clone(),normals=normal.clone()
const v=new Vector3(),u=new Vector3()
for(const strength of [-1,1]){
  shell.userData.rattle(strength)
  const moving=new Set()
  for(let i=0;i<position.count;i++){
    v.fromBufferAttribute(rest,i)
    const offset=u.fromBufferAttribute(position,i).distanceTo(v)
    assert(offset<.022,'Louvre left its frame')
    if(offset>.002)moving.add(v.z>-1?'front':v.x<0?'left':'right')
  }
  assert.equal(moving.size,3)
}
shell.userData.rattle(0)
assert.deepEqual(position.array,rest.array)
assert.deepEqual(normal.array,normals.array)
console.log('Verified louvre travel and exact reset on all three walls.')

// Check actual merged leaf vertices from the side, including the curled tips.
const fixtures=group.getObjectByName('Station fixtures').geometry.attributes.position
let lidSamples=0
for(let i=0;i<fixtures.count;i++){
  v.fromBufferAttribute(fixtures,i)
  if(v.y<=1.501||v.y>1.53||v.x< -3||v.x>-.4||v.z<.1||v.z>.9)continue
  assert(Math.abs(v.x+1.72)<=.675 && Math.abs(v.z-.473)<=.36,'Leaf outside trunk lid')
  lidSamples++
}
assert(lidSamples>0,'Missing trunk leaves')

// Both retaining pegs of each sleeper must cross the actual terrain.
ray.ray.direction.set(0,-1,0)
ray.far=Infinity
const risers=trailSteps({trailZ,elevation,post:()=>{}})
const positions=risers.timber.attributes.position
const pegVertices=new CylinderGeometry(.036,.042,.32,9).attributes.position.count
const stride=positions.count/4
let minBurial=Infinity
for(let step=0;step<4;step++)for(let side=0;side<2;side++){
  const center=new Vector3()
  const offset=(step+1)*stride-(side+1)*pegVertices
  const points=Array.from({length:pegVertices},(_,j)=>new Vector3().fromBufferAttribute(positions,offset+j))
  const bounds=new Box3().setFromPoints(points)
  bounds.getCenter(center)
  const soil=height(mesh,center.x,center.z)
  const burial=soil-bounds.min.y
  minBurial=Math.min(minBurial,burial)
  assert(burial>.02,'Retaining peg above trail at '+center.toArray())
}
console.log('Minimum peg burial (m)',minBurial)
