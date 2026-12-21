import * as T from 'three'
import { ImprovedNoise } from 'three/addons/math/ImprovedNoise.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { applyTexture } from '../procedural.js'
import { spills,lipOffset,chuteDrift } from './terraceLayout.js'

// 01-tarasy A/C define the crest and divider. B sees the undercut from
// 1.3 m. Both static sections use world metres, with inferred submerged
// returns buried in the pool and banks. One indexed batch for both tiers.
const noise=new ImprovedNoise()
const smooth=T.MathUtils.smoothstep
const mix=T.MathUtils.lerp
const lower=spills.slice(0,3), upper=spills.slice(3)
function nearest(x,rows){
  return rows.reduce((a,b)=>Math.abs(a[0]-x)<Math.abs(b[0]-x)?a:b)
}

// Follow the section from submerged toe over the overhang to the back.
// Each pair of points gives the exposed and scoured sections (y,z).
const rim=[
  [5.51,-15.08,5.51,-15.22],
  [5.97,-15.14,5.97,-15.32],
  [6.22,-15.11,6.22,-15.33],
  [6.52,-15.01,6.43,-15.31],
  [6.73,-15.09,6.52,-15.30],
  [6.83,-15.25,6.59,-15.38],
  [6.87,-15.49,6.65,-15.52],
  [6.82,-15.68,6.64,-15.68],
  [6.64,-15.89,6.59,-15.89],
  [6.37,-15.99,6.37,-15.99],
  [5.52,-16.13,5.52,-16.13]
]

function sill(x,t){
  const k=Math.min(rim.length-2,Math.floor(t))
  const [a,b,c,d]=rim[k].map((v,i)=>mix(v,rim[k+1][i],t-k))
  const [cx,,,width]=nearest(x,lower)
  const edge=Math.abs(x-cx)-width*0.5
  const shoulder=smooth(edge+0.035*Math.sin(b*13+x*11),-0.045,0.19)
  const flute=noise.noise(x*6,a*1.3,b*4)
  const relief=noise.noise(x*3,a*3,b*2)
  const pits=noise.noise(x*15,a*13,b*14)
  const bulge=0.105*Math.sin(x*3.4)+0.13*flute+0.105*relief+0.081*pits
  const shelf=shoulder*smooth(t,2,5)*(1-smooth(t,7,9))
  const notch=-.158*Math.exp(-((x-5.86)**2)/.115)+.065*Math.cos(x*7.2)-.024
  // Narrow hanging lobes below the crest. Keep the scoured profile
  // intact through the spill and tuck the toe behind the projecting lip.
  const face=shoulder*smooth(t,0.8,2.4)*(1-smooth(t,3.8,5.6))
  const drips=smooth(noise.noise(x*8.2,a*1.6,b*2)+0.12*pits,-0.45,0.54)
  const hollow=shoulder*(1-smooth(t,1.4,3.1))
  const y=-face*0.085*drips+notch*shelf+mix(c,a,shoulder)+(0.2+0.8*shoulder)*
    (0.078*relief+0.072*pits+0.046*Math.cos(4.1*x)-.043+.045*Math.sin(x*5.45))
  const z=face*(0.106*drips-0.038)-hollow*0.128+lipOffset(x)+mix(d,b,shoulder)
    -.17*(1-smooth(t,2,5))+bulge*shoulder*(1-smooth(t,4,8))+0.019*pits
  return [x+0.035*pits*shoulder,y,z,shoulder]
}

function shelf(x,t){
  const z=mix(-19.06,-22.72,t)
  const across=x-chuteDrift(T.MathUtils.clamp((z+21.88)/2.31,0,1))
  const [cx,level,end,width,top,start]=nearest(across,upper)
  const u=T.MathUtils.clamp((z-start)/(end-start),0,1.3)
  const chute=top-(top-level)*u**1.35
  const spine=smooth(across,7.35,7.68)*(1-smooth(across,7.75,8.09))
  const folds=noise.noise(x*2.7,z*2.4,1.4)
  const chips=noise.noise(x*10,z*9,3.8)
  const out=smooth(Math.abs(across-cx)-width*0.5+0.048*folds,-0.05,0.18)
  const toe=smooth(z,-20.37,-19.06)
  const shoulder=mix(8.42,6.62,smooth(z,-21.89,-19.54))
    +0.39*spine+0.31*folds+0.13*chips+0.085*Math.tanh(5*folds+chips)
  const y=mix(chute-0.121+0.068*folds+0.031*chips,shoulder,out)
    -0.49*toe**3+0.32*smooth(-z,21.82,22.72)
  return [x+out*0.036*chips,y,z+out*(0.092*folds+0.032*chips),out]
}

function section(shape,left,right,n,m,length){
  const geo=new T.PlaneGeometry(1,1,n,m)
  const p=geo.attributes.position
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    const [x,y,z,bank]=shape(mix(left,right,i/n),length*(1-j/m))
    // UV.x stores distance from active water, normalized over the bank.
    geo.attributes.uv.setX(j*(n+1)+i,bank)
    p.setXYZ(j*(n+1)+i,x,y,z)
  }
  geo.computeVertexNormals()
  return geo
}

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
  vec3 shale=mix(vec3(0.044,0.037,0.028),vec3(0.19,0.163,0.13),ridge);
  vec3 green=mix(vec3(0.028,0.034,0.005),vec3(0.22,0.26,0.032),smoothstep(.31,.77,crust));
  diffuseColor.rgb=mix(mix(lime,shale,high),green,moss)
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
  const geo=mergeGeometries([section(sill,3.8,10.1,242,60,10),section(shelf,4.1,9.98,148,88,1)])
  const material=new T.MeshStandardMaterial({color:0x887453})
  applyTexture(material,'travertine',mineral)
  const mesh=new T.Mesh(geo,material)
  mesh.name='Travertine lip and twin chutes'
  mesh.castShadow=mesh.receiveShadow=true
  group.add(mesh)
}
