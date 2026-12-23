import {faceProcessor} from './faceProcessor.js'
import {poseRecord} from './trackingSession.js'
import {depthCompensation} from './depthDrift.js'
import {steadyPose} from './steadyPose.js'
import {oneEuro} from './oneEuro.js'
import {headTurn} from './headTurn.js'
import {headPrediction,presentationLead} from './headPrediction.js'
import {Vector3} from 'three'
import {calibration} from './calibration.js'
import {neutralPose} from './neutralPose.js'
import {displayScale} from './displayScale.js'
import {headPose,relativeMotion,orientation,compensateTurn} from './headPose.js'
import {softLimit,maxTravel} from './headView.js'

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
  const assist=document.querySelector('#turn-assist')
  const assistKey='jungle.tracking.turnAssist.v1'
  try{assist.checked=localStorage.getItem(assistKey)==='true'}catch{}
  assist.onchange=()=>{
    try{localStorage.setItem(assistKey,String(assist.checked))}catch{}
    turn.reset()
    redraw()
  }
  const fixedKey='jungle.tracking.fixedWindow.v1'
  try{fixed.checked=localStorage.getItem(fixedKey)==='true'}catch{}
  assist.disabled=fixed.checked
  fixed.onchange=()=>{
    turn.reset()
    assist.disabled=fixed.checked
    try{localStorage.setItem(fixedKey,String(fixed.checked))}catch{}
    redraw()
  }
  const neutral=neutralPose()
  const display=displayScale(redraw)
  const extended=document.querySelector('#extended-travel')
  const range=()=>extended.checked?2:1
  const rangeKey='jungle.tracking.extended.v1'
  const profileKey='jungle.tracking.drift.pose.v1'
  const drift=depthCompensation()
  let profile,appliedCalibration
  const log=(type,value)=>diagnostics.recording?.event(type,value)
  function saveProfile(value){
    appliedCalibration=value
    profile=value.profile
    log('calibrationApplied',value)
    try{
      localStorage.setItem(profileKey,JSON.stringify(profile))
      localStorage.setItem(profileKey+'.result',JSON.stringify(value))
    }catch{}
  }
  try{
    extended.checked=localStorage.getItem(rangeKey)!=='false'
    profile=JSON.parse(localStorage.getItem(profileKey))
    const result=JSON.parse(localStorage.getItem(profileKey+'.result'))
    if(result&&JSON.stringify(result.profile)===JSON.stringify(profile))appliedCalibration=result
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
  const turn=headTurn()
  sensitivity.addEventListener('input',prediction.reset)
  let previous
  let generation=0,lastRender,frameMs=1000/60
  function resetMotion(){
    generation++
    lastRender=undefined
    log('motionReset',null)
    turn.reset()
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
    const extraMs=presentationLead(frameMs,smoothing.valueAsNumber)
    const depthExtraMs=presentationLead(frameMs,depth.valueAsNumber,8)
    const moving=prediction.project(goal,now,predicted,maxTravel*range(),extraMs,depthExtraMs)
    const elapsedMs=now-previous
    const recording=diagnostics.recording
    const step=recording&&{elapsedMs,extraMs,depthExtraMs,frameMs,goal:goal.toArray(),prediction:prediction.snapshot(now),
      predicted:predicted.toArray(),input:offset.toArray(),oneEuro:filter.snapshot(),
      lateral:smoothing.valueAsNumber,depth:depth.valueAsNumber,limit:maxTravel*range()}
    filter.update(offset,predicted,elapsedMs,smoothing.valueAsNumber,depth.valueAsNumber,maxTravel*range())
    if(step){
      step.filtered=offset.toArray()
      step.filteredVelocity=filter.snapshot().speed
    }
    previous=now
    if(!moving&&offset.distanceToSquared(goal)<1e-8){
      offset.copy(goal)
      filter.reset(offset)
      previous=undefined
    }
    if(step)recording.filter(now,{...step,settled:previous===undefined,output:offset.toArray()})
  }
  // Sample the filter immediately before drawing, even in a paused scene.
  function position(){
    const now=performance.now()
    const interval=now-lastRender
    if(interval>=5&&interval<=40)frameMs+=.1*(interval-frameMs)
    lastRender=now
    if(previous!==undefined){
      advance(now)
      if(previous!==undefined)redraw()
    }
    return offset
  }
  function follow(target,stamp,received){
    // Rendering can advance the filter while inference is in progress.
    // Preserve capture timestamps for velocity without rewinding the filter.
    advance(received)
    if(target){
      if(prediction.project(goal,stamp,predicted,maxTravel*range(),0)){
        diagnostics.forecast(predicted.distanceTo(target),goal.distanceTo(target))
      }
      prediction.observe(target,stamp)
    }else prediction.reset()
    if(target&&goal.equals(target))return
    if(!target&&!goal.lengthSq())return
    if(target)goal.copy(target)
    else goal.setScalar(0)
    previous=received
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
    log('recenter',poseRecord(origin))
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
    assist.checked=false
    assist.onchange()
    fixed.checked=false
    fixed.onchange()
    extended.checked=true
    extended.onchange()
  }
  const guide=calibration(calibrated,center.onclick,range,saveProfile,log)
  diagnostics.bindSnapshot(()=>{
    const now=performance.now()
    return {neutral:poseRecord(origin),driftProfile:profile??null,appliedCalibration:appliedCalibration??null,
      calibration:guide.snapshot(),display:display()??null,drift:drift.snapshot(),stability:steady.snapshot(now),
      goal:goal.toArray(),offset:offset.toArray(),prediction:prediction.snapshot(now),
      oneEuro:filter.snapshot(),turn:turn.value.toArray()}
  },display.settings)
  async function start(){
    if(!navigator.mediaDevices?.getUserMedia)return fail('Camera unavailable. Use HTTPS or localhost.')
    const video=document.createElement('video')
    video.muted=video.playsInline=true
    let busy=false,frame,lastSeen=0,lastTime=-1,nextPoll=0,interval
    const detector=faceProcessor((mode,reason)=>diagnostics.processor(mode,reason))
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
      detector.close()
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
      status.textContent='Loading face tracking…'
      await video.play()
      if(session!==run)return
      await detector.start()
      if(session!==run)return
      schedule()
    }catch(error){
      if(session===run)fail(error.name==='NotAllowedError'?'Allow camera access to enable tracking.':'Could not start tracking. Check your webcam and reload.',error)
    }
    async function sample(now,metadata){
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
      if(busy){
        diagnostics.skipped()
        return
      }
      busy=true
      const token=generation
      const begin=performance.now()
      const captureSession=diagnostics.recording
      try{
        const result=await detector.detect(video,now)
        if(session!==run||token!==generation)return
        const received=performance.now()
        const {matrix,duration}=result
        const pose=headPose(matrix)
        const recording=diagnostics.recording
        // Discard a pre-recording sample so it cannot produce negative times.
        if(recording&&recording!==captureSession)return
        recording?.detect(begin,duration,matrix,pose,origin,metadata)
        recording?.stage({processingMs:received-begin,transport:result.transport,
          prepareMs:result.prepareMs,overheadMs:received-begin-duration})
        if(pose&&!origin.rotation){
          const baseline=neutral.observe(pose,begin)
          if(!baseline){
            status.textContent='Hold still to center head tracking…'
            return
          }
          origin=baseline
          log('centered',poseRecord(origin))
          redraw()
        }
        if(!pose)neutral.reset()
        const raw=pose&&relativeMotion(origin,pose)
        const angles=pose&&orientation(origin,pose)
        if(raw&&assist.checked&&!fixed.checked&&turn.update(angles,begin))redraw()
        const corrected=raw&&compensateTurn(raw,origin,pose,!assist.checked&&!fixed.checked)
        const compensated=corrected&&recording?corrected.toArray():null
        guide.sample(corrected)
        const scale=range()
        const before=recording&&{drift:drift.snapshot(),stability:steady.snapshot(begin)}
        if(corrected)corrected.z=drift.correct(corrected,profile)
        const correction=raw?Math.abs(raw.z-corrected.z):0
        const stable=corrected&&steady.update(corrected,begin)
        const motion=stable&&softLimit(stable.clone().multiplyScalar(sensitivity.valueAsNumber/(100*scale))).multiplyScalar(scale)
        recording?.stage({state:motion?'tracking':'missing',neutral:poseRecord(origin),
          raw:raw?.toArray()??null,angles,compensated,before,driftProfile:profile??null,
          corrected:corrected?.toArray()??null,stable:stable?.toArray()??null,
          scaled:stable?.toArray().map(v=>v*sensitivity.valueAsNumber/100)??null,
          target:motion?.toArray()??null,turn:turn.value.toArray(),offset:offset.toArray()})
        diagnostics.sample(duration,motion,offset,correction)
        if(motion)lastSeen=now
        else{
          prediction.reset()
          if(now-lastSeen<400)return
        }
        const message=motion?'Tracking · Lean to look around.':'Face the camera to center.'
        if(status.textContent!==message)status.textContent=message
        center.hidden=!motion
        if(!motion){
          if(turn.value.lengthSq())redraw()
          turn.reset()
          if(origin.rotation)log('faceLost',null)
          origin={}
          drift.reset()
          steady.reset()
        }
        follow(motion,begin,received)
        recording?.stage({prediction:prediction.snapshot(begin),goal:goal.toArray()})
      }catch(error){
        if(session===run)fail('Tracking stopped. Try again.',error)
      }finally{busy=false}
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
  return {position,restore,turn:turn.value,fixedWindow:()=>fixed.checked,display:()=>session&&display(),measure:guide.camera,parallaxStrength:()=>parallax.valueAsNumber/100}
}
