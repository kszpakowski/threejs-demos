import {mineralShell} from './stone.js'
import * as T from 'three'
import {ImprovedNoise} from 'three/addons/math/ImprovedNoise.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

export const bedLevel=-1.24
// Local ellipsoid centers and radii, shared by the root feet and rock surfaces.
export const rootStones=[
  [-.39,.09,-.75,.71,.56,.59],
  [.48,.04,.92,.62,.44,.55],
  [-1.16,.035,.56,.42,.3,.38]
]

const field=new ImprovedNoise()
const {smoothstep}=T.MathUtils

// Keep the coarse shoreline instances separate. Only the three stones seen
// through the hanging roots need centimetre-scale displacement.
const n=144,h=92
export function cenoteBoulder(index=0){
  if(!Number.isInteger(index)||index<0||index>=rootStones.length)throw new RangeError('boulder index')
  const [cx,cy,cz,rx,ry,rz]=rootStones[index]
  const geo=new T.SphereGeometry(1,n,h)
  const {position,uv}=geo.attributes
  const color=[]
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),y=position.getY(i),z=position.getZ(i)
    const noise=(s,stretch=1)=>field.noise(x*s+17*index,y*s*stretch+4,z*s+5)
    const bulge=noise(1.63)
    const layer=noise(3.2,1.18)
    const chip=noise(9,1.3)
    const pore=noise(27)
    const vein=Math.abs(noise(3.3)+.19*chip)
    const fissure=(1-smoothstep(vein,.01,.095))*smoothstep(layer,-.23,.33)
    const pitted=smoothstep(noise(2.4),-.32,.4)
    const r=1+.185*bulge+.046*layer+.026*chip+.013*pore*pitted-.036*fissure
    const px=x*r*rx,py=y*r*ry,pz=z*r*rz
    const level=cy+py+.055*x-.036*z
    position.setXYZ(i,cx+px,level,cz+pz)
    const damp=1-smoothstep(level+.085*chip,.025,.25)
    const moss=damp*smoothstep(noise(5)+pore*.36,-.67,.22)
    const value=(1+.34*layer+.26*chip+.25*pore)*(1-.59*fissure)*(1-.32*damp)
    color.push(value*(1-.53*moss),value*(.96-.21*moss),value*(.86-.75*moss))
    uv.setXY(i,uv.getX(i)*2,uv.getY(i))
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(color,3))
  geo.computeVertexNormals()
  return weldSeam(geo,n,h)
}

// The UV seam duplicates each vertex. Average the two lighting normals.
function weldSeam(geo,n,h){
  const normals=geo.attributes.normal,a=new T.Vector3(),b=new T.Vector3()
  for(let j=0;j<=h;j++){
    const i=j*(n+1)
    a.fromBufferAttribute(normals,i).add(b.fromBufferAttribute(normals,i+n)).normalize()
    normals.setXYZ(i,a.x,a.y,a.z)
    normals.setXYZ(i+n,a.x,a.y,a.z)
  }
  return geo
}

// A continuous, flared limestone footing. The top intersects all three
// stones and catches the central root bundle just above the waterline.
function outcrop(cx,cz,rx,rz,top){
  return mineralShell(15,(x,y,z)=>{
    // Project the whole footing onto a shared pair of joint directions.
    // The local bevels vary while beds continue across the lobe boundaries.
    const edge=Math.max(.74,Math.abs(x+.18*z),Math.abs(z-.16*x),
      .68*x-.85*z+.19*y,.84*z-.63*x-.22*y,Math.abs(y))
    const u=x/edge,v=y/edge,w=z/edge
    const px=cx+rx*u,pz=cz+rz*w
    const chip=field.noise(4*px,3*v,5*pz)
    const seam=Math.min(Math.abs(px-.24*pz+.21+.045*chip),
      Math.abs(pz+.27*px-.28+.078*chip),Math.abs(px-.27*pz-.62+.05*chip))
    const cut=Math.exp(-12*seam)*smoothstep(v,-.89,-.21)
    const level=bedLevel-.32+(top-bedLevel+.32)*(.5+.5*v)
    const bed=Math.sin(14*(level+.15*px+.08*pz+.03*chip))
    const width=.97-.14*v+.063*chip+.038*bed-.09*cut
    const crown=smoothstep(v,.32,.94)
    const h=level+.042*chip-.085*px-.048*pz-.24*cut
      -.09*crown*(.53+.47*chip)*smoothstep(Math.hypot(u,w),.56,1.02)
    const c=(.75+.18*chip+.085*bed-.55*cut)*(.72+.28*smoothstep(h,bedLevel,0))
    return [cx+rx*u*width,h,cz+rz*w*width,c*.96,c,c*.91]
  })
}

// Read the displaced mesh along a winding meridian, then bury the tip
// inside the rock. The upper roots remain free to move above this collar.
export function rootCollar(rocks,index,turn){
  const {position,normal}=rocks.geometry.attributes
  const path=[]
  for(let row=4;row<=52;row+=4){
    const u=turn+.036*Math.sin(row*.085+turn*11)
    const col=Math.round((u-Math.floor(u))*n)
    const k=(index*(h+1)+row)*(n+1)+col
    const p=new T.Vector3().fromBufferAttribute(position,k)
    const outward=new T.Vector3().fromBufferAttribute(normal,k)
    path.push(p.addScaledVector(outward,row<44?.008:-.006*(row-44)))
  }
  return path
}

export function cenoteOutcrop(){
  const lobes=rootStones.map(([x,,z,rx,,rz])=>outcrop(x,z,rx*1.17,rz*1.21,-.075))
  return mergeGeometries([outcrop(-.24,.04,.82,.87,.13),...lobes])
}
