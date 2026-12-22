import * as T from 'three'

import {rotation,origin,airframe,supports} from '@jungle/three-assets/wreckCanopy'
export {airframe,supports}
const inverse=new T.Quaternion().setFromEuler(rotation).invert()
// Translate the orbit target by the same correction as the eye. This
// preserves the requested heading while looking around the flight deck.
export function cabinOrbit(eye,target){
  const p=eye.clone().sub(origin).applyQuaternion(inverse)
  const safe=airframe(T.MathUtils.clamp(p.x,-.17,.17),T.MathUtils.clamp(p.y,.23,.74),
    T.MathUtils.clamp(p.z,-1.62,-.72))
  if(safe.distanceToSquared(eye)>1e-12){
    target.add(safe.clone().sub(eye))
    eye.copy(safe)
  }
}
// Keep the exterior orbit in the open sector between the terrace ridge
// and the nose support. The controls keep their normal focus and zoom.
export function canopyOrbit(camera,target){
  const delta=camera.position.clone().sub(target)
  const pose=new T.Spherical().setFromVector3(delta)
  const theta=T.MathUtils.clamp(pose.theta,.985,1.435)
  const phi=T.MathUtils.clamp(pose.phi,.72,1.487)
  if(theta===pose.theta&&phi===pose.phi)return
  camera.position.setFromSphericalCoords(pose.radius,phi,theta).add(target)
  camera.lookAt(target)
}
import {beaconLocal} from '@jungle/three-assets/wreckInstruments'
export {beaconLocal}
export const beacon=airframe(...beaconLocal)
export const wreckShots=[
  ['Canopy wreck',[22.2,12.85,-28.3],[10.08,9.94,-35.05],38.8,'wreck-a'],
  ['Cargo bay',airframe(-.32,.18,4.81).toArray(),airframe(-.08,-.43,-1).toArray(),68,'wreck-b'],
  ['Cockpit',airframe(0,.465,-1.105).toArray(),airframe(0,-.98,-6).toArray(),73,'wreck-c']
]
// Ordered by depth, so a redirected flight can rejoin from either side.
const falls=[
  [7.6,8.85,-16.8],[7.42,8.28,-19.35],[7.42,8.44,-20.56],
  [7.45,9.54,-22.18],[8.25,10.36,-24],[12.4,12.61,-26.6]
]
const lookout=[[15.4,12.72,-27.6],wreckShots[0][1]]
const tail=[
  [12.04,12.42,-30.69],[8,11.83,-30.92],wreckShots[1][1],airframe(0,.27,3).toArray(),
  airframe(0,.3,.2).toArray(),wreckShots[2][1]
]
export const approach=[...falls,...lookout,...tail]
const direct=[...falls,...tail]
const exterior=[...falls,lookout[0]]
// Orbiting the lookout can put the eye as far back as the cockpit in Z.
// Stay on the open side of the trees until the path reaches the ridge.
export const outsideWreck=p=>p.x>15&&p.z< -26.6
// The lookout is a side trip. Stay above the ridge when travelling
// directly between the falls and the open tail in either direction.
export function wreckRoute(near,far){
  if(near.z>lookout[0][2]&&outsideWreck(far)){
    // Low orbits on the terrace side must rise before the terrain starts.
    if(far.x>18&&far.z> -27.7)return [...falls,[17.8,13.6,-27.05]]
    return exterior
  }
  return near.z>lookout[0][2]&&far.z<=tail[0][2]?direct:approach
}
export function mount(group){
  const plane=new T.Group()
  plane.position.copy(origin)
  plane.rotation.copy(rotation)
  plane.name='Canopy freighter'
  group.add(plane)
  return plane
}
export function wreckProxy(group){
  const plane=mount(group)
  function mass(parent,geo,color,x,y,z){
    const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({color,side:T.DoubleSide}))
    parent.add(mesh)
    mesh.position.set(x,y,z)
    return mesh
  }
  mass(plane,new T.CylinderGeometry(1.34,1.34,6,24,1,true),0xd3c79c,0,0,.5).rotation.x=Math.PI/2
  mass(plane,new T.BoxGeometry(10,.2,2),0x93512a,0,-.96,-.5)
  mass(plane,new T.BoxGeometry(2,.12,6),0x51483a,0,-.87,.5)
  mass(plane,new T.BoxGeometry(2.2,1.2,1.6),0x574d36,0,-.54,-3.3)
  for(const x of [-3,3])mass(plane,new T.CylinderGeometry(.63,.63,2),0xbc5729,x,-.71,-1.31).rotation.x=Math.PI/2
  for(const [x,z] of supports)mass(group,new T.CylinderGeometry(.52,.92,25),0x534935,x,10,z)
}
