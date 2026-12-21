import height from './assets/karst-height.js'

// Sample the low-frequency relief before placement probes and shoreline baking.
// Reflect tile indices on both axes to match the triplanar fragment shader.
function index(i){
  const k=i&127
  return k<64?k:127-k
}
function sample(u,v){
  const x=u*64-0.5,y=(1-v)*64-0.5
  const a=Math.floor(x),b=Math.floor(y)
  const row=j=>height[index(j)*64+index(a)]*(1-x+a)+height[index(j)*64+index(a+1)]*(x-a)
  return (row(b)*(1-y+b)+row(b+1)*(y-b))/255-0.5
}
export function carveVault(geometry){
  const {position:p,normal:n}=geometry.attributes
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const a=Math.abs(n.getX(i))**5,b=Math.abs(n.getY(i))**5,c=Math.abs(n.getZ(i))**5
    const u=(x+0.12*y)/2.35,v=(y-0.09*x)/2.35,w=z/2.35
    const relief=(a*sample(w,v)+b*sample(u,w)+c*sample(u,v))/Math.max(1e-5,a+b+c)
    const amount=0.088*relief*Math.min(1,Math.abs(y)*2)
    p.setXYZ(i,x+amount*n.getX(i),y+amount*n.getY(i),z+amount*n.getZ(i))
  }
  geometry.computeVertexNormals()
}
