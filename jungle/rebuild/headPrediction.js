import {Vector3} from 'three'
import {maxTravel} from './headView.js'

// Distances are in scene metres, times in milliseconds. Use only measured
// targets to estimate velocity so a prediction never feeds the next estimate.
export function headPrediction(){
  const last=new Vector3(),speed=new Vector3(),velocity=new Vector3()
  const step=new Vector3()
  let stamp

  function reset(){
    stamp=undefined
    speed.setScalar(0)
    velocity.setScalar(0)
  }

  function observe(target,now){
    const dt=now-stamp
    if(stamp===undefined||dt<8||dt>100)reset()
    else{
      step.subVectors(target,last)
      for(const axis of ['x','y','z']){
        const delta=step[axis]
        const current=Math.abs(delta)<.002?0:delta/dt
        // Require two consistent intervals. Stop each axis independently
        // on a reversal, and limit the influence of a single noisy sample.
        const prior=speed[axis]
        velocity[axis]=prior*current>0
          ?Math.sign(current)*Math.min(Math.abs(.4*prior+.6*current),1.5*Math.min(Math.abs(prior),Math.abs(current)))
          :0
        speed[axis]=current
      }
      velocity.clampLength(0,.0006)
    }
    last.copy(target)
    stamp=now
  }

  function project(goal,now,out,limit=maxTravel){
    out.copy(goal)
    if(!velocity.lengthSq())return false
    const age=Math.max(0,now-stamp)
    // Coast for up to one 24 Hz interval. Fade back if video stalls.
    if(age>=90)return false
    const lead=Math.min(age,42)*Math.min(1,(90-age)/48)
    out.addScaledVector(velocity,lead).clampLength(0,limit)
    return true
  }
  function snapshot(now){
    return {ageMs:stamp===undefined?null:now-stamp,last:last.toArray(),
      measuredVelocity:speed.toArray().map(v=>v*1000),velocity:velocity.toArray().map(v=>v*1000)}
  }
  function restore(state,now){
    last.fromArray(state.last)
    speed.fromArray(state.measuredVelocity).multiplyScalar(.001)
    velocity.fromArray(state.velocity).multiplyScalar(.001)
    stamp=state.ageMs===null?undefined:now-state.ageMs
  }
  return {observe,project,reset,snapshot,restore}
}
