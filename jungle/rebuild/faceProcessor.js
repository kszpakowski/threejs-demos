import detectorUrl from 'virtual:face-detector'

// The caller allows one frame in flight. A failed worker is retired for the
// rest of this webcam session, including failures during the first inference.
export function faceProcessor(report){
  let worker,local,pending,closed=false
  let sequence=0,first=true
  let direct=typeof VideoFrame==='function'
  function settle(error,result){
    if(!pending)return
    clearTimeout(pending.timer)
    const {resolve,reject}=pending
    pending=null
    if(error)reject(error)
    else resolve(result)
  }
  function send(data,transfer,timeout){
    return new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>settle(Error('Detector timed out')),timeout)
      pending={resolve,reject,timer,id:++sequence}
      data.id=sequence
      try{worker.postMessage(data,transfer)}
      catch(error){settle(error)}
    })
  }
  async function fallback(error){
    worker?.terminate()
    worker=null
    if(closed)return
    report('main',error.message)
    const module=await import('./eyeDetector.js')
    if(closed)return
    local=await module.createDetector()
    if(closed)local.close()
  }
  async function start(){
    try{
      if((!direct&&!globalThis.createImageBitmap)||!globalThis.OffscreenCanvas)throw Error('Missing worker image support')
      worker=new Worker(new URL('./faceWorker.js',import.meta.url),{name:'Jungle face tracking'})
      worker.onmessage=({data})=>{
        if(data.id===pending?.id)settle(data.error?Error(data.error):null,data)
      }
      worker.onmessageerror=()=>settle(Error('Invalid detector response'))
      worker.onerror=e=>{
        e.preventDefault()
        settle(Error(e.message||'Worker unavailable'))
      }
      await send({moduleUrl:new URL(detectorUrl,location.href).href},[],30000)
      if(!closed)report('worker')
    }catch(error){await fallback(error)}
  }
  async function transfer(video,stamp){
    const start=performance.now()
    const transport=direct?'VideoFrame':'ImageBitmap'
    // Transfer the decoder-backed frame directly where WebCodecs permits it.
    const image=direct?new VideoFrame(video,{timestamp:Math.round(stamp*1000)}):await createImageBitmap(video)
    const prepareMs=performance.now()-start
    try{
      if(closed)return
      // Allow shader and model warmup during scene loading.
      const timeout=first?10000:2000
      first=false
      const result=await send({image,stamp},[image],timeout)
      return {...result,transport,prepareMs}
    }finally{image.close()}
  }
  async function detect(video,stamp){
    if(worker){
      try{
        if(direct){
          try{return await transfer(video,stamp)}
          catch(error){
            if(closed)return
            direct=false
            if(!globalThis.createImageBitmap)throw error
            report('worker',error.message)
          }
        }
        return await transfer(video,stamp)
      }catch(error){await fallback(error)}
    }
    if(closed)return
    const start=performance.now()
    const result=local.detectForVideo(video,stamp)
    return {matrix:result.facialTransformationMatrixes[0],duration:performance.now()-start,transport:'video',prepareMs:0}
  }
  function close(){
    closed=true
    settle(Error('Tracking stopped'))
    worker?.terminate()
    local?.close()
  }
  return {start,detect,close}
}
