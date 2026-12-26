import * as T from 'three'

// A 16 m survey patch, centered on XZ (0, 6). No scene geometry is needed
// below the opaque refractive surface. Bake height, mineral tint, skylight
// visibility and directional shading into four linear channels.
export function bedField(size=768){
  const n=size*size, density=size/16
  const heights=new Float32Array(n)
  const pixels=new Uint8Array(n*4)
  let seed=7181
  const random=()=> (seed=seed*16807%2147483647)/2147483647
  function stone(x,z,rx,rz,rise,angle,tint){
    const c=Math.cos(angle),s=Math.sin(angle)
    const radius=Math.ceil(Math.max(rx,rz)*density*1.22)
    const cx=(x+8)*density-0.5,cz=(z+2)*density-0.5
    const warp=random()*0.32-0.16, bevel=random()*0.46+0.38
    // Continue cobbles across tile boundaries, including their relief.
    for(let j=Math.ceil(cz-radius);j<=cz+radius;j++){
      for(let i=Math.ceil(cx-radius);i<=cx+radius;i++){
        const dx=(i-cx)/density,dz=(j-cz)/density
        const u=(dx*c-dz*s)/rx,v=(dx*s+dz*c)/rz
        // Uneven bevels and a chipped perimeter prevent identical ellipsoids.
        const r=u*u+v*v
        if(r>1.41)continue
        const shape=1-r+0.44*u*u*v*v+warp*u*v+0.087*Math.sin(u*7+v*5)*Math.cos(v*6)
        if(shape<=0)continue
        const h=rise*shape**bevel*(0.95+0.08*v+warp*u)
        const k=((j+size)%size)*size+(i+size)%size
        if(h<=heights[k])continue
        heights[k]=h
        pixels[k*4+1]=Math.round(255*tint)
      }
    }
  }
  // Fill the low spaces with pebbles, then overlay the larger cobbles.
  for(const [count,min,max] of [[16900,0.024,0.085],[2350,0.076,0.19],[298,0.18,0.43]]){
    for(let i=0;i<count;i++){
      const radius=min+(max-min)*random()
      const x=random()*16-8,z=random()*16-2
      if(radius>0.15 && Math.hypot(x+0.3,z-6)<1.17)continue
      stone(x,z,radius,radius*(0.52+0.62*random()),radius*(0.36+0.37*random()),
        random()*Math.PI,0.08+random()*0.88)
    }
  }
  // Projected through the air/water interface from frame 08 (581, 1133).
  stone(-0.3,6.03,0.92,1.17,0.46,0.36,0.72)
  stone(-1.32,5.86,0.32,0.46,0.19,0.25,0.59)
  stone(-0.71,7.44,0.45,0.67,0.22,0.52,0.47)
  stone(1.54,4.7,0.93,0.38,0.24,-0.13,0.41)
  stone(-3.16,3.54,0.63,0.42,0.21,-0.23,0.26)
  // Two spatial scales distinguish the stone's own slope from occlusion
  // cast by its neighbors. Both are stable under animated refraction.
  const span=Math.max(2,Math.round(density*0.105))
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const k=j*size+i,h=heights[k]
    const left=heights[j*size+(i+size-1)%size],right=heights[j*size+(i+1)%size]
    const up=heights[((j+size-1)%size)*size+i],down=heights[((j+1)%size)*size+i]
    const a=heights[j*size+(i+size-span)%size],b=heights[j*size+(i+span)%size]
    const c=heights[((j+size-span)%size)*size+i],d=heights[((j+span)%size)*size+i]
    const hollow=Math.max(0,(left+right+up+down)*0.25-h)
    const shelter=Math.max(0,(a+b+c+d)*0.25-h)
    const gx=(right-left)*density*0.5,gz=(down-up)*density*0.5
    const light=(0.8+0.48*gx-0.37*gz)/Math.sqrt(1+gx*gx+gz*gz)
    pixels[k*4]=Math.min(255,Math.round(h*510))
    pixels[k*4+2]=Math.round(255/(1+22*hollow+11*shelter))
    pixels[k*4+3]=Math.round(255*Math.max(0,Math.min(1,light)))
  }
  const map=new T.DataTexture(pixels,size,size)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.generateMipmaps=true
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipmapLinearFilter
  map.needsUpdate=true
  return map
}
