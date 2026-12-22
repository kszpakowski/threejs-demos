import * as T from 'three'
import {gravel} from './waterTiles.js'
import {ImprovedNoise} from 'three/addons/math/ImprovedNoise.js'

const field=new ImprovedNoise()
export const noise=(x,z)=>field.noise(x,.37,z)
const cache=new Map()
const {clamp}=T.MathUtils
// Use GLSL argument order for the transfer functions in this bake.
const s=(low,high,x)=>T.MathUtils.smoothstep(x,low,high)
const byte=x=>clamp(Math.round(x),0,255)

// A world-space bake lets a standard GLB keep the runout, bubbles and
// interference pattern even without the scene's reflection pass.
function bake({cx,cz,span,sources,scale}){
  const n=512,color=new Uint8Array(n*n*4),height=new Float32Array(n*n)
  const normal=new Uint8Array(n*n),packed=new Uint8Array(n*n)
  let seed=341
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const k=j*n+i,x=(i/n-.5)*span+cx,z=(j/n-.5)*span+cz
    const a=(x-cx)/scale,b=(z-cz)/scale
    const warp=noise(a*.77,b*.87),flow=noise(3*a+warp,b*4.6)
    const cap=noise(a*9+flow,b*17+2*warp)
    const grit=(seed=seed*16807%2147483647)/2147483647
    let foam=0,wake=0
    for(const [ox,oz,w] of sources){
      const u=(x-ox)/w,v=(z-oz)/w
      const r=Math.hypot(u,v*.83)
      const swirl=noise(u*2.7+warp,v*2.2-flow)
      const d=r+.41*swirl+.24*flow+.11*cap
      const ring=Math.sin(16*d+warp)
      wake+=Math.exp(-1.54*r)*ring
      const curl=1-s(.02,.19,Math.abs(d-.98-.18*flow))
      const fizz=.51+.33*swirl+.39*cap+.35*(grit-.5)
      foam=Math.max(foam,(1-s(.13,.96,d))*(.71+.55*fizz)+
        (1-s(.67,1.94,d))*(s(.59,.83,fizz)+curl*s(.26,.64,fizz)))
    }
    const crest=.53*flow+.53*cap+.26*warp+.46*wake
    const glint=s(.42,.76,crest+.16*grit)
    const fleck=s(.37,.68,noise(a*4.1,b*8.6+warp)+.44*cap)
    const tx=Math.floor(i*1.63+5*flow+3*cap)&255,tz=Math.floor(j*1.63+5*warp+3*cap)&255
    const pebble=gravel[tx+256*tz]-117
    const caustic=Math.exp(-22*Math.abs(noise(a*2.7+.61*cap,b*2.8+.25*flow)))
    const l=168+53*crest+26*warp+87*glint+44*fleck+.69*pebble+58*caustic
    color.set([byte(l-18),byte(l+29),byte(l+36),byte(112+29*warp+114*glint+53*fleck+23*cap)],4*k)
    height[k]=.62*flow+.27*cap+.31*warp+.48*wake
    // Store whiteness separately from the green depth tint using a
    // high-opacity crest against a nearly neutral vertex color.
    if(foam>0){
      const f=Math.min(1,foam)
      for(let c=0;c<4;c++)color[4*k+c]=byte(T.MathUtils.lerp(color[4*k+c],c===0?241:255,f))
      height[k]+=.63*f*grit
    }
  }
  for(let j=0;j<n;j+=2)for(let i=0;i<n;i+=2){
    const k=j*n+i,q=k-j*n/2
    const dx=(height[k]-height[k+1])*1.44,dy=(height[k]-height[k+n])*1.44
    const m=127/Math.hypot(dx,dy,1)
    normal.set([128+m*dx,128+m*dy,128+m,255],q*2)
    packed.set([252,81+.47*color[4*k+3],0,255],q*2)
  }
  return {color,normal,packed}
}

export function poolMaterial(profile){
  if(!cache.has(profile.id))cache.set(profile.id,bake(profile))
  const {color,normal,packed}=cache.get(profile.id)
  function map(data,n){
    const t=new T.DataTexture(data,n,n)
    t.generateMipmaps=true
    t.magFilter=T.LinearFilter
    t.minFilter=T.LinearMipmapLinearFilter
    t.needsUpdate=true
    return t
  }
  const albedo=map(color,512),orm=map(packed,256)
  albedo.colorSpace=T.SRGBColorSpace
  return new T.MeshStandardMaterial({map:albedo,normalMap:map(normal,256),roughnessMap:orm,
    aoMap:orm,metalnessMap:orm,vertexColors:true,transparent:true,side:T.DoubleSide,
    depthWrite:false,roughness:.68,normalScale:new T.Vector2(.29,.29)})
}
