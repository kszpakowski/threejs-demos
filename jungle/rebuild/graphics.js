const storageKey='jungle.graphics.v1'
const quality={scale:'high',water:'high',hz:'12',boost:false,ao:true,mist:true,bounce:true,scatter:true,film:true}
const presets={
  performance:{...quality,scale:'low',water:'off',hz:'6',ao:false,mist:false,film:false},
  balanced:{...quality,scale:'medium',water:'medium',hz:'6',boost:true},
  quality
}
const limits={low:[1,550000],medium:[1.15,850000],high:[1.5,1650000]}

export function graphicsSettings(parameters,onChange){
  const panel=document.querySelector('#graphics')
  const controls=[...panel.querySelectorAll('[name]')]
  const buttons=panel.querySelectorAll('[data-preset]')
  const defaults=matchMedia('(pointer: coarse)').matches?presets.balanced:quality
  const settings={...defaults}
  const temporary=parameters.has('full')||parameters.has('still')
  if(parameters.has('full'))Object.assign(settings,quality)
  else if(!temporary){
    try{
      const saved=JSON.parse(localStorage.getItem(storageKey))
      for(const field of controls){
        const value=saved?.[field.name]
        if(field.type==='checkbox'?typeof value==='boolean':[...field.options].some(o=>o.value===value))
          settings[field.name]=value
      }
    }catch{ /* Storage may be unavailable in private browsing. */ }
  }

  function sync(){
    let custom=true
    for(const button of buttons){
      const preset=presets[button.dataset.preset]
      const active=Object.keys(preset).every(key=>settings[key]===preset[key])
      button.setAttribute('aria-pressed',String(active))
      if(active)custom=false
    }
    panel.querySelector('#custom').hidden=!custom
    for(const field of controls){
      if(field.type==='checkbox')field.checked=settings[field.name]
      else field.value=settings[field.name]
    }
  }
  function change(patch,save=true){
    Object.assign(settings,patch)
    sync()
    if(save&&!temporary){
      try{localStorage.setItem(storageKey,JSON.stringify(settings))}catch{}
    }
    onChange()
  }
  for(const button of buttons)button.onclick=()=>change(presets[button.dataset.preset])
  panel.querySelector('#defaults').onclick=()=>change(defaults)
  for(const field of controls)field.onchange=()=>change({
    [field.name]:field.type==='checkbox'?field.checked:field.value
  })
  sync()
  let previousWater='high'
  return {
    settings,
    resolution(playing){
      const boost=!playing&&settings.boost
      const [ratio,budget]=limits[boost?'high':settings.scale]
      const scale=Math.min(devicePixelRatio,ratio,Math.sqrt(budget/(innerWidth*innerHeight)))
      return {scale,smallMirror:!boost&&settings.water==='medium'}
    },
    shortcut(code){
      // Diagnostic toggles are temporary, so comparisons don't alter saved preferences.
      if(code==='KeyL'){
        if(settings.water!=='off')previousWater=settings.water
        change({water:settings.water==='off'?previousWater:'off'},false)
      }
      const key={KeyJ:'bounce',KeyK:'scatter',KeyA:'ao',KeyH:'mist'}[code]
      if(key)change({[key]:!settings[key]},false)
    }
  }
}
