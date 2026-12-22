import {spills,lipOffset,chuteDrift} from '@jungle/three-assets/riverWater'
import * as T from 'three'

export const terraceShots=[
  ['Terraces',[6.44,8.54,-8.34],[7,6.05,-15.55],59,'terraces-a'],
  ['Travertine lip',[4.18,7.02,-13.62],[8.48,5.25,-16.51],83,'terraces-b'],
  ['Upper pool',[10.11,9.63,-13.06],[7.57,6.76,-17.89],68,'terraces-c']
]
// Stay over the outlet, inside the left bank at the lip, and above
// the right root shelf. Keep the requested heading when the eye stops.
export const terraceOrbits=[
  [[5.85,7.95,-9.6],[7.35,9.5,-8.05]],
  [[4.16,7,-14.02],[5.6,8.18,-13.38]],
  [[8.81,8.67,-13.94],[10.45,10.36,-12.47]]
].map(([min,max])=>new T.Box3(new T.Vector3(...min),new T.Vector3(...max)))

export function terraceOrbit(eye,target,shot){
  const safe=terraceOrbits[terraceShots.indexOf(shot)].clampPoint(eye,new T.Vector3())
  target.add(safe.clone().sub(eye))
  eye.copy(safe)
}

export {spills,lipOffset,chuteDrift}
export function terraceProxy(group){
  const box=(color,x,y,z,w,h,d)=>{
    const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color}))
    mesh.position.set(x,y,z)
    group.add(mesh)
    return mesh
  }
  for(const [x,y,z,w,top,start] of spills){
    const lip=y===6?-15.18+lipOffset(x):start
    box(0xe4f6ff,x,(y+top)/2,(lip+z)/2,w,Math.hypot(lip-z,top-y),0.08).rotation.x=Math.atan2(lip-z,top-y)
    if(y===6)box(0xe4f6ff,x,top,(lip+start)/2,w,0.06,lip-start)
  }
  box(0x528883,7,5.94,-12.99,6,0.12,5.2)
  box(0x447878,7,6.66,-17.83,6,0.12,4.7)
  box(0x887453,7,6.18,-15.57,6,0.95,0.58)
  box(0x494943,7,7.15,-21.65,6,2,1.8)
  for(const x of [2,12])box(0x516348,x,5,-16,4,4.7,13)
  box(0x916838,9.78,6.55,-15.4,1.22,1.36,1.21)
  box(0xdcd2b9,6.8,8.98,-20.62,6.4,0.25,0.25).rotation.set(0,0.41,0.28)
}

export const looseStone=[9.73,7.19,-14.62]
export const impact=[8.54,-13.91]
