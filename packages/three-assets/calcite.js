// PNG row zero is the top. Jungle bakes the full field, the catalog samples it at lower resolution.
export function calciteField(size){
  const pixels=size*size
  const color=new Uint8Array(3*pixels),normal=new Uint8Array(3*pixels),surface=new Uint8Array(3*pixels)
  const height=new Float32Array(pixels)
  const sat=x=>Math.min(1,Math.max(0,x))
  const byte=x=>Math.round(sat(x)*255)
  const smooth=x=>x*x*(3-2*x)
  const mix=(a,b,t)=>a+(b-a)*t
  function hash(x,y){
    let h=Math.imul(x,73856093)^Math.imul(y,19349663)
    h=Math.imul(h^(h>>>16),0x45d9f3b)
    return ((h^(h>>>16))>>>0)/2147483648-1
  }
  function field(u,v,w,h=w){
    const x=(u+2)*w,y=(v+2)*h,i=Math.floor(x),j=Math.floor(y)
    const a=smooth(x-i),b=smooth(y-j)
    const row=k=>mix(hash(i%w,k%h),hash((i+1)%w,k%h),a)
    return mix(row(j),row(j+1),b)
  }
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const u=x/size,v=y/size,i=y*size+x,k=i*3
    const flow=u+.025*field(u,v,8,4)+.003*field(u,v,27,15)
    const band=field(flow,v,33,5),rib=field(flow,v,103,13)
    const grit=field(u,v,278),grain=field(u,v,487)
    const pore=sat((-grit-.42)*2.1)
    const frost=sat((field(u,v,13)+.52*rib+.36*grain-.38)*1.3)
    const wet=sat(.66+.39*band+.23*rib-.48*frost+.12*grain)
    const tone=.79+.11*band+.085*rib+.09*grit+.065*grain-.18*pore
    color[k]=byte(.86*tone+.16*frost)
    color[k+1]=byte(.54*tone+.29*frost)
    color[k+2]=byte(.29*tone+.37*frost)
    height[i]=1.06*band+.37*rib+.11*grit+.044*grain-.135*pore+.17*frost
    surface[k]=byte(1-.48*pore)
    surface[k+1]=byte(.52-.37*wet+.08*grain)
    surface[k+2]=byte(wet)
  }
  const sample=(x,y)=>height[((y+size)%size)*size+(x+size)%size]
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const k=3*(y*size+x)
    const dx=sample(x-1,y)-sample(x+1,y),dy=sample(x,y+1)-sample(x,y-1)
    const s=.5/Math.hypot(dx,dy,1)
    normal[k]=byte(.5+dx*s)
    normal[k+1]=byte(.5+dy*s)
    normal[k+2]=byte(.5+s)
  }
  return {color,normal,surface}
}
