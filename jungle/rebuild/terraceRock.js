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
  const bulge=0.24*Math.sin(x*3.4)+0.13*flute+0.105*relief+0.054*pits
  const shelf=shoulder*smooth(t,2,5)*(1-smooth(t,7,9))
  const notch=-.158*Math.exp(-((x-5.86)**2)/.115)+.065*Math.cos(x*7.2)-.024
  const y=notch*shelf+mix(c,a,shoulder)+(0.2+0.8*shoulder)*
    (0.078*relief+0.044*pits+0.046*Math.cos(4.1*x)-.043+.045*Math.sin(x*5.45))
  const z=lipOffset(x)+mix(d,b,shoulder)+bulge*shoulder*(1-smooth(t,4,8))+0.019*pits
  return [x+0.035*pits*shoulder,y,z]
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
    +0.39*spine+0.24*folds+0.103*chips
  const y=mix(chute-0.121+0.068*folds+0.031*chips,shoulder,out)
    -0.49*toe**3+0.32*smooth(-z,21.82,22.72)
  return [x+out*0.036*chips,y,z+out*(0.092*folds+0.032*chips)]
}

function section(shape,left,right,n,m,length){
  const geo=new T.PlaneGeometry(1,1,n,m)
  const p=geo.attributes.position
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    const [x,y,z]=shape(mix(left,right,i/n),length*(1-j/m))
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
  float pores=smoothstep(0.59,0.76,0.65*crust+0.35*grit);
  float ridge=smoothstep(0.36,0.78,deposit+0.34*(grit-0.5));
  float up=inverseTransformDirection(normal,viewMatrix).y;
  float moss=smoothstep(0.54,0.69,0.48*flow+0.35*deposit+0.23*grit+0.11*high);
  float dry=smoothstep(0.43,0.72,0.68*flow+0.25*crust+0.08*up);
  float depth=smoothstep(0.,0.46,p.y-mix(6.,6.72,high));
  vec3 lime=mix(vec3(0.154,0.104,0.052),vec3(0.51,0.427,0.268),ridge);
  vec3 shale=mix(vec3(0.039,0.033,0.026),vec3(0.14,0.125,0.098),ridge);
  vec3 green=mix(vec3(0.031,0.044,0.008),vec3(0.143,0.18,0.029),crust);
  diffuseColor.rgb=mix(mix(lime,shale,high),green,moss)
    *(0.33+0.69*grit+0.63*crust)*(1.-0.74*pores)*(0.58+0.42*depth)
    *(0.62+0.46*dry)*(0.78+0.29*up);
  totalEmissiveRadiance=diffuseColor.rgb*mix(.31,.16,high);
  float relief=0.014*crust+0.005*grit-0.016*pores+0.016*moss+0.028*flow;
  vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
  vec3 u=cross(dy,normal),v=cross(normal,dx);
  float det=dot(dx,u);
  normal=normalize(normal-sign(det)*(u*dFdx(relief)+v*dFdy(relief))/max(abs(det),0.000001));
  roughnessFactor=clamp(0.19+0.32*dry+0.08*grit+0.31*moss+0.22*pores,0.2,0.94);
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
