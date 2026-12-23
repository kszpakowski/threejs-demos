import {fitDrift} from './depthDrift.js'
import {softStart} from './headView.js'

function quantile(values,q){
  const sorted=[...values].sort((a,b)=>a-b)
  return sorted[Math.floor((sorted.length-1)*q)]
}
const median=values=>quantile(values,.5)
const clamp=(x,min,max)=>Math.min(max,Math.max(min,x))
const mm=x=>Math.round(x*1000)

// All samples are unscaled virtual metres, before the travel curve.
export function recommend([still,side,depth],range=1){
  if([still,side,depth].some(rows=>rows.length<12))return {error:'Too few samples. Repeat with your face visible.'}
  const center=key=>median(still.map(v=>v[key]))
  const x=center('x'),y=center('y'),z=center('z')
  const jitter=median(still.map(v=>Math.hypot(v.x-x,v.y-y)))
  const depthNoise=median(still.map(v=>Math.abs(v.z-z)))
  const span=(rows,key,mid)=>{
    const values=rows.map(v=>v[key]-mid)
    return [-quantile(values,.05),quantile(values,.95)]
  }
  const sideways=span(side,'x',x),forward=span(depth,'z',z)
  if(jitter>.015||depthNoise>.025)return {error:'Too much movement during the still phase. Try again with your head steady.'}
  if(Math.min(...sideways)<Math.max(.018,3*jitter))return {error:'Lean farther to both sides of your starting position.'}
  if(Math.min(...forward)<Math.max(.012,2*depthNoise))return {error:'Move both closer to and farther from the screen than your starting position.'}
  const lateral=Math.max(...sideways),reach=Math.max(...forward)
  const drift=median(side.map(v=>Math.abs(v.z-z)))
  // Aim for the start of the soft limit at a typical large lean.
  const gain=softStart*range/Math.max(lateral,reach)
  const sensitivity=clamp(Math.round(gain*20)*5,5,300)
  const smoothing=clamp(Math.round(8+5*jitter*1000*sensitivity/100),5,85)
  const depthSmoothing=clamp(Math.round(35+220*depthNoise/reach+85*drift/lateral),25,90)
  return {sensitivity,smoothing,depthSmoothing,metrics:{jitter,depthNoise,sideways,forward,drift,range},profile:fitDrift(side,x,z,depthNoise),
    summary:'At 100% sensitivity, still jitter was '+mm(jitter)+' mm sideways and '+mm(depthNoise)+
      ' mm in depth. Lean reached '+mm(lateral)+' mm sideways and '+mm(reach)+' mm in depth. Median depth drift during sideways motion was '+mm(drift)+' mm.'}
}

const prompts=['Hold still and look straight ahead','Lean left and right, then return to center','Lean forward and back, then return to center']
export function calibration(sliders,recenter,range,saveProfile,log){
  const el=id=>document.getElementById(id)
  const dialog=el('calibration'),title=el('cal-title'),message=el('cal-message')
  const progress=el('cal-progress'),apply=el('cal-apply'),start=el('cal-start')
  const timer=el('cal-time'),result=el('cal-result')
  let run,interval,chosen
  function finish(error){
    if(!run)return
    clearInterval(interval)
    const {samples,frames,blocked,peak}=run
    run=null
    chosen=error?{error}:recommend(samples,range())
    chosen.travel={frames,blocked,peak}
    log('calibrationResult',chosen)
    title.textContent=chosen.error?'Try calibration again':'Recommended settings'
    timer.textContent=''
    progress.hidden=true
    message.textContent=chosen.error||chosen.summary
    if(!chosen.error){
      result.textContent='Sensitivity '+chosen.sensitivity+'% · Smoothing '+chosen.smoothing+
        '% · Depth smoothing '+chosen.depthSmoothing+'%'
      message.textContent+=!frames?' No tracked camera movement was measured.':' Current camera travel peaked at '+mm(peak)+' mm. '+
        (blocked?'Scene bounds limited '+Math.ceil(100*blocked/frames)+'% of moving frames.':'No scene boundary was hit.')
    }
    start.hidden=false
    start.textContent='Repeat'
    apply.hidden=!!chosen.error
    el('cal-close').textContent='Close'
  }
  function tick(){
    if(!run)return
    const elapsed=performance.now()-run.start
    const phase=Math.floor(elapsed/7000)
    if(phase>=3)return finish()
    const time=elapsed%7000
    if(phase!==run.phase){
      log('calibrationPhase',phase)
      run.phase=phase
      title.textContent=prompts[phase]
      message.textContent=phase?'Move comfortably and keep facing the screen.':'Stay in your usual position while tracking recenters.'
    }
    const ready=time>=2000
    if(ready&&run.collect!==phase){
      run.collect=phase
      if(!phase)recenter()
    }
    progress.value=ready?time-2000:0
    timer.textContent='Step '+(phase+1)+' of 3 · '+(ready?'Measuring':'Get ready')+' · '+Math.ceil(((ready?7000:2000)-time)/1000)+' s'
    if(performance.now()-run.seen>800)finish('Face tracking was lost. Face the webcam and repeat.')
  }
  start.onclick=()=>{
    if(el('tracking').getAttribute('aria-pressed')!=='true'||el('recenter').hidden){
      message.textContent='Enable the eye button and wait for face detection first.'
      return
    }
    const now=performance.now()
    run={start:now,seen:now,samples:[[],[],[]],frames:0,blocked:0,peak:0}
    start.hidden=apply.hidden=true
    result.textContent=''
    progress.hidden=false
    el('cal-close').textContent='Cancel'
    tick()
    interval=setInterval(tick,100)
  }
  el('calibrate').onclick=()=>{
    el('settings').hidePopover()
    title.textContent='Calibrate head tracking'
    message.textContent='Sit in your usual position. Hold still, lean sideways, then move forward and back. Each step takes five seconds after a two-second countdown.'
    start.hidden=false
    start.textContent='Start'
    el('cal-close').textContent='Close'
    apply.hidden=progress.hidden=true
    result.textContent=timer.textContent=''
    dialog.showModal()
  }
  el('cal-close').onclick=()=>dialog.close()
  dialog.onclose=()=>{clearInterval(interval);run=null;chosen=null}
  apply.onclick=()=>{
    for(const slider of sliders){
      slider.value=chosen[slider.id]
      slider.dispatchEvent(new Event('input',{bubbles:true}))
    }
    saveProfile(chosen)
    recenter()
    dialog.close()
  }
  return {
    snapshot:()=>({phase:run?.phase??null,recommendation:chosen??null}),
    sample(raw){
      if(!run)return
      if(!raw){
        if(performance.now()-run.seen>350)finish('Face tracking was lost. Face the webcam and repeat.')
        return
      }
      run.seen=performance.now()
      const elapsed=run.seen-run.start
      if(elapsed%7000>=2000&&run.collect===Math.floor(elapsed/7000))run.samples[run.collect].push(raw.clone())
    },
    camera(requested,actual){
      if(!run)return
      run.frames++
      if(requested.distanceTo(actual)>.001)run.blocked++
      run.peak=Math.max(run.peak,actual.length())
    },
    stop(){finish('Tracking stopped. Enable the eye button and repeat.')}
  }
}
