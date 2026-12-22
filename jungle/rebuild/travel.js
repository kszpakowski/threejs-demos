import {wreckRoute,wreckShots} from './wreckLayout.js'
import {throughCave} from './passage.js'
import {cenoteShots} from './cenoteLayout.js'
import {local,world,interiorShots} from './stationLayout.js'
import {shots} from './cameras.js'
import {pathY,pathZ} from './layout.js'
import {Vector3,MathUtils,CatmullRomCurve3} from 'three'
import {resolution} from './studies.js'

const full={x:0,y:0,size:resolution}
const direction=v=>({yaw:Math.atan2(v.x,-v.z),pitch:Math.asin(MathUtils.clamp(v.y/v.length(),-1,1)),distance:v.length()})

// Interpolating two opposite look-at targets can put the eye at its target.
// Interpolate heading, elevation and focus distance separately to stay upright.
export function flight(camera,target,source,shot,destination){
  const a=local(camera.position),b=local(new Vector3(...shot[1]))
  const room=p=>Math.abs(p.x)<3.5&&p.z>=-5&&p.z<0
  const throat=p=>Math.abs(p.x-.24)<.47&&p.z>=0&&p.z<2.45
  const doorway=interiorShots[0]
  const porch=['Threshold',world(.24,2.02,2.45).toArray(),world(.24,2,-3).toArray(),58]
  const via=[]
  if(room(b)){
    if(!room(a)&&!throat(a))via.push(porch)
    if(a.z>-.35&&shot!==doorway)via.push(doorway)
  }else if(room(a)||throat(a)){
    if(a.z<-.36)via.push(doorway)
    via.push(porch)
  }
  return sequence([...via,shot].map((step,i)=>()=>leg(camera,target,i?null:source,step,
    step===shot?destination:null,step===doorway||room(local(camera.position))||throat(local(camera.position)))))
}

function leg(camera,target,source,shot,destination,indoors){
  const [,eye,look,fov]=shot
  const start=camera.position.clone(),finish=new Vector3(...eye)
  const canopy=[start,finish].some(p=>p.x>0&&p.z< -16.7)
  const route=canopy?canopyRoute(start,finish):trailRoute(start,finish)
  const from=direction(target.clone().sub(start))
  const to=direction(new Vector3(...look).sub(finish))
  const delta=to.yaw-from.yaw
  const yaw=Math.atan2(Math.sin(delta),Math.cos(delta))
  const distance=start.distanceTo(finish)
  // Cubic easing spends less time hovering at each end. Its peak slope
  // is 1.5 instead of 1.875, leaving room to shorten the longer legs.
  const length=route?.getLength()??distance
  const duration=indoors?980+90*distance:canopy?800+Math.min(2550,78*length)
    :560+Math.min(1260,54*distance+165*Math.abs(yaw))
  const f0=camera.fov,a=source??full,b=destination??full
  const window={...a}
  // Keep the falls ahead until the climb, then turn to frame the plane.
  // Mirror the pan on the return to keep the reveal continuous.
  const lookout=new Vector3(...wreckShots[0][1])
  const arriving=finish.distanceToSquared(lookout)<.01&&start.z> -17
  const leaving=start.distanceToSquared(lookout)<.01&&finish.z> -17
  const lift=canopy||indoors?0:Math.min(1.05,0.065*distance)
  return function sample(ms){
    const t=MathUtils.clamp(ms/duration,0,1)
    const u=t*t*(3-2*t)
    const mix=(x,y)=>MathUtils.lerp(x,y,u)
    const arch=4*u*(1-u)
    if(route)route.getPointAt(u,camera.position)
    else camera.position.lerpVectors(start,finish,u)
    camera.position.y+=lift*arch
    const pan=arriving?u*u:leaving?u*(2-u):u
    const theta=from.yaw+yaw*pan
    // Look up the rising bank before cresting it. Fade the correction
    // at both endpoints so a redirected flight starts at its current pitch.
    const climb=canopy?1-MathUtils.smoothstep(Math.abs(camera.position.z+21.5),0,6):0
    const phi=mix(from.pitch,to.pitch)+arch*(canopy ? .16+.34*climb:-Math.min(.33,.02*distance))
    target.set(Math.sin(theta)*Math.cos(phi),Math.sin(phi),-Math.cos(theta)*Math.cos(phi))
      .multiplyScalar(mix(from.distance,to.distance)).add(camera.position)
    camera.fov=mix(f0,fov)
    window.x=mix(a.x,b.x)
    window.y=mix(a.y,b.y)
    window.size=mix(a.size,b.size)
    if(t===1){
      target.set(...look)
      camera.position.copy(finish)
    }
    camera.lookAt(target)
    return {window,done:t===1,duration}
  }
}

function canopyRoute(start,finish){
  const reverse=start.z<finish.z
  const [a,b]=reverse?[finish,start]:[start,finish]
  const points=[a]
  if(a.z>=-8){
    const outlet=new Vector3(6.76,8.39,-10.65)
    points.push(...trailRoute(a,outlet).points.slice(1))
  }
  for(const p of wreckRoute(a,b)){
    if(p[2]<a.z-.05&&p[2]>b.z+.05)points.push(new Vector3(...p))
  }
  points.push(b)
  const route=new CatmullRomCurve3(reverse?points.reverse():points)
  // Sample the tight bends at the tail finely enough for even travel.
  route.arcLengthDivisions=points.length*80
  return route
}

// Route transfers through the turn on the east trail. A straight chord
// from the bridge to the mast would cut through the forested slope.
function trailRoute(start,finish){
  // The outer shoulders rise above the low inspection lens. Return through
  // the outlet before crossing the gorge or joining the eastern trail.
  if(start.z< -17 && finish.z< -17 && start.x<0 && finish.x<0){
    // Round the foot of the calcite column before following the open water.
    if(Math.min(start.x,finish.x)< -16 && Math.min(start.z,finish.z)< -29){
      return new CatmullRomCurve3([start,new Vector3(-14.65,1.3,-24.65),
        new Vector3(-10.8,1.45,-24.72),new Vector3(-8.9,1.46,-26.2),finish].sort((a,b)=>(a.x-b.x)*Math.sign(finish.x-start.x)))
    }
    return
  }
  if((start.z< -8)!==(finish.z< -8)){
    const back=finish.z< -8
    const [upper,lower]=back?[finish,start]:[start,finish]
    const mouth=new Vector3(6.34,8.03,-6.7)
    const points=[upper]
    const outlet=new Vector3(6.76,8.39,-10.65)
    if(upper.z< -10&&upper.distanceTo(outlet)>.5)points.push(outlet)
    points.push(mouth)
    if(lower.x>20){
      points.push(new Vector3(7.21,7.51,-2.16))
      points.push(...trailRoute(new Vector3(8.15,7.15,0),lower).points)
    }else{
      if(lower.x<1||lower.z>8)points.push(new Vector3(4.05,7.66,-1.15))
      points.push(lower)
    }
    return new CatmullRomCurve3(back?points.reverse():points)
  }
  const reverse=start.x>finish.x
  const [a,b]=reverse?[finish,start]:[start,finish]
  if(b.x<21)return
  const points=[a]
  if(a.x<18){
    if(a.x<6)points.push(new Vector3(5.6,7.08,0))
    for(const d of [4,8,12,15.2]){
      if(d+6>a.x+0.6)points.push(new Vector3(6+d,pathY(d)+2.05,pathZ(d,1)))
    }
  }
  if(a.x<23.5&&b.x>24){
    points.push(new Vector3(23.2,12.12,6.53),new Vector3(25.44,13.2,9.12))
    if(b.z>18)points.push(new Vector3(26.87,13.65,13.15))
  }
  points.push(b)
  if(points.length>2)return new CatmullRomCurve3(reverse?points.reverse():points)
}

// A station or terrace transfer visits Pool first. Camera crops and an
// interrupted orbit return to the appropriate end before entering the vault.
export function caveFlight(camera,target,source,shot,destination,enter,at){
  const first=enter?shots[0]:cenoteShots[0]
  const last=enter?cenoteShots[0]:shots[0]
  const steps=[]
  if(at===undefined&&(source&&source.size!==full.size||
      camera.position.distanceToSquared(new Vector3(...first[1]))>1e-12)){
    steps.push(()=>flight(camera,target,source,first))
  }
  steps.push(()=>throughCave(camera,target,enter,at))
  if(shot!==last||destination)steps.push(()=>flight(camera,target,null,shot,destination))
  return sequence(steps)
}

function sequence(steps){
  let sample=steps.shift()(),offset=0
  return ms=>{
    let result=sample(ms-offset)
    while(result.done&&steps.length){
      const {at,duration}=result
      offset+=duration
      sample=steps.shift()()
      result={at,...sample(ms-offset)}
    }
    return {window:full,...result,duration:offset+result.duration}
  }
}
