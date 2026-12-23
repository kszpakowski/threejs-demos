import {Vector3} from 'three'

// Suppress small measurement changes before they become predicted velocity.
// Work in unscaled metres so increasing sensitivity does not unlock noise.
export function steadyPose(){
  const held=new Vector3()
  let previous,depth
  function reset(){
    held.setScalar(0)
    previous=depth=undefined
  }
  function update(point,now){
    const dt=previous===undefined?1/24:Math.min(.1,(now-previous)/1000)
    previous=now
    // Eye separation can fluctuate by several millimetres in a still pose.
    // Average isolated depth spikes, but pass a deliberate lean immediately.
    depth??=point.z
    const dz=point.z-depth
    const weight=.16+.84*Math.min(1,(dz/.021)**2)
    depth+=dz*(1-Math.pow(1-weight,dt*24))
    for(const axis of ['x','y','z']){
      const delta=(axis==='z'?depth:point[axis])-held[axis]
      const noise=axis==='z' ? .005 : .0015
      const ratio=Math.abs(delta)/noise
      // A soft transition avoids a jump at the edge of the quiet region.
      if(ratio<=1)continue
      const t=Math.min(1,(ratio-1)/2)
      const gain=t*t*(3-2*t)
      held[axis]+=delta*(1-Math.pow(1-gain,dt*24))
    }
    return held
  }
  return {reset,update}
}
