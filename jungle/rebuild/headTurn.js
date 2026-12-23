import {Vector2} from 'three'

export function headTurn(){
  const value=new Vector2(),filtered=new Vector2(),active={x:false,y:false}
  let previous
  function reset(){
    previous=undefined
    filtered.setScalar(0)
    value.setScalar(0)
    active.x=active.y=false
  }
  function axis(key,input,dt){
    // Separate engage/release thresholds avoid repeated direction changes
    // when the orientation is close to the neutral pose.
    filtered[key]+=(input-filtered[key])*(1-Math.exp(-dt/75))
    const size=Math.abs(filtered[key])
    active[key]=size>(active[key] ? .05 : .095)
    const target=active[key]?Math.sign(filtered[key])*.26*Math.tanh((size-.05)*5):0
    const old=value[key]
    value[key]+=(target-old)*(1-Math.exp(-dt/100))
    if(!target&&Math.abs(value[key])<.001)value[key]=0
    return old!==value[key]
  }
  function update({yaw,pitch},now){
    const dt=previous===undefined?42:Math.max(0,now-previous)
    previous=now
    const x=axis('x',yaw*.55,dt)
    const y=axis('y',-pitch*.55,dt)
    return x||y
  }
  return {reset,update,value}
}
