import {Vector3,MathUtils} from 'three'
import {resolution} from './studies.js'

const full={x:0,y:0,size:resolution}
const direction=v=>({yaw:Math.atan2(v.x,-v.z),pitch:Math.asin(MathUtils.clamp(v.y/v.length(),-1,1)),distance:v.length()})

// Interpolating two opposite look-at targets can put the eye at its target.
// Interpolate heading, elevation and focus distance separately to stay upright.
export function flight(camera,target,source,shot,destination){
  const [,eye,look,fov]=shot
  const start=camera.position.clone(),finish=new Vector3(...eye)
  const from=direction(target.clone().sub(start))
  const to=direction(new Vector3(...look).sub(finish))
  const delta=to.yaw-from.yaw
  const yaw=Math.atan2(Math.sin(delta),Math.cos(delta))
  const distance=start.distanceTo(finish)
  const duration=560+Math.min(1260,54*distance+165*Math.abs(yaw))
  const f0=camera.fov,a=source??full,b=destination??full
  const window={...a}
  const lift=Math.min(1.05,0.065*distance)
  return function sample(ms){
    const t=MathUtils.clamp(ms/duration,0,1)
    const u=t*t*t*(10+t*(-15+6*t))
    const mix=(x,y)=>MathUtils.lerp(x,y,u)
    const arch=4*u*(1-u)
    camera.position.lerpVectors(start,finish,u)
    camera.position.y+=lift*arch
    const theta=from.yaw+yaw*u
    const phi=mix(from.pitch,to.pitch)-arch*Math.min(0.33,0.02*distance)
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
    return {window,done:t===1}
  }
}
