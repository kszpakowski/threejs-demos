import {Vector4} from 'three'

// Radius in metres, shared by collision filtering and vertex deformation.
export const twigRadius=.075
export const walker={value:new Vector4(0,-100,0,0)}
export const wake={value:walker.value.clone()}
export function plantContact(eye,height,dt){
  if(!eye){
    walker.value.set(0,-100,0,0)
    wake.value.copy(walker.value)
    return
  }
  walker.value.set(eye.x,eye.y,eye.z,height)
  wake.value.lerp(walker.value,dt===undefined?1:1-Math.exp(-10*dt))
}
