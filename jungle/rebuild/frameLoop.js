// Merge input, asset uploads and animation into one visible frame. A paused
// viewer still needs a single callback for the final pose of a drag.
export function frameLoop(render){
  let pending=null,playing=false,dirty=false,previous=null
  function schedule(){
    if(pending===null)pending=requestAnimationFrame(tick)
  }
  function invalidate(){
    dirty=true
    schedule()
  }
  function tick(now){
    pending=null
    if(!playing&&!dirty)return
    const dt=previous===null?0:(now-previous)/1000
    previous=playing?now:null
    const refresh=dirty
    dirty=false
    render(now,playing?dt:0,refresh,playing)
    if(playing)schedule()
  }
  return {
    invalidate,
    get playing(){return playing},
    playback(on){
      playing=on
      previous=null
      if(on||dirty)schedule()
      else if(pending!==null){
        cancelAnimationFrame(pending)
        pending=null
      }
    },
    resetClock(){previous=null},
    // Explicit, paused study selections must be readable synchronously by
    // the still capture tools. Pointer and wheel events never use this path.
    select(){
      invalidate()
      if(!playing){
        cancelAnimationFrame(pending)
        tick(performance.now())
      }
    }
  }
}

// Keep each deadline on the original timeline. Missed intervals collapse
// into a single draw and an extra camera refresh never moves the next tick.
export function refreshSchedule(hz=12){
  let mirror=-1,light=-1
  return (elapsed,playing,viewChanged,reflecting)=>{
    const tick=Math.floor(elapsed*hz+1e-8)
    const shadows=playing&&tick>=light
    const reflection=reflecting&&(viewChanged||tick>=mirror)
    if(shadows)light=tick-tick%2+2
    if(reflection)mirror=tick+1
    return {reflection,shadows,lighting:viewChanged||shadows}
  }
}
