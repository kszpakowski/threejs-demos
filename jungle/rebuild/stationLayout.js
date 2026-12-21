import * as T from 'three'
import {box} from './layout.js'

// Shared dimensions keep the dish feet, roof and proxy on the same pitch.
export const dishBase=[-2.95,4.35,.76]
export const ridge=4.97
export const frontPitch=(ridge-3.45)/3.98
export const rearPitch=(ridge-3.48)/2.92
export const supports=[-3.4,-1.29,1.935,3.4]
export const origin=new T.Vector3(32,11.65,14.8)
export const yaw=-1.88
export const world=(x,y,z)=>new T.Vector3(x,y,z).applyAxisAngle(new T.Vector3(0,1,0),yaw).add(origin)
export function site(parent){
  const g=new T.Group()
  g.position.copy(origin)
  g.rotation.y=yaw
  parent.add(g)
  return g
}
const shot=(name,eye,target,fov,key)=>[name,world(...eye).toArray(),world(...target).toArray(),fov,'station-'+key]
export const stationShots=[
  shot('Station approach',[-5.58,1.05,12.05],[0.01,1.19,0],51,'a'),
  shot('Radio mast',[5.95,1.68,6.45],[1.31,1.57,-0.61],61,'b'),
  shot('Veranda',[1.77,1.59,1.75],[-1.46,1.71,-.61],71,'c')
]

export function stationProxy(parent){
  const g=site(parent)
  box(g,0x848765,0,2.1,-2.5,7,2.76,5)
  box(g,0x625441,0,0.63,-1.76,7,0.18,6.52)
  box(g,0xc28b19,0.24,1.82,0.03,1,2.2,0.07)
  for(const x of [-2.07,2.38])box(g,0x302d22,x,2.27,0.035,1.49,1.1,0.09)
  for(const x of supports)box(g,0xbbba97,x,1.73,1.34,0.12,3.5,0.12)
  for(const s of [-1,1]){
    const pitch=s>0?frontPitch:rearPitch,run=s>0?4.1:2.92
    box(g,0x83533d,0,ridge-pitch*run/2,-2.5+s*run/2,7.76,0.1,run*Math.hypot(1,pitch)).rotation.x=s*Math.atan(pitch)
  }
  for(let i=1;i<=3;i++)box(g,0x584331,0.24,i*0.24-0.045,2.589-0.315*i,2.077,0.09,0.315)
  box(g,0x706656,5,4,0.65,0.42,8,0.42)
  box(g,0xc4bda9,-2.9,4.51,0.61,1.33,1.14,0.19).rotation.x=-0.6
}
