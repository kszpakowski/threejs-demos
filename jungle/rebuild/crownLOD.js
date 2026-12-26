import * as T from 'three'
import {crownLevels} from '@jungle/three-assets/crownLOD'

// Both grids use the original vertex buffer. The extra midpoint attributes
// let all instances share a single continuous surface during the transition.
function morph(material){
  const compile=material.onBeforeCompile,key=material.customProgramCacheKey()
  material.customProgramCacheKey=()=>key+':shootLOD'
  material.onBeforeCompile=function(shader,renderer){
    compile.call(this,shader,renderer)
    shader.vertexShader=`
      attribute float crownBlend;
      attribute vec3 crownPoint;
      attribute vec3 crownNormal;
      attribute vec2 crownUV;
    `+shader.vertexShader
      .replace('#include <uv_vertex>',`
        float amount=crownBlend;
        vec2 shootUV=mix(uv,crownUV,amount);
        #define uv shootUV
        #include <uv_vertex>
      `)
      .replace('#include <beginnormal_vertex>',`
        #include <beginnormal_vertex>
        objectNormal=mix(objectNormal,crownNormal,amount);
      `)
      .replace('#include <begin_vertex>',`
        #include <begin_vertex>
        transformed=mix(transformed,crownPoint,amount);
      `)
  }
}


// Keep original cells for sun shadows, picking and collision. The color and
// depth cameras submit two compact batches per template instead of splitting
// every cell into two draws. No per-frame geometry or material allocation.
function batch(cells,eye){
  const first=cells[0],source=first.geometry
  const levels=crownLevels(source)
  for(const mesh of cells)if(!mesh.boundingSphere)mesh.computeBoundingSphere()
  source.computeBoundingBox()
  const size=source.boundingBox.getSize(new T.Vector3())
  const span=Math.max(size.x,size.y,size.z)
  const center=source.boundingBox.getCenter(new T.Vector3())
  const matrix=new T.Matrix4(),point=new T.Vector3()
  let capacity=0
  const entries=cells.map(mesh=>{
    const count=mesh.count
    capacity+=count
    mesh.userData.skipAO=true
    mesh.onBeforeRender=()=>{mesh.count=0}
    mesh.onAfterRender=()=>{mesh.count=count}
    const instances=Array.from({length:count},(_,i)=>{
      mesh.getMatrixAt(i,matrix)
      const position=center.clone().applyMatrix4(matrix)
      let radiusSq=0
      const p=source.attributes.position
      for(let j=0;j<p.count;j++){
        point.fromBufferAttribute(p,j).applyMatrix4(matrix)
        radiusSq=Math.max(radiusSq,point.distanceToSquared(position))
      }
      return {sphere:new T.Sphere(position,Math.sqrt(radiusSq)+1e-4),size:span*matrix.getMaxScaleOnAxis()}
    })
    return {mesh,instances}
  })
  const depth=new T.MeshDepthMaterial()
  morph(depth)
  morph(first.material)
  // One dynamic record per visible shoot: transform, tint and morph weight.
  // Source instances are immutable and always visited in the same order.
  const stride=20
  function make(index){
    const geometry=new T.BufferGeometry()
    for(const [name,attr] of Object.entries(source.attributes))geometry.setAttribute(name,attr)
    geometry.setAttribute('crownPoint',levels.targets.position)
    geometry.setAttribute('crownNormal',levels.targets.normal)
    geometry.setAttribute('crownUV',levels.targets.uv)
    const data=new T.InstancedInterleavedBuffer(new Float32Array(capacity*stride),stride)
    data.setUsage(T.DynamicDrawUsage)
    geometry.setAttribute('crownBlend',new T.InterleavedBufferAttribute(data,1,19))
    geometry.setIndex(index)
    const group=new T.InstancedMesh(geometry,first.material,capacity)
    group.name='Pool crown shoots'
    group.userData.crownBatch=true
    group.frustumCulled=false
    group.receiveShadow=true
    group.customDepthMaterial=depth
    group.instanceMatrix=new T.InterleavedBufferAttribute(data,16,0)
    group.instanceColor=new T.InterleavedBufferAttribute(data,3,16)
    // InstancedMesh accessors normally assume tightly packed attributes.
    group.getMatrixAt=(i,out)=>out.fromArray(data.array,i*stride)
    group.getColorAt=(i,out)=>out.fromArray(data.array,i*stride+16)
    group.raycast=()=>{}
    group.count=0
    first.parent.add(group)
    const slots=new Array(capacity)
    let low=capacity,high=-1
    return {
      group,
      append(instance,mesh,i,weight){
        const j=group.count++,offset=j*stride
        const blend=Math.fround(weight)
        if(slots[j]!==instance){
          slots[j]=instance
          const matrices=mesh.instanceMatrix.array,colors=mesh.instanceColor.array
          for(let k=0;k<16;k++)data.array[offset+k]=matrices[i*16+k]
          for(let k=0;k<3;k++)data.array[offset+16+k]=colors[i*3+k]
        }else if(data.array[offset+19]===blend)return
        data.array[offset+19]=blend
        low=Math.min(low,j)
        high=j
      },
      flush(){
        if(high<low)return
        data.addUpdateRange(low*stride,(high-low+1)*stride)
        data.needsUpdate=true
        low=capacity
        high=-1
      }
    }
  }
  const index=new T.BufferAttribute(levels.coarseIndices,1)
  levels.dispose()
  // Separate buffers prevent a stationary reflection from invalidating the
  // eye's saved selection and uploading the same transforms every frame.
  function selection(){
    const near=make(source.index),far=make(index)
    const frustum=new T.Frustum(),projection=new T.Matrix4(),view=new T.Matrix4()
    let lastFocal
    return (camera,focal,active)=>{
      near.group.visible=far.group.visible=active
      if(!active)return
      matrix.multiplyMatrices(camera.matrixWorldInverse,first.parent.matrixWorld)
      if(lastFocal===focal&&view.equals(matrix)&&projection.equals(camera.projectionMatrix))return
      view.copy(matrix)
      projection.copy(camera.projectionMatrix)
      lastFocal=focal
      frustum.setFromProjectionMatrix(matrix.multiplyMatrices(projection,view))
      const m=view.elements
      near.group.count=far.group.count=0
      for(const {mesh,instances} of entries){
        if(!frustum.intersectsSphere(mesh.boundingSphere))continue
        for(let i=0;i<instances.length;i++){
          const {sphere,size}=instances[i]
          if(!frustum.intersectsSphere(sphere))continue
          const {x,y,z}=sphere.center
          const depth=-(m[2]*x+m[6]*y+m[10]*z+m[14])
          const pixels=focal*size/Math.max(.001,depth)
          const part=pixels<=40?far:near
          part.append(instances[i],mesh,i,1-T.MathUtils.smoothstep(pixels,40,90))
        }
      }
      near.flush()
      far.flush()
    }
  }
  const main=selection(),mirror=selection()
  return (camera,focal)=>{
    main(camera,focal,camera===eye)
    mirror(camera,focal,camera!==eye)
  }
}

export function installCrownLOD(scene,models,eye){
  const groups=new Map()
  models.traverse(o=>{
    if(!o.userData.crownShoot||!o.count)return
    if(!groups.has(o.material))groups.set(o.material,[])
    groups.get(o.material).push(o)
  })
  const updates=Array.from(groups.values(),cells=>batch(cells,eye))
  const before=scene.onBeforeRender
  scene.onBeforeRender=function(renderer,scene,camera,target){
    before.call(this,renderer,scene,camera,target)
    // Share the eye's selection with AO. The mirror has its own projection
    // and calls this hook before the river viewport is cropped.
    const height=camera===eye?renderer.domElement.height:(target?.height??renderer.domElement.height)
    const focal=height*camera.projectionMatrix.elements[5]/2
    for(const update of updates)update(camera,focal)
  }
}
