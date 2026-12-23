import {Vector3} from 'three'

// Filter in metres before sensitivity and prediction. A small resting band
// rejects tremor. Once moving, narrow it so a slow lean stays continuous.
export function steadyPose(){
  const held=new Vector3(),last=new Vector3(),activity=new Vector3()
  let previous
  function reset(){
    held.setScalar(0)
    last.setScalar(0)
    activity.setScalar(0)
    previous=undefined
  }
  function update(point,now){
    const dt=previous===undefined?1/24:Math.min(.1,(now-previous)/1000)
    previous=now
    for(const axis of ['x','y','z']){
      const depth=axis==='z'
      const delta=point[axis]-held[axis]
      const noise=depth ? .004 : .0011
      const step=point[axis]-last[axis]
      const continuing=delta*step>0
      const band=noise*(1-.85*activity[axis])
      const excess=Math.max(0,Math.abs(delta)-band)
      const rate=continuing&&excess>0 ? Math.min(1,excess/noise) : 0
      activity[axis]=Math.max(rate,activity[axis]*Math.exp(-dt/.07))
      if(!excess)continue
      // Approach the edge of the quiet band instead of snapping across it.
      // Let larger movements catch up without waiting for a second sample.
      const fast=Math.min(1,excess/(depth ? .03 : .014))
      const base=depth ? .36 : .52
      const weight=base+(1-base)*fast
      const gain=1-Math.pow(1-weight,dt*24)
      held[axis]+=Math.sign(delta)*(excess+band*fast)*gain
    }
    last.copy(point)
    return held
  }
  function snapshot(now){
    return {held:held.toArray(),last:last.toArray(),activity:activity.toArray(),ageMs:previous===undefined?null:now-previous}
  }
  function restore(state,now){
    held.fromArray(state.held)
    last.fromArray(state.last)
    activity.fromArray(state.activity)
    previous=state.ageMs===null?undefined:now-state.ageMs
  }
  return {reset,update,snapshot,restore}
}
