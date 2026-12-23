import {panelScale} from './displayScale.js'
import {headTurn} from './headTurn.js'
import {steadyPose} from './steadyPose.js'
import {frameCorners} from 'three/addons/utils/CameraUtils.js'
import {shots} from './cameras.js'
import {depthCompensation} from './depthDrift.js'
import {recommend} from './calibration.js'
import {oneEuro} from './oneEuro.js'
import {headPrediction,presentationLead} from './headPrediction.js'
import assert from 'node:assert/strict'
import {Euler,Matrix4,Quaternion,PerspectiveCamera,Vector3} from 'three'
import {headPose,relativeMotion,orientation,compensateTurn} from './headPose.js'
import {headView,softLimit} from './headView.js'

function face(yaw=0,pitch=0,roll=0,x=0,y=0,z=-55){
  const rotation=new Quaternion().setFromEuler(new Euler(-pitch,-yaw,roll,'YXZ'))
  return headPose({data:new Matrix4().compose(new Vector3(x,y,z),rotation,new Vector3(1,1,1)).elements})
}
assert.equal(headPose(),undefined)
assert.equal(headPose({data:Array(16).fill(0)}),undefined)
const centered=face()
const lean=relativeMotion(centered,face(0,0,0,-10,5,-45))
for(const angle of [-.6,0,.6]){
  assert.equal(relativeMotion(centered,face(angle,-angle,angle)).length(),0)
  assert(relativeMotion(centered,face(angle,-angle,angle,-10,5,-45)).equals(lean))
}
assert(lean.x>0&&lean.y>0&&lean.z<0&&lean.length()<=.22)
// A rigid turn around a fixed pivot produces the opposite lateral arc
// in stable framing. A simultaneous lean must pass through unchanged,
// including when the measured face crosses either neutral axis.
for(const origin of [centered,face(.21,-.12,.08)]){
  for(const sign of [-1,1]){
    for(const pose of [face(sign*.45),face(0,sign*.4),face(sign*.45,-sign*.4,.15)]){
      const forward=p=>new Vector3(0,0,.06).applyQuaternion(p.rotation)
      const arc=forward(pose).sub(forward(origin)).multiply(new Vector3(-1,1,-1))
      for(const stable of [true,false]){
        const turn=compensateTurn(arc,origin,pose,stable)
        const expected=stable?new Vector3(-arc.x,-arc.y,0):new Vector3()
        assert(turn.distanceTo(expected)<1e-10)
        for(let i=-100;i<=100;i++){
          const translation=new Vector3(i*.001,-i*.001,i*.0005)
          const motion=compensateTurn(translation.clone().add(arc),origin,pose,stable)
          assert(motion.distanceTo(expected.clone().add(translation))<1e-10)
        }
      }
    }
    const turn=compensateTurn(new Vector3(),centered,face(sign*.35,sign*.25),true)
    assert(turn.x*sign<0&&turn.y*sign<0)
  }
  assert(compensateTurn(lean,origin,origin,true).equals(lean))
}
assert(compensateTurn(lean,centered,face(0,0,.6),true).equals(lean))
const strong=softLimit(lean.clone().multiplyScalar(3))
assert(strong.length()>.15&&strong.length()<.22)
assert(strong.clone().normalize().distanceTo(lean.clone().normalize())<1e-12)
const travel=x=>softLimit(new Vector3(x,0,0)).x
assert.equal(travel(.15),.15)
assert(Math.abs((travel(.1500001)-.15)/1e-7-1)<.00001)
assert(travel(.22)<travel(.35)&&travel(.35)<travel(1)&&travel(1)<.22)
// A sideways sweep must not open the depth filter.
const still=oneEuro(),sweep=oneEuro()
const a=new Vector3(),b=new Vector3()
for(let i=0;i<120;i++){
  const z=i%2?.005:-.005
  const dt=[8,16,30,11][i%4]
  still.update(a,new Vector3(0,0,z),dt,7,75)
  sweep.update(b,new Vector3(.1*Math.sin(i/9),0,z),dt,7,75)
  assert.equal(a.z,b.z)
  assert(Math.abs(a.z)<.002)
}
const stepResponse=x=>oneEuro().update(new Vector3(),new Vector3(x,0,x),16,62,75)
assert(stepResponse(.1).x/.1>stepResponse(.001).x/.001)
assert(stepResponse(.1).x>stepResponse(.1).z)
const raw=new Vector3(.05,.02,-.1)
assert(oneEuro().update(new Vector3(),raw,16,0,0).equals(raw))
sweep.reset(b.setScalar(0))
assert(sweep.update(b,raw,16,7,75).equals(oneEuro().update(new Vector3(),raw,16,7,75)))
assert(oneEuro().update(new Vector3(0,0,.219),new Vector3(.219,0,0),16,0,95).length()<=.220001)
// A constant 0.3 m/s lean, followed by a stop, reversal and video stall.
const prediction=headPrediction()
const projected=new Vector3()
const observe=(x,t)=>prediction.observe(new Vector3(x,0,0),t)
const forecast=(x,t)=>prediction.project(new Vector3(x,0,0),t,projected)
observe(0,0)
observe(.012,40)
assert(!forecast(.012,60))
observe(.024,80)
for(const dt of [0,8,16,30,40]){
  assert(forecast(.024,80+dt))
  assert(Math.abs(projected.x-(.024+.0003*dt))<1e-10)
}
// At 60 Hz a 37 ms old sample includes the worker trip already.
const extra=presentationLead(1000/60,15)
const renderForecast=(x,t)=>prediction.project(new Vector3(x,0,0),t,projected,.22,extra)
assert(extra>8&&extra<=20)
assert(renderForecast(.024,117))
assert(Math.abs(projected.x-(.024+.0003*(37+extra)))<1e-10)
assert(renderForecast(.024,145))
assert(Math.abs(projected.x-(.024+.0003*70))<1e-10)
assert(renderForecast(.024,170)&&projected.x<.04)
assert(!renderForecast(.024,190)&&projected.x===.024)
observe(.024,120)
assert(!renderForecast(.024,132))
assert(!forecast(.024,135))
observe(.012,160)
observe(0,200)
assert(forecast(0,220)&&projected.x<0)
observe(.012,240)
assert(!forecast(.012,255))
assert(!renderForecast(.012,255))
observe(.024,280)
assert(forecast(.024,322))
const peak=projected.x
assert(forecast(.024,350)&&projected.x<peak)
assert(!forecast(.024,370)&&projected.x===.024)
observe(.19,500)
assert(!forecast(.19,510))
observe(.204,540)
observe(.215,580)
assert(forecast(.215,620)&&projected.length()<=.22)
prediction.reset()
assert(!forecast(0,630)&&projected.length()===0)
observe(0,650)
observe(.001,690)
observe(.002,730)
assert(!forecast(.002,750))

// Separate filter delays and slowdown confidence must not couple axes.
prediction.reset()
for(const [ms,x,z] of [[0,0,0],[40,.01,.01],[80,.02,.02]]){
  prediction.observe(new Vector3(x,0,z),ms)
}
const diagonal=new Vector3(.02,0,.02)
assert(prediction.project(diagonal,110,projected,.22,8,18))
assert(projected.z>projected.x)
diagonal.set(.024,0,.03)
prediction.observe(diagonal,120)
assert(prediction.project(diagonal,150,projected,.22,10))
assert(projected.x>.024&&projected.x<.028)
assert(Math.abs(projected.z-.04)<1e-10)
assert(presentationLead(40,95)===20)
const series=(x,z)=>Array.from({length:120},(_,i)=>{
  const wave=Math.sin(i*Math.PI/30)
  return new Vector3(x*wave,0,z*wave)
})
const quiet=series(0,0),side=series(.14,0),depth=series(0,.08)
const baseline=recommend([quiet,side,depth])
assert(baseline.sensitivity>100&&baseline.sensitivity<120)
const noisy=recommend([series(.005,.007),series(.14,.02),depth])
assert(noisy.smoothing>baseline.smoothing&&noisy.depthSmoothing>baseline.depthSmoothing)
assert(recommend([quiet,side,depth],2).sensitivity>baseline.sensitivity)
assert(recommend([quiet,quiet,depth]).error)
assert(recommend([quiet,side,quiet]).error)
assert(recommend([[],side,depth]).error)

// Learn opposite signed depth errors without damping intentional depth.
const drift=depthCompensation()
const profile=recommend([quiet,series(.14,.013),depth]).profile
for(const x of [-.14,.14]){
  const bias=x/.14*.013
  for(const z of [-.125,-.005,0,.005,.125]){
    assert(Math.abs(drift.correct({x,z:z+bias},profile)-z)<1e-10)
  }
}
drift.reset()
let corrected
for(let i=1;i<=16;i++)corrected=drift.correct({x:i*.01,z:i*.013/16})
assert(corrected>0&&corrected<.007)
for(const step of [.003,-.003,.125,-.125]){
  assert(Math.abs(drift.correct({x:.16,z:.013+step})-corrected-step)<1e-10)
}
assert.equal(drift.correct({x:0,z:0}),0)
assert.equal(drift.correct({x:.1,z:-.12}),-.12)
drift.reset()
assert.equal(drift.correct({x:0,z:.12}),.12)


// Compare with Three.js generalized perspective for every view and a crop.
for(const shot of shots)for(const gain of [.5,1,2]){
  const camera=new PerspectiveCamera(shot[3],1,.055,135)
  camera.position.set(...shot[1])
  camera.lookAt(...shot[2])
  camera.setViewOffset(1000,1000,-220,50,1400,900)
  camera.updateMatrixWorld()
  const original=camera.clone()
  const corner=(x,y)=>new Vector3(x,y,-1).applyMatrix4(camera.projectionMatrixInverse)
    .multiplyScalar(.55/gain/camera.near).applyMatrix4(camera.matrixWorld)
  const corners=[corner(-1,-1),corner(1,-1),corner(-1,1),corner(1,1)]
  for(const z of [-.21,0,.19])for(const fraction of [0,.45,1]){
    const request=new Vector3(.13,-.08,z)
    headView(camera,request,()=>fraction,shot,()=>{
      const reference=camera.clone()
      frameCorners(reference,...corners)
      assert(camera.projectionMatrix.elements.every((v,i)=>Math.abs(v-reference.projectionMatrix.elements[i])<1e-10))
      for(const point of corners){
        const {x,y}=point.clone().project(camera)
        assert(Math.abs(Math.abs(x)-1)<1e-9&&Math.abs(Math.abs(y)-1)<1e-9)
      }
    },(input,actual)=>assert(input.clone().cross(actual).length()<1e-10),gain,undefined,true)
    assert(camera.position.equals(original.position)&&camera.projectionMatrix.equals(original.projectionMatrix))
  }
}

// A measured 52 x 30 cm window seen from 65 cm. All four edges must
// continue to land at the canvas edges when the eye shifts in 3D.
const display={width:.52,height:.30,distance:.65}
const measured=new PerspectiveCamera(93,1,.055,135)
const saved=measured.projectionMatrix.clone()
headView(measured,new Vector3(.085,-.04,-.11),()=>1,shots[0],()=>{
  for(const x of [-1,1])for(const y of [-1,1]){
    const v=new Vector3(x*.26,y*.15,-.65).project(measured)
    assert(Math.abs(v.x-x)<1e-10&&Math.abs(v.y-y)<1e-10)
  }
},undefined,1,display,true)
assert(measured.projectionMatrix.equals(saved))

// In stable framing, approach enlarges both nearby and distant objects.
for(const z of [-.16,.16]){
  const request=new Vector3(.04,0,z)
  headView(measured,request,()=>1,shots[0],()=>{
    for(const distance of [.4,1,3,14,60]){
      const project=x=>new Vector3(x,0,-distance).project(measured).x
      const ratio=(project(.1)-project(-.1))*distance/(.2*saved.elements[0])
      assert(z<0?ratio>1:ratio<1)
    }
  })
}

const steady=steadyPose()
for(let i=0;i<60;i++){
  const sign=i%2?1:-1
  const pose=steady.update(new Vector3(.001*sign,.0008*sign,.004*sign),i*42)
  assert.equal(pose.length(),0)
}
// Slow leans should progress every sample once moving, without steps
// across the entire resting band. Check both directions at 24 Hz.
for(const sign of [-1,1]){
  steady.reset()
  let previous=new Vector3()
  for(let i=0;i<30;i++){
    const input=new Vector3(.0007,.0007,.002).multiplyScalar(i*sign)
    const result=steady.update(input,i*1000/24)
    if(i>5)for(const axis of ['x','y','z']){
      const step=sign*(result[axis]-previous[axis])
      assert(step>0&&step<(axis==='z' ? .003 : .0012))
      assert(Math.abs(result[axis]-input[axis])<(axis==='z' ? .006 : .0015))
    }
    previous=result.clone()
  }
}
for(const z of [-.08,.09]){
  steady.reset()
  const input=new Vector3(.09,.03,z)
  assert(steady.update(input,0).distanceTo(input)<1e-10)
}

for(const pose of [face(0,0,0,10,5,-45),face(0,0,.5)]){
  const turn=headTurn()
  for(let n=0;n<12;n++)turn.update(orientation(centered,pose),n*42)
  assert.equal(turn.value.lengthSq(),0)
}
for(const axis of ['x','y'])for(const sign of [-1,1]){
  const turn=headTurn()
  const pose=face(axis==='x'?sign*.35:0,axis==='y'?sign*.35:0)
  const raw=relativeMotion(centered,pose)
  for(let n=0;n<12;n++)turn.update(orientation(centered,pose),n*42)
  const viewDirection=axis==='x'?sign:-sign
  assert(turn.value[axis]*viewDirection>0)
  const lens=new PerspectiveCamera(65,1.5,.055,135)
  headView(lens,raw.multiplyScalar(1.7),()=>1,shots[0],()=>{
    for(const z of [.5,2,30])assert(new Vector3(0,0,-z).project(lens)[axis]*viewDirection<0)
  },undefined,1,undefined,false,turn.value)
  turn.reset()
  assert.equal(turn.value.lengthSq(),0)
}

const desktop=panelScale(false,1728,1117)
assert.equal(desktop.unit*1728,34.56)
assert.equal(desktop.unit*864,17.28)
const mobile=panelScale(true,440,956)
assert.equal((mobile.unit*440).toFixed(2),'7.29')
assert.equal((mobile.unit*956).toFixed(2),'15.84')
assert.equal(mobile.unit,panelScale(true,956,440).unit)

const noise=headTurn()
for(let i=0;i<100;i++){
  const sign=i%2?1:-1
  const pose=face(.08*sign,.065*sign)
  noise.update(orientation(centered,pose),i*42)
  assert.equal(noise.value.lengthSq(),0)
}
