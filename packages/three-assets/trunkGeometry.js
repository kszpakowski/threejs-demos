import * as T from 'three'

// Keep the branch attachment axis fixed. Model growth around it in polar
// coordinates so the relief changes the silhouette as well as the lighting.
export function trunkGeometry(shape,axis,near,detailed=near){
  const sides=detailed?60:near?36:14,rows=detailed?92:near?56:22
  const g=new T.CylinderGeometry(0.42,1,1,sides,rows)
  const {position:p,uv}=g.attributes
  const tau=Math.PI*2
  const ridges=Array.from({length:5+shape%3},(_,k)=>({
    angle:tau*k/(5+shape%3)+0.23*Math.sin(13*k+shape)+shape,
    width:0.14+0.07*Math.sin(8*k+shape)**2,
    reach:0.61+1.25*Math.cos(17*k+shape)**2,
    rise:0.11+0.14*Math.sin(7*k+shape)**2
  }))
  const scars=Array.from({length:4},(_,j)=>({
    a:shape*1.65+j*2.39,t:0.17+0.18*j+0.054*Math.sin(12*j+shape)
  }))
  for(let i=0;i<p.count;i++){
    const v=p.getY(i)+0.5
    // Concentrate rings at the root collar and keep the original UV scale.
    const t=0.46*v+0.54*v*v
    if(i<(rows+1)*(sides+1))uv.setY(i,t)
    const [dx,dz]=axis(shape,t)
    if(!p.getX(i)&&!p.getZ(i)){
      p.setXYZ(i,dx,t-0.5,dz)
      continue
    }
    const a=Math.atan2(p.getX(i),p.getZ(i))
    const grain=a+0.13*Math.sin(6*t+shape)+0.05*Math.cos(11*t+3*a)
    let r=1-0.58*t+0.18*Math.exp(-t*14)
    r*=1+0.105*Math.sin(3*grain+shape)+0.064*Math.cos(5*grain-4*t)+0.047*Math.sin(9*grain+shape)
    for(const root of ridges){
      const theta=grain-root.angle
      const d=(1-Math.cos(theta))/(root.width**2)
      if(detailed){
        const lift=t/root.rise
        r+=root.reach*2.15*Math.exp(-d*.59-2.03*lift)
      }
      r+=root.reach*Math.exp(-d-3.1*t/root.rise)
      r+=0.09*Math.exp(-d*0.7-1.6*t)
    }
    for(const scar of scars){
      const h=(t-scar.t)*32
      const d=Math.sqrt(17*(1-Math.cos(a-scar.a))+h*h)
      if(detailed){
        const eye=Math.hypot((t-scar.t)*51,Math.sin((a-scar.a)/2)*5)
        r+=.75*Math.exp(-eye*eye)+.27*Math.exp(-16*(eye-.77)**2)
      }
      r+=0.23*Math.exp(-4*(d-0.68)**2)-0.115*Math.exp(-7*d*d)
    }
    r+=0.034*Math.cos(13*grain+6*t)*Math.sin(9*t+shape)
    if(detailed)r+=.062*Math.sin(16*grain+23*t)+.042*Math.sin(8*grain-51*t)
    p.setXYZ(i,dx+Math.sin(a)*r,t-0.5,dz+Math.cos(a)*r)
  }
  g.computeVertexNormals()
  const normals=g.attributes.normal
  const n=new T.Vector3(),m=new T.Vector3()
  for(let i=0;i<=rows;i++){
    const k=i*(sides+1)
    n.fromBufferAttribute(normals,k).add(m.fromBufferAttribute(normals,k+sides)).normalize()
    normals.setXYZ(k,n.x,n.y,n.z)
    normals.setXYZ(k+sides,n.x,n.y,n.z)
  }
  return g
}
