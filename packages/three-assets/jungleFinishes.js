import * as T from 'three'
import {bark} from './tiles.js'
import {wood,hemp,station,calcite,chart} from './jungleTiles.js'
import {weathering} from './weathering.js'
import {profile} from './leaves.js'

function texture(data,w,h=w,srgb=false){
  const t=new T.DataTexture(data,w,h)
  if(srgb)t.colorSpace=T.SRGBColorSpace
  t.wrapS=t.wrapT=T.RepeatWrapping
  t.magFilter=T.LinearFilter
  t.minFilter=T.LinearMipmapLinearFilter
  t.generateMipmaps=true
  t.anisotropy=4
  t.needsUpdate=true
  return t
}
function rgba(rgb){
  const data=new Uint8Array(rgb.length/3*4)
  for(let i=0,j=0;i<rgb.length;i+=3,j+=4){
    data[j]=rgb[i]
    data[j+1]=rgb[i+1]
    data[j+2]=rgb[i+2]
    data[j+3]=255
  }
  return data
}
export function chartMap(){
  return texture(rgba(chart),340,200,true)
}

// Jungle's custom projections do not survive GLB. Keep the physical material
// labels in geometry, and translate them into UVs on the standalone copy.
export function projectAtlas(g,aircraft=false){
  const {position:p,normal:n,uv,finish,surface}=g.attributes
  for(let i=0;i<p.count;i++){
    let kind=finish?.getX(i)
    if(surface)kind=[0,3,1,2,0,3][surface.getX(i)]
    if(aircraft)kind=[2,2,3,1,4,0,0,0,1][uv.getX(i)]
    const top=Math.abs(n.getY(i))>.6
    const u=!top&&Math.abs(n.getX(i))>.6?p.getZ(i):p.getX(i)
    const v=top?p.getZ(i):p.getY(i)
    const sx=kind===1?.73:kind===7?1.47:.53
    const sy=kind===1?1.34:kind===7?.56:.73
    const tile=x=>1-Math.abs(T.MathUtils.euclideanModulo(x,2)-1)
    const x=kind===6?uv.getX(i):tile(u*sx+.16)
    const y=kind===6?uv.getY(i):tile(v*sy+.29)
    uv.setXY(i,(kind===3||kind===6?.5:0)+.014+.472*x,(kind===1||kind===3?.5:0)+.014+.472*y)
  }
}

const cache=new Map()
function pixels(kind){
  if(cache.has(kind))return cache.get(kind)
  let height={wood,hemp,bark,calcite}[kind],color,w,h
  if(kind==='linen'){
    // Alternating over-under weave and yarn variation in one repeating tile.
    w=h=256
    color=new Uint8Array(w*h*4)
    height=new Uint8Array(w*h)
    for(let i=0;i<w*h;i++){
      const x=i%w,y=Math.floor(i/w),grain=Math.sin(831*i+4*Math.sin(x*11))
      const warp=Math.cos(x*Math.PI/2),weft=Math.cos(y*Math.PI/2)
      const relief=((x>>2)+(y>>2))%2?warp+.35*weft:weft+.35*warp
      height[i]=123+26*relief+14*grain
      const value=220+11*relief+10*grain+6*Math.cos(9*y)
      color.set([value,value,value,255],4*i)
    }
  }else if(kind==='station'){
    w=h=512
    color=rgba(station)
    height=new Uint8Array(w*h)
    for(let i=0;i<height.length;i++){
      const j=4*i
      const value=height[i]=color[j]*.29+color[j+1]*.57+color[j+2]*.14
      // Vertex colours already carry the paint and timber tones.
      const offset=i<w*256?(i%w<256?99:55):(i%w<256?104:60)
      for(let c=0;c<3;c++)color[j+c]=T.MathUtils.clamp(.56*value+.64*color[j+c]+offset,30,255)
    }
  }else if(height){
    w=h=Math.sqrt(height.length)
    color=new Uint8Array(w*h*4)
    const avg=height.reduce((a,b)=>a+b)/height.length
    for(let i=0;i<height.length;i++){
      const shade=T.MathUtils.clamp(198+1.55*(height[i]-avg),46,255)
      color[4*i]=color[4*i+1]=color[4*i+2]=shade
      color[4*i+3]=255
    }
  }else{
    // Use the original enamel chips, rust and damp foundation atlas.
    const {map,bumpMap}=weathering(kind)
    ;({width:w,height:h,data:color}=map.image)
    height=bumpMap.image.data
    map.dispose()
    bumpMap.dispose()
  }
  const normal=new Uint8Array(color.length),orm=new Uint8Array(color.length)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=y*w+x,j=i*4
    const dx=(height[y*w+(x+w-1)%w]-height[y*w+(x+1)%w])*.007
    const dy=(height[((y+h-1)%h)*w+x]-height[((y+1)%h)*w+x])*.007
    const z=127/Math.hypot(dx,dy,1)
    normal[j]=128+dx*z
    normal[j+1]=128+dy*z
    normal[j+2]=128+z
    normal[j+3]=255
    const metal=kind==='station'&&x<256&&y<256
    orm[j]=220+.13*height[i]
    orm[j+1]=kind==='linen'?249:(metal?162:239)-.27*height[i]
    orm[j+2]=metal?70:0
    orm[j+3]=255
  }
  const data={color,normal,orm,w,h}
  cache.set(kind,data)
  return data
}
export function finishMaps(kind){
  const {color,normal,orm,w,h}=pixels(kind)
  const packed=texture(orm,w,h)
  return {map:texture(color,w,h,true),normalMap:texture(normal,w,h),roughnessMap:packed,
    aoMap:packed,metalnessMap:packed,metalness:kind==='station'?1:0}
}

export function fernCutout(mesh){
  const {mask,normal}=profile('fern')
  const {data,width,height}=mask.image
  const pixels=new Uint8Array(data.length)
  for(let i=0;i<data.length;i+=4){
    pixels[i]=pixels[i+1]=pixels[i+2]=Math.min(255,154+data[i+2]*.5)
    pixels[i+3]=data[i+1]
  }
  Object.assign(mesh.material,{map:texture(pixels,width,height,true),normalMap:normal.clone(),alphaTest:.39})
}
