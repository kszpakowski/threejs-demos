// Use the visible canvas width rather than assuming CSS pixels have a
// physical size. Resize proportionally until the user changes displays.
export function displayScale(redraw){
  const width=document.querySelector('#display-width')
  const distance=document.querySelector('#eye-distance')
  const toggle=document.querySelector('#match-display')
  const key='jungle.tracking.display.v1'
  let pixels=innerWidth
  try{
    const saved=JSON.parse(localStorage.getItem(key))
    if(saved?.pixels>0){
      pixels=saved.pixels
      width.value=saved.width
      distance.value=saved.distance
      toggle.checked=saved.enabled===true
    }
  }catch{}
  function update(){
    toggle.disabled=!width.value||!distance.value||!width.validity.valid||!distance.validity.valid
    if(toggle.disabled)toggle.checked=false
    try{
      localStorage.setItem(key,JSON.stringify({pixels,width:width.value,distance:distance.value,enabled:toggle.checked}))
    }catch{}
    redraw()
  }
  width.oninput=()=>{pixels=innerWidth;update()}
  distance.oninput=toggle.onchange=update
  update()
  return ()=>{
    if(!toggle.checked)return
    const unit=width.valueAsNumber/(100*pixels)
    return {width:innerWidth*unit,height:innerHeight*unit,distance:distance.valueAsNumber/100}
  }
}
