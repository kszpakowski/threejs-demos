import { layers } from './surfaceMaps.js'
import * as T from 'three'
import {profile,cutoutLeaf} from '@jungle/three-assets/leaves'
export {cutoutLeaf,heartBlade} from '@jungle/three-assets/leaves'

const identityUV=new T.Matrix3()

// Fern and broad-blade cards taper in geometry. Palm pinnae are already
// modeled separately, so only their optical properties need a texture.
export function leafMaterial(mesh){
  const m=mesh.material
  const west=mesh.geometry.userData.westBlade
  const fern=mesh.geometry.parameters?.widthSegments===2
  const kind=mesh.geometry.userData.profile??(fern?'fern':'broad')
  const {mask,normal}=profile(kind)
  if(m.alphaMap)cutoutLeaf(mesh,kind)
  m.normalMap=normal
  m.normalScale.setScalar(west ? .31 : fern ? .66 : .51)
  const compile=m.onBeforeCompile,key=m.customProgramCacheKey()
  m.customProgramCacheKey=()=>key+':tissue'+(west?':west':'')
  m.onBeforeCompile=function(shader,renderer){
    // Reserve the surface slot before invoking the existing wind and bounce
    // hooks. This avoids stacking the generic leaf relief on the normal map.
    shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>','/* leaf surface */')
    compile.call(this,shader,renderer)
    shader.uniforms.bladeScan={value:layers.blade}
    // The alpha test and tissue shading use the same untransformed UVs.
    // Read all four channels before discard so both use the same derivatives.
    const reuse=m.alphaMap===mask && mask.channel===0 && mask.matrix.equals(identityUV)
    if(reuse){
      shader.fragmentShader=shader.fragmentShader.replace('#include <alphamap_fragment>',`
        vec4 tissue=texture2D(alphaMap,vAlphaMapUv);
        diffuseColor.a*=tissue.g;
      `)
    }else shader.uniforms.leafTissue={value:mask}
    shader.fragmentShader='uniform sampler2D leafTissue,bladeScan;\n'+shader.fragmentShader
      .replace('/* leaf surface */',`
        ${reuse?'':'vec4 tissue=texture2D(leafTissue,meshUV);'}
        if(useTextures){
          #include <normal_fragment_maps>
          vec4 bladeTile=texture(bladeScan,meshUV);
          diffuseColor.rgb*=vec3(0.67)+bladeTile.rgb*vec3(4.1,2.3,1.55);
          float wax=texture(noiseVolume,worldPoint*0.56).r;
          float stain=texture(noiseVolume,worldPoint*1.72).r;
          float damage=smoothstep(0.63,0.84,stain+0.22*(0.5-tissue.a));
          float edge=1.0-smoothstep(0.1,0.44,tissue.b);
          diffuseColor.rgb*=mix(vec3(0.57,0.85,0.94),vec3(1.11,1.08,0.72),wax);
          diffuseColor.rgb*=0.35+0.39*meshUV.y+0.69*tissue.a+0.22*stain;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.096,0.052,0.012),damage*0.62);
          diffuseColor.rgb+=vec3(0.045,0.055,0.011)*tissue.r+vec3(0.012,0.009,0.002)*edge;
          roughnessFactor=clamp(0.34+0.27*(0.5-bladeTile.a)+0.19*tissue.b+0.13*wax+0.18*damage,0.32,0.88);
          ${west?`
          float center=abs(meshUV.x-.5);
          float midrib=1.-smoothstep(.004,.016+fwidth(center),center);
          float petiole=1.-smoothstep(.08,.14,meshUV.y);
          float veinPhase=meshUV.y*8.-center*(2.45+1.3*meshUV.y)-1.4*center*center;
          float vein=abs(fract(veinPhase+.5)-.5);
          float lateral=(1.-smoothstep(.008,.025+fwidth(veinPhase),vein))*(1.-smoothstep(.13,.5,center));
          diffuseColor.rgb+=vec3(.039,.058,.009)*lateral*(1.-petiole);
          diffuseColor.rgb*=vec3(.83,.82,.71);
          diffuseColor.rgb+=vec3(.14,.125,.027)*max(midrib,petiole)*(.52+wax);
          roughnessFactor=clamp(.27+.18*stain+.13*damage,.26,.56);
          `:''}
          totalEmissiveRadiance=diffuseColor.rgb*(0.015+0.032*meshUV.y);
        }
      `)
      // Reuse the shadowed directional light and existing scatter switch.
      .replace(/float thickness = [^;]*;/,'float thickness = mix(1.66,0.23,tissue.b);')
  }
}
