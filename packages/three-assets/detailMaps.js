import {karst as cliffTile,moss as mossTile} from './waterTiles.js'
import * as T from 'three'
import {ImprovedNoise} from 'three/addons/math/ImprovedNoise.js'

const cache=new Map()
const tau=2*Math.PI
const byte=x=>Math.max(0,Math.min(255,Math.round(x)))

// Cache pixel buffers, not GPU objects. The catalog disposes each model independently.
function bake(kind){
  const tile=kind==='rootKarst'?128:256
  const karst=kind==='karst'||kind==='rootKarst'
  const limestone=karst||kind==='limestone',stone=kind==='gravel',mineral=kind==='flowstone'||kind==='dripstone'
  const w=limestone?3*tile:stone||mineral?512:256,h=limestone?2*tile:stone?256:w
  const color=new Uint8Array(w*h*4),normal=color.slice(),packed=color.slice()
  const height=new Float32Array(w*h)
  const noise=new ImprovedNoise()
  let seed=547
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)-.5
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const u=i/w,v=j/h,k=j*w+i
    const a=tau*u,b=Math.PI*v
    const r=stone?Math.sin(b):1
    const x=r*Math.cos(a),y=stone?Math.cos(b):v*2,z=r*Math.sin(a)
    const n=f=>noise.noise(x*f+2.7,y*f+1.6,z*f)
    const grit=random()
    let light=230,relief=0,rough=180,blue=0
    if(limestone){
      // Six padded tiles sample one continuous field in cube directions.
      // Tile order and orientation match BoxGeometry's original UVs.
      const face=Math.floor(i/tile)+3*Math.floor(j/tile)
      const a=((i%tile)+.5-tile/2)/(tile*15/32),b=((j%tile)+.5-tile/2)/(tile*15/32)
      const [dx,dy,dz]=[[1,b,-a],[-1,b,a],[a,1,-b],[a,-1,b],[a,b,1],[-a,b,-1]][face]
      const scale=.68/Math.hypot(dx,dy,dz)
      const rock=f=>noise.noise(dx*scale*f+3.72,dy*scale*f*1.42,dz*scale*f+7.64)
      const crust=rock(7)+.62*rock(19)+.32*rock(38)
      const pore=Math.max(0,rock(89)+.32*grit-.28)
      const fault=Math.exp(-Math.abs(rock(6)+.14*rock(28))*54)
      light=179+57*crust+29*rock(53)+39*grit-150*pore+43*fault
      blue=11+31*crust
      relief=.32*crust+.18*rock(53)-.66*pore+.16*grit+.12*fault
      rough=188+grit*34
      if(karst){
        // Deep solution pits and dark joints with pale broken rims.
        const pit=T.MathUtils.smoothstep(rock(27)+.19*rock(81),.29,.58)
        const split=Math.abs(rock(4)+.065*rock(24)+.028*grit)
        const core=Math.exp(-56*split),rim=Math.exp(-34*Math.abs(split-.044))
        light+=16*rim-96*core-73*pit
        relief+=.12*rim-.45*core-.51*pit
        blue*=.64
        rough+=21*pit
      }
    }else if(stone){
      const grain=n(53)+.6*n(114)+grit*Math.min(1,r*2)
      const vein=Math.exp(-Math.abs(y+.29*x+.16*n(3)+.025*n(12)+.33)*85)
      light=157+39*n(3)+21*n(11)+69*grain+63*vein
      blue=18+14*n(4)-16*vein
      relief=.23*grain+.05*n(19)
      rough=178+grain*43
    }else if(mineral){
      const run=n(5)+.46*n(14)+.18*n(39)
      const band=Math.sin(128*v+run*5+12*n(2))
      light=197+65*run+17*band+42*grit
      relief=.53*run+.09*band+.23*grit
      blue=31+26*run
      rough=182+46*run
      if(kind==='dripstone'){
        const wet=Math.exp(-14*v)
        const ridge=Math.sin(23*u*tau+run*4)*Math.sin(Math.PI*v)
        light+=17*ridge-31*wet
        rough-=104*wet+24*ridge
        relief+=.093*ridge
      }
    }else if(kind==='riverbed'){
      const fault=Math.exp(-Math.abs(n(7)+.19*n(33))*32)
      const pit=T.MathUtils.smoothstep(n(56)+.37*grit,.21,.56)
      const lime=n(4)+.48*n(12)+.28*n(26)
      const rock=cliffTile[k]-104,lichen=mossTile[k]-74
      light=196+rock*1.33+lichen*.49+38*lime+21*grit-38*pit-65*fault
      relief=.013*rock+.005*lichen+.19*lime-.21*pit-.32*fault+.13*grit
      rough=155+.58*rock+46*lime+35*grit
      blue=13+23*lime
    }else if(kind==='ravineWater'){
      const bend=.155*n(4)+.047*n(9)
      const wave=noise.noise(6*(u+bend),v*14,2.4)
      const streak=noise.noise(28*(u+bend),v*16,4.7)
      const aeration=.58*wave+.39*streak+.26*grit+.18*n(65)
      light=201+104*aeration
      blue=-17
      rough=115+92*wave
      relief=.28*streak+.24*aeration
      const rim=T.MathUtils.smoothstep(Math.min(u,1-u),0,.31)
      color[4*k+3]=byte(rim*(17+213*T.MathUtils.smoothstep(aeration+.24*v,-.14,.42)))
    }else if(kind==='whitewater'){
      const drift=.016*n(3)+.008*n(14)
      const jet=noise.noise(37*(u+drift),v*9,2.1)
      const mist=noise.noise(96*(u+drift),v*55,4)
      light=219+57*jet+45*mist+29*grit
      relief=.26*jet+.12*mist+.1*grit
      rough=149+62*mist
      blue=-14
      color[4*k+3]=byte((162+221*jet+121*mist+61*grit)*T.MathUtils.smoothstep(Math.min(u,1-u),0,.22))
    }else if(kind==='drift'){
      const d=Math.abs(2*u-1),warp=.055*n(6)+.018*n(19)
      const vein=(v+warp*.18)*10.4-.92*d-.37*d*d+(u<.5?.24:0)
      const mid=Math.exp(-63*d)
      const ribs=Math.exp(-8*Math.abs(Math.sin(Math.PI*vein)))*(1-d**3)
      const cells=Math.exp(-8*Math.abs(n(34)))*.5
      const tertiary=Math.exp(-10*Math.abs(Math.sin(39*d+5*Math.sin(vein*3)+.36*n(27))))
      const drops=Math.max(0,1-Math.hypot((u*9%1)-.5,(v*17%1)-.5)*5)
        *T.MathUtils.smoothstep(n(5),.09,.35)
      const rot=T.MathUtils.smoothstep(n(7)+.62*n(17)+.47*n(48)+.31*d,.34,.69)
      const fleck=T.MathUtils.smoothstep(n(53)+grit*.52,.24,.63)
      light=204+56*n(5)+28*n(19)+15*grit-104*rot-73*fleck+72*mid+66*ribs+21*cells+17*tertiary+45*drops
      blue=12+29*rot
      rough=126+68*rot+29*grit-98*drops
      relief=.42*drops+.038*tertiary+.34*mid+.22*ribs+.031*cells+.05*n(15)-.06*fleck+.02*grit
    }else if(kind==='water'){
      // Sample a torus for continuous ripples across both texture seams.
      const radius=3.8+1.35*Math.cos(2*b)
      const wave=f=>noise.noise(f*radius*x,f*radius*z,f*1.35*Math.sin(2*b))
      const chop=wave(1)+.46*wave(2.7)+.18*wave(6)
      light=226+15*chop
      rough=148+33*chop
      relief=.49*chop
    }else if(kind==='rubber'||kind==='silk'){
      const fiber=kind==='silk'
      const strand=Math.cos(tau*(v*5+u*3)+.26*grit)
      light=(fiber?214:196)+18*strand+24*grit
      blue=fiber?4:9
      relief=.083*strand+.1*grit
      rough=(fiber?89:139)+23*grit+13*strand
    }else if(kind==='soil'){
      const clod=noise.noise(13*u,8*v,9)+.45*noise.noise(56*u,33*v,11)
      const gravel=T.MathUtils.smoothstep(clod+grit*.24,.31,.63)
      const humus=noise.noise(5*u,5*v,3)
      light=151+51*humus+58*clod+67*grit+41*gravel
      blue=31+26*humus-29*gravel
      relief=.32*clod+.44*grit+.46*gravel
      rough=212+32*grit-30*gravel
    }else if(kind==='scales'){
      const row=Math.floor(v*42),dx=(u*56+row*.5)%1,dy=(v*42)%1-.5
      const arc=Math.cos(tau*(dx+dy*dy*.72))*(1-T.MathUtils.smoothstep(u,.65,.73))
      light=232+16*arc+18*grit
      relief=.069*arc+.045*grit
      rough=104+35*arc
    }else{
      const fur=kind==='fur'
      const folds=noise.noise(88*u+2*Math.sin(7*v+u*5),v*(fur?11:3),3)
      light=218+folds*(fur?89:55)+grit*32
      relief=folds*(fur?.42:.18)+.08*grit
      rough=fur?235:168
    }
    height[k]=relief
    color.set([byte(light),byte(light-blue*.48),byte(light-blue),kind==='whitewater'||kind==='ravineWater'?color[4*k+3]:255],4*k)
    packed.set([byte(244+relief*16),byte(rough),0,255],4*k)
  }
  for(let i=0;i<w*h;i++){
    const dx=height[i%w?i-1:i+w-1]-height[i%w===w-1?i-w+1:i+1]
    const dy=height[i<w?i:i-w]-height[i+w>=w*h?i:i+w]
    const s=127/Math.hypot(dx,dy,1)
    normal.set([128+dx*s,128+dy*s,128+s,255],4*i)
  }
  return {w,h,color,normal,packed}
}

export function detailMaterial(kind,options={}){
  if(!cache.has(kind))cache.set(kind,bake(kind))
  const {w,h,color,normal,packed}=cache.get(kind)
  function texture(bytes){
    const t=new T.DataTexture(bytes,w,h)
    t.wrapS=T.RepeatWrapping
    t.generateMipmaps=true
    t.magFilter=T.LinearFilter
    t.minFilter=T.LinearMipmapLinearFilter
    t.needsUpdate=true
    return t
  }
  const map=texture(color),orm=texture(packed)
  map.colorSpace=T.SRGBColorSpace
  return new T.MeshStandardMaterial({map,normalMap:texture(normal),aoMap:orm,metalnessMap:orm,roughnessMap:orm,...options})
}
