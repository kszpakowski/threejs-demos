import {limbGeometry} from '@jungle/three-assets/forestGeometry'
import {woodMaps} from './surfaceMaps.js'

export {limbGeometry}

export function branchBatches(scene,planting){
  const branches=[false,true].map(primary=>planting(scene,limbGeometry(primary),'bark'))
  branches.finish=()=>{
    for(const batch of branches){
      const mesh=batch.finish()
      mesh.userData.windWood=true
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
