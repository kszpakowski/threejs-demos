export const previousFolder='decor-detail'
export const reviewFolder='audit-03'

// Detail bounds in the restored 1254 px frames. Keep the camera pose fixed.
export const resolution=1254
function crop(label,frame,x,y,width,height){
  const size=Math.max(width,height)
  const origin=(v,span)=>Math.max(0,Math.min(resolution-size,v-Math.ceil((size-span)/2)))
  return {label,frame:frame-1,x:origin(x,width),y:origin(y,height),size}
}
export const studies={
  canopy:crop('Canopy',1,375,5,816,492),
  landing:crop('Landing',4,85,665,915,570),
  steps:crop('Steps',5,292,215,565,364),
  ropes:crop('Ropes',3,635,590,616,438),
  planks:crop('Planks',5,321,715,816,464),
  cave:crop('Cave',1,163,540,533,334),
  cascade:crop('Cascade',2,519,620,580,528),
  pool:crop('Pool',8,163,843,885,395)
}
export function cropTransform({x,y,size}){
  return `translate(${-100*x/size}%,${-100*y/size}%) scale(${resolution/size})`
}
