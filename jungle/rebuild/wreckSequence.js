import * as T from 'three'

const prompts={
  power:'Power electronics',
  motor:'Start engines',
  throttle:'Pull throttle'
}
const ramp=(t,d)=>T.MathUtils.smoothstep(t,0,d)

// Integral of smoothstep velocity. Angle depends only on scene time.
function spin(t,d){
  const u=T.MathUtils.clamp(t/d,0,1)
  return d*u**3*(1-u/2)+Math.max(0,t-d)
}

export function wreckSequence({plane,rotors,lever,forks=[]},button,reduced,refresh){
  const origin=plane.position.clone(),base=plane.rotation.clone()
  const nav=button.closest('nav')
  const lamps=[-1,1].map(side=>{
    const led=new T.Mesh(new T.BoxGeometry(.046,.012,.008),
      new T.MeshBasicMaterial({color:side<0?0xffbe38:0x9cff92}))
    led.position.set(side*.132,-.168,-2.455)
    led.userData.backdrop=true
    plane.add(led)
    return led
  })
  let step,start,pull,release
  function enter(next){
    step=next
    button.dataset.step=step
    button.disabled=!prompts[step]
    button.setAttribute('aria-label',prompts[step]??'Engines running')
    nav.dataset.falling=String(step==='outside'||step==='down')
    refresh()
  }
  function reset(){
    plane.position.copy(origin)
    plane.rotation.copy(base)
    rotors.forEach(r=>r.rotation.set(0,0,0))
    lever.rotation.x=0
    lamps.forEach(l=>l.visible=false)
    forks.forEach(({pivot})=>pivot.quaternion.identity())
    release=null
    enter('power')
  }
  reset()
  function advance(time){
    if(step==='power'){
      lamps[0].visible=true
      enter('motor')
    }else if(step==='motor'){
      start=time
      enter('throttle')
    }else if(step==='throttle'){
      pull=time
      enter('pulling')
    }
  }
  function update(time,travelling){
    if(step==='power'||step==='motor'||step==='down')return false
    const age=time-start
    const gas=step==='throttle'?0:time-pull
    lamps[1].visible=age>=.36
    lever.rotation.x=.93*ramp(gas,.52)
    if(step==='pulling'&&gas>=.78){
      enter('outside')
      return true
    }
    // Wait for the existing route to clear the cabin, even at low frame rates.
    if(step==='outside'&&!travelling&&release===null)release=time
    const t=release===null?0:time-release
    const quiet=reduced()
    // The cradle folds first. The longer forks follow as the load shifts.
    const strain=ramp(t,1.55)
    const drop=T.MathUtils.clamp(t-1.85,0,1.9)
    const fall=drop/1.9
    forks.forEach(({pivot,axis},i)=>{
      const delay=i===4?1.12:1.41+i*.09
      const bend=ramp(t-delay,i===2?.94:.76)
      const flex=quiet?0:.045*strain*(1-bend)
      pivot.quaternion.setFromAxisAngle(axis,flex+bend*(i===4?2.1:i===2?1.19:1.54))
    })
    rotors.forEach((rotor,i)=>{
      const run=Math.max(0,age-i*.32)
      const load=Math.max(0,gas-i*.14)
      const coast=spin(t-2.38-i*.13,1.08)
      const angle=6*spin(run,.94)+12*spin(load,.86)-18*coast
      const wobble=quiet?0:ramp(run,.36)*(1-ramp(t-2.4,1.05))
      rotor.rotation.set(.012*wobble*Math.sin(run*28),.018*wobble*Math.sin(run*39),
        (i?-.91:1)*angle*(quiet?.16:1))
    })
    const shake=quiet?0:(.004*ramp(age,.5)+.024*strain)*(1-ramp(drop,.36))
    const slip=ramp(t-1.04,.94)
    plane.position.copy(origin)
    plane.position.x+=shake*Math.sin(age*39)+.17*slip+1.4*fall
    plane.position.y+=shake*Math.sin(age*51)-.23*slip-4.9*drop**2
    plane.rotation.copy(base)
    plane.rotation.z+=shake*.55*Math.sin(age*31)-.065*slip-.61*fall**1.5
    plane.rotation.x+=shake*.28*Math.cos(age*46)-.044*slip-.56*fall**1.5
    if(t>=3.75){
      lamps.forEach(l=>l.visible=false)
      enter('down')
    }
    return false
  }
  return {advance,update,reset,get falling(){return step==='outside'}}
}
