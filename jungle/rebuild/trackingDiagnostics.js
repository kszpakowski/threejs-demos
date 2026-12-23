import {trackingSession} from './trackingSession.js'
import {softStart} from './headView.js'

// Local numeric measurements only. Never retain video or landmarks.
export function trackingDiagnostics(renderer,graphics){
  const button=document.querySelector('#measure-tracking')
  const idleLabel=button.textContent
  const extended=document.querySelector('#extended-travel')
  const round=n=>Math.round(n*100)/100
  let run,timer,camera,lastError
  let snapshot=()=>({}),displaySettings=()=>null
  const changed=()=>run?.session.settings()
  for(const name of ['input','change','click'])document.addEventListener(name,changed)
  window.addEventListener('resize',changed)
  function settings(){
    return {
      tracking:document.querySelector('#tracking').getAttribute('aria-pressed')==='true',
      extendedTravel:extended.checked,
      turnAssist:document.querySelector('#turn-assist').checked,
      fixedWindow:document.querySelector('#fixed-window').checked,
      display:displaySettings(),
      matchDisplay:document.querySelector('#match-display').checked,
      eyeDistanceCm:document.querySelector('#eye-distance').valueAsNumber,
      sceneWidthCm:document.querySelector('#display-width').valueAsNumber,
      parallaxStrength:document.querySelector('#parallaxStrength').valueAsNumber,
      sensitivity:document.querySelector('#sensitivity').valueAsNumber,
      filter:"One Euro",
      depthSmoothing:document.querySelector("#depthSmoothing").valueAsNumber,
      smoothing:document.querySelector('#smoothing').valueAsNumber,
      view:document.querySelector('#shot').textContent,
      graphics:{...graphics},
      viewport:[innerWidth,innerHeight],screen:[screen.width,screen.height],pixelRatio:devicePixelRatio,
      rain:document.querySelector('#rain').checked,sound:document.querySelector('#sound').checked,
      timeOfDayMinutes:document.querySelector('#hour').valueAsNumber,
      canvas:[renderer.domElement.width,renderer.domElement.height]
    }
  }
  function finish(reason){
    clearInterval(timer)
    const seconds=(performance.now()-run.start)/1000
    const {frames,times,faces,limit,peak,gap}=run
    const rate=n=>round(n/seconds)
    times.sort((a,b)=>a-b)
    const result={
      detector:'MediaPipe Face Landmarker',...run.session.counts(),
      ...run.info,end:settings(),reason,seconds:round(seconds),camera,lastError,
      status:document.querySelector('#tracking-status').textContent,
      skippedBusyFrames:run.skipped,sceneFps:rate(frames),samples:times.length,trackingHz:rate(times.length),
      facePercent:times.length?round(100*faces/times.length):null,
      detectionMeanMs:times.length?round(times.reduce((a,b)=>a+b,0)/times.length):null,
      detectionP95Ms:times.length?round(times[Math.ceil(times.length*.95)-1]):null,
      softLimitSamples:limit,softLimitStartMm:softStart*(run.info.start.extendedTravel?2000:1000),peakTargetMm:faces?round(peak*1000):null,
      forecasts:run.forecasts,
      predictionErrorMm:run.forecasts?round(run.predicted*1000/run.forecasts):null,
      holdErrorMm:run.forecasts?round(run.held*1000/run.forecasts):null,
      meanDepthCorrectionMm:faces?round(run.correction*1000/faces):null,
      meanDepthGapMm:faces?round(run.depthGap*1000/faces):null,
      meanPreFilterGapMm:faces?round(gap*1000/faces):null
    }
    const data=run.session.finish(result,snapshot())
    run=null
    button.textContent=idleLabel
    const link=document.createElement('a')
    link.download='jungle-tracking.json'
    link.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}))
    link.hidden=true
    document.body.append(link)
    link.click()
    link.remove()
    // Safari can consume the blob asynchronously after the click.
    setTimeout(()=>URL.revokeObjectURL(link.href),60000)
  }
  button.onclick=()=>{
    if(run)return finish('Stopped')
    const gl=renderer.getContext()
    const debug=gl.getExtension('WEBGL_debug_renderer_info')
    const info={
      browser:navigator.userAgent,webgl:gl.getParameter(gl.VERSION),
      renderer:gl.getParameter(debug?debug.UNMASKED_RENDERER_WEBGL:gl.RENDERER),
      rendererMasked:!debug,start:settings()
    }
    const start=performance.now()
    run={info,start,skipped:0,session:trackingSession(start,settings,snapshot()),frames:0,forecasts:0,predicted:0,held:0,times:[],faces:0,limit:0,peak:0,correction:0,depthGap:0,gap:0}
    button.textContent='Stop and download · 15 s'
    timer=setInterval(()=>{
      const left=Math.ceil(15-(performance.now()-run.start)/1000)
      if(left<=0)return finish('Complete')
      button.textContent='Stop and download · '+left+' s'
    },250)
  }
  document.addEventListener('visibilitychange',()=>{
    if(run&&document.hidden)finish('Tab hidden')
  })
  return {
    get recording(){return run?.session},
    bindSnapshot(read,screenSettings){snapshot=read;displaySettings=screenSettings},
    skipped(){if(run)run.skipped++},
    processor(mode,reason){
      camera={...camera,processor:mode,fallbackReason:reason??null}
      run?.session.event('processor',camera)
    },
    camera(track,synced){
      const {width,height,frameRate}=track.getSettings?.()??{}
      camera={width,height,frameRate,frameSync:synced?'requestVideoFrameCallback':'rate-limited polling'}
      run?.session.event('camera',camera)
      lastError=null
    },
    error(message,error){lastError={message,name:error?.name};run?.session.event('error',lastError)},
    frame(view,lens,requested,actual,suspended=false,pan=0,tilt=0,base){
      if(!run)return
      run.session.frame(view,lens,requested,actual,suspended,pan,tilt,base)
      run.frames++
    },
    forecast(predicted,held){
      if(!run)return
      run.session.stage({forecastError:predicted,holdError:held})
      run.forecasts++
      run.predicted+=predicted
      run.held+=held
    },
    sample(ms,motion,offset,correction){
      if(!run)return
      run.times.push(ms)
      if(!motion)return
      run.faces++
      const length=motion.length()
      if(length>softStart*(extended.checked?2:1))run.limit++
      run.peak=Math.max(run.peak,length)
      run.correction+=correction
      run.depthGap+=Math.abs(motion.z-offset.z)
      run.gap+=motion.distanceTo(offset)
    }
  }
}
