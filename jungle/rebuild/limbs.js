import {Matrix4} from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {batch} from '../instances.js'
import {limbGeometry} from '@jungle/three-assets/forestGeometry'
import {woodMaps} from './surfaceMaps.js'

export {limbGeometry}

export function branchBatches(scene,planting,blocked){
  const branches=[false,true].map(primary=>planting(scene,limbGeometry(primary),'bark'))
  // The near canopy uses world-space curves. Keep one instanced draw so
  // bark and its shadow still use the same wind deformation.
  const curves=[]
  const identity=new Matrix4()
  branches.near={contact:true,grown:g=>{
    if(blocked&&blocked(g,identity))return false
    curves.push(g)
    return true
  }}
  branches.finish=()=>{
    if(curves.length){
      const add=batch(scene,mergeGeometries(curves),'bark')
      add(0xffffff,0,0,0)
      const mesh=add.finish()
      mesh.material.vertexColors=true
      Object.assign(mesh.material,woodMaps('bark'))
      mesh.material.color.setRGB(6.2,7.3,8.2)
      mesh.userData.windWood=true
      mesh.userData.trailChecked=!!blocked
    }
    for(const batch of branches){
      const mesh=batch.finish()
      mesh.userData.windWood=true
      mesh.userData.branch=true
      mesh.userData.trailChecked=!!blocked
      const m=mesh.material
      Object.assign(m,woodMaps('bark'))
      m.color.setRGB(6.2,7.3,8.2)
      const compile=m.onBeforeCompile
      m.onBeforeCompile=function(shader,renderer){
        compile.call(this,shader,renderer)
        shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
          #include <uv_vertex>
          vec2 offset=fract(instanceMatrix[3].xz*vec2(0.713,0.261));
          vMapUv=uv*vec2(1.,length(instanceMatrix[1].xyz)*1.3)+offset;
          vNormalMapUv=vMapUv;
          vRoughnessMapUv=vMapUv;
        `)
      }
    }
  }
  return branches
}
