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

export function pendant(type){
  return grid(14,11,(i,j)=>{
    const a=i*tau/14,t=j/11
    const r=(.025+.65*t**.68+.88*t**4)*(1+.2*sin(5*a+type)+.14*cos(3*a+t*3))
    return [r*sin(a)+.21*sin(t*4+type),t,r*cos(a),i/25,t,1.35-.8*t]
  })
}
