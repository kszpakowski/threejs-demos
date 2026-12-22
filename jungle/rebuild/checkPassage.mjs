import {strict as assert} from 'node:assert'
import * as T from 'three'
import {exteriorLighting} from './localLighting.js'
import {actions} from './actions.js'
import {layers} from './surfaceMaps.js'
import {cenote,partitionChamber} from './cenote.js'
import {gorge} from './gorge.js'
import {shots,zones} from './cameras.js'
import {cenoteOrbit,cenoteOrbits} from './cenoteLayout.js'
import {flight,caveFlight} from './travel.js'
import {framing} from './viewer.js'
import {passageTime} from './passage.js'

for(const k of ['gravel','bark','calcite','calcite-normal','calcite-surface'])layers[k]=new T.Texture()
const group=new T.Group()
gorge(group)
const vault=group.getObjectByName('Folded limestone vault')
const {group:room}=cenote(actions(),vault.geometry,new T.Texture())
group.add(room)
group.updateMatrixWorld(true)
const tunnel=room.getObjectByName('Cenote passage')
const shell=room.children.find(m=>m.geometry?.attributes.position.count===257*113)
function vertices(mesh){
  const p=mesh.geometry.attributes.position
  return Array.from({length:p.count},(_,i)=>new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld))
}
const interior=partitionChamber(room)
interior.visible=false
const visible=[]
room.traverseVisible(o=>visible.push(o))
assert(visible.includes(shell)&&visible.includes(tunnel)&&visible.some(o=>o.isReflector))
assert.equal(visible.filter(o=>o.isLight).length,6)
assert(interior.children.length>0)
const material=new T.MeshStandardMaterial()
const exterior=new T.Group()
const shared=new T.Mesh(undefined,vault.material)
exterior.add(new T.Mesh(undefined,material),shared)
const protectedMaterials=['caveRoof','windWood'].map(flag=>{
  const mesh=new T.Mesh(undefined,new T.MeshStandardMaterial())
  mesh.userData[flag]=true
  exterior.add(mesh)
  return mesh.material
})
const original=vault.material.onBeforeCompile
exteriorLighting(exterior,shared)
assert.equal(vault.material.onBeforeCompile,original)
for(const m of protectedMaterials)assert.equal(m.onBeforeCompile,T.Material.prototype.onBeforeCompile)
const shader={fragmentShader:'#include <lights_fragment_begin>'}
material.onBeforeCompile(shader)
assert(!shader.fragmentShader.includes('NUM_POINT_LIGHTS'))
assert(!shader.fragmentShader.includes('NUM_SPOT_LIGHTS'))
assert(shader.fragmentShader.includes('getDirectionalLightInfo'))
interior.visible=true
const old=vertices(vault),join=vertices(tunnel),wall=vertices(shell)
// Projected texture islands duplicate and reorder the installed vertices.
const meetsTunnel=p=>join.some(q=>p.distanceToSquared(q)<1e-10)
for(let i=1;i<=241;i++)assert(meetsTunnel(old.at(-i)),'Open cave seam')
for(let i=0;i<=92;i++){
  const col=i<34?116:i>58?140:116+i-34
  const row=Math.min(i,34,92-i)
  assert(meetsTunnel(wall[row*257+col]),'Open chamber seam')
}

// A sphere through the farthest near-plane corner bounds the whole lens,
// including during turns. Skip faces outside the moving one-metre box.
const samples=[]
for(const enter of [true,false]){
  const [a,b]=enter?[shots[0],zones.cenote[0]]:[zones.cenote[0],shots[0]]
  const camera=new T.PerspectiveCamera(a[3],1,.055,135)
  camera.position.set(...a[1])
  camera.position.x+=1e-14 // OrbitControls round trip at a registered pose
  const move=caveFlight(camera,new T.Vector3(...a[2]),null,b,null,enter)
  for(let ms=0;ms<=passageTime;ms+=20){
    const {at,done}=move(ms)
    framing(camera,null,1920,810)
    camera.updateMatrixWorld()
    const eye=camera.position.clone()
    const radius=new T.Vector3(1,1,-1).unproject(camera).distanceTo(eye)
    samples.push({eye,radius,gap:Math.min(1,eye.y)})
    assert.equal(done,ms===passageTime)
    if(done)assert.equal(at,Number(enter))
  }
}
const box=new T.Box3(),face=new T.Triangle(),nearest=new T.Vector3()
const deposits=room.getObjectByName('Passage deposits')
for(const [mesh,points] of [[vault,old],[tunnel,join],[shell,wall],[deposits,vertices(deposits)]]){
  const index=mesh.geometry.index.array
  for(let i=0;i<index.length;i+=3){
    face.set(points[index[i]],points[index[i+1]],points[index[i+2]])
    box.setFromPoints([face.a,face.b,face.c]).expandByScalar(1)
    for(const s of samples)if(box.containsPoint(s.eye)){
      face.closestPointToPoint(s.eye,nearest)
      s.gap=Math.min(s.gap,s.eye.distanceTo(nearest))
    }
  }
}
const eye=Math.min(...samples.map(s=>s.gap))
const lens=Math.min(...samples.map(s=>s.gap-s.radius))
assert(lens>.05,'Insufficient passage clearance '+lens)
console.log('Passage seams and clearance in metres', {eye,lens})

// Test the full swept lens against the detailed chamber, including the
// instanced shore rocks. Reserve the maximum shader swing for the roots.
const radius=.22
const cells=new Map(),cell=(x,y,z)=>x+64*y+4096*z
const region=new T.Box3(new T.Vector3(-19,.24,-35),new T.Vector3(-5,3.3,-18))
room.traverse(m=>{
  if(!m.isMesh||m.isReflector)return
  const g=m.geometry,p=g.attributes.position
  const swing=m.material.bumpMap===layers.bark ? .49 : 0
  g.computeBoundingBox()
  for(let k=0;k<(m.isInstancedMesh?m.count:1);k++){
    const matrix=new T.Matrix4()
    if(m.isInstancedMesh)m.getMatrixAt(k,matrix)
    matrix.premultiply(m.matrixWorld)
    if(!box.copy(g.boundingBox).applyMatrix4(matrix).intersectsBox(region))continue
    const vertex=(v,i)=>v.fromBufferAttribute(p,g.index?g.index.getX(i):i).applyMatrix4(matrix)
    for(let i=0;i<(g.index??p).count;i+=3){
      vertex(face.a,i)
      vertex(face.b,i+1)
      vertex(face.c,i+2)
      box.setFromPoints([face.a,face.b,face.c])
      if(!box.intersectsBox(region))continue
      const {min,max}=box.expandByScalar(radius+swing)
      for(const orbit of cenoteOrbits){
        if(orbit.intersectsBox(box)&&orbit.clone().expandByScalar(radius+swing).intersectsTriangle(face))
          assert.fail('Cenote orbit near '+face.a.toArray())
      }
      const entry={triangle:face.clone(),swing}
      for(let x=Math.floor(min.x);x<=max.x;x++)
        for(let y=Math.floor(min.y);y<=max.y;y++)
          for(let z=Math.floor(min.z);z<=max.z;z++){
            const id=cell(x,y,z)
            if(!cells.has(id))cells.set(id,[])
            cells.get(id).push(entry)
          }
    }
  }
})
let waterGap=Infinity
for(const [i,shot] of zones.cenote.entries()){
  const bounds=cenoteOrbits[i]
  const starts=[new T.Vector3(...shot[1])]
  for(const x of [-50,50])for(const y of [-50,50])for(const z of [-50,50]){
    const p=new T.Vector3(x,y,z),aim=p.clone().addScalar(1)
    cenoteOrbit(p,aim,shot)
    assert(aim.sub(p).distanceTo(new T.Vector3(1,1,1))<1e-8)
    starts.push(p)
  }
  for(const start of starts)assert(bounds.containsPoint(start))
  // Redirect from intermediate positions, including a reversal by the column.
  for(const via of zones.cenote){
    if(shot===via)continue
    const c=new T.PerspectiveCamera(shot[3])
    c.position.copy(starts[0])
    const move=flight(c,new T.Vector3(...shot[2]),null,via)
    const {duration}=move(0)
    for(let i=1;i<10;i++){
      move(duration*i/10)
      starts.push(c.position.clone())
    }
  }
  for(const start of starts)for(const end of zones.cenote){
    const c=new T.PerspectiveCamera(shot[3],1,.055,135)
    c.position.copy(start)
    const move=flight(c,new T.Vector3(...shot[2]),null,end)
    const prev=start.clone()
    for(let ms=0;ms<2500;ms+=5){
      const {done}=move(ms),p=c.position
      assert(p.distanceTo(prev)<.1&&region.containsPoint(p))
      prev.copy(p)
      waterGap=Math.min(waterGap,p.y-radius)
      const id=cell(Math.floor(p.x),Math.floor(p.y),Math.floor(p.z))
      for(const {triangle,swing} of cells.get(id)??[]){
        const d=triangle.closestPointToPoint(p,nearest).distanceTo(p)
        if(d<radius+swing)assert.fail([shot[0],end[0],start.toArray(),p.toArray(),nearest.toArray(),d,swing].join(' '))
      }
      if(done)break
    }
    assert.deepEqual(c.position.toArray(),end[1])
  }
}
assert(waterGap>.25)
console.log('Cenote lens clearance above water (m)',waterGap)
