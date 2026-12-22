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
export function cascadeBoulder(base=0xffffff){
  // More subdivisions and smaller fractures on stones that frame the water.
  const stone=new T.IcosahedronGeometry(1,19)
  const pos=stone.attributes.position
  for(let i=0;i<pos.count;i++){
    const v=new T.Vector3().fromBufferAttribute(pos,i)
    const band=v.y+.19*v.x-.08*v.z
    const joint=band+.1*noise.noise(v.x*4,v.y*3,v.z*5)
    const chip=Math.exp(-1100*(joint+.27)**2)*smooth(v.x,-.4,.15)
    const h=1-.056*chip+.036*noise.noise(v.x*10,v.y*12,v.z*11)+0.17*noise.noise(v.x*1.6,v.y*2.2,v.z*1.9)+0.07*noise.noise(v.x*5,v.y*6,v.z*5)
    const shape=a=>Math.sign(a)*Math.abs(a)**0.88*h
    const cut=v.y+0.22*v.x+0.07*v.z
    const seam=0.5+0.5*Math.tanh(24*(cut-0.22))
    const y=shape(v.y)-0.18*Math.max(0,cut-0.32)
    pos.setXYZ(i,shape(v.x)+0.082*seam,y,shape(v.z)*(1-0.092*seam))
  }
  // Water-polished faces share smooth normals. Retain sharp edges at larger fractures.
  const colors=new T.BufferAttribute(new Float32Array(pos.count*3),3)
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
    const dust=noise.noise(11*x,9*y,11*z),mottle=noise.noise(x*3,y*4,z*3)
    const bed=y+.19*x-.08*z+.04*mottle
    const moss=smooth(y+.85*mottle+.84*dust,.48,.84)
    const vein=Math.exp(-900*(bed-.19)**2)*smooth(x,-.4,.1)
    const c=new T.Color(base).multiply(new T.Color(1,1,.95).lerp(new T.Color(.35,.68,.12),moss))
    c.multiplyScalar((.38+.78*smooth(y+.13*dust,-.28,.13))*(1.12+.61*mottle+.4*dust+.8*vein))
    colors.setXYZ(i,c.r,c.g,c.b)
  }
  stone.setAttribute('color',colors)
  return toCreasedNormals(stone,.91)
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

function foldNoise(x,z){return noise.noise(x*1.6,z*2.7,.6)}

function shelf(x,t){
  const z=mix(-19.06,-22.72,t)
  const across=x-chuteDrift(T.MathUtils.clamp((z+21.88)/2.31,0,1))
  const [cx,level,end,width,top,start]=nearest(across,upper)
  const u=T.MathUtils.clamp((z-start)/(end-start),0,1.3)
  const chute=top-(top-level)*u**1.35-.083*(1+Math.cos(11*u+cx))
  const seam=across+.28*Math.cos(4*z+2*foldNoise(x,z))
  const spine=smooth(seam,7.35,7.68)*(1-smooth(seam,7.75,8.09))
  const folds=noise.noise(x*2.7,z*2.4,1.4)
  const chips=noise.noise(x*10,z*9,3.8)
  const pocket=.32*folds+.15*Math.sin(3.1*z+cx)+.11*Math.cos(6.6*z-x)
  const out=smooth(Math.abs(across-cx)-width*.5+Math.min(.03,pocket),-.05,.18)
  const toe=smooth(z,-20.37,-19.06)
  const shoulder=mix(8.42,6.62,smooth(z+.35*Math.sin(x*3+z),-21.89,-19.54))
    +.12*spine+.34*folds+0.13*chips+0.085*Math.tanh(5*folds+chips)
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
  const front=section(sill,3.8,10.1,242,60,10)
  const back=section(shelf,4.1,9.98,148,88,1)
  const parts=[front,back]
  for(const g of parts){
    const {position:p,uv}=g.attributes
    const copy=p.clone(),stride=g.parameters.widthSegments+1
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i),bank=uv.getX(i)
      if(bank<.08)continue
      // Retain the hydrologic cross section along the moving crest.
      if(g===front){
        const [cx,,,width]=nearest(x,lower)
        if(Math.abs(x-cx)<width*.5+.32)continue
      }
      const layer=noise.noise(x*1.7,y*.72,z*1.22)
      const level=y+.2*layer+.14*Math.cos(3*x+z)
      const lip=.5+.5*Math.cos(level*19)
      const edge=Math.abs(2*(i%stride)/(stride-1)-1)**12
      const mean=i%stride>1&&i%stride<stride-2?
        (copy.getY(i-2)+copy.getY(i+2)+copy.getY(i-1)+copy.getY(i+1))/4:y
      p.setXYZ(i,x+bank*(.38*edge*layer+.073*lip+.14*layer),
        y+.66*bank*(mean-y)+bank*(.12*layer+.044*lip-.24*edge),
        z+bank*(.21*layer+.087*lip**3))
    }
    g.computeVertexNormals()
  }
  // The submerged bowl links both rims. Banks narrow around the two
  // streams and widen into the middle pool without entering the feeds.
  const bowl=new T.PlaneGeometry(1,1,86,68)
  const {position,uv}=bowl.attributes
  for(let i=0;i<position.count;i++){
    const u=uv.getX(i)*2-1,t=uv.getY(i)
    const z=-15.59-6.84*t
    const fold=noise.noise(4*u,z*.94,1)
    const x=6.98+u*(3.28+.37*fold+.31*Math.sin(t*7))
    const bank=smooth(Math.abs(u+.18*Math.sin(t*9))+.16*Math.sin(18*t+2*u)+.21*fold,.53,.98)
    const level=5.81+1.94*smooth(t+.062*Math.cos(u*6),.54,1)
    const height=level-.57*(1-smooth(t,0,.26))+bank*(.92+.48*fold+.13*Math.cos(23*t+u))
      -.79*smooth(Math.abs(u),.89,1)
    position.setXYZ(i,x,height,z+.32*fold)
    uv.setX(i,bank)
  }
  bowl.computeVertexNormals()
  parts.push(bowl)
  for(const side of [-1,1]){
    for(let i=0;i<13;i++){
      const z=-15.6-.55*i+.18*Math.sin(i*3.2+side)
      const x=7+side*(2.61+.45*Math.sin(i+side))
      const y=5.59+.56*smooth(i,1,3)+.12*Math.sin(i*3)+2.12*smooth(i,6,12)
      const block=new T.SphereGeometry(1,17,10)
      const {position:p,uv}=block.attributes
      for(let j=0;j<p.count;j++){
        const a=p.getX(j),b=p.getY(j),c=p.getZ(j)
        const r=.69+.19*Math.sin(4*i+side)+.44*noise.noise(a*2+i,b*2,c*2)
        const lip=.094*Math.cos(13*b+a*2+c*2)
        p.setXYZ(j,x+a*(r+lip)+.22*c,y+(.5+.32*Math.sin(i)**2)*Math.tanh(2*b)*r-.14*a,z+c*(r+lip)*1.28)
        uv.setX(j,.83+.14*b)
      }
      block.computeVertexNormals()
      parts.push(block)
    }
  }
  // Nested calcite lobes project from the dry shoulders of each spill.
  for(const [x,w] of [[4.13,.43],[5.98,.41],[7.89,.36],[9.52,.38],[7.69,.29]]){
    for(let i=0;i<5;i++){
      const upper=x===7.69
      if(upper&&i===0)continue
      const y=upper?6.89+.237*i:5.82+.188*i
      const z=upper?-19.65-.4*i:-15.27-.034*i
      const g=new T.SphereGeometry(1,20,10)
      const {position:p,uv}=g.attributes
      for(let j=0;j<p.count;j++){
        const a=p.getX(j),b=p.getY(j),c=p.getZ(j)
        const r=1+.22*noise.noise(3*a+x,b+i,3*c)
        p.setXYZ(j,x+w*(a*r+.34*Math.sin(i+x)),y+.2*Math.tanh(1.7*b)*r-.097*c,z+(.38+.12*Math.sin(i+x))*c*r)
        uv.setX(j,.78+.18*b)
      }
      g.computeVertexNormals()
      parts.push(g)
    }
  }
  // Thin arcuate ledges accrete around individual seep pools. Each
  // upstream arc opens at a different angle into the adjoining basin.
  for(const [x,y,z,rx,rz,angle] of [
    [5.26,6.85,-19.93,.84,.59,.65],[4.98,7.24,-20.71,.96,.58,-.35],
    [5.41,7.73,-21.38,1.08,.56,.11],[8.98,6.9,-19.86,.94,.46,-.75],
    [9.47,7.46,-20.94,.69,.79,-.67],[7.57,7.1,-20.24,.41,.53,.26],
    [4.67,6.74,-17.84,.77,.91,.86],[9.45,6.77,-16.97,.78,1.24,-.79]
  ]){
    const arc=new T.PlaneGeometry(1,1,52,18)
    const {position:p,uv}=arc.attributes
    for(let i=0;i<p.count;i++){
      const u=uv.getX(i),v=1-uv.getY(i),theta=angle+(u-.5)*3.94
      const lobe=noise.noise(6*u,x,z)
      const r=.48+.53*Math.sin(Math.PI*v)**.44+.12*lobe
      p.setXYZ(i,x+rx*r*Math.sin(theta),
        y+.073*lobe-1.6*v**2-.58*(2*u-1)**4,z+rz*r*Math.cos(theta))
      uv.setX(i,.52+.35*v)
    }
    arc.computeVertexNormals()
    parts.push(arc)
  }
  // Build out the column below the divide, including a submerged toe.
  for(let i=0;i<5;i++){
    const g=new T.SphereGeometry(1,27,17)
    const {position:p,uv}=g.attributes
    for(let k=0;k<p.count;k++){
      const a=p.getX(k),b=p.getY(k),c=p.getZ(k)
      const y=6.39+.218*i+.54*b
      const r=.29+.04*Math.sin(y*18+2*a)+.14*noise.noise(a*2,b*2+i,c)
      p.setXYZ(k,7.63+.083*Math.cos(2*i)+a*r,y,-19.86-.31*i+.64*c)
      uv.setX(k,.64+.15*a)
    }
    g.computeVertexNormals()
    parts.push(g)
  }
  // A single weathered limestone body supports both cascades and
  // rounds off the submerged edge where the two survey grids stop.
  const foundation=new T.SphereGeometry(1,128,56)
  const {position:bed,uv:wet}=foundation.attributes
  for(let i=0;i<bed.count;i++){
    const a=bed.getX(i),b=bed.getY(i),c=bed.getZ(i)
    const r=noise.noise(a*3,b*2,c*4)
    const f=t=>Math.sign(t)*Math.abs(t)**.63
    const x=6.96+f(a)*(3.51+.37*r)+.19*Math.sin(6*c)
    const z=-18.95+f(c)*(3.76+.34*r)+.13*Math.sin(4*a)
    const slope=smooth(-z,19.65,22.69)
    const level=5.81+1.93*slope+.13*r
    const ridge=noise.noise(6*a,4*b,6*c)
    const erosion=noise.noise(4*a+2,3*b,3*c)
    const ribs=Math.cos(16*b+1.6*ridge+3*a)*smooth(erosion,-.27,.41)
    const y=level-.48+.61*f(b)+.23*ridge+.23*erosion+.038*ribs+.05*Math.sin(x*5+c)
    bed.setXYZ(i,x+(.08*ribs+.46*erosion)*a,y,z+.2*ridge+.08*c*ribs)
    wet.setX(i,.29+.23*r)
  }
  foundation.computeVertexNormals()
  parts.push(foundation)
  // Weathering undercuts the long axes of the exposed flank. Rounded
  // columns of different lengths meet the base beneath the mineral folds.
  for(let i=0;i<17;i++){
    const side=i%2?1:-1
    const z=-15.85-.73*Math.floor(i/2)-.18*side
    const x=6.96+side*(2.73+.33*Math.cos(i*4))
    const y=5.61+1.58*smooth(-z,19.65,22.69)
    const g=new T.SphereGeometry(1,19,14)
    const {position:p,uv}=g.attributes
    for(let k=0;k<p.count;k++){
      const a=p.getX(k),b=p.getY(k),c=p.getZ(k)
      const r=.68+.12*Math.sin(i)+.18*noise.noise(2.4*a,b+i,3*c)
      p.setXYZ(k,x+r*a+.16*b,y+r*b*(.93+.26*Math.cos(i*3))-.12*c,z+r*c-.18*b)
      uv.setX(k,.32+.14*b)
    }
    g.computeVertexNormals()
    parts.push(g)
  }
  // Offset, overlapping scallops grow across the pool at different
  // rates. Short, nested lobes keep the front edge from reading as strata.
  for(let i=0;i<14;i++){
    const g=new T.SphereGeometry(1,32,12)
    const {position:p,uv}=g.attributes
    const cx=5.12+1.24*(i%4)+.43*Math.sin(7*i)
    const cz=-16.36-.73*Math.floor(i/4)+.28*Math.cos(4*i)
    for(let k=0;k<p.count;k++){
      const a=p.getX(k),b=p.getY(k),c=p.getZ(k)
      const phase=noise.noise(a*2.35,i*.53,c*1.6)
      const x=cx+(.93+.41*Math.cos(i))*a+.18*c
      const z=cz+(.63+.14*Math.sin(i))*c+.23*phase-.41*a*a
      const y=6.01+.39*b+.15*phase+.16*Math.sin(x*2+i)
      p.setXYZ(k,x,y,z)
      uv.setX(k,.32+.24*b)
    }
    g.computeVertexNormals()
    parts.push(g)
  }
  // Shallow, offset rimstone pools expand into one another. Keep the
  // downstream aprons under the pool surface, away from the curtain toes.
  for(const [x,z,rx,rz,angle] of [
    [6.43,-16.71,1.9,.77,.23],[8.46,-17.35,1.55,1.04,-.83],
    [5.29,-18.34,1.36,1.14,.42],[7.24,-18.32,1.21,.66,-.42]
  ]){
    const g=new T.SphereGeometry(1,63,14)
    const {position:p,uv}=g.attributes
    for(let i=0;i<p.count;i++){
      const a=p.getX(i),b=p.getY(i),c=p.getZ(i)
      const lobe=noise.noise(2.6*a,2.4*c,x)
      const dx=a*rx*(1+.19*lobe),dz=c*rz*(1+.26*lobe)
      const ridge=.23*Math.exp(-((b-.42)**2)/.062)
      p.setXYZ(i,x+dx*Math.cos(angle)+dz*Math.sin(angle),
        6.09+.19*b+.09*lobe+ridge,z-dx*Math.sin(angle)+dz*Math.cos(angle))
      uv.setX(i,.25+ridge)
    }
    g.computeVertexNormals()
    parts.push(g)
  }
  // The head of the divide broadens into two unequal rounded lobes.
  for(const [x,y,z,rx,ry,rz] of [
    [7.62,6.72,-19.58,.29,.34,.34],[7.52,6.65,-19.52,.21,.23,.21],
    [7.81,6.83,-19.94,.23,.31,.35]
  ]){
    const g=new T.SphereGeometry(1,24,16)
    const {position:p,uv}=g.attributes
    for(let k=0;k<p.count;k++){
      const a=p.getX(k),b=p.getY(k),c=p.getZ(k)
      const r=1+.1*noise.noise(3*a+x,b,3*c)
      p.setXYZ(k,x+a*rx*r,y+b*ry*r,z+c*rz*r)
      uv.setX(k,.57+.14*b)
    }
    g.computeVertexNormals()
    parts.push(g)
  }
  // Keep the new shoulders beneath the channel bed at each inlet.
  for(const g of parts.slice(2)){
    const p=g.attributes.position
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),z=p.getZ(i)
      const rows=z<-18.5?upper:lower
      const drift=rows===upper?chuteDrift(T.MathUtils.clamp((z+21.88)/2.31,0,1)):0
      const [cx,,,width,top,start]=nearest(x-drift,rows)
      const across=Math.abs(x-drift-cx)-width*.5
      const mask=(1-smooth(across,.02,.38))*(1-smooth(Math.abs(z-start),.55,1.3))
      if(rows===lower){
        const distance=Math.abs(x-cx)-width*.66
        const reach=(1-smooth(distance,.04,.32))*smooth(z,start-.36,start+.04)
        p.setZ(i,z-reach*Math.max(0,z-start+.06))
        p.setY(i,p.getY(i)-reach*Math.max(0,p.getY(i)-top+.32))
      }
      if(rows===upper){
        const t=T.MathUtils.clamp((z-start)/2.31,0,1.2)
        const channel=top-1.53*t**1.35-.21
        const reach=1-smooth(across,.05,.37)
        const toe=smooth(z,-20.47,-19.91)
        const height=p.getY(i)
        const limit=Math.min(channel,6.45+.86*(1-toe))
        p.setY(i,height-reach*Math.max(0,height-limit))
      }
      const y=p.getY(i)
      p.setY(i,y-mask*Math.max(0,y-top+.32))
    }
    g.computeVertexNormals()
  }
  // Erosion cuts transverse saddles in the divide. Leave the survey
  // coordinates fixed inside both active streams.
  for(const g of parts){
    const p=g.attributes.position
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
      if(z> -19.16)continue
      const dx=x-7.66-chuteDrift(T.MathUtils.clamp((z+21.88)/2.31,0,1))
      const weight=(1-smooth(Math.abs(dx),.13,.53))*smooth(-z,19.46,20.06)
      const saddle=.37*Math.exp(-((z+20.77+.34*dx)**2)/.098)
      const pocket=.17*Math.exp(-((z+21.63-.42*dx)**2)/.057)
      p.setXYZ(i,x+weight*.115*Math.sin(z*4.7),y-weight*(saddle+pocket),z)
    }
    g.computeVertexNormals()
  }
  return mergeGeometries(parts)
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
