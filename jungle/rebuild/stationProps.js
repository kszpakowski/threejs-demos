import {applyTexture} from '../procedural.js'
import {yaw} from './stationLayout.js'
import * as T from 'three'
import {stationProps as buildFixtures} from '@jungle/three-assets/stationProps'
export {conduit} from '@jungle/three-assets/stationProps'

import {weathering} from '@jungle/three-assets/weathering'

export function stationProps(group,actions,rattle){
  const surfaces=[weathering('fixtures'),weathering('door'),{roughness:.65},{metalness:.72,roughness:.22},weathering('atlas')]
  const materials=surfaces.map(surface=>new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,...surface}))
  // No environment map is bound here. Approximate the bright opening between
  // the deck and eaves in the reflected direction, fixed to the veranda.
  applyTexture(materials[3],'station-hardware','')
  const compileHardware=materials[3].onBeforeCompile
  materials[3].onBeforeCompile=shader=>{
    compileHardware(shader)
    shader.uniforms.porchFront={value:new T.Vector3(Math.sin(yaw),0,Math.cos(yaw))}
    shader.fragmentShader='uniform vec3 porchFront;\n'+shader.fragmentShader.replace(
      '#include <lights_fragment_end>',`
        #include <lights_fragment_end>
        vec3 ray=inverseTransformDirection(reflect(-geometryViewDir,normal),viewMatrix);
        float front=dot(ray,porchFront);
        float porchOpening=smoothstep(.04,.31,front)*smoothstep(-.36,-.09,ray.y)
          *(1.-smoothstep(.42,.79,ray.y));
        reflectedLight.indirectSpecular+=skyTint*material.specularColor*porchOpening*
          (vec3(.21,.26,.16)+vec3(1.7)*smoothstep(.22,.41,ray.y));
      `)
  }
  return buildFixtures(group,actions,rattle,materials)
}
