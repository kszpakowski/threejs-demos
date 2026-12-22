import * as T from 'three'

import {rotation,origin,airframe,supports} from '@jungle/three-assets/wreckCanopy'
export {airframe,supports}
const inverse=new T.Quaternion().setFromEuler(rotation).invert()
// The lookout stays in open air. The two interior limits follow the
// aircraft's roll and pitch, keeping the eye inside the clear aisle.
const bounds=(min,max)=>new T.Box3(new T.Vector3(...min),new T.Vector3(...max))
export const lookoutBounds=bounds([18.8,11.8,-30],[23.6,16.5,-27.8])
export const cargoBounds=bounds([-.58,-.06,4.27],[.32,.62,5.18])
const cockpitBounds=bounds([-.17,.23,-1.62],[.17,.74,-.72])

function constrain(eye,target,box){
  const outside=box===lookoutBounds
  const p=outside?eye.clone():eye.clone().sub(origin).applyQuaternion(inverse)
  if(box.containsPoint(p))return
  box.clampPoint(p,p)
  const safe=outside?p:airframe(p.x,p.y,p.z)
  target.add(safe.clone().sub(eye))
  eye.copy(safe)
}
export const canopyOrbit=(eye,target)=>constrain(eye,target,lookoutBounds)
export const cargoOrbit=(eye,target)=>constrain(eye,target,cargoBounds)
export const cabinOrbit=(eye,target)=>constrain(eye,target,cockpitBounds)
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
  [7.24,9.53,-22.18],[7.46,10.43,-23.78],[8.65,11.64,-25.13],[11.3,13.4,-26.6]
]
const lookout=[[15.4,14.2,-27.6]]
const tailEntry=[8,11.83,-30.92]
const tail=[
  [12.04,12.42,-30.69],tailEntry,wreckShots[1][1],airframe(0,.27,3).toArray(),
  airframe(0,.3,.2).toArray(),wreckShots[2][1]
]
export const approach=[...falls,...lookout,...tail]
const direct=[...falls,...tail]
const exterior=[...falls,lookout[0]]
// Stay on the open side of the trees until the path reaches the ridge.
export const outsideWreck=p=>p.x>15&&p.z< -26.6
// The lookout is a side trip. Stay above the ridge when travelling
// directly between the falls and the open tail in either direction.
function wreckPath(near,far){
  if(near.z>lookout[0][2]&&outsideWreck(far)){
    // Low orbits on the terrace side must rise before the terrain starts.
    if(far.x>18&&far.z> -27.7)return [...falls,[17.8,13.6,-27.05]]
    return exterior
  }
  return near.z>lookout[0][2]&&far.z<=tail[0][2]?direct:approach
}
export function wreckRoute(near,far){
  return wreckPath(near,far).filter(point=>{
    // The last turn runs almost parallel to X. The eye can pass the
    // entry depth while still beside the fuselage during a reversal.
    const besideTail=point===tailEntry&&near.x>tailEntry[0]+.3&&near.z>tailEntry[2]-.48
    return (besideTail||point[2]<near.z-.05)&&point[2]>far.z+.05
  })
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
