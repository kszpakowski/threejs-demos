import {depthCompensation} from './depthDrift.js'
import {steadyPose} from './steadyPose.js'
import {oneEuro} from './oneEuro.js'
import {headPrediction} from './headPrediction.js'
import {Vector3} from 'three'
import {calibration} from './calibration.js'
import {neutralPose} from './neutralPose.js'
import {displayScale} from './displayScale.js'
import {eyePose,relativeMotion,softLimit,maxTravel} from './headView.js'

export function tracking(redraw,diagnostics){
  const toggle=document.querySelector('#tracking')
  const status=document.querySelector('#tracking-status')
  const center=document.querySelector('#recenter')
  const sensitivity=document.querySelector('#sensitivity')
  const smoothing=document.querySelector('#smoothing')
  const depth=document.querySelector('#depthSmoothing')
  const filter=oneEuro()
  const steady=steadyPose()
  const fixed=document.querySelector('#fixed-window')
  const fixedKey='jungle.tracking.fixedWindow.v1'
  try{fixed.checked=localStorage.getItem(fixedKey)==='true'}catch{}
  fixed.onchange=()=>{
    try{localStorage.setItem(fixedKey,String(fixed.checked))}catch{}
    redraw()
  }
  const neutral=neutralPose()
  const display=displayScale(redraw)
  const extended=document.querySelector('#extended-travel')
  const range=()=>extended.checked?2:1
  const rangeKey='jungle.tracking.extended.v1'
  const profileKey='jungle.tracking.drift.v1'
  const drift=depthCompensation()
  let profile
  function saveProfile(value){
    profile=value
    try{localStorage.setItem(profileKey,JSON.stringify(profile))}catch{}
  }
  try{
    extended.checked=localStorage.getItem(rangeKey)!=='false'
    profile=JSON.parse(localStorage.getItem(profileKey))
  }catch{}
  extended.onchange=()=>{
    try{localStorage.setItem(rangeKey,String(extended.checked))}catch{}
    resetMotion()
  }
  const parallax=document.querySelector('#parallaxStrength')
  parallax.addEventListener('input',redraw)
  const calibrated=[sensitivity,smoothing,depth]
  const sliders=[...calibrated,parallax]
  for(const slider of sliders){
    const key='jungle.tracking.'+slider.id+'.v1'
    try{
      const saved=JSON.parse(localStorage.getItem(key))
      if(Number.isInteger(saved)&&saved>=Number(slider.min)&&saved<=Number(slider.max)
        &&(saved-Number(slider.min))%Number(slider.step||1)===0)slider.valueAsNumber=saved
    }catch{}
    const output=slider.nextElementSibling
    function updateLabel(){
      output.value=slider.value+'%'
      slider.setAttribute('aria-valuetext',output.value)
    }
    updateLabel()
    slider.oninput=()=>{
      updateLabel()
      try{localStorage.setItem(key,slider.value)}catch{}
    }
  }
  const offset=new Vector3()
  const goal=new Vector3()
  const predicted=new Vector3()
  const prediction=headPrediction()
  sensitivity.addEventListener('input',prediction.reset)
  let previous
  function resetMotion(){
    steady.reset()
    prediction.reset()
    previous=undefined
    goal.setScalar(0)
    offset.setScalar(0)
    filter.reset(offset)
    redraw()
  }
  function advance(now){
    if(previous===undefined)return
    const moving=prediction.project(goal,now,predicted,maxTravel*range())
    filter.update(offset,predicted,now-previous,smoothing.valueAsNumber,depth.valueAsNumber,maxTravel*range())
    previous=now
    if(!moving&&offset.distanceToSquared(goal)<1e-8){
      offset.copy(goal)
      filter.reset(offset)
      previous=undefined
    }
  }
  // Sample the filter immediately before drawing, even in a paused scene.
  function position(){
    if(previous!==undefined){
      advance(performance.now())
      if(previous!==undefined)redraw()
    }
    return offset
  }
  function follow(target,stamp){
    advance(stamp)
    if(target){
      if(prediction.project(goal,stamp,predicted,maxTravel*range())){
        diagnostics.forecast(predicted.distanceTo(target),goal.distanceTo(target))
      }
      prediction.observe(target,stamp)
    }else prediction.reset()
    if(target&&sensitivity.valueAsNumber&&goal.distanceTo(target)<.002)return
    if(!target&&!goal.lengthSq())return
    if(target)goal.copy(target)
    else goal.setScalar(0)
    previous=stamp
    redraw()
  }
  const hint='Uses your webcam on this device only.'
  const enabledKey='jungle.tracking.enabled.v1'
  let session,origin,enabled=false
  function remember(value){
    enabled=value
    try{localStorage.setItem(enabledKey,String(value))}catch{}
  }
  function stop(message=hint){
    guide.stop()
    session?.close()
    session=null
    toggle.setAttribute('aria-pressed','false')
    center.hidden=true
    status.textContent=message
    resetMotion()
  }
  function fail(message,error){
    diagnostics.error(message,error)
    remember(false)
    stop(message)
  }
  center.onclick=()=>{
    neutral.reset()
    origin={}
    drift.reset()
    resetMotion()
  }
  document.querySelector('#tracking-defaults').onclick=()=>{
    for(const slider of sliders){
      slider.value=slider.defaultValue
      slider.dispatchEvent(new Event('input',{bubbles:true}))
    }
    fixed.checked=false
    fixed.onchange()
    extended.checked=true
    extended.onchange()
  }
  const guide=calibration(calibrated,center.onclick,range,saveProfile)
  async function start(){
    if(!navigator.mediaDevices?.getUserMedia)return fail('Camera unavailable. Use HTTPS or localhost.')
    const video=document.createElement('video')
    video.muted=video.playsInline=true
    let detector,frame,lastSeen=0,lastTime=-1,nextPoll=0,interval
    const synced=typeof video.requestVideoFrameCallback==='function'
    function schedule(){
      frame=synced?video.requestVideoFrameCallback(sample):requestAnimationFrame(sample)
    }
    const release=stream=>stream?.getTracks().forEach(track=>track.stop())
    const run=session={close(){
      if(frame!==undefined){
        if(synced)video.cancelVideoFrameCallback(frame)
        else cancelAnimationFrame(frame)
      }
      release(video.srcObject)
      video.srcObject=null
      detector?.close()
    }}
    origin={}
    neutral.reset()
    drift.reset()
    status.textContent='Waiting for camera permission…'
    try{
      const stream=await navigator.mediaDevices.getUserMedia({video:{
        facingMode:'user',width:{ideal:640},height:{ideal:480},frameRate:{ideal:24}
      }})
      if(session!==run)return release(stream)
      video.srcObject=stream
      const track=stream.getVideoTracks()[0]
      interval=1000/(track.getSettings?.().frameRate||24)
      diagnostics.camera(track,synced)
      track.onended=()=>{if(session===run)fail('Camera disconnected.')}
      status.textContent='Loading eye tracking…'
      await video.play()
      const module=await import('./eyeDetector.js')
      if(session!==run)return
      detector=await module.createDetector()
      if(session!==run)return detector.close()
      schedule()
    }catch(error){
      if(session===run)fail(error.name==='NotAllowedError'?'Allow camera access to enable tracking.':'Could not start tracking. Check your webcam and reload.',error)
    }
    function sample(now,metadata){
      if(session!==run)return
      schedule()
      if(video.readyState<2)return
      // currentTime can advance at display refresh even with no new image.
      const stamp=metadata?.presentedFrames??metadata?.mediaTime??video.currentTime
      if(stamp===lastTime)return
      if(!synced){
        if(now<nextPoll-.5)return
        nextPoll=now>=nextPoll+interval?now+interval:nextPoll+interval
      }
      lastTime=stamp
      try{
        const begin=performance.now()
        const face=detector.detectForVideo(video,now).detections[0]
        const duration=performance.now()-begin
        const aspect=video.videoWidth/video.videoHeight
        const pose=face&&eyePose(face.keypoints,aspect)
        if(pose&&!origin.width){
          const baseline=neutral.observe(pose,begin)
          if(!baseline){
            status.textContent='Hold still to center head tracking…'
            return
          }
          origin=baseline
          redraw()
        }
        if(!pose)neutral.reset()
        const raw=pose&&relativeMotion(origin,pose,aspect,display()?.distance)
        guide.sample(raw)
        const scale=range()
        const corrected=raw?.clone()
        if(corrected)corrected.z=drift.correct(raw,profile)
        const correction=raw?Math.abs(raw.z-corrected.z):0
        const stable=corrected&&steady.update(corrected,begin)
        const motion=stable&&softLimit(stable.clone().multiplyScalar(sensitivity.valueAsNumber/(100*scale))).multiplyScalar(scale)
        diagnostics.sample(duration,motion,offset,correction,raw,begin)
        if(motion)lastSeen=now
        else{
          prediction.reset()
          if(now-lastSeen<400)return
        }
        const message=motion?'Tracking · Lean to look around.':'Face the camera to center.'
        if(status.textContent!==message)status.textContent=message
        center.hidden=!motion
        if(!motion){origin={};drift.reset();steady.reset()}
        follow(motion,begin)
      }catch(error){fail('Tracking stopped. Try again.',error)}
    }
  }
  function resume(){
    if(!enabled||document.hidden||session)return
    toggle.setAttribute('aria-pressed','true')
    start()
  }
  toggle.onclick=()=>{
    remember(!enabled)
    if(enabled)resume()
    else stop()
  }
  window.addEventListener('pagehide',()=>stop())
  window.addEventListener('pageshow',resume)
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)stop()
    else resume()
  })
  function restore(){
    try{enabled=localStorage.getItem(enabledKey)==='true'}catch{}
    resume()
  }
  return {position,restore,fixedWindow:()=>fixed.checked,display:()=>session&&display(),measure:guide.camera,parallaxStrength:()=>parallax.valueAsNumber/100}
}
