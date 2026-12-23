import {FaceLandmarker,FilesetResolver} from '@mediapipe/tasks-vision'
import wasmLoaderPath from '../../node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_internal.js?url'
import wasmBinaryPath from '../../node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_internal.wasm?url'
import basicLoader from '../../node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_nosimd_internal.js?url'
import basicBinary from '../../node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_nosimd_internal.wasm?url'
import modelAssetPath from './face_landmarker.task?url'

export async function createDetector(){
  const files=await FilesetResolver.isSimdSupported()
    ?{wasmLoaderPath,wasmBinaryPath}
    :{wasmLoaderPath:basicLoader,wasmBinaryPath:basicBinary}
  return FaceLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath},runningMode:'VIDEO',numFaces:1,outputFacialTransformationMatrixes:true})
}
