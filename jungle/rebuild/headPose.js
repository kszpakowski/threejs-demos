import {Euler,Matrix4,Quaternion,Vector3} from 'three'

// MediaPipe maps canonical face coordinates to camera space in centimetres.
// Read the transformed origin directly. A point on the nose or eye line
// would also move along an arc when the face rotates around that origin.
export function headPose(matrix){
  const m=matrix?.data
  if(m?.length!==16||!m.every(Number.isFinite)||m[14]>=0||m[15]!==1)return
  const transform=new Matrix4().fromArray(m)
  if(transform.determinant()<=0)return
  const position=new Vector3(),rotation=new Quaternion()
  transform.decompose(position,rotation,new Vector3())
  const {x,y,z}=position.multiplyScalar(.01)
  return {x,y,z,rotation:rotation.normalize()}
}

export function relativeMotion(origin,pose){
  // Unmirrored feed. Viewer right, up and toward the screen map to +X,+Y,-Z.
  return new Vector3(origin.x-pose.x,pose.y-origin.y,origin.z-pose.z)
}

export function orientation(origin,pose){
  const delta=pose.rotation.clone().multiply(origin.rotation.clone().invert())
  const {x,y,z}=new Euler().setFromQuaternion(delta,'YXZ')
  return {yaw:-y,pitch:-x,roll:z}
}

export const pivotRadius=.06

// Track a point behind the canonical face origin along its local forward
// axis. Rotate the arm in camera space before mapping to viewer coordinates.
// Using both absolute poses makes an off-axis initial orientation neutral.
export function compensateTurn(raw,origin,pose,stableFraming){
  const arm=new Vector3(0,0,pivotRadius)
  const rest=arm.clone().applyQuaternion(origin.rotation)
  const arc=arm.applyQuaternion(pose.rotation).sub(rest)
  arc.set(-arc.x,arc.y,-arc.z)
  const pivot=raw.clone().sub(arc)
  // Stable framing looks along the turn by reflecting the lateral arc.
  // Depth always follows the pivot. Other modes handle turns separately.
  if(stableFraming){
    pivot.x-=arc.x
    pivot.y-=arc.y
  }
  return pivot
}
