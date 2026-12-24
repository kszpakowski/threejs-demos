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

// Shared 24-unit stroke grid. The icon is decorative, the button carries
// the full destination name for keyboard and screen-reader users.
const destinations={
  bridge:'M4 4v16M20 4v16M2 16h20M2 9l2-3q8 11 16 0l2 3M8 10v6m4-4v4m4-6v6',
  station:'M2 11 12 3l10 8M5 10v10h14V10M10 20v-6h4v6M17 7V4',
  terraces:'M2 4h12q4 0 4 4v7M2 8h7q4 0 4 4v4M2 12h4q2 0 2 3v1M2 19q2.5-2.5 5 0t5 0 5 0 5 0',
  cenote:'M2 16 4 8l6-5 7 1 4 6 1 6h-5l-1-6-2 2-2-5-2 4-2-1-1 6ZM3 20q2.25-2 4.5 0t4.5 0 4.5 0 4.5 0',
  wreck:'M10.5 9V5c0-4 3-4 3 0v4l8 5v2l-8-2.5V18l2.5 2v1.5l-4-1-4 1V20l2.5-2v-4.5L2.5 16v-2Z',
  interior:'M5 8l13-6M4 8h16q1.5 0 1.5 1.5v9Q21.5 20 20 20H4q-1.5 0-1.5-1.5v-9Q2.5 8 4 8ZM11 14a2.8 2.8 0 1 1-5.6 0 2.8 2.8 0 1 1 5.6 0M15 12.5h3m-3 3h2'
}

export function cameraPoints(camera,select){
  const nav=document.querySelector('nav')
  const toggle=document.querySelector('#points')
  const pins=shots.map((shot,i)=>{
    const [name,eye]=shot
    const [key,zone]=Object.entries(zones).find(([,group])=>group.includes(shot))
    const button=document.createElement('button')
    button.dataset.shot=shots[i][4]??i+1
    button.setAttribute('aria-label',name)
    const dot=document.createElement('b')
    if(zone[0]===shot){
      dot.innerHTML=`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${destinations[key]}"/></svg>`
    }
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
    {button:document.querySelector('#ignition'),eye:airframe(-.31,-.06,-2.5),zone:zones.wreck},
    {button:document.querySelector('#radio'),eye:beacon,zone:zones.wreck},
    ...Object.entries(equipment).map(([id,p])=>({
      button:document.querySelector('#'+id),eye:world(...p),zone:zones.interior
    })),
    ...pins]
  // Remote pins point to landmarks. The exterior wreck camera sits far
  // off to one side so that it can frame the whole aircraft.
  const landmarks=new Map([
    [zones.bridge,bridge.eye],
    [zones.station,world(0,3.8,0)],
    [zones.interior,world(.24,2.067,0)],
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
    markers.forEach(({button,eye,index,zone,entry,follow})=>{
      const ignition=button.id==='ignition'
      if(ignition){
        if(button.dataset.step==='throttle')eye=airframe(0,-.04,-1.94)
        if(button.dataset.step==='motor')eye=airframe(.31,-.06,-2.5)
      }
      const hidden=(ignition&&(shots[active]!==zones.wreck[2]||button.disabled)) ||
        (button.id==='radio'&&nav.dataset.falling==='true') || (moving&&index===undefined) || index===active || (zone!==activeZone && !entry)
      if(button.hidden!==hidden)button.hidden=hidden
      if(hidden)return
      follow?.()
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
  function trackWreck(plane){
    for(const pin of pins){
      if(pin.zone!==zones.wreck||pin.entry)continue
      const local=plane.worldToLocal(pin.eye.clone())
      pin.follow=()=>plane.localToWorld(pin.eye.copy(local))
    }
  }
  return {update,visible,resize,trackWreck}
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
