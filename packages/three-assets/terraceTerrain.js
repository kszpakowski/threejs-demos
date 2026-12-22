import * as T from 'three'
import {ImprovedNoise} from 'three/addons/math/ImprovedNoise.js'

// 01-tarasy A–C. A single submerged saddle joins the banks behind the twin
// falls. Keep the right root shelf low and the opposite bank wooded.
const smooth=T.MathUtils.smoothstep
const noise=new ImprovedNoise()
export function shore(side,d){
  const point=(side>0?1.67:1.04)*(1-smooth(d,10.6,12.86))
  return 2.95-point-0.15*smooth(d,15,16)-1.15*smooth(d,18.8,21.5)
    +(side>0?0.41*smooth(d,19.65,21.5):0)
    +0.19*Math.sin(1.46*d+2*side)+0.085*Math.cos(3.83*d+side)
}

function slope(x,z,cenoteDistance){
  const d=-z
  const level=6+0.72*smooth(d,15.08,15.97)+1.53*smooth(d,19.96,21.72)
  const edge=Math.abs(x-7)-shore(Math.sign(x-7),d)
  const back=d-22+0.32*Math.sin(x*2)
  const rise=Math.max(edge,back)+0.24*Math.exp(-Math.abs(edge-back)*2)
  const folds=0.73*noise.noise(x*0.49,3.8,z*0.49)+0.26*noise.noise(x*1.72,7.7,z*1.72)
    +0.102*noise.noise(x*4.18,1.3,z*4.18)
  // Two overlapping shoulders above the water catch the view uphill.
  // Leave the pool contour and the roots on their original supports.
  const ridge=1.6*smooth(d,28,32)+smooth(d,22.4,31)*(2.6+1.35*Math.cos(x*0.77+d*0.53))
  const shoulder=smooth(edge,1.8,6.8)*smooth(d,11,15)
    *(1.28+0.76*Math.sin(0.82*d+x*0.49)+0.6*Math.cos(d*0.36-x))
  const rootShelf=smooth(x,9.14,10.24)*Math.exp(-((d-16.2)**2)/4.3)
  const buttress=smooth(x,9.62,10.42)*Math.exp(-((d-14.86)**2)/1.28)
  const bedding=noise.noise(x*.73,d*.42,2.1)
  const strata=.17*Math.tanh(6*(bedding+.29*folds))+.12*noise.noise(x*2.7,d*2.1,4)
  const exposed=smooth(rise,.08,1.02)*(1-smooth(rise,3,5))*(1-smooth(rootShelf,.1,.79))
  const original=strata*exposed+level+0.93*rootShelf+0.57*buttress+ridge+shoulder+Math.max(-2.2,rise*(rise<0?1.58:0.89))
    +folds*(0.39+smooth(rise,0,2.4))-5.8*(1-smooth(d,9.5,10.68))
  // Keep the western shoulder and its planting above the cenote vault.
  const cut=smooth(cenoteDistance(x,z),10.5,14)*smooth(d,22,23.5)
    *(1-smooth(Math.abs(x-8),2.1,5.5)*(1-smooth(d,24,29)))
  const ledge=8.15+1.84*smooth(d,22,26.8)-14*smooth(d,27,32)
  return T.MathUtils.lerp(original,ledge+folds*.63,cut)
}

// PlaneGeometry splits each square along the upper-right to lower-left
// diagonal. Use its barycentric weights for the litter, roots and understory.
const rate=8
export function sampleGround(x,z,cenoteDistance){
  const i=Math.floor(x*rate),j=Math.floor(z*rate)
  const a=x*rate-i,b=z*rate-j
  const at=(u,v)=>slope((i+u)/rate,(j+v)/rate,cenoteDistance)
  return a+b<=1 ? at(0,0)*(1-a-b)+a*at(1,0)+b*at(0,1)
    : at(1,1)*(a+b-1)+(1-b)*at(1,0)+(1-a)*at(0,1)
}


export function terraceBank(cenoteDistance){
  const geometry=new T.PlaneGeometry(1,1,22*rate,22.5*rate)
  const p=geometry.attributes.position
  for(let i=0;i<p.count;i++){
    const x=-4+i%(22*rate+1)/rate,z=-32+Math.floor(i/(22*rate+1))/rate
    p.setXYZ(i,x,slope(x,z,cenoteDistance),z)
  }
  geometry.computeVertexNormals()
  return geometry
}
