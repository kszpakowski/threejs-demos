// MediaPipe loads its WASM bootstrap with importScripts, which requires a
// classic worker. Dynamically import the same detector module as the fallback.
let detector
self.onmessage=async({data:{moduleUrl,bitmap,stamp}})=>{
  try{
    if(moduleUrl){
      const module=await import(/* @vite-ignore */ moduleUrl)
      detector=await module.createDetector()
      self.postMessage({ready:true})
      return
    }
    const start=performance.now()
    const result=detector.detectForVideo(bitmap,stamp)
    const matrix=result.facialTransformationMatrixes[0]
    self.postMessage({matrix:matrix?{data:matrix.data}:null,duration:performance.now()-start})
  }catch(error){
    self.postMessage({error:error.message||'Face detection failed'})
  }finally{
    bitmap?.close()
  }
}
