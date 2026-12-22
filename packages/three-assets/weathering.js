import * as T from 'three'

// Station views 04A–C. Fixed fixtures in house metres, origin at facade grade.
// Close lens ~1 m from the 1 x 2.2 m door. Mast top and buried conduit inferred.
// Separate damp threshold at the sill. One extra batch shares the 04C
// trunk (1.35 x .76 x .72 m) and the 04B footing in stacked atlas tiles.
export function weathering(kind){
  const door=kind==='door',atlas=kind==='atlas'
  const w=512,h=door||atlas?1024:512
  let seed=139
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  const table=Float32Array.from({length:65536},rand)
  function noise(x,y){
    const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j
    const a=i&255,b=(i+1)&255,c=(j&255)*256,d=((j+1)&255)*256
    return ((1-u)*table[a+c]+u*table[b+c])*(1-v)+((1-u)*table[a+d]+u*table[b+d])*v-.5
  }
  const pixels=new Uint8Array(w*h*4),relief=new Uint8Array(w*h)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=x+y*w,grain=rand()-.5
    const broad=noise(x/64,y/98),streak=noise(x/6,y/39)
    const field=broad*.25+streak*.24+noise(x/14,y/13)*.45+noise(x/5,y/5)*.51+noise(x/2,y/2)*.38+grain*.27
    const damp=door ? .39*Math.exp(-y/154)+.18*Math.exp(-Math.min(x,w-x)/10)-.095*y/h:0
    const wear=field+damp
    const threshold=door ? .318:.188
    let tint=1+broad*.25+streak*.14+grain*.15+field*.18-damp*.95
    let color=door?[228,161,39]:[224,218,191]
    if(wear>threshold-.045)color=[88,61,40]
    if(wear>threshold)color=door?[166,153,129]:[171,99,53]
    if(wear>threshold+.15)color=[79,57,45]
    pixels[4*i+3]=255
    relief[i]=(wear>threshold-.04?61:160)+grain*35+field*26
    if(atlas){
      const v=(y%512)/512
      const patches=field+.46*broad+.28*noise(x/32,y/22)
      if(y<512){
        // Rust blooms spread inward from the lid, corners and bottom seam.
        const rust=patches+.19*Math.pow(Math.abs(2*v-1),3)+.21*Math.exp(-Math.min(x,w-x)/22)
        color=rust>.39?[203,159,86]:rust>.23?[168,115,62]:rust>.16?[126,111,76]:[92,96,87]
        relief[i]=rust>.16?110+grain*110:175+grain*30
      }else{
        // Moss follows the top lip of the plinth and the wet ground line.
        const moss=patches+.56*Math.exp((v-1)*15)+.37*Math.exp(-v*8)
        color=moss>.49?[154,151,46]:moss>.27?[114,117,43]:field<-.25?[206,200,175]:[116,108,94]
        relief[i]=128+field*85+grain*100
      }
      tint=1+grain*.52+streak*.32+broad*.34
    }
    for(let k=0;k<3;k++)pixels[4*i+k]=Math.min(255,color[k]*tint)
  }
  function texture(bytes,format){
    const map=new T.DataTexture(bytes,w,h,format)
    map.generateMipmaps=true
    map.wrapS=map.wrapT=T.RepeatWrapping
    map.magFilter=T.LinearFilter
    map.minFilter=T.LinearMipmapLinearFilter
    map.anisotropy=4
    map.needsUpdate=true
    return map
  }
  const map=texture(pixels,T.RGBAFormat)
  map.colorSpace=T.SRGBColorSpace
  return {map,bumpMap:texture(relief,T.RedFormat),bumpScale:.0018}
}
