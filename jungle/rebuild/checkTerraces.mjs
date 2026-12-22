import {looseRock} from '@jungle/three-assets/stone'
import {terraceWood} from './terraceWood.js'
import {strict as assert} from 'node:assert'
import {Group,Vector3,Raycaster,PerspectiveCamera} from 'three'
import {channel,mainChannel} from './cascade.js'
import {cenoteShots} from './cenoteLayout.js'
import {shots,shotCode,conceptPath} from './cameras.js'
import {looseStone,terraceShots,spills,chuteDrift} from './terraceLayout.js'
import {basin,curtain} from './terraceWater.js'
import {terraceRock} from './terraceRock.js'
import {terraceGround} from './terraceBanks.js'
import {flight} from './travel.js'

assert.equal(new Set(shots.map((_,i)=>shotCode(i))).size,shots.length)
for(const [i,s] of terraceShots.entries()){
  assert.equal(s[4],'terraces-'+'abc'[i])
  assert(conceptPath(s[4]).endsWith('01-tarasy-'+'abc'[i]+'.png'))
}
for(const bed of [true,false]){
  const upstream=basin(false,bed),downstream=channel(mainChannel,0,bed)
  const p=upstream.attributes.position
  const n=upstream.parameters.widthSegments+1
  for(let i=0;i<n;i++){
    const a=new Vector3().fromBufferAttribute(p,p.count-n+i)
    const b=new Vector3().fromBufferAttribute(downstream.attributes.position,i)
    assert(a.equals(b),'Split at '+i)
    if(!bed)assert(a.z<=-9.4,'Unpinned cascade boundary')
    assert.equal(upstream.attributes.uv.getX(p.count-n+i),0)
  }
}
const rock=new Group()
terraceRock(rock)
const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0))
for(const [x,y,z,w,top,start] of spills){
  for(const u of [-.22,0,.22]){
    const shift=y>6?chuteDrift(.22/(z-start)):0
    ray.ray.origin.set(x+shift+w*u,10,start+.22)
    const hit=ray.intersectObject(rock,true)[0]
    assert(hit&&hit.point.y<top,'Obstructed chute '+x)
  }
  assert(z>start&&top>y)
}
// The feed can clear its entry and still hit a side wall as it bends.
// Probe the central half of the three sheets up to the free fall. Allow
// the full 18 mm animated displacement above every solid surface.
for(const [index,spill] of spills.slice(0,3).entries()){
  const sheet=curtain(spill,index)
  const {position,uv}=sheet.attributes
  const p=new Vector3()
  let supported=0
  for(let i=0;i<position.count;i++){
    p.fromBufferAttribute(position,i)
    if(Math.abs(uv.getX(i)-.5)>.25 || p.y<spill[4]-.14)continue
    ray.ray.origin.set(p.x,10,p.z)
    const hit=ray.intersectObject(rock,true)[0]
    if(!hit)continue
    supported++
    assert(p.y-hit.point.y>.018,'Spill '+index+' touches rock near '+p.toArray())
  }
  assert(supported>0,'Missing crest under spill '+index)
  sheet.dispose()
}
for(const shot of terraceShots)for(const other of shots){
  // Cenote transfers use the Pool route tested here, then checkPassage covers the vault.
  if(cenoteShots.includes(other))continue
  for(const [a,b] of [[shot,other],[other,shot]]){
    const c=new PerspectiveCamera(a[3])
    c.position.set(...a[1])
    const move=flight(c,new Vector3(...a[2]),null,b)
    for(let ms=0;ms<=1900;ms+=10){
      const {done}=move(ms),{x,y,z}=c.position
      if(z< -10)assert(y>Math.max(6,terraceGround(x,z))+.08,a[0]+' to '+b[0]+' below terrain at '+[x,y,z])
      if(done)break
    }
  }
}
console.log('Verified unique camera codes, both outlet edges, five spill entries, three curved sheets and bidirectional terrain clearance.')

// The movable prop must still rest on the instanced limestone after
// changes to its scatter mesh. Test the actual rest pose, before motion.
const supportGroup=new Group()
terraceWood(supportGroup)
const base=supportGroup.getObjectByName('Terrace root stones')
const points=looseRock().geometry.attributes.position
const anchor=new Vector3(...looseStone)
let gap=Infinity
for(let i=0;i<points.count;i++){
  const p=new Vector3().fromBufferAttribute(points,i).add(anchor)
  ray.ray.origin.set(p.x,anchor.y+1,p.z)
  const hit=ray.intersectObject(base,false)[0]
  if(hit)gap=Math.min(gap,p.y-hit.point.y)
}
assert(gap>=-.04&&gap<=.001,'Loose stone support gap in metres '+gap)
console.log('Loose stone support gap (m)',gap)
