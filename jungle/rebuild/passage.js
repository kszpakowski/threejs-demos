import {seamZ} from '@jungle/three-assets/caveVault'
import {waterJoin} from '@jungle/three-assets/chamberGeometry'
import {CatmullRomCurve3,MathUtils,Vector3} from 'three'
import {shots} from './cameras.js'
import {cenoteShots} from './cenoteLayout.js'

// The signed join plane and the upstream edge of the exterior water shader.
export {seamZ,waterJoin}
const passagePoints=[
  shots[0][1],[-1.35,2.52,10],[-2.65,1.35,4],
  [-3.34,1.08,-1],[-3.61,1.02,-4.55],[-4.18,.88,-7.24],
  [-4.94,.83,-10.07],[-6.85,.78,-12.1],[-8.75,.72,seamZ],
  [-9.77,.68,-16.2],cenoteShots[0][1]
]
const center=new CatmullRomCurve3(passagePoints.map(p=>new Vector3(...p)))
const {smoothstep,lerp,clamp}=MathUtils
export const passageTime=5600

// Sample the same centerline backwards on exit. Turn before moving out
// and look back at the bridge once the eye has cleared the mouth.
export function throughCave(camera,target,enter,at=enter?0:1){
  const start=camera.position.clone(),focus=target.clone().sub(start)
  const yaw=Math.atan2(focus.x,-focus.z)
  const pitch=Math.asin(focus.y/focus.length())
  const fov=camera.fov
  const destination=enter?cenoteShots[0]:shots[0]
  const end=new Vector3(...destination[1]),look=new Vector3(...destination[2]).sub(end)
  const endYaw=Math.atan2(look.x,-look.z)
  const endPitch=Math.asin(look.y/look.length())
  const tangent=new Vector3()
  const duration=passageTime*Math.max(.35,enter?1-at:at)
  return ms=>{
    const t=clamp(ms/duration,0,1)
    const s=enter?t:clamp((t-.13)/.87,0,1)
    // Ease at both banks, with more time for the narrow upstream half.
    const u=enter?s:1-s
    const eased=u*u*(3-2*u)
    const progress=eased+.54*eased*(1-eased)
    const d=lerp(at,enter?1:0,enter?progress:1-progress)
    center.getPointAt(d,camera.position)
    camera.position.lerp(start,1-smoothstep(t,0,.08))
    center.getTangentAt(clamp(d+(enter ? .023 : -.023),0,1),tangent)
    const a=smoothstep(t,0,enter ? .28 : .15),b=smoothstep(t,enter ? .85 : .65,1)
    const heading=Math.atan2(tangent.x,-tangent.z)+(enter?0:Math.PI)
    const theta=lerp(lerp(yaw,heading,a),endYaw,b)
    const phi=lerp(lerp(pitch,.24*Math.asin(tangent.y)*(enter?1:-1),a),endPitch,b)
    target.set(Math.sin(theta)*Math.cos(phi),Math.sin(phi),-Math.cos(theta)*Math.cos(phi))
      .multiplyScalar(lerp(lerp(focus.length(),6,a),look.length(),b)).add(camera.position)
    camera.fov=lerp(lerp(fov,74,a),destination[3],b)
    if(t===1){
      camera.position.copy(end)
      target.set(...destination[2])
    }
    camera.lookAt(target)
    return {done:t===1,at:d,duration}
  }
}
