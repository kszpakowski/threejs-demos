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

// The three foreground stones share a padded six-face mineral atlas.
export function cenoteBoulder(index=0,steps=27){
  if(!Number.isInteger(index)||index<0||index>=rootStones.length)throw new RangeError('boulder index')
  const [cx,cy,cz,rx,ry,rz]=rootStones[index]
  return mineralShell(steps,(x,y,z)=>{
    const noise=(s,stretch=1)=>field.noise(x*s+17*index,y*s*stretch+4,z*s+5)
    const warp=noise(2.5),chip=noise(8,1.3),pore=noise(21)
    const plane=Math.max(.77,x+.26*z,-x+.14*y,.96*z-.19*x,-z-.12*x,
      1.24*y-.24*x+.16*z,-1.23*y-.13*z,.86*x+.79*y-.53*z,-.62*x+.72*y+.77*z)
    // Intersect a tilted bed with oblique joints and dissolve the shoulders.
    const fault=Math.min(Math.abs((x+.4*z)/plane+.24+.11*warp),
      Math.abs((z-.23*x)/plane-.38+.09*chip),Math.abs((y-.24*x)/plane-.15+.12*warp))
    const joint=Math.exp(-21*fault)
    const ledge=smoothstep((y-.24*x)/plane+.06*warp,.13,.21)
    const cavities=smoothstep(noise(13,1.3)+.19*chip,.21,.56)
    const erosion=.071*cavities+.043*(1-ledge)
    const r=(.95+.13*warp+.056*chip+.031*pore-.19*joint-erosion)/plane
    const level=cy+y*r*ry-.115*Math.max(0,-y)**3+.055*x-.036*z
    const moss=(1-smoothstep(level+.14*chip+.08*warp,.03,.3))*smoothstep(noise(5)+pore*.36,-.49,.18)
    const value=(1+.32*warp+.28*chip+.19*pore)*(1-.66*joint)*(1-.55*cavities)
    return [cx+x*r*rx,level,cz+z*r*rz,value*(1-.66*moss),value*(.96-.42*moss),value*(.87-.7*moss)]
  })
}

// A continuous, flared limestone footing. The top intersects all three
// stones and catches the central root bundle just above the waterline.
function outcrop(cx,cz,rx,rz,top,steps){
  return mineralShell(steps,(x,y,z)=>{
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
  // Sample only this stone's triangles, even where adjacent stones overlap.
  const g=rocks.geometry,p=g.attributes.position
  const faces=g.index.count/(3*rootStones.length)
  const [x,y,z,rx,ry,rz]=rootStones[index]
  const ray=new T.Ray(new T.Vector3(x,y,z)),a=new T.Vector3(),b=a.clone(),c=a.clone(),hit=a.clone()
  const path=[]
  for(let row=4;row<=52;row++){
    const u=2*Math.PI*(turn+.036*Math.sin(row*.085+turn*11)),v=Math.PI*row/92
    ray.direction.set(-rx*Math.cos(u)*Math.sin(v),ry*Math.cos(v),rz*Math.sin(u)*Math.sin(v)).normalize()
    for(let i=index*faces*3;i<(index+1)*faces*3;i+=3){
      a.fromBufferAttribute(p,g.index.getX(i))
      b.fromBufferAttribute(p,g.index.getX(i+1))
      c.fromBufferAttribute(p,g.index.getX(i+2))
      if(!ray.intersectTriangle(a,b,c,false,hit))continue
      path.push(hit.clone().sub(ray.origin))
      break
    }
  }
  if(path.length!==49)throw Error('Incomplete boulder contact path')
  // Bridge narrow pits instead of following them below the neighbouring
  // ridges. Smooth this support profile, then bury the last few rings.
  const profile=path.map((point,i)=>{
    const radius=point.length()
    let support=radius
    for(let j=Math.max(i-5,0);j<=Math.min(i+5,path.length-1);j++){
      support=Math.max(support,path[j].length()-.003*(j-i)**2)
    }
    return support
  })
  return path.map((point,i)=>{
    const left=profile[i-1]??profile[i],right=profile[i+1]??profile[i]
    const radius=(left+2*profile[i]+right)/4
    return point.setLength(radius+.012-.00125*Math.max(0,i-40)**2).add(ray.origin)
  })
}

export function cenoteOutcrop(steps=15){
  const lobes=rootStones.map(([x,,z,rx,,rz])=>outcrop(x,z,rx*1.17,rz*1.21,-.075,steps))
  return mergeGeometries([outcrop(-.24,.04,.82,.87,.13,steps),...lobes])
}
