import {Box3,Vector3,CatmullRomCurve3,MathUtils} from 'three'
import {origin} from '@jungle/three-assets/chamberGeometry'
export {origin}
export const cenoteDistance=(x,z)=>Math.hypot(x-origin[0],z-origin[2])
export const world=(x,y,z)=>[x+origin[0],y,z+origin[2]]
export const cenoteShots=[
  ['Cenote',world(2.48,.65,7.95),world(-1.83,2.29,0),88,'cenote-a'],
  ['Hanging roots',world(-6.64,.61,2.47),world(.6,1.42,-1.14),64,'cenote-b'],
  ['Pebble beach',world(2.65,1.89,-7.12),world(-2.39,2.47,-.91),93,'cenote-c']
]
export const anchors={
  roots:world(.3,2,0), pebble:world(4.95,.67,-2.8),
  shoal:world(-.8,0,2.61), bats:world(.6,7.85,-.6)
}

export {bedLevel,rootStones} from '@jungle/three-assets/cenoteStone'

// Keep each orbit in open air between the shore and the central root feet.
export const cenoteOrbits=[
  [[1.55,.52,6.45],[2.65,1.55,7.99]],
  [[-6.68,.58,2.37],[-5.15,1.75,2.75]],
  [[1.55,1.82,-7.15],[2.77,2.45,-5.7]]
].map(([min,max])=>new Box3(new Vector3(...world(...min)),new Vector3(...world(...max))))

export function cenoteOrbit(eye,target,shot){
  const safe=cenoteOrbits[cenoteShots.indexOf(shot)].clampPoint(eye,new Vector3())
  target.add(safe.clone().sub(eye))
  eye.copy(safe)
}

// Round the hanging roots on the shorter side of the pool. Leave the west
// alcove on the water side of the column before turning toward the beach.
export function cenoteRoute(start,finish){
  const bearing=p=>Math.atan2(p.z-origin[2],p.x-origin[0])
  const a=bearing(start),b=bearing(finish)
  const turn=Math.atan2(Math.sin(b-a),Math.cos(b-a))
  const alcove=p=>p.x<origin[0]-5&&p.z>origin[2]
  if(Math.abs(turn)<.65&&!(alcove(finish)&&start.z<origin[2]+2))return
  const points=[start]
  const steps=Math.max(1,Math.ceil(Math.abs(turn)/.55))
  for(let i=0;i<=steps;i++){
    const t=i/steps,angle=a+turn*t
    const end=i===0?start:i===steps?finish:null
    if(end&&cenoteDistance(end.x,end.z)<4.8)continue
    const west=end&&alcove(end)
    const x=3.65*Math.cos(angle),z=west?2.45:3.65*Math.sin(angle)
    points.push(new Vector3(...world(x,MathUtils.lerp(start.y,finish.y,t),z)))
  }
  points.push(finish)
  const route=new CatmullRomCurve3(points)
  route.arcLengthDivisions=points.length*80
  return route
}
