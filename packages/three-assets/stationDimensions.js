// Shared dimensions keep the dish feet, roof and proxy on the same pitch.
export const dishBase=[-2.95,4.35,.76]
export const ridge=4.97
export const frontPitch=(ridge-3.45)/3.98
export const rearPitch=(ridge-3.48)/2.92
// The two faces of each wall, the sill and the proxy share one cut.
export function sideOpening(side){
  const center=side>0?-2.94:-2.5
  const width=side>0?2.36:1.59
  const rear=center-width/2,front=center+width/2
  return {center,width,rear,front,panels:[[-5,rear],[front,0]]}
}
export const fanZ=-3.19
export const supports=[-3.4,-1.29,1.935,3.4]
