// Stateless sampling keeps existing organs fixed when another count changes.
export function variation(seed,index,channel=0){
  let x=(seed ^ Math.imul(index+1,0x9e3779b1) ^ Math.imul(channel+1,0x85ebca77))>>>0
  x=Math.imul(x^(x>>>16),0x7feb352d)
  x=Math.imul(x^(x>>>15),0x846ca68b)
  return ((x^(x>>>16))>>>0)/4294967296
}
