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
    seen.add(id)
  }
}
assert.equal(seen.size,16)
console.log('Verified cell bounds, wind, tint and shared geometry.')
