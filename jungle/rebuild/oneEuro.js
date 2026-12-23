import {Vector3} from 'three'
import {maxTravel} from './headView.js'

// Casiez, Roussel and Vogel, https://gery.casiez.net/1euro/
// Positions in metres, speed in m/s and cutoff frequencies in Hz.
function alpha(hz,dt){
  const k=2*Math.PI*hz*dt
  return k/(1+k)
}

export function oneEuro(){
  const last=new Vector3()
  const speed=new Vector3()

  function reset(position){
    last.copy(position)
    speed.setScalar(0)
  }

  function update(out,input,elapsedMs,lateral,depth,limit=maxTravel){
    if(elapsedMs<=0)return
    const dt=elapsedMs/1000
    if(dt>.25)reset(out)
    const derivativeAlpha=alpha(1,dt)
    for(const axis of ['x','y','z']){
      const z=axis==='z'
      const strength=z?depth:lateral
      const derivative=(input[axis]-last[axis])/dt
      speed[axis]+=derivativeAlpha*(derivative-speed[axis])
      if(!strength){
        out[axis]=input[axis]
        continue
      }
      // Lower the resting cutoff as smoothing rises. Depth is noisier,
      // so it opens up more slowly and never uses lateral velocity.
      const minHz=(z?8:12)*Math.exp(-strength*.035)
      const cutoff=minHz+(z?18:32)*Math.abs(speed[axis])
      out[axis]+=alpha(cutoff,dt)*(input[axis]-out[axis])
    }
    last.copy(input)
    // Different axis gains can briefly combine extrema from different frames.
    if(out.lengthSq()>limit*limit)out.setLength(limit)
    return out
  }
  function snapshot(){return {last:last.toArray(),speed:speed.toArray()}}
  function restore(state){
    last.fromArray(state.last)
    speed.fromArray(state.speed)
  }
  return {reset,update,snapshot,restore}
}
