import {Color,MathUtils} from 'three'

// Shared by the loading worker and the interactive scene. The color is a
// linear multiplier for surfaces whose reference exposure is clear noon.
export function solarState(hour,wet,offset,tint){
  const angle=(hour-12)*Math.PI/12
  const height=Math.cos(angle),shift=Math.sin(angle)
  const day=MathUtils.smoothstep(height,-.32,.42)
  const warm=(1-MathUtils.smoothstep(Math.abs(height),0,.54))*(1-.72*wet)
  offset.set(-9.8+13*shift,7+10*Math.max(0,height),6.6+10*shift)
  tint.setRGB(.205,.34,.49).lerp(new Color(1,1,1),day)
    .lerp(new Color(1,.58,.34),warm*.52)
    .multiply(new Color().lerp(new Color(.57,.65,.74),wet))
  return {height,shift,day,warm}
}
