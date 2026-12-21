import * as T from 'three'

// Bake a periodic height field in texel units. Bark fissures run up the
// trunk, sawn grain runs along the long axis of each board.
export function fiberMaps(bark){
  const n=512,mask=n-1
  const height=new Float32Array(n*n)
  const normal=new Uint8Array(4*n*n),surface=new Uint8Array(4*n*n)
  const tau=Math.PI*2
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const u=tau*(bark?y:x)/n,v=tau*(bark?x:y)/n
    const index=y*n+x
    const warp=Math.sin(3*u+5*v)+0.4*Math.cos(9*u-11*v)
    const phase=v+(bark?0.035:0.007)*warp
    const ridge=Math.sin((bark?26:61)*phase+0.7*Math.sin(13*v+u))
    const pore=Math.sin(117*phase+2*warp)*Math.sin(25*u+89*v)
    const split=Math.pow(Math.max(0,ridge),8)*(0.57+0.43*Math.sin(5*u-18*v))
    height[index]=(bark?1.55:0.52)*(0.39*ridge-1.42*split+0.19*pore+0.14*Math.sin(154*phase))
    surface.set([255,Math.round(184+43*split+14*pore+13*Math.cos(4*u-8*v)),0,255],index*4)
  }
  const at=(x,y)=>height[(y&mask)*n+(x&mask)]
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const a=0.5*(at(x-1,y)-at(x+1,y)),b=0.5*(at(x,y-1)-at(x,y+1))
    const scale=127/Math.hypot(a,b,1)
    normal.set([128+a*scale,128+b*scale,128+scale,255],4*(y*n+x))
  }
  function linearMap(data){
    const map=new T.DataTexture(data,n,n)
    map.wrapS=map.wrapT=T.RepeatWrapping
    map.generateMipmaps=true
    map.minFilter=T.LinearMipmapLinearFilter
    map.magFilter=T.LinearFilter
    map.anisotropy=4
    map.needsUpdate=true
    return map
  }
  return {normalMap:linearMap(normal),roughnessMap:linearMap(surface)}
}
