import {strict as assert} from 'node:assert'
import {Group,Vector3,Raycaster,PerspectiveCamera} from 'three'
import {banks} from './banks.js'
import {stationGround,trailZ,elevation} from './stationGround.js'
import {stationHouse} from './stationHouse.js'
import {stationProps} from './stationProps.js'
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
  for(let t=0;t<=1900;t+=10){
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
  for(let t=10;t<=1900;t+=10){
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
