import {mount} from './wreckLayout.js'
import {wreckSurface} from './wreckSurface.js'
import {wreck as buildWreck} from '@jungle/three-assets/wreck'

export function wreck(group,actions){
  const plane=mount(group)
  const rig={plane,rotors:[]}
  buildWreck(plane,actions,wreckSurface,undefined,false,0,rig)
  // Clear the flat faces while keeping the beveled fractures visible.
  for(const {material:m,userData} of plane.children){
    if(!userData.backdrop||!m?.isMeshPhongMaterial)continue
    m.emissive.setHex(0x263531)
    m.color.setHex(0xb7d8cb)
    m.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        // The large panes share smoothed normals with their cut edges.
        // Recover the face normal to catch the narrow facets and cracks.
        vec3 facet=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));
        float facing=abs(dot(facet,normalize(vViewPosition)));
        float glancing=1.-smoothstep(.18,.84,facing);
        diffuseColor.a=mix(.12,.83,glancing);
        outgoingLight+=totalEmissiveRadiance*glancing*(5.+7.*abs(facet.y));
        #include <opaque_fragment>
      `)
    }
  }
  return rig
}
