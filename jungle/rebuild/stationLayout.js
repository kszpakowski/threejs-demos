import * as T from 'three'
import {box} from './layout.js'

import {sideOpening,fanZ,supports,ridge,frontPitch,rearPitch} from '@jungle/three-assets/stationDimensions'
export * from '@jungle/three-assets/stationDimensions'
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

// The approach follows the trail, the mast overlooks the clearing and
// the veranda stays in front of the posts in the building's own frame.
export function stationOrbit(eye,target,shot){
  const clamp=T.MathUtils.clamp
  let safe
  if(shot===stationShots[0]){
    const x=clamp(eye.x,21.5,23.5)
    const center=5.82+.67*(x-22.22)
    safe=new T.Vector3(x,clamp(eye.y,12.2,13.7),clamp(eye.z,center-.55,center+.55))
  }else if(shot===stationShots[1]){
    safe=new T.Vector3(clamp(eye.x,24,26),clamp(eye.y,12.95,14.4),clamp(eye.z,17,19.5))
  }else{
    const p=local(eye)
    safe=world(clamp(p.x,.85,2.85),clamp(p.y,1.35,2.42),clamp(p.z,1.68,2.85))
  }
  if(safe.distanceToSquared(eye)>1e-12){
    target.add(safe.clone().sub(eye))
    eye.copy(safe)
  }
}

export function stationProxy(parent){
  const g=site(parent)
  for(const x of [-1.88,2.12])box(g,0x848765,x,2.1,0,x<0?3.24:2.76,2.76,.08)
  box(g,0x848765,0,2.1,-5,7,2.76,.08)
  for(const x of [-3.5,3.5]){
    const {panels,center,width}=sideOpening(x)
    for(const [a,b] of panels)box(g,0x848765,x,2.1,(a+b)/2,.08,2.76,b-a)
    box(g,0x848765,x,1.17,center,.08,.9,width)
    box(g,0x848765,x,3.18,center,.08,.6,width)
    for(let i=-12;i<=12;i++){
      const dz=i*.2,h=ridge-3.48-Math.abs(dz)*(dz>0?frontPitch:rearPitch)
      box(g,0x848765,x,3.48+h/2,-2.5+dz,.08,h,.2)
    }
  }
  roomProxy(g)
  box(g,0x625441,0,0.63,-1.76,7,0.18,6.52)
  box(g,0xc28b19,-.25,1.82,.52,.07,2.2,1)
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

// Location 05. Focus distances extend beyond the close subject to keep the
// viewer's orbit and flight directions well defined, including at the sill.
export const local=p=>p.clone().sub(origin).applyAxisAngle(new T.Vector3(0,1,0),-yaw)
export const interiorShots=[
  ['Radio room',[.24,2.067,-.08],[.65,1.914,-4.41],63,'a'],
  ['Receiver',[.543,1.949,-3.39],[.071,1.722,-4.28],71,'b'],
  ['Field cot',[.265,1.874,-2.936],[2.9,1.808,-3.328],62,'c']
].map(([name,p,t,fov,id])=>{
  const eye=world(...p),target=world(...t).sub(eye).setLength(5).add(eye)
  return [name,eye.toArray(),target.toArray(),fov,'interior-'+id]
})
// Keep the lens on the aisle side of the bentwood chair and desk.
// Each box includes its saved eye. Straight pans stay inside their convex hull.
export const roomOrbits=[
  [[.09,1.66,-1.35],[.39,2.52,-.08]],
  [[.16,1.62,-3.48],[1.14,2.48,-2.36]],
  [[.16,1.55,-3.25],[1.52,2.48,-1.85]]
].map(([min,max])=>new T.Box3(new T.Vector3(...min),new T.Vector3(...max)))

export function interiorOrbit(eye,target,shot){
  const p=local(eye)
  roomOrbits[interiorShots.indexOf(shot)].clampPoint(p,p)
  const safe=world(p.x,p.y,p.z)
  if(safe.distanceToSquared(eye)>1e-12){
    target.add(safe.clone().sub(eye))
    eye.copy(safe)
  }
}

export const equipment={
  tune:[.08,1.66,-4.2],tape:[-.74,1.83,-4.21],chart:[.1,2.62,-4.77],
  fan:[.2,3.147,fanZ],shutters:[3.38,2.3,sideOpening(1).center]
}
export function roomProxy(g){
  for(const [x,y,z,w,h,d,c] of [
    [0,1.12,-4.4,2.42,.8,.86,0x76513a],[-1.6,1.66,-4.48,.65,1.88,.75,0x484441],
    [0,2.62,-4.76,2,1.16,.06,0xdac389],[0,1.73,-4.44,.68,.42,.4,0x292621],
    [-.74,1.81,-4.44,.56,.58,.4,0x555452],[2.03,1.7,-4.47,.92,1.96,.6,0x6c7552],
    [2.91,.96,-3.22,.84,.48,2.05,0xa48e64],[.2,3.147,fanZ,1.55,.07,.15,0xdac389]
  ])box(g,c,x,y,z,w,h,d)
}
