import assert from 'node:assert/strict'
import {BoxGeometry,Group,Quaternion,InstancedMesh,Matrix4,Mesh,MeshBasicMaterial,PerspectiveCamera,Vector3} from 'three'
import {headCollision,waterLevel} from './headCollision.js'
import {headView} from './headView.js'
import {neutralPose} from './neutralPose.js'
import {shots} from './cameras.js'
import {blockout} from './layout.js'
import {stationProxy} from './stationLayout.js'
import {terraceProxy} from './terraceLayout.js'
import {wreckProxy} from './wreckLayout.js'

const neutral=neutralPose()
for(const x of [.3,.64]){
  neutral.reset()
  for(let i=0;i<9;i++){
    const pose=neutral.observe({x:i===3?.9:x,y:.4,z:-.55,rotation:new Quaternion()},i*45)
    if(i<8)assert.equal(pose,undefined)
    else assert.equal(pose.x,x)
  }
}
neutral.reset()
for(let i=0;i<30;i++)assert(!neutral.observe({x:i*.02,y:.4,z:-.55,rotation:new Quaternion()},i*40))

const sweep=headCollision()
const c=new PerspectiveCamera(65,1.8,.055,135)
const region=new Group()
const wall=new Mesh(new BoxGeometry(.005,2,2),new MeshBasicMaterial())
region.add(wall)
wall.position.x=.28
function test(root,offset,shot=shots[0],water=-Infinity){
  const before=c.position.clone()
  const limit=(eye,paths,lens)=>sweep(root,eye,paths,lens,water)
  let result
  headView(c,offset,limit,shot,()=>{},(input,actual)=>{
    assert(input.clone().cross(actual).length()<1e-10)
    assert(input.dot(actual)>=0&&actual.length()<=input.length()+1e-8)
    result=actual
  })
  assert(c.position.equals(before))
  return result
}
const diagonal=new Vector3(.38,.09,.13)
const limited=test(region,diagonal)
assert(limited.x>.12&&limited.x<.19)
wall.position.x=2
assert(test(region,diagonal).equals(diagonal))
const instances=new InstancedMesh(wall.geometry,wall.material,1)
region.add(instances)
instances.setMatrixAt(0,new Matrix4().makeTranslation(.28,0,0))
assert(test(region,diagonal).equals(limited))
instances.setMatrixAt(0,new Matrix4().makeTranslation(3,0,0))
instances.instanceMatrix.needsUpdate=true
assert(test(region,diagonal).equals(diagonal))
const down=test(region,new Vector3(.1,-.4,0),shots[0],-.25)
assert(down.y>-.16&&down.y<-.1)

const layout=blockout()
stationProxy(layout)
terraceProxy(layout)
wreckProxy(layout)
for(const shot of shots){
  c.position.set(...shot[1])
  c.lookAt(...shot[2])
  c.fov=shot[3]
  c.updateProjectionMatrix()
  for(const sign of [-1,1])for(const axis of ['x','y','z']){
    const offset=new Vector3()
    offset[axis]=sign*.44
    assert(test(layout,offset,shot,waterLevel(shot,c.position)).length()>.001,shot[0])
  }
}
console.log('Verified stable centering, thin walls, moving instances, water and all proxy views.')
