import {strict as assert} from 'node:assert'
import {Group,PerspectiveCamera,Vector3,Raycaster} from 'three'
import {flight} from './travel.js'
import {stationHouse} from './stationHouse.js'
import {stationProps} from './stationProps.js'
import {stationShots,interiorShots,local,site,roomProxy} from './stationLayout.js'
import {framing} from './viewer.js'

const scene=new Group(),building=site(scene)
stationHouse(building)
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
