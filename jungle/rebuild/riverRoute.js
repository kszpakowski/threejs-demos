import {CatmullRomCurve3,MathUtils,Vector3} from 'three'
import {pathY,pathZ} from '@jungle/three-assets/riverTerrain'
import {origin,waterJoin} from '@jungle/three-assets/chamberGeometry'
import {cenoteDistance} from './cenoteLayout.js'
import {sampleGround} from '@jungle/three-assets/terraceTerrain'
import {airframe} from '@jungle/three-assets/wreckCanopy'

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

export const descentMargin=(x,z)=>nearest(west,x,z,31)
export const westMargin=(x,z)=>nearest(west,x,z)
const ledge=sampleGround(8.7,-26,cenoteDistance)
export const accessTrunk=curve([
  [8.7,ledge,-26],[7.23,9.25,-28.3],[6.8,9.23,-30.35],
  airframe(-.22,-1.25,4.6).toArray(),airframe(0,-1.15,3.31).toArray()
])
const wreck=[
  new Vector3(7.14,6.5,-19.35),new Vector3(7.42,6.91,-20.56),
  new Vector3(7.24,8.11,-22.18),new Vector3(7.46,8.71,-23.78),new Vector3(8.49,9.8,-25.13),
  ...accessTrunk.getSpacedPoints(16).slice(0,12).map((p,i)=>p.setY(p.y+.48-.012*i-.15*MathUtils.smoothstep(i,9,12))),
  ...[4.72,3.5,2.5,1.5,.5,-.4,-1.12].map(z=>{
    const p=airframe(0,.55,z)
    return p.setY(p.y-1.65)
  })
]
const upper=[...pools,...wreck]
export const riverWalk={west,climb,pools,wreck}

// Water occupies the lower level even underneath the bridge and terraces.
// Only the two shallow landings change the swimmer's support height.
export function riverStep(out,eye,dx,dz,height){
  let x=eye.x+dx,z=eye.z+dz
  if(eye.y===0)return false
  // On uneven shelves the player squats instead of crawling. Ease into
  // this stance on the lower west bend and below the falls. Deep water
  // still holds the crouched eye at the same 0.52 m freeboard.
  const westBend=MathUtils.smoothstep(z,2,6)
  const falls=MathUtils.smoothstep(x,-3,0)*MathUtils.smoothstep(-z,-4,-1)
  height=Math.max(height,1.1*Math.max(westBend,falls))
  if(eye.y<1.6){
    // Match the two rendered water sheets at the shader seam. Normally
    // the rock sweep stops movement well before their outer edges.
    if(eye.z< -21)x=Math.min(x,-1.01)
    if(x< -1&&z<waterJoin){
      x=Math.max(origin[0]-13,x)
      z=Math.max(origin[2]-13,z)
    }else{
      x=clamp(x,-22.5,22.5)
      z=clamp(z,-21,21)
    }
    const landing=x< -3?descentMargin(x,z):nearest(climb,x,z)
    const afloat=Math.max(.52,height-.8)
    if(landing.distance>1.2||landing.y>eye.y+.15||
       (eye.y<=afloat+.001&&landing.y>-.36&&landing.distance>.54)){
      out.set(x,afloat,z)
      return true
    }
    const width=x< -3?.54:.53
    const wet=1-MathUtils.smoothstep(landing.distance,width,1.2)
    const w=wet*MathUtils.smoothstep(landing.y,-.78,-.12)
    const f=Math.min(w*Math.max(0,1-width/Math.max(width,landing.distance)),
      Math.hypot(dx,dz)/Math.max(width,landing.distance))
    const support=lerp(afloat,Math.max(afloat,landing.y+height),wet)
    if((dx||dz)&&Math.abs(eye.y-afloat)<.001&&support-eye.y>Math.hypot(dx,dz)+.001){
      out.copy(eye)
      return true
    }
    out.set(lerp(x,landing.x,f),support,lerp(z,landing.z,f))
    return true
  }
  if(eye.z> -9 && eye.z<6 && eye.x>=-20 && eye.y>4.5 &&
     (eye.x>9||eye.z>(eye.x>0?-1.6:-9)))return false
  if(eye.x>9&&eye.z> -18)return false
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
  const width=lerp(.95,.29,MathUtils.smoothstep(-z,18,25))-.14*MathUtils.smoothstep(-z,31,34)
  lane(upper,width)
  if(out.z< -18){
    // Use the shelf elevation across its full width at the uphill bends.
    for(let i=1;i<upper.length;i++){
      const a=upper[i-1],b=upper[i]
      if(out.z<a.z&&out.z>=b.z){
        const y=lerp(a.y,b.y,(out.z-a.z)/(b.z-a.z))
        out.y=lerp(y+height,out.y,MathUtils.smoothstep(-out.z,30,31.8))
        break
      }
    }
    // Duck under the arch and through the torn ribs without sinking into
    // the sloped deck or losing footing when the stance changes.
    out.y+=Math.max(0,1.28+.18*MathUtils.smoothstep(-out.z,33,35)-height)*MathUtils.smoothstep(-out.z,18,20)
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
