import {ShaderChunk} from 'three'

// In this world only the chamber has point and spot sources. The outer
// landscape receives sun and sky. Keep the full set on the shared vault,
// roof and wood intersecting the cave. This selection is
// per material, never per camera position or frame.
export function exteriorLighting(root,vault){
  const outside=ShaderChunk.lights_fragment_begin
    .replaceAll('NUM_POINT_LIGHTS','0')
    .replaceAll('NUM_SPOT_LIGHTS','0')
  const seen=new Set([vault.material])
  root.traverse(o=>{if(o.userData.caveRoof||o.userData.windWood)seen.add(o.material)})
  root.traverse(o=>{
    const m=o.material
    if(!m||seen.has(m)||!(m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial))return
    seen.add(m)
    const compile=m.onBeforeCompile,key=m.customProgramCacheKey()
    m.customProgramCacheKey=()=>key+':exterior'
    m.onBeforeCompile=function(shader,renderer){
      compile.call(this,shader,renderer)
      shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_begin>',outside)
    }
  })
}
