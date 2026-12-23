import {pivotRadius} from './headPose.js'
import {maxTravel,softStart} from './headView.js'

export function poseRecord(pose){
  return pose?.rotation?{position:[pose.x,pose.y,pose.z],rotation:pose.rotation.toArray()}:null
}

// Keep full precision for replay. Only allocate a session while measuring.
export function trackingSession(start,readSettings,initial){
  const events=[],samples=[],frames=[],filters=[]
  const rendered=new Set()
  const time=()=>performance.now()-start
  let previous,revision=-1
  function settings(){
    const value=readSettings()
    const key=JSON.stringify(value)
    if(key!==previous){
      previous=key
      events.push({ms:time(),type:'settings',revision:++revision,value})
    }
  }
  settings()
  function event(type,value){
    settings()
    events.push({ms:time(),type,value})
  }
  function detect(stamp,duration,matrix,pose,origin,metadata){
    settings()
    samples.push({id:samples.length+1,ms:stamp-start,revision,detectionMs:duration,
      mediaTimeSeconds:metadata?.mediaTime,presentedFrames:metadata?.presentedFrames,
      matrix:matrix?Array.from(matrix.data):null,pose:poseRecord(pose),neutral:poseRecord(origin),
      state:pose?'centering':'missing'})
  }
  function frame(view,camera,requested,actual,suspended,pan,tilt,base){
    settings()
    rendered.add(samples.length)
    camera.updateMatrixWorld()
    const ms=time()
    frames.push({ms,intervalMs:frames.length?ms-frames.at(-1).ms:null,revision,sampleId:samples.length||null,
      filterId:filters.length||null,limited:base?base.collisionFraction<1:false,
      view,suspended,requested:requested.toArray(),applied:actual?.toArray()??null,
      turn:[pan,tilt],base:base??null,
      camera:{position:camera.position.toArray(),rotation:camera.quaternion.toArray(),
        fovDeg:camera.fov,aspect:camera.aspect,zoom:camera.zoom,near:camera.near,far:camera.far,
        projection:camera.projectionMatrix.toArray(),world:camera.matrixWorld.toArray()}})
  }
  return {
    settings,event,detect,frame,
    stage(value){Object.assign(samples.at(-1),value)},
    filter(stamp,value){filters.push({id:filters.length+1,ms:stamp-start,revision,...value})},
    counts(){
      return {positionRows:frames.length+samples.filter(s=>!rendered.has(s.id)).length,
        limitedFrames:frames.filter(f=>f.applied&&Math.hypot(...f.applied.map((v,i)=>v-f.requested[i]))>.001).length}
    },
    finish(summary,final){
      settings()
      return {format:'jungle-tracking',version:1,
        units:{time:'ms from measurement start',position:'m',velocity:'m/s',angles:'rad',
          rotation:'quaternion xyzw',matrices:'column-major',matrixTranslation:'MediaPipe cm'},
        algorithm:{version:'neck-pivot-2',model:'face_landmarker/float16/1',maxTravel,softStart,
          extendedMultiplier:2,pivotRadius,neutralMs:350,faceLossMs:400,
          neutral:{minSamples:5,windowMs:850,trim:.15,maxSpread:[.015,.015,.035],maxRotation:.12},
          turn:{inputScale:[.55,-.55],engage:.095,release:.05,inputMs:75,outputMs:100,maxShift:.26},
          drift:{maxLateral:.20,maxSlope:.25,fallbackMax:.013},
          projection:{fallbackDistance:.55,maxWindowApproach:.6,eyeMargin:.095,nearMargin:.012},
          stability:{fastThreshold:[.014,.014,.03],movingBandReduction:.85,restBand:[.0011,.0011,.004],activityDecayMs:70,baseGain:[.52,.52,.36]},
          prediction:{minIntervalMs:8,maxIntervalMs:100,priorWeight:.4,maxSpeed:.6,maxLeadMs:70,maxExtraMs:20,expireMs:110,minStep:.002},
          oneEuro:{derivativeHz:1,baseHz:[12,12,8],beta:[32,32,18],strengthExponent:-.035}},
        summary,initial,final,events,samples,filters,frames}
    }
  }
}
