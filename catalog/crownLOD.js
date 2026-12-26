import {MathUtils} from 'three'
import {crownLevels} from '@jungle/three-assets/crownLOD'
export {crownLevels}

export function previewLOD(model,camera,controls,canvas,render){
  const panel=document.querySelector('#lod'),mode=document.querySelector('#lod-mode')
  const range=document.querySelector('#lod-distance'),play=document.querySelector('#lod-play')
  const status=document.querySelector('#lod-status')
  let leaves,wood=0
  model.traverse(o=>{
    if(!o.isMesh)return
    if(o.geometry.index?.count===9000)leaves=o
    else wood+=o.geometry.index.count/3
  })
  const levels=crownLevels(leaves.geometry)
  panel.hidden=false
  const originalFar=camera.far,originalMax=controls.maxDistance
  function clipping(far){
    if(camera.far===far)return
    camera.far=far
    camera.updateProjectionMatrix()
  }
  let frame=0
  function stop(){
    cancelAnimationFrame(frame)
    frame=0
    play.textContent='Play round trip'
  }
  function move(value){
    const d=Math.exp(value)
    camera.position.sub(controls.target).setLength(d).add(controls.target)
    controls.update()
  }
  mode.onchange=render
  range.oninput=()=>{stop();move(range.valueAsNumber)}
  play.onclick=()=>{
    if(frame)return stop()
    const start=performance.now(),near=Math.log(2),far=Math.log(.9*controls.maxDistance)
    function tick(now){
      const t=Math.min(1,(now-start)/9000)
      move(near+(far-near)*(.5+.5*Math.cos(t*2*Math.PI)))
      if(t<1)frame=requestAnimationFrame(tick)
      else stop()
    }
    play.textContent='Stop'
    frame=requestAnimationFrame(tick)
  }
  controls.addEventListener('start',stop)
  return {
    stop,
    update(){
      // The stand normalizes the longest model dimension to one unit.
      const distance=controls.getDistance()
      const focalLength=canvas.height*camera.projectionMatrix.elements[5]/2
      // Even a Retina canvas must be able to reach the reduced endpoint.
      controls.maxDistance=Math.max(80,focalLength/25)
      range.max=Math.log(controls.maxDistance)
      clipping(Math.max(originalFar,controls.maxDistance+10))
      const px=focalLength/distance
      const t=mode.value==='auto'?1-MathUtils.smoothstep(px,40,90):Number(mode.value)
      leaves.geometry=levels.at(t)
      const label=t===0?'Full':t===1?'Reduced':'Blend '+MathUtils.clamp(Math.round(t*100),1,99)+'%'
      const triangles=wood+leaves.geometry.index.count/3
      status.textContent=label+' · '+Math.round(px)+' px · '+triangles.toLocaleString('en-US')+' triangles'
      range.value=Math.log(distance)
      range.setAttribute('aria-valuetext',distance.toFixed(2)+' model widths')
      range.style.setProperty('--progress',100*range.valueAsNumber/range.max+'%')
    },
    dispose(){
      stop()
      controls.removeEventListener('start',stop)
      controls.maxDistance=originalMax
      clipping(originalFar)
      leaves.geometry=levels.full
      levels.dispose()
      panel.hidden=true
      mode.onchange=range.oninput=play.onclick=null
    }
  }
}
