// MediaPipe loads its WASM bootstrap with importScripts, which requires a
// classic worker. Dynamically import the same detector module as the fallback.
let detector,lastStamp=-Infinity
self.onmessage=async({data:{id,moduleUrl,image,stamp}})=>{
  try{
    if(moduleUrl){
      const module=await import(/* @vite-ignore */ moduleUrl)
      detector=await module.createDetector()
      self.postMessage({id,ready:true})
      return
    }
    const start=performance.now()
    // A retry via ImageBitmap can refer to an already submitted frame.
    lastStamp=Math.max(stamp,lastStamp+1)
    const result=detector.detectForVideo(image,lastStamp)
    const matrix=result.facialTransformationMatrixes[0]
    self.postMessage({id,matrix:matrix?{data:matrix.data}:null,duration:performance.now()-start})
  }catch(error){
    self.postMessage({id,error:error.message||'Face detection failed'})
  }finally{
    image?.close()
  }
}
