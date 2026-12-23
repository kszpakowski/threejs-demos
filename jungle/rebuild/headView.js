import {Box3,Vector3} from 'three'

export const softStart=.15
export const maxTravel=.22

// Match both value and slope at the transition. Preserve the lean direction.
export function softLimit(motion){
  const length=motion.length()
  if(length<=softStart)return motion
  const excess=length-softStart
  const span=maxTravel-softStart
  return motion.setLength(softStart+span*excess/(span+excess))
}

// Stable framing translates the eye without changing focal length. The
// optional physical window follows CameraUtils.frameCorners on all axes.
export function headView(camera,offset,limit,shot,draw,measure,strength=1,display,fixedWindow=false,turn){
  const base=camera.position.clone()
  const projection=camera.projectionMatrix.clone()
  if(display){
    const p=camera.projectionMatrix.elements
    p[0]=2*display.distance/display.width
    p[5]=2*display.distance/display.height
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
  }
  const inverseDistance=strength/(display?.distance??.55)
  // Leave room between the eye and the screen even at maximum gain.
  const extent=fixedWindow&&offset.z*inverseDistance<-.6?-.6/(offset.z*inverseDistance):1
  const lean=offset.clone().multiplyScalar(extent)
  const depth=fixedWindow?lean.z:0
  // The physical window stays locked to eye position. Stable framing
  // also lets a head turn look around without translating the eye.
  const pan=fixedWindow?0:(turn?.x??0)
  const tilt=fixedWindow?0:(turn?.y??0)
  // Crossfade the off-axis shift on each turning axis. Adding both
  // signals at full strength makes a small turn fight the same lean.
  const shiftX=lean.x*inverseDistance*Math.max(0,1-Math.abs(pan)/.08)-pan
  const shiftY=lean.y*inverseDistance*Math.max(0,1-Math.abs(tilt)/.08)-tilt
  const move=lean.clone().applyQuaternion(camera.quaternion)
  const paths=[move]
  const lens=new Box3().set(base,base)
  const corner=new Vector3()
  for(const x of [-1,1])for(const y of [-1,1]){
    corner.set(x,y,-1).applyMatrix4(camera.projectionMatrixInverse)
    // Each near corner moves by t*(move + slope/(1+t*z/d)).
    // Both endpoint slopes bound every intermediate displacement.
    const slope=new Vector3(-camera.near*shiftX-corner.x*depth*inverseDistance,
      -camera.near*shiftY-corner.y*depth*inverseDistance,0).applyQuaternion(camera.quaternion)
    paths.push(move.clone().add(slope),move.clone().addScaledVector(slope,1/(1+depth*inverseDistance)))
    lens.expandByPoint(corner.applyQuaternion(camera.quaternion).add(base))
  }
  lens.expandByScalar(.012)
  const fraction=limit(base,paths,lens,shot)
  camera.position.addScaledVector(move,fraction)
  const delta=lean.multiplyScalar(fraction)
  const p=camera.projectionMatrix.elements
  p[8]-=p[0]*shiftX*fraction
  p[9]-=p[5]*shiftY*fraction
  p[0]*=1+depth*fraction*inverseDistance
  p[5]*=1+depth*fraction*inverseDistance
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
  camera.updateMatrixWorld()
  try{
    measure?.(offset,delta,pan*fraction,tilt*fraction,base,projection,fraction,extent)
    return draw()
  }finally{
    camera.position.copy(base)
    camera.projectionMatrix.copy(projection)
    camera.projectionMatrixInverse.copy(projection).invert()
    camera.updateMatrixWorld()
  }
}
