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

// Express movement in eye widths, correcting for the unmirrored selfie feed.
export function eyePose(eyes,aspect){
  const [a,b]=eyes
  const width=Math.hypot(a.x-b.x,(a.y-b.y)/aspect)
  if(!(width>.015))return
  const x=(a.x+b.x)/2,y=(a.y+b.y)/2
  return {x,y,width}
}

export function relativeMotion(origin,{x,y,width},aspect,distance=.55){
  if(!origin.width)Object.assign(origin,{x,y,width})
  return new Vector3((origin.x-x)/width,(origin.y-y)/(aspect*width),
    0).multiplyScalar(.065).setZ(distance*(origin.width/width-1))
}

export function displacement(origin,eyes,aspect,sensitivity=1){
  const pose=eyePose(eyes,aspect)
  const motion=pose&&relativeMotion(origin,pose,aspect)
  return motion&&softLimit(motion.multiplyScalar(sensitivity))
}

// Stable framing translates the eye without changing focal length. The
// optional physical window follows CameraUtils.frameCorners on all axes.
export function headView(camera,offset,limit,shot,draw,measure,strength=1,display,fixedWindow=false){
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
  const move=lean.clone().applyQuaternion(camera.quaternion)
  const paths=[move]
  const lens=new Box3().set(base,base)
  const corner=new Vector3()
  for(const x of [-1,1])for(const y of [-1,1]){
    corner.set(x,y,-1).applyMatrix4(camera.projectionMatrixInverse)
    // Each near corner moves by t*(move + slope/(1+t*z/d)).
    // Both endpoint slopes bound every intermediate displacement.
    const slope=new Vector3(-camera.near*lean.x-corner.x*depth,
      -camera.near*lean.y-corner.y*depth,0)
      .multiplyScalar(inverseDistance).applyQuaternion(camera.quaternion)
    paths.push(move.clone().add(slope),move.clone().addScaledVector(slope,1/(1+depth*inverseDistance)))
    lens.expandByPoint(corner.applyQuaternion(camera.quaternion).add(base))
  }
  lens.expandByScalar(.012)
  const fraction=limit(base,paths,lens,shot)
  camera.position.addScaledVector(move,fraction)
  const delta=lean.multiplyScalar(fraction)
  const p=camera.projectionMatrix.elements
  p[8]-=p[0]*delta.x*inverseDistance
  p[9]-=p[5]*delta.y*inverseDistance
  p[0]*=1+depth*fraction*inverseDistance
  p[5]*=1+depth*fraction*inverseDistance
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
  camera.updateMatrixWorld()
  try{
    measure?.(offset,delta)
    return draw()
  }finally{
    camera.position.copy(base)
    camera.projectionMatrix.copy(projection)
    camera.projectionMatrixInverse.copy(projection).invert()
    camera.updateMatrixWorld()
  }
}
