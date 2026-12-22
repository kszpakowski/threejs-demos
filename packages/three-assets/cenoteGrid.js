import * as T from 'three'
const {sin,cos}=Math,tau=Math.PI*2

export function grid(w,h,point,skip=()=>false){
  const pos=[],uv=[],indices=[],colors=[]
  for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
    const [x,y,z,u,s,c=1]=point(i,j)
    pos.push(x,y,z)
    uv.push(u,s)
    colors.push(c,c,c)
    if(i===w||j===h||skip(i,j))continue
    const a=j*(w+1)+i,b=a+w+1
    indices.push(a,b,a+1,b,b+1,a+1)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

export function weldRings(g,sides,rings=Infinity){
  const n=g.attributes.normal
  for(let i=0;i<Math.min(n.count,rings*(sides+1));i+=sides+1){
    const v=new T.Vector3().fromBufferAttribute(n,i).add(new T.Vector3().fromBufferAttribute(n,i+sides)).normalize()
    n.setXYZ(i,...v)
    n.setXYZ(i+sides,...v)
  }
}

export function pendant(type,scatter=false){
  const sides=scatter?14:56,rows=scatter?11:38
  const g=grid(sides,rows,(i,j)=>{
    const a=-i*tau/sides,t=j/rows
    const flute=sin(7*a+type+1.6*t)+.64*cos(11*a-3*t)+.39*sin(22*a+t*7)
    const r=(.04+.56*t**.75+.29*t**4)*(1+.12*flute+.12*cos(3*a+t*3)+.04*sin(39*t+flute))
    const y=t+.012*sin(6*a+t*17)*sin(Math.PI*t)
    return [r*sin(a)+.075*sin(t*4+type),y,r*cos(a),i/sides,t,1.08-.32*t+.095*flute]
  })
  weldRings(g,sides)
  if(scatter)return g
  // The lobed rim is star-shaped about the growth axis. Give each cap its
  // own planar UV island and a central apex, independent of the side seam.
  const indices=Array.from(g.index.array)
  const attrs=Object.fromEntries(Object.entries(g.attributes).map(([k,a])=>[k,Array.from(a.array)]))
  for(const end of [0,1]){
    const center=attrs.position.length/3,offset=end*rows*(sides+1)
    const x=.075*sin(4*end+type)
    attrs.position.push(x,end?1.063:-.019,0)
    attrs.color.push(.86,.86,.86)
    attrs.uv.push(.5,.5)
    for(let i=0;i<sides;i++){
      const point=new T.Vector3().fromBufferAttribute(g.attributes.position,offset+i)
      attrs.position.push(...point)
      attrs.color.push(.86,.86,.86)
      attrs.uv.push(.5+(point.x-x)*.35,.5+point.z*.35)
      const a=center+1+i,b=center+1+(i+1)%sides
      indices.push(center,end?b:a,end?a:b)
    }
  }
  for(const key of ['position','color','uv'])g.setAttribute(key,new T.Float32BufferAttribute(attrs[key],key==='uv'?2:3))
  g.deleteAttribute('normal')
  g.setIndex(indices)
  g.computeVertexNormals()
  weldRings(g,sides,rows+1)
  return g
}
