import {clearing} from '@jungle/three-assets/riverTerrain'
import * as T from 'three'
import {origin,yaw} from './stationLayout.js'

export {trailZ,elevation,underClearing} from '@jungle/three-assets/riverTerrain'

export function stationGround(group,{edge,earth}){
  const geo=clearing(edge)
  // Approximate sky occlusion below the raised floor in facade coordinates.
  // Keep the upstream trail material and its contact map unchanged.
  const soil=earth.clone(),compileSoil=earth.onBeforeCompile
  soil.customProgramCacheKey=()=> 'station-soil'
  soil.onBeforeCompile=shader=>{
    compileSoil(shader)
    shader.uniforms.stationOrigin={value:origin}
    shader.uniforms.stationBasis={value:new T.Vector2(Math.cos(yaw),Math.sin(yaw))}
    shader.fragmentShader='uniform vec3 stationOrigin; uniform vec2 stationBasis;\n'+
      shader.fragmentShader.replace('#include <aomap_fragment>',`
        #include <aomap_fragment>
        vec2 delta=(worldPoint-stationOrigin).xz;
        vec2 stationXZ=mat2(stationBasis, -stationBasis.y, stationBasis.x)*delta;
        float edgeDist=max(abs(stationXZ.x)-3.5,abs(stationXZ.y+1.76)-3.24);
        float stairDist=max(abs(stationXZ.x-.24)-1.04,abs(stationXZ.y-1.94)-.5);
        float grain=sin(17.*worldPoint.x+8.*worldPoint.z)*sin(23.*worldPoint.z-2.7*worldPoint.x);
        float wear=(1.-smoothstep(.48,1.32,abs(stationXZ.x-.24+.08*grain)))
          *smoothstep(.7,2.1,stationXZ.y);
        reflectedLight.indirectDiffuse*=mix(vec3(1.),vec3(1.22,1.13,.97),wear);
        float floorVisibility=smoothstep(-.47,.38,min(edgeDist,stairDist));
        reflectedLight.indirectDiffuse*=mix(.12,1.,floorVisibility);
        reflectedLight.indirectSpecular*=floorVisibility;
      `)
  }
  const mesh=new T.Mesh(geo,soil)
  mesh.name='East trail and station clearing'
  group.add(mesh)
  return mesh
}
