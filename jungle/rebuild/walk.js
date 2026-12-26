import {riverStep} from './riverRoute.js'
import {Box3,MathUtils,Vector3} from 'three'
import {deck} from '@jungle/three-assets/lashings'
import {pathY,pathZ,trailZ,elevation} from '@jungle/three-assets/riverTerrain'
import {local,world,origin} from './stationLayout.js'
import {headCollision} from './headCollision.js'

const {clamp,smoothstep}=MathUtils
const standing=1.65,crouched=.5
const stationSteps=29.65
const center=x=>x<0?pathZ(-x-5.99,-1):trailZ(x)
const width=x=>.34+.31*smoothstep(Math.abs(x),6.5,8)+1.55*smoothstep(x,23,26)

// Station coordinates point out of the doorway along +Z. Reserve the
// hinge side for the swinging door and the left of the aisle for the chair.
const landing=2.6
function stationStep(out,eye,dx,dz,height){
  const from=local(eye)
  const p=local(new Vector3(eye.x+dx,eye.y,eye.z+dz))
  if(p.z>=landing)return false
  if(from.z>=landing-1e-6&&Math.abs(from.x-.24)>.72+1e-6){
    // Slide across the foot of the stairs until aligned with the treads.
    p.z=landing
    const base=world(p.x,0,p.z)
    if(base.x>stationSteps)return false
    if(Math.abs(base.z-center(base.x))>width(base.x)){
      out.copy(eye)
      return true
    }
    out.copy(base)
    out.y=elevation(base.x,base.z)+height
    return true
  }
  p.z=Math.max(-3.42,p.z)
  const porch=smoothstep(p.z,1.22,landing)
  const room=smoothstep(-p.z,.48,1.95)
  // Narrow the return path gradually before reaching the door jamb.
  const right=.41+.55*porch+1.12*room
  const left=.09-.57*porch
  p.x=clamp(p.x,left,right)
  // Smooth the three 24 cm risers over their 31.5 cm tread depth.
  const base=world(p.x,0,p.z)
  const rise=clamp((2.44-p.z)/.315,0,3)*.24
  const soil=(elevation(base.x,base.z)-origin.y)*smoothstep(p.z,2.1,landing)
  out.copy(base)
  out.y+=height+rise+soil
  return true
}

// Slide along the rail or trail edge without converting sideways input
// into extra speed on a bend. Heights follow the authored walking surfaces.
export function footstep(out,eye,dx,dz,height=standing){
  if(eye.x>28&&stationStep(out,eye,dx,dz,height))return out
  if(riverStep(out,eye,dx,dz,height))return out
  let x=clamp(eye.x+dx,-21,stationSteps)
  const z=eye.z+dz
  const side=Math.sign(z-center(x))
  const edge=t=>center(t)+side*width(t)
  if(side*(z-edge(x))>0){
    const slope=(edge(x+.01)-edge(x-.01))/.02
    x=clamp(x+slope*(z-edge(x))/(1+slope*slope),-21,stationSteps)
  }
  const lateral=clamp(z,center(x)-width(x),center(x)+width(x))
  const d=Math.abs(x)
  const ground=d<6?deck(x):x>22?elevation(x,lateral):pathY(d-5.99)
  return out.set(x,ground+height,lateral)
}

export function walking(camera,canvas,orbit,root,draw,resize){
  const button=document.querySelector('#walk')
  const keys=new Set(),sweep=headCollision(),lens=new Box3()
  const step=new Vector3(),delta=new Vector3()
  const stance=document.querySelector('#stance')
  let saved,yaw,pitch,last,height,low
  function showStance(){
    stance.textContent=low?'C stand':height<standing?'Low clearance · C stay low':'C crouch'
  }
  function stop(){
    if(!saved)return
    if(document.pointerLockElement===canvas)document.exitPointerLock()
    keys.clear()
    camera.position.copy(saved.position)
    camera.quaternion.copy(saved.quaternion)
    camera.fov=saved.fov
    saved=null
    orbit.enabled=true
    document.body.classList.remove('walking')
    button.textContent='Walk'
    button.setAttribute('aria-pressed','false')
    resize()
    draw()
  }
  function start(reverse){
    height=standing
    low=false
    showStance()
    saved=camera.clone()
    orbit.enabled=false
    camera.fov=70
    yaw=reverse?Math.PI/2:-Math.PI/2
    pitch=-.12
    camera.position.set(reverse?8.3:-8.3,0,0)
    footstep(camera.position,camera.position,0,0)
    last=performance.now()
    document.body.classList.add('walking')
    button.textContent='Exit walk'
    button.setAttribute('aria-pressed','true')
    button.blur()
    resize()
    draw()
    // Embedded viewers may disallow pointer lock. Drag remains available.
    try{canvas.requestPointerLock?.()?.catch(()=>{})}catch{}
  }
  document.addEventListener('pointerlockchange',()=>{
    if(!document.pointerLockElement)stop()
  })
  document.addEventListener('mousemove',e=>{
    if(!saved||document.pointerLockElement!==canvas&&!(e.target===canvas&&e.buttons===1))return
    yaw-=e.movementX*.0023
    pitch=clamp(pitch-e.movementY*.0023,-1.52,1.52)
    draw()
  })
  window.addEventListener('blur',()=>keys.clear())
  window.addEventListener('keyup',e=>keys.delete(e.code))
  function key(e){
    if(e.code==='Escape')return stop()
    if(e.code==='KeyC'){
      low=!low
      showStance()
      if(!keys.size)last=performance.now()
      draw()
      return
    }
    if(!/^(Key[WASD]|ShiftLeft|ShiftRight|Arrow(Up|Down|Left|Right))$/.test(e.code))return
    e.preventDefault()
    if(!keys.size)last=performance.now()
    keys.add(e.code)
    draw()
  }
  function update(now){
    const dt=clamp((now-last)/1000,0,.1)
    last=now
    const down=(a,b)=>Number(keys.has(a)||keys.has(b))
    const forward=down('KeyW','ArrowUp')-down('KeyS','ArrowDown')
    const right=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')
    camera.quaternion.setFromEuler(walkRotation.set(pitch,yaw,0,'YXZ'))
    const eye=camera.position
    const target=low?crouched:standing
    // Test the whole rise before starting it. A blocked request remains
    // pending until movement takes the player clear of the trunk.
    if(height!==target){
      footstep(step,eye,0,0,target)
      delta.set(0,step.y-eye.y,0)
      lens.set(eye,eye).expandByScalar(.14)
      if(sweep(root,eye,[delta],lens)===1){
        const next=MathUtils.damp(height,target,13,dt)
        const h=Math.abs(next-target)<.01?target:next
        footstep(step,eye,0,0,h)
        eye.y=step.y
        height=h
        showStance()
        draw()
      }
    }
    if(!forward&&!right)return
    const distance=dt*(low||height<standing?1.35:down('ShiftLeft','ShiftRight')?4.5:2)/Math.hypot(forward,right)
    const c=Math.cos(yaw),s=Math.sin(yaw)
    footstep(step,eye,(right*c-forward*s)*distance,(-forward*c-right*s)*distance,height)
    delta.subVectors(step,eye)
    if(delta.lengthSq()){
      lens.set(eye,eye).expandByScalar(.14)
      eye.addScaledVector(delta,sweep(root,eye,[delta],lens))
    }
    draw()
  }
  const walkRotation=camera.rotation.clone()
  return {start,stop,key,update,get active(){return !!saved}}
}
