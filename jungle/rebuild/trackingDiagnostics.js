import {softStart} from './headView.js'

import {positionTrace} from './positionTrace.js'

// Local numeric measurements only. Never retain video or landmarks.
export function trackingDiagnostics(renderer,graphics){
  const button=document.querySelector('#measure-tracking')
  const copy=document.querySelector('#copy-tracking')
  const download=document.querySelector('#download-trace')
  const summary=document.querySelector('#tracking-summary')
  const report=document.querySelector('#tracking-report')
  const extended=document.querySelector('#extended-travel')
  const round=n=>Math.round(n*100)/100
  let run,timer,camera,lastError
  function settings(){
    return {
      tracking:document.querySelector('#tracking').getAttribute('aria-pressed')==='true',
      extendedTravel:extended.checked,
      fixedWindow:document.querySelector('#fixed-window').checked,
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
      canvas:[renderer.domElement.width,renderer.domElement.height]
    }
  }
  function finish(reason){
    clearInterval(timer)
    const seconds=(performance.now()-run.start)/1000
    const {frames,times,faces,limit,peak,gap}=run
    const rate=n=>round(n/seconds)
    times.sort((a,b)=>a-b)
    const trace=run.trace.finish()
    download.href=URL.createObjectURL(new Blob([trace.csv],{type:'text/csv;charset=utf-8'}))
    download.hidden=false
    const result={
      positionRows:trace.count,limitedFrames:trace.limited,
      ...run.info,end:settings(),reason,seconds:round(seconds),camera,lastError,
      status:document.querySelector('#tracking-status').textContent,
      sceneFps:rate(frames),samples:times.length,trackingHz:rate(times.length),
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
    run=null
    report.value=JSON.stringify(result,null,2)
    console.info('[Jungle tracking]',report.value)
    summary.textContent=result.sceneFps+' FPS · '+result.trackingHz+' Hz · '+
      (times.length?result.facePercent+'% face detection':'No tracking samples')
    report.hidden=copy.hidden=false
    button.textContent='Measure again'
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
    if(download.hasAttribute('href')){
      URL.revokeObjectURL(download.href)
      download.removeAttribute('href')
    }
    download.hidden=true
    const start=performance.now()
    run={info,start,trace:positionTrace(start),frames:0,forecasts:0,predicted:0,held:0,times:[],faces:0,limit:0,peak:0,correction:0,depthGap:0,gap:0}
    report.hidden=copy.hidden=true
    copy.textContent='Copy report'
    button.textContent='Stop'
    summary.textContent='Measuring for 15 seconds…'
    timer=setInterval(()=>{
      const left=Math.ceil(15-(performance.now()-run.start)/1000)
      if(left<=0)return finish('Complete')
      summary.textContent=left+' s left · '+run.times.length+' samples'
    },500)
  }
  copy.onclick=async()=>{
    try{
      await navigator.clipboard.writeText(report.value)
      copy.textContent='Copied'
    }catch{
      report.focus()
      report.select()
      summary.textContent='Report selected. Use Copy to share it.'
    }
  }
  document.addEventListener('visibilitychange',()=>{
    if(run&&document.hidden)finish('Tab hidden')
  })
  return {
    camera(track,synced){
      const {width,height,frameRate}=track.getSettings?.()??{}
      camera={width,height,frameRate,frameSync:synced?'requestVideoFrameCallback':'rate-limited polling'}
      lastError=null
    },
    error(message,error){lastError={message,name:error?.name}},
    frame(view,lens,requested,actual,suspended=false){
      if(!run)return
      run.frames++
      run.trace.frame(performance.now(),view,lens,requested,actual,suspended)
    },
    forecast(predicted,held){
      if(!run)return
      run.forecasts++
      run.predicted+=predicted
      run.held+=held
    },
    sample(ms,motion,offset,correction,raw,stamp){
      if(!run)return
      run.times.push(ms)
      run.trace.sample(run.times.length,stamp,raw,motion)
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
