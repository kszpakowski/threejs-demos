import {strict as assert} from 'node:assert'
import {Box3,Triangle,MeshBasicMaterial,Group,PerspectiveCamera,Vector3,Raycaster} from 'three'
import {flight} from './travel.js'
import {stationHouse} from './stationHouse.js'
import {stationProps} from './stationProps.js'
import {roomOrbits,interiorOrbit,world,stationShots,interiorShots,local,site,roomProxy} from './stationLayout.js'
import {framing} from './viewer.js'
import {stationInterior} from '@jungle/three-assets/stationInterior'

const scene=new Group(),building=site(scene)
const shell=stationHouse(building)
const update=stationProps(building)
roomProxy(building)
const ray=new Raycaster()
let gap=Infinity,head=Infinity
for(const [index,shot] of interiorShots.entries()){
  const exterior=stationShots[index]
  for(const [a,b] of [[shot,exterior],[exterior,shot]]){
    const c=new PerspectiveCamera(a[3],1,.055,135)
    c.position.set(...a[1])
    const target=new Vector3(...a[2])
    const sample=flight(c,target,null,b)
    let last,passed=false
    for(let t=0;t<9000;t+=20){
      const {done}=sample(t)
      c.updateMatrixWorld()
      framing(c,null,1920,850)
      update(local(c.position))
      scene.updateMatrixWorld()
      const points=[c.position.clone()]
      for(const x of [-1,1])for(const y of [-1,1])points.push(new Vector3(x,y,-1).unproject(c))
      for(const [i,p] of points.entries()){
        const v=local(p)
        if(Math.abs(v.z)<.13){
          passed=true
          gap=Math.min(gap,.49-Math.abs(v.x-.24))
          head=Math.min(head,2.92-v.y)
        }
        if(!last||v.z>2.65||v.z<-.3)continue
        ray.ray.origin.copy(last[i])
        ray.ray.direction.subVectors(p,last[i])
        ray.far=ray.ray.direction.length()
        if(ray.far<1e-8)continue
        ray.ray.direction.normalize()
        const hit=ray.intersectObject(building,true)[0]
        assert(!hit,[a[0],b[0],t,i,hit?.object.name,v.toArray()].join(' '))
      }
      last=points
      if(done)break
    }
    assert(passed)
  }
}
assert(gap>.35&&head>.7)
console.log('Door frame minimum side and overhead clearance (m)',gap,head)

// Test the full furniture mesh, including the curved chair back omitted by
// the proxy. The orbit bounds enclose every straight aisle pan.
const room=stationInterior(new Group(),{add(){}},shell,()=>{},{
  roomFinish:()=>new MeshBasicMaterial(),paper:()=>null
})
room.updateMatrixWorld()
const aisle=new Box3()
for(const box of roomOrbits)aisle.union(box)
const clearance=.16
const door=aisle.clone(),middle=aisle.clone(),rear=aisle.clone()
door.min.z=middle.max.z=-.35
door.max.x=.56
middle.min.z=rear.max.z=-2.95
rear.min.x=.14
const corridor=[door,middle,rear]
const swept=corridor.map(box=>box.clone().expandByScalar(clearance))
const tri=new Triangle()
room.traverse(m=>{
  if(!m.isMesh)return
  const g=m.geometry,p=g.attributes.position
  const vertex=(v,i)=>v.fromBufferAttribute(p,g.index?g.index.getX(i):i).applyMatrix4(m.matrixWorld)
  for(let i=0;i<(g.index??p).count;i+=3){
    vertex(tri.a,i)
    vertex(tri.b,i+1)
    vertex(tri.c,i+2)
    if(swept.some(box=>box.intersectsTriangle(tri)))assert.fail(m.name+' in camera aisle at '+tri.a.toArray())
  }
})
for(const [i,shot] of interiorShots.entries()){
  const box=roomOrbits[i]
  for(const x of [-10,10])for(const y of [-10,10])for(const z of [-10,10]){
    const eye=world(x,y,z),aim=eye.clone().add(new Vector3(1,2,3))
    interiorOrbit(eye,aim,shot)
    assert(box.distanceToPoint(local(eye))<1e-8)
    assert(aim.clone().sub(eye).distanceTo(new Vector3(1,2,3))<1e-8)
    for(const end of interiorShots){
      const c=new PerspectiveCamera(shot[3],1,.055,135)
      c.position.copy(eye)
      const sample=flight(c,aim.clone(),null,end)
      for(let ms=0;ms<4000;ms+=20){
        const {done}=sample(ms)
        assert(corridor.some(box=>box.distanceToPoint(local(c.position))<1e-8))
        if(done)break
      }
      assert.deepEqual(c.position.toArray(),end[1])
    }
  }
}
console.log('Verified interior orbit and pan clearance from furniture (m)',clearance)
