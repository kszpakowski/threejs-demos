// Signed depth change per metre of lateral travel, learned separately for
// each side. Keep raw samples in the calibration session only.
export function fitDrift(side,x,z,noise){
  function fit(sign){
    const rows=side.filter(v=>sign*(v.x-x)>.025)
    if(rows.length<6)return null
    const slopes=rows.map(v=>(v.z-z)/Math.abs(v.x-x)).sort((a,b)=>a-b)
    const slope=slopes[Math.floor(slopes.length/2)]
    if(Math.abs(slope)>.25)return null
    let before=0,after=0
    for(const v of rows){
      before+=Math.abs(v.z-z)
      after+=Math.abs(v.z-z-slope*Math.abs(v.x-x))
    }
    if(before/rows.length<Math.max(.002,2*noise))return 0
    return after<before*.7?slope:null
  }
  return {left:fit(-1),right:fit(1)}
}

export function depthCompensation(){
  let lastX=0,lastZ=0,bias=0
  function reset(){
    lastX=lastZ=bias=0
  }
  function correct({x,z},profile){
    const slope=x<0?profile?.left:profile?.right
    const lateral=Math.abs(x)
    const dx=Math.abs(x-lastX),dz=z-lastZ
    const previous=Math.abs(lastX)
    lastX=x
    lastZ=z
    if(Number.isFinite(slope)&&Math.abs(slope)<=.25){
      // Position-based subtraction preserves depth changes at a fixed lean.
      bias=0
      return z-slope*Math.min(lateral,.20)
    }
    // Before calibration, attribute only small, lateral-dominated changes
    // to drift. Hold the correction during pure depth motion.
    if(lateral<.015)bias=0
    else if(lateral<previous)bias*=(lateral-.015)/(previous-.015)
    else if(dx>.002&&Math.abs(dz)<.25*dx)bias+=.65*dz
    const limit=Math.min(.013,.10*Math.max(0,lateral-.015))
    bias=Math.max(-limit,Math.min(limit,bias))
    return z-bias
  }
  return {correct,reset,snapshot:()=>({lastX,lastZ,bias}),restore(state){({lastX,lastZ,bias}=state)}}
}
