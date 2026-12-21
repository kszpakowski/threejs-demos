import {BufferGeometry,InstancedBufferAttribute,InstancedMesh,Object3D,Sphere} from 'three'

// Partition static placements once, after wind attributes and the light bake,
// before the depth pass records its object list. Three culls each cell against
// the actual frustum of each pass, even when the mirror sees behind the lens.
export function partitionPlants(root){
  const batches=[]
  root.traverse(mesh=>{
    if(!mesh.isInstancedMesh||mesh.userData.mobile||mesh.material.transparent)return
    const geometry=mesh.geometry
    const triangles=(geometry.index??geometry.attributes.position).count/3
    if(mesh.count>=8 && triangles*mesh.count>100000)batches.push({mesh,triangles})
  })
  for(const {mesh,triangles} of batches){
    const matrices=mesh.instanceMatrix.array
    const coordinate=(i,axis)=>matrices[16*i+12+axis]
    function split(ids){
      let span=0,axis=0
      for(let d=0;d<3;d++){
        let lo=Infinity,hi=-Infinity
        for(const i of ids){
          const x=coordinate(i,d)
          lo=Math.min(lo,x)
          hi=Math.max(hi,x)
        }
        if(hi-lo>span){span=hi-lo;axis=d}
      }
      if(span>5 && ids.length*triangles>65000 && ids.length>=4){
        ids.sort((a,b)=>coordinate(a,axis)-coordinate(b,axis))
        const mid=ids.length>>1
        split(ids.slice(0,mid))
        split(ids.slice(mid))
        return
      }
      if(ids.length===mesh.count)return
      function subset(attribute){
        const n=attribute.itemSize,src=attribute.array
        const data=new src.constructor(ids.length*n)
        ids.forEach((id,j)=>data.set(src.subarray(id*n,id*n+n),j*n))
        return new InstancedBufferAttribute(data,n,attribute.normalized)
      }
      // Share vertex/index buffers, remap per-instance data together.
      const geometry=new BufferGeometry()
      geometry.setIndex(mesh.geometry.index)
      for(const [key,a] of Object.entries(mesh.geometry.attributes)){
        geometry.setAttribute(key,a.isInstancedBufferAttribute?subset(a):a)
      }
      const cell=new InstancedMesh(geometry,mesh.material,ids.length)
      Object3D.prototype.copy.call(cell,mesh,false)
      cell.customDepthMaterial=mesh.customDepthMaterial
      cell.instanceMatrix=subset(mesh.instanceMatrix)
      if(mesh.instanceColor)cell.instanceColor=subset(mesh.instanceColor)
      cell.computeBoundingBox()
      cell.boundingSphere=cell.boundingBox.getBoundingSphere(new Sphere())
      if(geometry.attributes.sprayDrift)cell.boundingSphere.radius+=1.2
      mesh.parent.add(cell)
    }
    const parent=mesh.parent,n=parent.children.length
    split(Array.from({length:mesh.count},(_,i)=>i))
    if(parent.children.length>n)parent.remove(mesh)
  }
}
