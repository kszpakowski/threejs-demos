import {applyTexture} from '../procedural.js'
import * as T from 'three'
import {stationHouse as buildHouse} from '@jungle/three-assets/stationHouse'

export function stationHouse(group){
  return buildHouse(group,finish)
}

// A single, linear random field sampled at physical scales. Mip filtering
// fades small flakes and streaks at distance. No dependency on world pose.
function finish(random){
  const pixels=Uint8Array.from({length:256*256},()=>256*random())
  const noise=new T.DataTexture(pixels,256,256,T.RedFormat)
  noise.wrapS=noise.wrapT=T.RepeatWrapping
  noise.magFilter=T.LinearFilter
  noise.minFilter=T.LinearMipmapLinearFilter
  noise.generateMipmaps=noise.needsUpdate=true
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.88})
  applyTexture(mat,'station-cladding','')
  const baseCompile=mat.onBeforeCompile
  mat.onBeforeCompile=shader=>{
    baseCompile(shader)
    shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      if(family>1.5 && family<2.5){
        float rain=smoothstep(.92,1.42,houseP.z);
        float wet=smoothstep(.42,.71,.56*cloud+.44*scale+.19*rain);
        roughnessFactor=mix(.78,.16,wet);
        diffuseColor.rgb*=1.-.41*wet;
      }
    `).replace('#include <aomap_fragment>',`
      #include <aomap_fragment>
      // Approximate sky visibility under the deep veranda and gable overhangs.
      if(abs(family-3.)>.5){
        float inset=smoothstep(.02,1.42,1.6-houseP.z)*smoothstep(-.46,0.,houseP.z);
        float overhang=mix(.32,1.,inset);
        float shade=1.-overhang*(.22+.64*smoothstep(1.62,3.39,houseP.y));
        reflectedLight.indirectDiffuse*=shade;
        reflectedLight.indirectSpecular*=shade;
      }
    `)
    shader.uniforms.stationField={value:noise}
    const vars='varying vec3 houseP, houseSurface;\n'
    shader.vertexShader=vars+'attribute vec3 surface;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\nhouseP=position; houseSurface=surface;')
    shader.fragmentShader=vars+`
      uniform sampler2D stationField;
      float grain(vec2 q){return texture2D(stationField,q/256.).r;}
    `+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 uvWood=houseSurface.yz;
      float family=houseSurface.x;
      vec2 q=vec2(houseP.x+houseP.z,houseP.y+houseP.z*.65);
      if(family>1.5)q=uvWood;
      if(family>2.5 && family<3.5)q=houseP.xz;
      float damp=1.-smoothstep(.72,1.58,houseP.y);
      float cloud=grain(q*3.1);
      float scale=grain(q*17.);
      float pores=grain(q*293.);
      float weathering=.33*cloud+.29*scale+.23*grain(q*54.)+.15*pores;
      float warp=grain(uvWood*vec2(3.,11.));
      vec2 grainUV=uvWood+vec2(0.,.019*warp+.008*cloud);
      float fiber=grain(grainUV*vec2(32.,163.));
      vec3 coat=diffuseColor.rgb;
      if(family>.5 && family<1.5){
        float wear=weathering+.12*damp+.06*(scale-.38)+.13*(fiber-.5)+.19*(pores-.5);
        float peel=smoothstep(.68,.74,wear);
        coat=mix(coat,vec3(.19,.142,.094),peel);
        coat*=1.-.32*damp;
        coat*=.51+.46*fiber+.4*pores;
        float seam=fract((houseP.y-.72)/.18);
        if(houseP.y<3.36 && houseP.z<.026)coat*=.52+.48*smoothstep(0.,.11,seam);
        coat=mix(coat,vec3(.74,.719,.608),1.-smoothstep(.21,.32,wear-.174*damp));
        coat=mix(coat,vec3(.114,.112,.028),smoothstep(.63,.78,weathering+.14*damp));
      }else if(family>2.5 && family<3.5){
        float oxide=smoothstep(.485,.565,weathering+.14*(grain(houseP.xz*vec2(19.,2.))-.5));
        coat=mix(coat,vec3(.352,.145,.081),oxide);
        coat=mix(coat,vec3(.23,.222,.056),smoothstep(.66,.728,weathering+.07*max(-houseP.x*.26,0.)));
        if(!gl_FrontFacing) coat*=.36;
      }else if(family>4.5){
        coat=mix(coat,vec3(.279,.241,.096),smoothstep(.681,.742,weathering));
      }else if(family>3.5){
        coat=mix(coat,vec3(.144,.146,.039),smoothstep(.51,.68,weathering));
        coat*=.35+1.23*pores;
      }else if(family>1.5){
        // Dark waterlogged wood exposed in streaks between worn golden ridges.
        float ring=grain(grainUV*vec2(9.,68.));
        float scrape=smoothstep(.56,.76,.32*ring+.24*fiber+.24*scale+.2*cloud);
        coat*=vec3(.55,.58,.61)*(.41+.93*fiber);
        coat=mix(coat,vec3(.298,.185,.102),scrape);
        coat=mix(coat,vec3(.107,.112,.029),smoothstep(.59,.71,weathering+.13*(pores-.5)));
        coat*=.65+.72*pores;
        if(houseP.z>1.48 && houseP.y<.721)coat*=1.34;
        if(houseP.y>.717 && houseP.y<.721 && houseP.z>0. && houseP.z<1.48){
          float edge=abs(fract(houseP.z*(9./1.48))-.5);
          coat*=1.-.68*smoothstep(.42,.47,edge);
        }
      }
      diffuseColor.rgb=coat*(.30+.54*weathering+.27*fiber+.42*pores+.17*scale);
    `)
  }
  return mat
}
