import * as T from 'three'

function filteredMap(data,width,height,format){
  const map=new T.DataTexture(data,width,height,format)
  map.generateMipmaps=true
  map.minFilter=T.LinearMipmapLinearFilter
  map.magFilter=T.LinearFilter
  map.anisotropy=4
  map.needsUpdate=true
  return map
}

// A 1.2 m tile of embedded grains. Pack relief, stone coverage, mineral
// brightness and cavity visibility together so the borders filter coherently.
export function aggregateMap(){
  const n=512, pixels=new Uint8Array(4*n*n)
  let seed=21701
  const random=()=> (seed=seed*16807%2147483647)/2147483647
  for(let i=0;i<pixels.length;i+=4){
    pixels[i]=random()*38
    pixels[i+2]=random()*255
    pixels[i+3]=255
  }
  for(let i=0;i<9600;i++){
    const x=random()*n,y=random()*n,r=0.75+5.9*random()**5
    const theta=random()*Math.PI,c=Math.cos(theta)/r,s=Math.sin(theta)/r
    const aspect=1+random()*1.34, tone=35+random()*208
    const extent=Math.ceil(1.6*r)
    for(let j=Math.floor(y)-extent;j<=y+extent;j++)for(let k=Math.floor(x)-extent;k<=x+extent;k++){
      const a=(k-x)*c+(j-y)*s,b=((j-y)*c-(k-x)*s)*aspect
      const d=a*a+b*b+0.14*a*b+0.12*Math.sin(5*a+2*b)
      if(d>2.2)continue
      const p=4*((j&511)*n+(k&511))
      const h=(33+29*r)*Math.sqrt(Math.max(0,1.08-d))
      if(h>pixels[p]){
        pixels[p]=h
        pixels[p+1]=255
        pixels[p+2]=tone+random()*12
        pixels[p+3]=242
      }else if(!pixels[p+1]){
        pixels[p+3]=Math.min(pixels[p+3],110+115*Math.max(0,d-1))
      }
    }
  }
  const map=filteredMap(pixels,n,n,T.RGBAFormat)
  map.wrapS=map.wrapT=T.RepeatWrapping
  return map
}

// Project contact shadows into the same curved strip as the path. Separate
// maps keep opposite banks independent even when their terrain UVs coincide.
export function trailContacts(side){
  const w=1024,h=512
  const pixels=new Uint8Array(w*h).fill(255)
  const map=filteredMap(pixels,w,h,T.RedFormat)
  function stamp(x,z,rx,rz,yaw,strength){
    const u=(side*x-5.8)*64
    const v=(side*z-0.095*Math.max(side*x-7.99,0)**1.55+4)*64
    const c=Math.cos(yaw),s=Math.sin(yaw)
    const radius=64*Math.max(rx,rz)
    for(let j=Math.max(0,Math.floor(v-radius));j<Math.min(h,v+radius);j++){
      for(let i=Math.max(0,Math.floor(u-radius));i<Math.min(w,u+radius);i++){
        const dx=i+0.5-u,dz=j+0.5-v
        const a=(dx*c-dz*s)/(64*rx),b=(dx*s+dz*c)/(64*rz)
        const weight=1-a*a-b*b
        if(weight<=0)continue
        const k=j*w+i
        pixels[k]=Math.min(pixels[k],255*(1-strength*weight))
      }
    }
  }
  return {map,stamp}
}
