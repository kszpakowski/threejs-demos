import {airframe,beacon} from './wreckLayout.js'
import {anchors} from './cenoteLayout.js'
import {looseStone,spills} from './terraceLayout.js'
import {Vector3,Vector4,MathUtils} from 'three'
import {world,dishBase,equipment} from './stationLayout.js'
import {deck} from './layout.js'
import {shots,zones} from './cameras.js'
import {resolution} from './studies.js'

// Keep the calibrated square in the center. Extend the frustum on its long
// axis, including for crops with an off-axis optical center.
export function framing(camera,study,width,height){
  const {size,x,y}=study??{size:resolution,x:0,y:0}
  const scale=size/Math.min(width,height)
  const w=width*scale,h=height*scale
  camera.setViewOffset(resolution,resolution,x+(size-w)/2,y+(size-h)/2,w,h)
}

export function cameraPoints(camera,select){
  const nav=document.querySelector('nav')
  const toggle=document.querySelector('#points')
  const pins=shots.map((shot,i)=>{
    const [name,eye]=shot
    const zone=Object.values(zones).find(group=>group.includes(shot))
    const button=document.createElement('button')
    button.dataset.shot=shots[i][4]??i+1
    button.setAttribute('aria-label',name)
    const dot=document.createElement('b')
    button.append(dot)
    button.onclick=()=>select(i)
    nav.append(button)
    return {button,eye:new Vector3(...eye),zone,entry:zone[0]===shot,index:i}
  })
  // Reserve the projected deck position before separating nearby camera dots.
  const bridge={button:document.querySelector('#load'),eye:new Vector3(0,deck(0)+0.4,0),zone:zones.bridge}
  const markers=[bridge,
    {button:document.querySelector('#dish'),eye:world(...dishBase),zone:zones.station},
    {button:document.querySelector('#door'),eye:world(.668,1.79,.135),zone:zones.station},
    {button:document.querySelector('#surge'),eye:new Vector3(...spills[3].slice(0,3)),zone:zones.terraces},
    {button:document.querySelector('#stone'),eye:new Vector3(...looseStone),zone:zones.terraces},
    ...Object.entries(anchors).map(([id,p])=>({
      button:document.querySelector('#'+id),eye:new Vector3(...p),zone:zones.cenote
    })),
    {button:document.querySelector('#radio'),eye:beacon,zone:zones.wreck},
    ...Object.entries(equipment).map(([id,p])=>({
      button:document.querySelector('#'+id),eye:world(...p),zone:zones.interior
    })),
    ...pins]
  // Remote pins point to landmarks. The exterior wreck camera sits far
  // off to one side so that it can frame the whole aircraft.
  const landmarks=new Map([
    [zones.cenote,new Vector3(-3.55,1.05,-3.5)],
    [zones.wreck,airframe(0,0,0)],
    [zones.terraces,new Vector3(...zones.terraces[0][2])]
  ])
  // From the pools the way up is over the upper spillway.
  const crest=new Vector3(spills[3][0],airframe(0,0,0).y,spills[3][5])
  let enabled=true
  function visible(reference){
    nav.hidden=reference||!enabled
    toggle.setAttribute('aria-pressed',String(enabled))
  }
  toggle.onclick=()=>{
    enabled=!enabled
    visible(!document.querySelector('#reference').hidden)
  }
  let insetLeft=0,insetRight=0
  function resize(){
    const style=getComputedStyle(nav)
    insetLeft=Math.ceil(parseFloat(style.paddingLeft))
    insetRight=Math.ceil(parseFloat(style.paddingRight))
  }
  const clip=new Vector4()
  let previousZone
  function update(active,moving=false){
    camera.updateMatrixWorld()
    const w=innerWidth,h=innerHeight
    const leftLimit=w/2-34-insetLeft,rightLimit=w/2-34-insetRight
    const limitY=Math.max(22,h/2-(h<470?74:104))
    const occupied=[]
    const activeZone=pins[active].zone
    if(activeZone!==previousZone){
      for(const pin of pins){
        if(!pin.entry)continue
        const remote=pin.zone!==activeZone
        const name=shots[pin.index][0]
        pin.button.toggleAttribute('data-destination',remote)
        pin.button.setAttribute('aria-label',remote?'Go to '+name:name)
      }
      previousZone=activeZone
    }
    markers.forEach(({button,eye,index,zone,entry})=>{
      const hidden=(moving&&index===undefined) || index===active || (zone!==activeZone && !entry)
      if(button.hidden!==hidden)button.hidden=hidden
      if(hidden)return
      if(entry&&zone!==activeZone){
        eye=zone===zones.wreck&&activeZone===zones.terraces?crest:landmarks.get(zone)??eye
      }
      clip.set(eye.x,eye.y,eye.z,1).applyMatrix4(camera.matrixWorldInverse)
      const behind=clip.z>=-camera.near
      const lateral=clip.x,depth=clip.z
      clip.applyMatrix4(camera.projectionMatrix)
      let x=clip.x*w/2/Math.max(0.001,clip.w),y=-clip.y*h/2/Math.max(0.001,clip.w)
      // A destination directly behind belongs at the bottom, with the
      // rear quarters leading back towards their respective side edges.
      if(behind){
        const scale=Math.max(w,h)/Math.max(.001,Math.hypot(lateral,depth))
        x=lateral*scale
        y=Math.max(.001,depth)*scale
      }
      const fit=Math.max(1,Math.abs(x)/(x<0?leftLimit:rightLimit),Math.abs(y)/limitY)
      button.toggleAttribute('data-edge',fit>1)
      if(fit>1)button.style.setProperty('--angle',Math.atan2(y,x)+'rad')
      x/=fit
      y/=fit
      // Separate nearly coincident stations without moving their 3D poses.
      let px=x,py=y
      for(let j=0;occupied.some(p=>Math.hypot(p.x-px,p.y-py)<47)&&j<120;j++){
        const a=j*2.4,r=49+Math.floor(j/10)*26
        px=MathUtils.clamp(x+Math.cos(a)*r,-leftLimit,rightLimit)
        py=MathUtils.clamp(y+Math.sin(a)*r,-limitY,limitY)
      }
      occupied.push({x:px,y:py})
      const left=Math.round(w/2+px)-22,top=Math.round(h/2+py)-22
      button.style.transform=`translate3d(${left}px,${top}px,0)`
      button.toggleAttribute('data-tip-below',top<110)
      button.style.setProperty('--tip',22+MathUtils.clamp(px,94-w/2+insetLeft,w/2-94-insetRight)-px+'px')
    })
  }
  return {update,visible,resize}
}

export function frameRate(){
  const output=document.querySelector('#fps')
  let start,frames
  function reset(playing){
    frames=0
    start=undefined
    output.textContent=playing?'—':'0'
    output.parentElement.classList.toggle('paused',!playing)
  }
  function frame(now){
    if(start===undefined){start=now;return}
    frames++
    const dt=now-start
    if(dt>=650){
      const fps=1000*frames/dt
      output.textContent=fps.toFixed(fps<10?1:0)
      frames=0
      start=now
    }
  }
  return {reset,frame}
}
