// Apple panel resolution and density, expressed in centimetres per CSS pixel.
// Mobile Safari can report portrait screen dimensions even in landscape.
export function panelScale(mobile,screenWidth,screenHeight){
  const longEdge=mobile?2868*2.54/460:3456*2.54/254
  const shortEdge=mobile?1320*2.54/460:2234*2.54/254
  const pixels=Math.max(screenWidth,screenHeight)
  return {unit:longEdge/pixels,longEdge,shortEdge,distance:mobile?35:55}
}

export function displayScale(redraw){
  const width=document.querySelector('#display-width')
  const distance=document.querySelector('#eye-distance')
  const toggle=document.querySelector('#match-display')
  const reset=document.querySelector('#panel-defaults')
  const key='jungle.tracking.display.v1'
  const mobile=matchMedia('(pointer: coarse)').matches||/iPhone|Android.*Mobile/.test(navigator.userAgent)
  const panel=panelScale(mobile,screen.width||innerWidth,screen.height||innerHeight)
  let customUnit
  function resize(){
    const cm=(customUnit??panel.unit)*innerWidth
    width.value=Number(cm.toFixed(2))
    redraw()
  }
  function defaults(){
    customUnit=undefined
    distance.value=panel.distance
    toggle.checked=true
    resize()
  }
  defaults()
  try{
    const saved=JSON.parse(localStorage.getItem(key))
    // Earlier versions wrote an empty disabled record on every visit.
    if(saved?.pixels>0&&Number(saved.width)>0&&Number(saved.distance)>0){
      if(!saved.automatic)customUnit=Number(saved.width)/saved.pixels
      distance.value=saved.distance
      toggle.checked=saved.enabled===true
      resize()
    }
  }catch{}
  function update(){
    toggle.disabled=!width.value||!distance.value||!width.validity.valid||!distance.validity.valid
    if(!toggle.disabled){
      try{
        localStorage.setItem(key,JSON.stringify({pixels:innerWidth,width:width.value,
          distance:distance.value,enabled:toggle.checked,automatic:customUnit===undefined}))
      }catch{}
    }
    redraw()
  }
  width.oninput=()=>{
    if(width.validity.valid)customUnit=width.valueAsNumber/innerWidth
    update()
  }
  distance.oninput=toggle.onchange=update
  reset.textContent=mobile?'Use iPhone 17 Pro Max':'Use MacBook Pro 16″'
  reset.onclick=()=>{defaults();update()}
  window.addEventListener('resize',()=>{resize();update()})
  update()
  function display(){
    if(!toggle.checked||toggle.disabled)return
    const unit=(customUnit??panel.unit)/100
    return {width:innerWidth*unit,height:innerHeight*unit,distance:distance.valueAsNumber/100}
  }
  display.settings=()=>({
    preset:customUnit===undefined?(mobile?'iPhone 17 Pro Max':'MacBook Pro 16-inch'):'custom',
    panelCm:[panel.longEdge,panel.shortEdge],effective:display()??null
  })
  return display
}
