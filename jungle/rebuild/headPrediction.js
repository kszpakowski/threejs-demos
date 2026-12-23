import {Vector3} from 'three'
import {maxTravel} from './headView.js'

// Estimate half a render interval to presentation plus a bounded share of
// the One Euro filter time constant. Sample age already includes inference.
export function presentationLead(frameMs,smoothing,baseHz=12){
  const filterMs=smoothing?1000/(2*Math.PI*baseHz*Math.exp(-smoothing*.035)):0
  return Math.min(20,frameMs*.5+Math.min(10,filterMs*.5))
}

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

  function project(goal,now,out,limit=maxTravel,extraMs,depthExtraMs=extraMs){
    out.copy(goal)
    if(!velocity.lengthSq())return false
    const age=Math.max(0,now-stamp)
    if(extraMs===undefined){
      // Original session format, for deterministic replay.
      if(age>=90)return false
      out.addScaledVector(velocity,Math.min(age,42)*Math.min(1,(90-age)/48))
    }else{
      // Cover one 24 Hz interval plus worker and render scheduling.
      // Bound the horizon, then retire stale velocity.
      if(age>=110)return false
      const fade=Math.min(1,(110-age)/40)
      for(const axis of ['x','y','z']){
        const v=velocity[axis]
        if(!v)continue
        // Ease off before a reversal when the latest step is already
        // slower than the blended velocity on this axis.
        const confidence=Math.min(1,Math.abs(speed[axis]/v))
        const lead=Math.min(age+(axis==='z'?depthExtraMs:extraMs),70)*fade
        out[axis]+=v*lead*confidence*confidence
      }
    }
    out.clampLength(0,limit)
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
