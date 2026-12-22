import {blade as tissue,bark} from './tiles.js'
import * as T from 'three'

const {sin,cos,abs,min,max,sqrt,exp,PI}=Math
const clamp=x=>max(0,min(1,x))
const bell=x=>exp(-x*x)
const cache=new Map()

// Each texel describes both the surface pigment and a height field.
// Length runs along V, from petiole to tip. Profiles are mirrored around U=.5.
function blade(kind,u,t,windows){
  const x=abs(u),side=Math.sign(u)
  const wave=sin(59*t+3*u)+0.4*sin(127*t+u)
  const grain=sin(173*u+14*cos(98*t))*sin(331*t+sin(76*u))
  if(kind==='grille'){
    const warp=sin(PI*(48*u+124*t)),weft=sin(PI*(48*u-124*t))
    const z=max(warp**6,weft**6)
    const c=.065+.47*z+.034*grain
    return [c,c,c,true,z*.75]
  }
  if(kind==='catkin'){
    const bump=bell(1.62*sin(PI*(34*u+t*4)))*bell(1.6*sin(PI*(7*t+.48*sin(33*PI*u))))
    const c=.59+.34*bump+.05*grain
    return [c,c,c*.84,true,bump*.87]
  }
  if(kind==='strap'){
    const rib=bell(17*u),phase=36*t-4.1*x-.41*x*x+.12*side+.45*sin(13*t+side)+.17*sin(37*t+x)
    const vein=bell(2.6*sin(PI*phase))*(1-.45*x)
    const edge=bell(17*(1-x))
    const tone=.55+.19*sin(t*PI)+.23*vein+.043*grain+.1*edge
    return [tone+.71*rib,tone+.43*rib,tone*.69+.22*rib,true,.9*rib+.32*vein+.029*grain]
  }
  if(kind==='shoot'){
    const stem=bell(27*u)
    const phase=7*t-2*x+.73*x*x+.24*side+.12*sin(14*t+x)
    const vein=bell(4.2*sin(PI*phase))*(1-.64*x)
    const veinlets=bell(3*sin(16*PI*x+phase*2+2*sin(31*t)))
    const mottling=.026*grain+.045*sin(8*u+sin(28*t))+.048*cos(25*t+7*u)
    const pigment=.49+.23*t+.31*vein+.07*veinlets+mottling
    return [pigment+.74*stem,pigment+.39*stem,.62*pigment+.29*stem,true,
      .88*stem+.32*vein+.075*veinlets+.046*grain]
  }
  if(kind==='pepper'){
    const rib=bell(21*u),phase=5*t-1.67*x+.17*x*x+.035*side
    const veins=bell(3.9*sin(PI*phase))*(1-.71*x)
    const relief=.22*veins+.81*rib+.034*grain+.03*cos(phase*PI*2)
    const tone=.64+.15*sin(PI*t)+.031*grain+.24*veins+.043*cos(PI*phase*2)
    return [tone+.64*rib,tone+.34*rib,tone*.73,true,relief]
  }
  if(kind==='cane'){
    // Crossing cane strips bound octagonal perforations in a single mask.
    const a=PI*u*15,b=PI*t*30
    const band=(phase,w)=>max(0,1-(sin(phase)/w)**2)
    const warp=band(a,.38),weft=band(b,.38)
    const diagonal=max(band(a+b+PI/2,.32),band(a-b+PI/2,.32))
    const z=max(warp,weft,diagonal*.74)
    const c=.48+.32*z+.06*sin(3*a+5*b)+.04*grain
    return [c,c*.9,c*.76,z>0,z*.8]
  }
  if(kind==='litter'){
    const arc=t-.17*x-.12*x*x+.028*side+.019*sin(19*t)
    const branch=bell(9*sin(22*arc))*(1-.63*x)
    const forks=bell(12*sin(44*arc+3*x+.5*sin(29*t)))*x
    const vein=bell(51*x)+.84*branch+.56*forks
    const rot=sin(21*u+6*sin(13*t))*.38+cos(41*t+sin(7*u))*.28+grain*.29
    const light=.61+.21*rot+.18*vein+.17*grain
    const holes=rot>.72&&x>.32||x>.93+.05*grain+.047*wave
    return [light,light*(.95+.13*rot),light*.83,!holes,.21*vein+.09*grain+.14*rot]
  }
  if(kind==='shelf'){
    if(t<.51){
      const pore=bell(2.1*sin(213*u))*bell(2.1*sin(313*t+sin(213*u)))
      return [.91-.33*pore,.88-.32*pore,.81-.31*pore,true,-.32*pore+.06*grain]
    }
    const d=(1-t)/.46
    const band=sin(48*d+sin(19*d+3*u)+wave*.47+sin(7*u)*.43+.33*sin(69*u))
    const rim=clamp(29*(d-.917+.009*wave))
    const c=.6+.19*band+.11*grain+.21*sin(d*16)
    return [c+rim,c+1.6*rim,c+2.6*rim,true,.17*band+grain*.1]
  }
  if(kind==='tuft'){
    const n=(u+1)*3+.36*t*sin(7*u+2*t)
    const h=.72+.27*sin(17*Math.floor(n))
    const shade=.68+.3*t+.18*cos(Math.floor(n)*13)
    return [shade,shade,0.8*shade,t<h&&abs(n%1-.5)<.44*(1-(t/h)**2),grain*0.06]
  }
  if(kind==='moss'){
    const tuft=sin(238*u+3*grain)*cos(394*t+sin(77*u))+0.78*grain
    const c=.61+.22*tuft+.13*sin(28*u+5*cos(31*t))*cos(39*t+u*13)
    return [c,1.14*c,0.82*c,true,tuft*0.53]
  }
  if(kind==='fruit'){
    const freckles=clamp(7*(grain+0.2*wave-0.86))
    const rib=0.07*sin(5*PI*(u+1)+0.4*wave)
    const shade=0.99-0.64*freckles+rib
    return [shade,shade-0.25*freckles,shade,true,rib+0.012*grain-0.07*freckles]
  }
  if(kind==='bract'){
    const rim=t+0.096*sin(PI*u)+0.014*wave
    const gold=clamp(23*(rim-0.64))
    const green=clamp(17*(rim-0.78))
    const freckle=0.075*grain+0.034*wave
    return [0.66+0.33*gold-0.73*green+freckle,0.023+0.59*gold-0.19*green+0.14*freckle,
      0.015+0.018*gold,true,0.04*grain+0.08*wave]
  }
  let width,cut=false
  let phase=58*(t-0.09*x-0.03*x*x)+0.13*wave
  let vein=bell(5*sin(PI*phase)),rib=0.019,fold=0.2*cos(PI*2*phase)
  if(kind==='dry'){
    width=(0.89+0.083*wave)*(1-t**3)
    cut=x>0.38&&sin(147*t+side*7+grain*0.2)>0.94
    fold=0.31*sin(24*u+wave*0.4)
    rib=0.059
  }else if(kind==='pinna'||kind==='leaflet'){
    width=kind==='pinna'?0.98*(1-t**4):0.96*(1-t**4)**0.45*(0.95+0.048*wave)
    rib=0.083
    vein=bell(3*sin(PI*(kind==='pinna'?x*5:15*t-2*x)))
    fold=0.28*cos(PI*x)
  }else if(kind==='heart'||kind.startsWith('monstera')){
    const split=kind!=='heart'
    const variant=kind.endsWith('B')?1:kind.endsWith('C')?2:0
    const base=0.2-0.44*sqrt(x)+0.29*x*x
    const y=clamp((t-base)/(1-base))
    width=sin(PI*y)**(split?0.57:0.73)*(split?1.06-0.38*y:1.26-0.92*y)
    phase=(t-0.24*x*x-0.05*x)*(split?8-variant:6)+side*0.095
    const row=Math.floor(phase),d=phase-row
    vein=bell(19*min(d,1-d))+0.12*bell(4*sin(PI*phase*7))
    fold=0.52*cos(PI*2*d)
    if(split){
      const offset=0.38+0.12*sin(16*row+side+variant)
      const lobe=0.5+0.11*sin(23*row+side*2+variant)
      const opening=0.068+offset*0.29
      cut=(x>offset&&abs(d-lobe)<sqrt(x-offset)*(0.195+0.095*sin(row*25+side)))||
        (windows>0&&row>=1&&row<=5&&sin(9*row+variant+side)>-0.72&&
        ((x-opening)/(windows*(0.074+0.05*cos(row*9+side))))**2+((d-lobe)/(0.126*windows))**2<1)
    }
    rib=t<0.2?0:0.021*(1-t)
  }else if(kind==='nest'){
    width=0.9*sin(PI*t)**0.44+0.042*wave
    rib=0.039
  }else{
    width=0.92*sin(PI*t)**0.38+0.018*wave
    const row=Math.round(phase)
    const damage=kind==='torn'?0.51:kind==='broad'?0.92:1
    const hash=sin(1381*sin(row*89.36+side*7.9))
    const depth=0.08+0.86*abs(sin(row*1.13+side*0.49))
    cut=x>depth&&hash>damage&&abs(phase-row)<(x-depth)*(0.23+0.65*abs(cos(row*37)))
  }
  const mid=rib?bell(x/rib):0
  const edge=clamp(1-abs(width-x)*29)
  const coverage=(rib&&x<rib)||(!cut&&x<width)
  const light=0.77-0.23*(1-t)**3+0.1*grain+0.19*vein+0.1*fold+0.06*sin(21*u+9*t)+0.035*wave+0.06*edge
  const core=kind==='nest'?-0.55:0.55
  return [light+mid*core+0.25*vein,light+mid*core*0.65,light*0.82,coverage,
    mid*2+fold+0.28*vein+0.04*grain]
}

function wood(kind,u,t){
  if(kind==='timber'&&t<.3){
    const v=(t-.15)*6.53
    const radius=Math.hypot(u+.08,v-.035)+.012*sin(14*u+9*v)+.008*cos(11*v)
    const angle=Math.atan2(v-.035,u+.08)
    const check=bell(32*sin(3*angle+.1*sin(9*radius)))*clamp(3*radius-.65+sin(5*angle))
    const ring=bell(3*sin(42*radius+sin(12*radius)))
    const grain=.049*sin(338*u+6*v)-.23*ring-.64*check-.22*clamp(14*radius-11)
    return [1+grain,.89+grain,.65+grain,true,grain]
  }
  if(kind==='cut'){
    const v=t*2-1,radial=Math.hypot(u,v)+0.011*sin(9*u+3*v)+0.007*cos(12*v)
    const pores=bell(9*sin(u*157+sin(25*v)))*bell(6*sin(163*v+23*u))
    const grain=0.052*sin(radial*155+sin(27*v))+0.031*cos(340*u-15*v)-0.44*pores
    return [0.83+grain,0.74+grain,0.58+grain,true,grain]
  }
  const a=PI*u
  const streak=sin(32*a+2*sin(29*t)+sin(8*a))+0.55*sin(79*a+5*sin(15*t))
  const grit=sin(118*a+sin(257*t))*cos(731*t+17*sin(15*a))
  const patch=sin(4*a+1.6*sin(12*t))+cos(9*a+streak+7*t)+0.6*grit
  const lichen=clamp(2*(sin(a*14+cos(t*35))+cos(t*67+streak*0.9)+0.6*grit-1.42))
  const ring=bell(6*sin(PI*6*t+0.46*sin(3*a+2*PI*t)+0.13*streak))
  const groove=bell((streak+1.12)*5)
  let c=0.61+0.083*patch+0.24*lichen+0.12*grit-0.24*groove
  if(kind==='timber'){
    const scar=clamp(sin(3*a+12*t)+cos(31*t-2*a)+.3*grit-.67)
    const stain=clamp(.65*cos(4*a+5*t)+sin(18*t+streak*.25)-.77)
    const knot=Math.hypot((u-.5)*2,(t-.56)*5)
    const eye=clamp(2-9*knot)
    const value=.57+.08*patch+.16*grit-.18*groove+.32*scar-.28*stain+
      eye*(.18*cos(127*knot)-.21)-.21*clamp(1.7-18*min(t-.3,1-t)+grit)
    return [value,value*(.94+.28*stain),value*.81,true,.21*grit+.12*patch-.34*groove+.21*scar-.23*eye]
  }
  if(kind==='shaft'){
    const thread=bell(3.2*sin(85*a+0.39*streak+sin(47*t+3*a)))*clamp(0.56+0.31*patch)
    c+=0.04-0.31*ring+0.17*thread+0.16*patch
    return [c*1.04,c*(0.92+0.19*lichen),c*0.72,true,grit*0.14-ring+0.08*streak+0.47*thread]
  }
  if(kind==='sheath'){
    const brown=clamp((0.55-t)*2+0.25*patch)
    return [c+0.12*streak,c*1.3-brown*0.53,c*0.46,true,0.35*streak+0.08*grit]
  }
  return [c,c*(1+0.09*patch),c*0.93,true,0.18*lichen+0.27*grit+0.21*patch-0.66*groove]
}

function bake(kind,windows){
  if(kind==='sprig')return bakeSpray()
  const woody=['bark','shaft','sheath','cut','timber'].includes(kind)
  const narrow=['catkin','pinna','leaflet','bract','dry','tuft','fruit'].includes(kind)
  const w=narrow?128:512,h=narrow?256:512
  const orm=new Uint8Array(w*h*4)
  const color=new Uint8Array(w*h*4),normal=new Uint8Array(w*h*4),height=new Float32Array(w*h)
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const k=j*w+i
    const [r,g,b,mask,z]=(woody?wood:blade)(kind,2*(i+0.5)/w-1,(j+0.5)/h,windows)
    const sample=woody?bark:tissue
    const coord=(i*512/w|0)+512*(j*512/h|0)
    const variation=(sample[coord]-(woody?95:88))/128
    const contrast=sample[coord]-(sample[(coord+5)&262143]+sample[(coord-5)&262143]+
      sample[(coord+2048)&262143]+sample[(coord-2048)&262143])*0.25
    const grain=kind==='cut'||(kind==='timber'&&j/h<.3)?0.18*variation:woody?variation:variation*(kind==='heart'||kind.startsWith('monstera')?0.88:0.49)
    const light=woody?0.92+1.46*grain:0.94+grain
    color.set([255*clamp(r*light+grain*0.26),255*clamp(g*light),255*clamp(b*(light-grain*0.23)),mask?255:0],4*k)
    // Encode albedo for glTF. The packed channels are linear,
    // with cavity visibility R and zero metalness B for organic matter.
    for(let n=4*k;n<4*k+3;n++){
      const linear=color[n]/255
      color[n]=255*(linear<0.0031308?12.92*linear:1.055*linear**(1/2.4)-0.055)
    }
    const rough=kind==='shoot'?.38+.31*abs(2*i/w-1)+.14*sin(j*.043+9*z)+.08*z:woody?0.86-0.09*z+0.1*(0.6-r):0.82+0.09*z-0.22*(g-0.7)
    const cavity=clamp(1+min(0,contrast)*(woody?0.007:0.002))
    orm.set([255*cavity,255*clamp(rough-0.27*grain),0,255],4*k)
    height[k]=z*(woody?0.51:0.86)+contrast*(woody?0.022:0.003)
  }
  for(let k=0;k<w*h;k++){
    const x=height[k%w?k-1:k+w-1]-height[(k+1)%w?k+1:k-w+1]
    const y=height[k>=w?k-w:k]-height[k<w*(h-1)?k+w:k]
    const s=127/Math.hypot(x,y,1.3)
    normal.set([128+x*s,128+y*s,128+1.3*s,255],4*k)
  }
  return {color,normal,orm,w,h}
}

// Cache pixels, never disposable GPU resources shared by different models.
export function maps(kind,windows=1){
  const key=kind+windows
  if(!cache.has(key)){
    if(cache.size>=28)cache.delete(cache.keys().next().value)
    cache.set(key,bake(kind,windows))
  }
  const {color,normal,orm,w,h}=cache.get(key)
  function texture(pixels){
    const map=new T.DataTexture(pixels,w,h)
    if(kind==='bark'||kind==='shaft'||kind==='timber')map.wrapS=map.wrapT=T.RepeatWrapping
    map.generateMipmaps=true
    map.magFilter=T.LinearFilter
    map.minFilter=T.LinearMipmapLinearFilter
    map.anisotropy=4
    map.needsUpdate=true
    return map
  }
  const map=texture(color),roughnessMap=texture(orm)
  map.colorSpace=T.SRGBColorSpace
  return {map,normalMap:texture(normal),aoMap:roughnessMap,roughnessMap,metalnessMap:roughnessMap,metalness:0}
}

// A spray of palmate leaves. Paint small lance-shaped leaflets into a
// coverage atlas so that branch ends can use intersecting planes.
function bakeSpray(){
  const w=512,pixels=new Uint8ClampedArray(w*w*4)
  const normal=new Uint8Array(w*w*4),orm=new Uint8Array(w*w*4)
  for(let i=0;i<w*w;i++){
    normal.set([128,128,255,255],4*i)
    orm.set([236,202,0,255],4*i)
  }
  // Route each leaf cluster to the nearest earlier node closer to the
  // branch axis. Bake the twigs into the same mask as the leaflets.
  const nodes=[[0.5,0.5,0]]
  for(let i=0;i<290;i++){
    const radius=0.41*sqrt((i+0.5)/290)*(0.89+0.1*sin(i*8)+0.105*cos(12*i)),theta=i*2.4+0.46*sin(31*i)
    const x=0.5+radius*cos(theta),y=0.5+radius*sin(theta)
    if(sin(29*x+sin(34*y))+cos(23*y)>1.05)continue
    let parent=nodes[0],distance=1
    for(const node of nodes){
      if(node[2]>=radius)continue
      const d=(node[0]-x)**2+(node[1]-y)**2
      if(d<distance){parent=node;distance=d}
    }
    nodes.push([x,y,radius])
    const steps=Math.ceil(w*sqrt(distance)*1.5)
    for(let j=0;j<=steps;j++){
      const u=x+(parent[0]-x)*j/steps,v=y+(parent[1]-y)*j/steps
      const k=(Math.floor(w*u)+w*Math.floor(w*v))*4
      if(!pixels[k+3])pixels.set([129,86,52,255],k)
      if(!pixels[k+7])pixels.set([129,86,52,255],k+4)
    }
    const light=0.54+0.24*sin(19*i)+0.18*y+0.15*sin(theta*4)
    for(let j=0;j<7;j++){
      const a=theta+(j-3)*0.75,dx=cos(a),dy=sin(a)
      const length=15+4*cos(j+i*2.7)
      for(let l=0;l<=length;l++)for(let v=-2;v<=2;v++){
        const offset=v*sin(PI*l/length)
        const k=Math.floor(w*x+dx*l+dy*offset)+w*Math.floor(w*y+dy*l-dx*offset)
        const c=light*(0.9+0.12*sin(j*9+i)+0.19*l/length+(v===0?0.09:0))
        pixels.set([219*c,248*c,161*c,255],k*4)
        normal.set([128-18*dy*v,128+18*dx*v,249,255],4*k)
        orm.set([190+57*l/length,162+16*cos(j+i),0,255],4*k)
      }
    }
  }
  return {color:new Uint8Array(pixels.buffer),normal,orm,w,h:w}
}
