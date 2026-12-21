import {strict as assert} from 'node:assert'
import * as T from 'three'
import {exteriorLighting} from './localLighting.js'
import {actions} from './actions.js'
import {layers} from './surfaceMaps.js'
import {cenote,partitionChamber} from './cenote.js'
import {gorge} from './gorge.js'
import {shots,zones} from './cameras.js'
import {caveFlight} from './travel.js'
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
for(let i=1;i<=241;i++)assert(old.at(-i).distanceTo(join.at(-i))<1e-5,'Open cave seam')
for(let i=0;i<=92;i++){
  const col=i<34?116:i>58?140:116+i-34
  const row=Math.min(i,34,92-i)
  assert(wall[row*257+col].distanceTo(join[Math.ceil(i*240/92)])<1e-5,'Open chamber seam')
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
for(const [mesh,points] of [[vault,old],[tunnel,join],[shell,wall]]){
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
