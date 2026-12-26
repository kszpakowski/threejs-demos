import {CatmullRomCurve3,MathUtils,Vector3} from 'three'
import {pathY,pathZ} from '@jungle/three-assets/riverTerrain'
import {cenoteShots} from './cenoteLayout.js'

const {clamp,lerp}=MathUtils
// Heights are support levels. In deep water a swimmer floats at the surface.
const westEnd=-22.99
const trail=x=>[x,pathY(-x-5.99),pathZ(-x-5.99,-1)]
const curve=points=>new CatmullRomCurve3(points.map(p=>new Vector3(...p)))
export const descent=curve([
  trail(westEnd),[-25,9.89,-6.76],[-26.6,9.31,-4.5],[-26.2,7.85,-1],
  [-24.7,6.9,2],[-23,5.79,6],[-20,4.59,8.4],[-16,3.15,9.5],
  [-12,1.9,11.3],[-8,.6,10.9],[-5,-.8,8.3]
])
export const ascent=curve([
  [.4,-.8,2],[1.08,.35,0],[1.75,1.7,-2.1],[3,2.95,-4.5],
  [4.3,4.83,-6.7],[5.3,6.2,-9.6],[6.5,5.55,-11]
])
// Overlap the bridge trail for a continuous handoff in either direction.
const approach=Array.from({length:31},(_,i)=>new Vector3(...trail(-8-i*.5)))
const west=[...approach.slice(0,-1),...descent.getSpacedPoints(104)]
const water=points=>points.map(([x,z])=>new Vector3(x,-.8,z))
const [,entrance]=cenoteShots[0]
const cave=water([[-3,5],[-3.34,-1],[-3.61,-4.55],[-4.18,-7.24],[-4.94,-10.07],
  [-6.85,-12.1],[-8.75,-14],[-9.77,-16.2],[entrance[0],entrance[2]],[-8,-24],[-7,-27]])
const climb=ascent.getSpacedPoints(54)
const pools=[climb.at(-1),new Vector3(6.5,5.55,-14),new Vector3(6.45,6.32,-15.65),new Vector3(6.5,6.32,-18)]

function nearest(points,x,z,start=1){
  let distance=Infinity,px,pz,y
  for(let i=start;i<points.length;i++){
    const a=points[i-1],b=points[i],u=b.x-a.x,v=b.z-a.z
    const t=clamp(((x-a.x)*u+(z-a.z)*v)/(u*u+v*v),0,1)
    const X=a.x+t*u,Z=a.z+t*v,d=(x-X)**2+(z-Z)**2
    if(d<distance){
      distance=d
      px=X
      pz=Z
      y=lerp(a.y,b.y,t)
    }
  }
  return {x:px,y,z:pz,distance:Math.sqrt(distance)}
}

export const westMargin=(x,z)=>nearest(west,x,z)
const basin=water([[-4.45,7.3],[-3,5],[-.5,3.5],[1,3.4]])
export const riverWalk={west,basin,cave,climb,pools}

// The bridge crosses the water at a different height. Resolve the deck
// before projecting onto these overlapping swimming and walking corridors.
export function riverStep(out,eye,dx,dz,height){
  if(eye.x>9)return false
  if(eye.x>=-20 && eye.z<6 && eye.z>(eye.x>0?-1.6:-9) &&
     (eye.y===0 || eye.y>4.5))return false
  const x=eye.x+dx,z=eye.z+dz
  let limit=Infinity
  function lane(points,width,start=1){
    const p=nearest(points,x,z,start)
    const excess=p.distance-width
    if(Math.max(0,excess)>=limit)return
    limit=Math.max(0,excess)
    const f=width/Math.max(width,p.distance)
    out.set(lerp(p.x,x,f),p.y+height,lerp(p.z,z,f))
  }
  lane(west,lerp(.54,.62,MathUtils.smoothstep(-x,20,22)),22)
  lane(climb,.53)
  lane(cave,.78)
  lane(basin,1.84)
  lane(pools,.95)
  // At a fork the closest boundary can change sides in one stride. Blend
  // support across the overlap so a lateral step cannot drop off a shelf.
  if(out.z>0&&out.x> -8){
    const bank=out.x< -3?nearest(west,out.x,out.z):nearest(climb,out.x,out.z)
    const blend=Math.min(MathUtils.smoothstep(out.z,0,1.5),MathUtils.smoothstep(out.x,-8,-6))
    const w=1-MathUtils.smoothstep(bank.distance,.65-.33*blend,1.05)
    out.y=height+lerp(-.8,bank.y,w)
  }else if(out.z< -9.8&&out.z> -12&&out.x>4){
    const lip=nearest(climb,out.x,out.z)
    out.y=height+lerp(5.55,lip.y,1-MathUtils.smoothstep(lip.distance,.35,1.12))
  }
  if(out.x< -19&&out.z<0){
    out.y=lerp(pathY(-out.x-5.99)+height,out.y,MathUtils.smoothstep(-out.x,20,22))
  }
  // Maintain freeboard even when crouching in water.
  const level=out.x>4?6*MathUtils.smoothstep(-out.z,8,9.8)+.72*MathUtils.smoothstep(-out.z,14,15.65):0
  out.y=Math.max(level+.52,out.y)
  return true
}
