import {addSky} from '../procedural.js'
import {solarState} from './solarState.js'
import * as T from 'three'
import {lighting} from '../bounceLight.js'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'
import {rainfall} from './rain.js'

export const raining={value:false}

export function weather(scene,sun,sky,renderer,draw){
  const hour=document.querySelector('#hour')
  const clock=document.querySelector('#clock')
  const rain=document.querySelector('#rain')
  const offset=new T.Vector3(-9.8,17,6.6)
  const distance=offset.length()
  sun.userData.direction=offset.clone().normalize()
  addSky(scene,scene.background)
  const drops=rainfall()
  // Include baked lighting, spray, reflections and the cave's luminous opening
  // in the same exposure adjustment, without copying the color buffer.
  const grade=new FullScreenQuad(new T.MeshBasicMaterial({
    blending:T.MultiplyBlending,premultipliedAlpha:true,transparent:true,depthTest:false,depthWrite:false
  }))
  const mix=T.MathUtils.lerp
  // Local daylight effects share the sky cycle, including objects added
  // after startup. White at clear noon preserves the reference exposure.
  const {skyTint:daylight,sunVisibility:beam}=lighting
  // Approximate clear moonlight opposite the solar cycle.
  const moon={value:0}
  const windowRay={value:new T.Vector3()}
  const receivers=[]
  function update(){
    const minutes=hour.valueAsNumber
    const h=minutes/60
    const time=String(Math.floor(h)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0')
    clock.value=time
    hour.setAttribute('aria-valuetext',time)
    raining.value=rain.checked
    const wet=rain.checked?1:0
    const {height,day,warm,shift}=solarState(h,wet,offset,daylight.value)
    // Keep the noon louvre projection calibrated to the reference.
    windowRay.value.set(1,.48*(.42+.58*Math.max(0,height)),.47+.41*shift)
    if(h!==12)offset.setLength(distance)
    sun.userData.direction.copy(offset).normalize()
    sun.position.copy(sun.target.position).add(offset)
    sun.color.setHex(0x91baff).lerp(new T.Color(0xffe6c6),day)
      .lerp(new T.Color(h<12?0xffac73:0xff8549),warm).lerp(new T.Color(0xb8d3ec),wet*.65)
    sun.intensity=3.47*mix(.19,1,day)*(1-.68*wet)
    sky.color.setHex(0x859fe6).lerp(new T.Color(0xc0e2ff),day)
      .lerp(new T.Color(0xffc6ae),warm*.62)
    // Keep diffuse cloud fill below the combined clear-sky response
    // over the open gorge. Wet fog already scatters additional light.
    sky.intensity=1.53*mix(.94,1,day)*(1+.04*wet)
    scene.background.setHex(0x415b93).lerp(new T.Color(0xe2f1ff),day)
      .lerp(new T.Color(0xffb180),warm).lerp(new T.Color(0x94afbd),wet*.6)
    scene.fog.color.setHex(0x455b87).lerp(new T.Color(0x8aa9ae),day)
      .lerp(new T.Color(0xdf956b),warm*.8)
    scene.fog.density=.0102+.019*wet+.005*(1-day)
    grade.material.color.setRGB(
      mix(.43,1,day)*(1-.15*wet),
      mix(.61,1,day)*(1-.11*warm)*(1-.07*wet),
      mix(.88,1,day)*(1-.24*warm),T.SRGBColorSpace)
    moon.value=T.MathUtils.smoothstep(-height,.12,.92)*(1-wet)
    beam.value=day*T.MathUtils.smoothstep(height,0,.62)*(1-.91*wet)
    for(const receive of receivers)receive(daylight.value,beam.value)
    renderer.shadowMap.needsUpdate=true
    draw()
  }
  const sync=document.querySelector('#sync-time')
  let timer
  function syncTime(){
    clearTimeout(timer)
    const now=new Date()
    hour.valueAsNumber=now.getHours()*60+now.getMinutes()
    update()
    // Read local time again at the next minute boundary, including after sleep.
    timer=setTimeout(syncTime,60000-now.getSeconds()*1000-now.getMilliseconds())
  }
  function resume(){
    if(!document.hidden)syncTime()
  }
  function startSync(){
    sync.disabled=true
    sync.textContent='Synced'
    document.addEventListener('visibilitychange',resume)
    syncTime()
  }
  sync.onclick=startSync
  hour.oninput=()=>{
    clearTimeout(timer)
    sync.disabled=false
    sync.textContent='Sync time'
    document.removeEventListener('visibilitychange',resume)
    update()
  }
  rain.onchange=update
  startSync()
  return {
    offset,daylight,beam,moon,windowRay,
    onDaylight(receive){
      receivers.push(receive)
      receive(daylight.value,beam.value)
    },
    finish(camera,seconds){
      if(!raining.value&&hour.valueAsNumber===720)return
      const clear=renderer.autoClear
      renderer.autoClear=false
      if(raining.value){
        drops.material.uniforms.seconds.value=seconds
        renderer.render(drops,camera)
      }
      grade.render(renderer)
      renderer.autoClear=clear
    }
  }
}
