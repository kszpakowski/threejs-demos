import * as T from 'three'
const {sin,cos,PI}=Math

// Integrate a unit-length, twisted midrib. Rotation around Y is applied
// later, so the local +Z axis always points away from the stem.
export function axis(t,start,curve,seed){
  const pitch=start-curve*t
  return new T.Vector3(0.078*t*sin(seed)+0.029*sin(7*t+seed),sin(pitch),cos(pitch))
}

export function bladeGeometry(kind,length,start,curve,seed,ripple=1){
  const vine=kind==='heart'||kind==='monstera'
  const rows=vine?20:18,cols=vine?8:4
  const g=new T.PlaneGeometry(1,1,cols,rows)
  const {position:p,uv}=g.attributes
  const width={broad:0.19,nest:0.115,heart:0.387,monstera:0.43}[kind]
  const center=new T.Vector3()
  for(let j=0;j<=rows;j++){
    const t=j/rows,angle=start-curve*t
    if(j)center.addScaledVector(axis((j-0.5)/rows,start,curve,seed),1/rows)
    const twist=0.21*sin(5*t+seed)+0.13*cos(9*t+seed)
    for(let k=0;k<=cols;k++){
      const side=2*k/cols-1,x=side*width,index=j*(cols+1)+k
      const curl=kind==='nest'?0.23*ripple:0.094
      const fold=x*twist-Math.abs(x)*(0.26+curl*sin(19*t+seed+side))+0.14*x*side
      p.setXYZ(index,length*(x+center.x),length*(center.y+fold*cos(angle)),length*(center.z-fold*sin(angle)))
      uv.setXY(index,k/cols,t)
    }
  }
  if(vine){
    const node=4*(cols+1)+cols/2
    g.translate(-p.getX(node),-p.getY(node),-p.getZ(node))
  }
  return g
}

// Individual pinnae have their own hinge, unequal tips and droop.
// The centre strip and all leaflets share one indexed geometry.
export const palmStations=34
export function pinnate(palm,length,start,curve,seed,droop=1,wear=0){
  const positions=[],indices=[],uv=[]
  const n=palm?palmStations:24
  function strip(a,b,v,prev=positions.length/3-2){
    const k=positions.length/3
    if(v>0)indices.push(prev,k,prev+1,prev+1,k,k+1)
    positions.push(...a.toArray(),...b.toArray())
    uv.push(0,v,1,v)
  }
  const center=new T.Vector3()
  let previousAxis=0
  for(let j=0;j<=n;j++){
    const t=j/n,pitch=start-curve*t
    if(j)center.addScaledVector(axis((j-0.5)/n,start,curve,seed),length/n)
    const mid=length*(0.006-0.004*t)
    strip(center.clone().setX(center.x-mid),center.clone().setX(center.x+mid),t,previousAxis)
    previousAxis=positions.length/3-2
    if(j<2||j===n)continue
    for(const side of [-1,1]){
      const phase=seed+17*j+side*2.7+1.7*sin(j*8.01+seed*3)
      const torn=palm&&(sin(39*phase)>0.983-0.16*wear||wear>0.4&&cos(j*0.68+seed+side)>0.91)
      if(torn)continue
      const spread=(1-wear*(0.29+0.29*sin(phase*6)))*length*(palm?0.192:0.094)*sin(PI*t)**0.61*(0.94+0.19*sin(phase))
      const half=length*((palm?0.427:0.51)+0.085*sin(phase*3.1))/n
      const fall=palm?wear*(0.41+0.29*cos(phase*3))+droop*(0.75+0.39*sin(phase*4)):0.13+0.32*cos(phase)
      const sweep=wear*0.36*sin(phase*4)+(palm?0.28:0.24+0.6*t**6)+0.18*cos(phase*7)
      const root=0.31*side*half+0.46*half*sin(phase)
      const rows=wear>0?5:palm?3:2
      for(let k=0;k<=rows;k++){
        const s=k/rows
        const edge=sign=>{
          const offset=sign*half*(1-(palm?0.48:0.27)*s*s)
          const dz=wear*0.22*spread*s*s*sin(phase+5*s)+(root+offset)*(1-0.18*s)+sweep*s*spread+0.21*half*sin(PI*s+phase)
          const drop=(fall*s*s+wear*0.17*sin(phase+s*5)*s)*spread+offset*s*0.63*cos(phase)
          return new T.Vector3(center.x+side*spread*s*(1-0.32*fall*s),
            center.y+dz*sin(pitch)-drop,center.z+dz*cos(pitch)+0.17*drop)
        }
        strip(edge(side),edge(-side),s)
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(indices)
  return g
}
