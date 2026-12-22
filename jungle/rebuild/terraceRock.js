import * as T from 'three'
import { applyTexture } from '../procedural.js'
import {travertine} from '@jungle/three-assets/riverStone'

const mineral=/* glsl */`
  vec3 p=worldPoint;
  float high=1.-smoothstep(-19.,-18.,p.z);
  float flow=texture(noiseVolume,p*vec3(0.61,0.14,0.61)).r;
  float deposit=texture(noiseVolume,p*0.28).r;
  float crust=texture(noiseVolume,p*1.24).r;
  float grit=texture(noiseVolume,p*4.86,-0.62).r;
  float grain=texture(noiseVolume,p*9.71).r;
  float up=inverseTransformDirection(normal,viewMatrix).y;
  float depth=smoothstep(0.,0.52,p.y-mix(6.,6.72,high));
  float dry=smoothstep(0.52,1.03,0.53*meshUV.x+0.24*depth+0.54*(flow-0.5)+0.21*(crust-0.5));
  float pores=smoothstep(0.58,0.71,0.52*crust+0.48*grit);
  float ridge=smoothstep(0.29,0.75,deposit+0.38*(grit-0.5));
  float colony=texture(noiseVolume,p*vec3(0.19,0.13,0.17)).r;
  float moss=smoothstep(0.46,0.59,0.32*flow+0.22*deposit+0.21*grit+0.25*colony+
    0.1*(grain-0.5)+0.005*high-0.13*(1.-meshUV.x)-0.035*up);
  vec3 lime=mix(vec3(0.164,0.094,0.038),vec3(0.61,0.47,0.256),ridge);
  float stratum=.5+.5*cos(p.y*26.+flow*3.+deposit*2.);
  lime=mix(lime,vec3(.69,.61,.44),.27*stratum);
  vec3 shale=mix(vec3(0.044,0.037,0.028),vec3(0.19,0.163,0.13),ridge);
  vec3 green=mix(vec3(0.028,0.034,0.005),vec3(0.22,0.26,0.032),smoothstep(.31,.77,crust));
  diffuseColor.rgb=mix(mix(lime,shale,.69*high),green,moss)
    *(0.04+0.94*grit+0.48*crust+0.5*grain)*(1.-0.76*pores)*(0.4+0.6*depth)
    *(0.76+0.32*dry)*(0.69+0.28*up);
  float relief=0.014*crust+0.008*grit-0.013*pores+0.009*moss+0.027*flow+0.003*grain;
  vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
  vec3 u=cross(dy,normal),v=cross(normal,dx);
  float det=dot(dx,u);
  normal=normalize(normal-sign(det)*(u*dFdx(relief)+v*dFdy(relief))/max(abs(det),0.000001));
  roughnessFactor=clamp(0.15+0.29*dry+0.08*grit+0.34*moss+0.22*pores,0.18,0.94);
  // Approximate reflections of openings in the canopy on the thin water film.
  vec3 eye=normalize(vViewPosition);
  vec3 ray=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
  float opening=smoothstep(0.50,0.78,ray.y+0.37*(grit-0.5));
  float film=(1.-roughnessFactor)*(1.-pores)*(1.-0.83*moss);
  float fresnel=0.085+0.56*pow(1.-clamp(dot(eye,normal),0.,1.),4.);
  totalEmissiveRadiance=diffuseColor.rgb*mix(.36,.14,high)
    +vec3(0.82,0.93,1.)*opening*film*fresnel;
`

export function terraceRock(group){
  const geo=travertine()
  const material=new T.MeshStandardMaterial({color:0x887453})
  applyTexture(material,'travertine',mineral)
  const mesh=new T.Mesh(geo,material)
  mesh.name='Travertine lip and twin chutes'
  mesh.castShadow=mesh.receiveShadow=true
  group.add(mesh)
}
