import {ShaderChunk} from 'three'

// Thin leaves scatter some of the incident light through the lamina.
// Insert after the standard shadow lookup, once per direct light.
export function leafLight(material){
  material.customProgramCacheKey=()=>'jungle-leaf-1'
  material.onBeforeCompile=shader=>{
    const illumination=ShaderChunk.lights_fragment_begin.replaceAll('RE_Direct( directLight,',`
      reflectedLight.directDiffuse += diffuseColor.rgb * directLight.color *
        max(0.0, -dot(geometryNormal, directLight.direction)) * vec3(0.15,0.12,0.065)
        * (1.0 - 0.48*roughnessFactor);
      RE_Direct( directLight,`)
    shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_begin>',illumination)
  }
}
