// Offline verification using recorded boundary states, without webcam or WebGL.
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {PerspectiveCamera,Quaternion,Vector2,Vector3} from 'three'
import {compensateTurn,headPose,relativeMotion,orientation} from './headPose.js'
import {headView,softLimit} from './headView.js'
import {depthCompensation} from './depthDrift.js'
import {steadyPose} from './steadyPose.js'
import {headPrediction} from './headPrediction.js'
import {oneEuro} from './oneEuro.js'

// Keep v1 recordings verifiable after the live model changes.
function pivotComponent(distance,angle){
  const arc=.06*Math.sin(angle)
  if(arc*distance<=0)return 0
  return Math.sign(arc)*Math.min(Math.abs(arc),Math.abs(distance))
}

function legacyTurn(raw,{yaw,pitch},stableFraming){
  const motion=raw.clone()
  const swing=pivotComponent(raw.x,yaw)
  if(stableFraming){
    motion.x-=2*swing
    motion.y-=2*pivotComponent(raw.y,pitch)
  }else{
    // Assisted and fixed-window views retain their existing yaw correction.
    motion.x-=swing
  }
  return motion
}

export function replayTracking(session,onFrame=()=>{}){
  if(session.format!=='jungle-tracking'||session.version!==1)throw Error('Unsupported tracking session')
  const revisions=session.events.filter(e=>e.type==='settings').map(e=>e.value)
  const vector=a=>new Vector3().fromArray(a)
  let maxError=0,checks=0
  function compare(actual,expected,label){
    if(actual.length!==expected.length)throw Error('Invalid '+label)
    for(let i=0;i<actual.length;i++){
      const difference=Math.abs(actual[i]-expected[i])
      if(!(difference<1e-8))throw Error(label+' diverged at component '+i+' by '+difference)
      maxError=Math.max(maxError,difference)
    }
    checks++
  }
  const drift=depthCompensation(),steady=steadyPose(),filter=oneEuro()
  for(const sample of session.samples){
    if(sample.state!=='tracking')continue
    const settings=revisions[sample.revision]
    const pose=headPose({data:sample.matrix})
    const [x,y,z]=sample.neutral.position
    const origin={x,y,z,rotation:new Quaternion().fromArray(sample.neutral.rotation)}
    const raw=relativeMotion(origin,pose)
    const label='sample '+sample.id
    compare(raw.toArray(),sample.raw,label+' position')
    const angles=orientation(origin,pose)
    compare(Object.values(angles),[sample.angles.yaw,sample.angles.pitch,sample.angles.roll],label+' orientation')
    const stableFraming=!settings.turnAssist&&!settings.fixedWindow
    const corrected=session.algorithm.version==='face-pose-1'
      ?legacyTurn(raw,angles,stableFraming)
      :compensateTurn(raw,origin,pose,stableFraming)
    compare(corrected.toArray(),sample.compensated,label+' pivot')
    drift.restore(sample.before.drift)
    corrected.z=drift.correct(corrected,sample.driftProfile)
    compare(corrected.toArray(),sample.corrected,label+' drift')
    steady.restore(sample.before.stability,sample.ms)
    const stable=steady.update(corrected,sample.ms)
    compare(stable.toArray(),sample.stable,label+' stability')
    const range=settings.extendedTravel?2:1
    const target=softLimit(stable.clone().multiplyScalar(settings.sensitivity/(100*range))).multiplyScalar(range)
    compare(target.toArray(),sample.target,label+' target')
  }
  const prediction=headPrediction()
  for(const step of session.filters){
    const predicted=new Vector3()
    prediction.restore(step.prediction,step.ms)
    prediction.project(vector(step.goal),step.ms,predicted,step.limit,step.extraMs,step.depthExtraMs)
    compare(predicted.toArray(),step.predicted,'prediction at '+step.ms)
    const value=vector(step.input)
    filter.restore(step.oneEuro)
    filter.update(value,predicted,step.elapsedMs,step.lateral,step.depth,step.limit)
    compare(value.toArray(),step.filtered,'filter at '+step.ms)
  }
  const camera=new PerspectiveCamera()
  for(const frame of session.frames){
    const {base,camera:c}=frame
    Object.assign(camera,{fov:c.fovDeg,aspect:c.aspect,zoom:c.zoom,near:c.near,far:c.far})
    camera.position.fromArray(base?.position??c.position)
    camera.quaternion.fromArray(c.rotation)
    camera.projectionMatrix.fromArray(base?.projection??c.projection)
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    camera.updateMatrixWorld()
    function emit(){
      compare(camera.position.toArray(),c.position,'position at '+frame.ms)
      compare(camera.projectionMatrix.toArray(),c.projection,'projection at '+frame.ms)
      onFrame(frame.ms,camera,revisions[frame.revision])
    }
    if(base)headView(camera,vector(frame.requested),()=>base.collisionFraction,null,emit,
      (_,applied)=>compare(applied.toArray(),frame.applied,'collision at '+frame.ms),
      base.strength,base.display,base.fixedWindow,new Vector2().fromArray(base.turn))
    else emit()
  }
  return {samples:session.samples.length,filters:session.filters.length,frames:session.frames.length,
    settings:revisions.length,checks,maxError}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  if(!process.argv[2])throw Error('Pass the downloaded jungle-tracking.json path')
  console.log(replayTracking(JSON.parse(readFileSync(process.argv[2],'utf8'))))
}
