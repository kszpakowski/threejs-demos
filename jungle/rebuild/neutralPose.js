// Take a short median at startup. Never save a person's pose across visits.
export function neutralPose(){
  const samples=[]
  function reset(){samples.length=0}
  function observe(pose,now){
    samples.push({...pose,now})
    while(samples.length>1&&now-samples[0].now>850)samples.shift()
    if(samples.length<5||now-samples[0].now<350)return
    const result={}
    for(const key of ['x','y','z']){
      const values=samples.map(p=>p[key]).sort((a,b)=>a-b)
      const trim=Math.floor(values.length*.15)
      const tolerance=key==='z' ? .035 : .015
      if(values[values.length-1-trim]-values[trim]>tolerance)return
      result[key]=values[Math.floor(values.length/2)]
    }
    const rotation=samples[0].rotation.clone()
    for(let i=1;i<samples.length;i++){
      if(rotation.angleTo(samples[i].rotation)>.12)return
      rotation.slerp(samples[i].rotation,1/(i+1))
    }
    result.rotation=rotation
    reset()
    return result
  }
  return {observe,reset}
}
