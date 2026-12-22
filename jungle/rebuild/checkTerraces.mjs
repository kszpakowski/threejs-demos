import {looseRock} from '@jungle/three-assets/stone'
import {terraceWood} from './terraceWood.js'
import {strict as assert} from 'node:assert'
import {Box3,Matrix4,TextureLoader,Texture,Triangle,Group,Vector3,Raycaster,PerspectiveCamera} from 'three'
import {channel,mainChannel} from './cascade.js'
import {cenoteShots} from './cenoteLayout.js'
import {zones,shots,shotCode,conceptPath} from './cameras.js'
import {terraceOrbits,terraceOrbit,looseStone,terraceShots,spills,chuteDrift} from './terraceLayout.js'
import {basin,curtain} from './terraceWater.js'
import {terraceRock} from './terraceRock.js'
import {terraceBanks,terraceGround} from './terraceBanks.js'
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
for(const [index,spill] of spills.slice(0,3).entries())for(const compact of [true,false]){
  const sheet=curtain(spill,index,compact)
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
    for(let ms=0;ms<=16000;ms+=10){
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

// Exercise the real scatter seed without loading browser textures.
const banks=new Group(),load=TextureLoader.prototype.load
try{
  TextureLoader.prototype.load=()=>new Texture()
  terraceBanks(banks)
}finally{
  TextureLoader.prototype.load=load
}
// Cover the full near plane (83 degrees, 0.055 m, 1920:850) plus
// movement between samples. Test instanced trees in world coordinates.
const radius=.19
const region=new Box3(new Vector3(3.5,6.45,-14.6),new Vector3(11,11,-7.7))
const obstacles=new Map()
const cell=(x,y,z)=>x+32*y+1024*z
const expanded=terraceOrbits.map(box=>box.clone().expandByScalar(radius))
for(const group of [rock,banks,supportGroup]){
  group.updateMatrixWorld()
  group.traverse(mesh=>{
    if(!mesh.isMesh)return
    const g=mesh.geometry,p=g.attributes.position
    g.computeBoundingBox()
    for(let i=0;i<(mesh.isInstancedMesh?mesh.count:1);i++){
      const matrix=new Matrix4()
      if(mesh.isInstancedMesh)mesh.getMatrixAt(i,matrix)
      matrix.premultiply(mesh.matrixWorld)
      if(!g.boundingBox.clone().applyMatrix4(matrix).intersectsBox(region))continue
      const vertex=j=>new Vector3().fromBufferAttribute(p,g.index?g.index.getX(j):j).applyMatrix4(matrix)
      for(let j=0;j<(g.index??p).count;j+=3){
        const tri=new Triangle(vertex(j),vertex(j+1),vertex(j+2))
        const bounds=new Box3().setFromPoints([tri.a,tri.b,tri.c])
        if(!bounds.intersectsBox(region))continue
        for(const box of expanded){
          if(box.intersectsTriangle(tri))
            assert.fail('Orbit intersects '+g.type+' near '+tri.a.toArray())
        }
        // Index only the cells within reach of the near plane.
        const {min,max}=bounds.expandByScalar(radius)
        for(let x=Math.floor(min.x);x<=max.x;x++)
          for(let y=Math.floor(min.y);y<=max.y;y++)
            for(let z=Math.floor(min.z);z<=max.z;z++){
              const id=cell(x,y,z)
              if(!obstacles.has(id))obstacles.set(id,[])
              obstacles.get(id).push(tri)
            }
      }
    }
  })
}
const near=new Vector3()
let waterGap=Infinity
for(const [i,shot] of terraceShots.entries()){
  const box=terraceOrbits[i]
  assert(box.containsPoint(new Vector3(...shot[1])))
  for(const x of [-50,50])for(const y of [-50,50])for(const z of [-50,50]){
    const c=new PerspectiveCamera(shot[3],1,.055,135)
    c.position.set(x,y,z)
    const target=c.position.clone().add(new Vector3(1,2,3))
    terraceOrbit(c.position,target,shot)
    assert(box.containsPoint(c.position))
    assert(target.clone().sub(c.position).distanceTo(new Vector3(1,2,3))<1e-8)
    const start=c.position.clone()
    for(const end of [...terraceShots,shots[0],zones.wreck[0]]){
      c.position.copy(start)
      const move=flight(c,target.clone(),null,end)

      const previous=start.clone()
      for(let ms=0;ms<4000;ms+=3){
        const {done}=move(ms),eye=c.position
        if(!region.containsPoint(eye)){
          assert(!terraceShots.includes(end))
          break
        }
        assert(eye.distanceTo(previous)<.1)
        previous.copy(eye)
        // The entire local route stays downstream of the raised spill.
        assert(eye.z-radius> -15)
        waterGap=Math.min(waterGap,eye.y-radius-6-.107)
        const id=cell(Math.floor(eye.x),Math.floor(eye.y),Math.floor(eye.z))
        for(const tri of obstacles.get(id)??[]){
          assert(tri.closestPointToPoint(eye,near).distanceTo(eye)>radius,[shot[0],end[0],eye.toArray(),near.toArray()].join(" "))
        }
        if(done)break
      }
      if(terraceShots.includes(end))assert.deepEqual(c.position.toArray(),end[1])
    }
  }
}
assert(waterGap>.4)
console.log('Terrace orbit and travel clearance above animated water (m)',waterGap)
