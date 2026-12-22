import {Box3,Vector3,CatmullRomCurve3} from 'three'
import {zones} from './cameras.js'

// The two pool views share the same open water. The landing views stay
// within the footpaths between the bridge posts and the first tree trunks.
const pool=[[-1.7,4.8,16.3],[2,7.5,20]]
export const bridgeOrbits=[
  pool,
  [[4.25,6.45,13.3],[6.8,8.65,16.2]],
  [[7.65,6.55,1.9],[8.8,7.4,3.05]],
  [[7.3,6.94,-.7],[9.1,7.7,.55]],
  [[-9.1,6.94,-.7],[-7.3,7.7,.55]],
  [[6.15,7.1,-6.1],[7.6,8.5,-4.8]],
  [[4.65,7.1,-7.12],[6.05,8.55,-5.75]],
  pool
].map(([min,max])=>new Box3(new Vector3(...min),new Vector3(...max)))

export function bridgeOrbit(eye,target,shot){
  const safe=bridgeOrbits[zones.bridge.indexOf(shot)].clampPoint(eye,new Vector3())
  target.add(safe.clone().sub(eye))
  eye.copy(safe)
}

// Cross above the deck, then round the east post before turning upstream.
// The same gates work in reverse and can be rejoined after a drag.
export function bridgePath(start,finish){
  const reverse=start.z<finish.z
  const [south,north]=reverse?[finish,start]:[start,finish]
  const points=[south]
  if(south.z>7&&north.z<4){
    points.push(new Vector3(north.x<0?-2:4.15,7.36,5.3))
  }
  if(north.z< -1.75&&north.x>5&&south.x<3&&south.z> -1.4)
    points.push(new Vector3(4.75,7.46,.1))
  if(north.z< -3.7&&south.z> -2.35)
    points.push(new Vector3(6.52,7.62,-2.83))
  points.push(north)
  return reverse?points.reverse():points
}

export function bridgeRoute(start,finish){
  const points=bridgePath(start,finish)
  if(points.length>2)return new CatmullRomCurve3(points)
}
