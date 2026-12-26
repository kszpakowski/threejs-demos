import assert from 'node:assert/strict'
import {BoxGeometry,Color,Group,InstancedBufferAttribute,InstancedMesh,Matrix4,MeshDepthMaterial,MeshStandardMaterial,Vector3} from 'three'
import {partitionPlants} from './cells.js'

const root=new Group()
const geo=new BoxGeometry(1,1,1,35,35,35)
const plants=new InstancedMesh(geo,new MeshStandardMaterial(),16)
plants.customDepthMaterial=new MeshDepthMaterial()
const drift=new InstancedBufferAttribute(new Float32Array(48),3)
geo.setAttribute('sprayDrift',drift)
root.add(plants)
for(let i=0;i<16;i++){
  const x=i%2?40+i:-40-i
  plants.setMatrixAt(i,new Matrix4().makeTranslation(x,0,0))
  plants.setColorAt(i,new Color(i,0,0))
  drift.setXYZ(i,0,i,0)
}
partitionPlants(root)
assert(root.children.length>1)
const seen=new Set()
for(const cell of root.children){
  assert.equal(cell.customDepthMaterial,plants.customDepthMaterial)
  assert.equal(cell.geometry.attributes.position,geo.attributes.position)
  assert(cell.boundingSphere.radius<18)
  for(let i=0;i<cell.count;i++){
    const id=cell.instanceColor.getX(i)
    assert.equal(cell.geometry.attributes.sprayDrift.getY(i),id)
    const p=new Vector3().fromArray(cell.instanceMatrix.array,16*i+12)
    assert.equal(p.x,id%2?40+id:-40-id)
    assert(cell.boundingSphere.containsPoint(p))
    assert(!seen.has(id))
    const matrix=new Matrix4()
    cell.getMatrixAt(i,matrix)
    const points=geo.attributes.position
    for(let j=0;j<points.count;j++){
      p.fromBufferAttribute(points,j).applyMatrix4(matrix)
      assert(cell.boundingBox.containsPoint(p))
      assert(cell.boundingSphere.distanceToPoint(p)<=-1.2)
    }
    seen.add(id)
  }
}
assert.equal(seen.size,16)
// The middle gap lies away from the median. No cell should straddle it.
const clusters=new Group()
const group=new InstancedMesh(new BoxGeometry(1,1,1,30,30,30),plants.material,12)
for(let i=0;i<12;i++){
  const m=new Matrix4().makeRotationY(.5).scale(new Vector3(1,.1,2))
  group.setMatrixAt(i,m.setPosition(i<4?-10:10,0,i*.05))
}
clusters.add(group)
partitionPlants(clusters)
assert.deepEqual(clusters.children.map(c=>c.count),[4,8])
for(const cell of clusters.children)assert(cell.boundingSphere.radius<1.6)
console.log('Verified cell bounds, wind, tint and shared geometry.')

// Exercise the real crown templates across the full → blend → reduced path.
const {installCrownLOD}=await import('./crownLOD.js')
const {crownShoot}=await import('@jungle/three-assets/forestGeometry')
const {PerspectiveCamera,Scene}=await import('three')
for(let variant=0;variant<4;variant++){
  const scene=new Scene(),eye=new PerspectiveCamera(60,1,.05,150)
  const {leaves}=crownShoot(variant)
  const source=new InstancedMesh(leaves,new MeshStandardMaterial(),2)
  source.userData.crownShoot=true
  source.castShadow=true
  for(let i=0;i<2;i++){
    source.setMatrixAt(i,new Matrix4().makeTranslation(i*100,0,0))
    source.setColorAt(i,new Color(.25+i,1,1))
  }
  scene.add(source)
  installCrownLOD(scene,scene,eye)
  const [near,far]=scene.children.filter(o=>o.userData.crownBatch)
  assert(!near.castShadow&&!far.castShadow)
  assert.equal(near.geometry.index.count,9000)
  assert.equal(far.geometry.index.count,2250)
  function sample(camera,x,d,target=null){
    camera.position.set(x,0,d)
    camera.updateMatrixWorld()
    scene.onBeforeRender({domElement:{height:810}},scene,camera,target)
    const active=scene.children.filter(o=>o.userData.crownBatch&&o.visible)
    assert.equal(active.length,2)
    assert.equal(active[0].count+active[1].count,1)
    const group=active.find(o=>o.count)
    assert.equal(group.instanceColor.getX(0),.25+x/100)
    assert.equal(group.instanceMatrix.array[12],x)
    return group.geometry.attributes.crownBlend.getX(0)
  }
  assert.equal(sample(eye,0,3),0)
  const buffer=near.instanceMatrix.data
  assert.equal(buffer,near.instanceColor.data)
  assert.equal(buffer,near.geometry.attributes.crownBlend.data)
  assert.deepEqual(buffer.updateRanges,[{start:0,count:20}])
  buffer.clearUpdateRanges()
  const version=buffer.version
  sample(eye,0,3.01)
  assert.equal(buffer.version,version)
  assert.equal(buffer.updateRanges.length,0)
  const middle=sample(eye,0,12)
  assert.equal(buffer.version,version+1)
  assert(middle>0&&middle<1)
  assert.equal(sample(eye,0,50),1)
  assert.equal(far.count,1)
  assert.equal(sample(eye.clone(),100,12,{height:256}),1)
  assert.equal(sample(eye,0,12,{height:608}),middle)
  // Check nonzero stride and a return to the original slot order.
  eye.aspect=100
  eye.updateProjectionMatrix()
  eye.position.set(0,0,12)
  eye.updateMatrixWorld()
  scene.onBeforeRender({domElement:{height:810}},scene,eye)
  assert.equal(near.count,2)
  const matrix=new Matrix4(),tint=new Color()
  near.getMatrixAt(1,matrix)
  near.getColorAt(1,tint)
  assert.equal(matrix.elements[12],100)
  assert.equal(tint.r,1.25)
  eye.aspect=1
  eye.updateProjectionMatrix()
  sample(eye,100,12)
  assert.equal(sample(eye,0,12),middle)
  source.onBeforeRender()
  assert.equal(source.count,0)
  source.onAfterRender()
  assert.equal(source.count,2)
  assert(source.castShadow&&source.geometry.index.count===9000)
}
console.log('Verified crown selection, mirror and AO cameras, tint and full shadow geometry.')
