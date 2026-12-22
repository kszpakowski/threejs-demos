import * as T from 'three'
import {mergeGeometries,mergeVertices,toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js'
import {ImprovedNoise} from 'three/addons/math/ImprovedNoise.js'
import {spills,lipOffset,chuteDrift} from './riverWater.js'

export function terraceCobble(detail=3){
  // Weld before smoothing. Only the export needs texture islands.
  const source=new T.IcosahedronGeometry(1,detail)
  source.deleteAttribute('normal')
  source.deleteAttribute('uv')
  const g=mergeVertices(source)
  const p=g.attributes.position
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const weather=.075*noise.noise(2*x,y*2,z*2)+.026*noise.noise(x*6,y*6,z*6)
    const r=1+weather+.084*x*z-.11*x
    const cap=y*(1.17-.23*y*y)
    p.setXYZ(i,r*x+.14*y,cap*r+.068*x-.061*z,z*r*(1-.16*x)+.07*x*x)
  }
  g.computeVertexNormals()
  return g
}

export function gorgeBlock(){
  const source=new T.IcosahedronGeometry(1,14)
  source.deleteAttribute('normal')
  source.deleteAttribute('uv')
  const g=mergeVertices(source)
  const p=g.attributes.position
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const fold=noise.noise(x*2,y*2,z*2)
    const grain=noise.noise(x*8,y*9,z*7)
    const plane=y+.21*x-.12*z+.13*fold
    const crack=Math.exp(-21*Math.abs(plane-.18))+.68*Math.exp(-24*Math.abs(plane+.49))
    const joint=Math.exp(-17*Math.abs(x+.23*z+.21*y+.26+.12*grain))
    const r=1+.184*fold+.051*grain-.16*crack-.12*joint
    const edge=a=>Math.sign(a)*Math.abs(a)**.64*r
    p.setXYZ(i,edge(x)+.096*Math.tanh(14*(plane-.18)),
      Math.min(edge(y),.91-.17*x+.09*z+.15*grain-.16*joint),edge(z)-.12*x)
  }
  g.computeVertexNormals()
  return g
}
export function cascadeBoulder(){
  // More subdivisions and smaller fractures on stones that frame the water.
  const stone=new T.IcosahedronGeometry(1,6)
  const pos=stone.attributes.position
  for(let i=0;i<pos.count;i++){
    const v=new T.Vector3().fromBufferAttribute(pos,i)
    const h=1+0.22*noise.noise(v.x*1.6,v.y*2.2,v.z*1.9)+0.07*noise.noise(v.x*5,v.y*6,v.z*5)
    const shape=a=>Math.sign(a)*Math.abs(a)**0.67*h
    const cut=v.y+0.22*v.x+0.07*v.z
    const seam=0.5+0.5*Math.tanh(24*(cut-0.22))
    const y=shape(v.y)-0.18*Math.max(0,cut-0.32)
    pos.setXYZ(i,shape(v.x)+0.082*seam,y,shape(v.z)*(1-0.092*seam))
  }
  // Water-polished faces share smooth normals. Retain sharp edges at larger fractures.
  return toCreasedNormals(stone,0.62)
}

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


export function basinLip(upper){
  return upper?section(shelf,4.1,9.98,68,22,1):section(sill,3.8,10.1,82,18,10)
}

export function travertine(){
  const geo=mergeGeometries([section(sill,3.8,10.1,242,60,10),section(shelf,4.1,9.98,148,88,1)])
  return geo
}

export function roundIronStone(geometry){
  // Soften the squared limestone prototype into a stream-worn cobble.
  const positions=geometry.attributes.position
  const corner=new T.Vector3()
  for(let i=0;i<positions.count;i++){
    corner.fromBufferAttribute(positions,i)
    corner.multiplyScalar(0.58+0.42/corner.length())
    positions.setXYZ(i,corner.x,corner.y,corner.z)
  }
  geometry.computeVertexNormals()
  return geometry
}
