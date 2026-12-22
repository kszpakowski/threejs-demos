import * as T from 'three'

// Each pinna has its own swept outline and drooping tip. UVs run along
// individual pinnae so the leaf shader draws a midrib down each one.
export function palmFrond(){
  const vertices=[], uv=[], faces=[]
  function point(x,y,z,u,v){
    vertices.push(x,y,z)
    uv.push(u,v)
  }
  for(let i=0;i<=36;i++){
    const t=i/36, w=0.009*(1-t)+0.001
    for(const side of [-1,1]) point(side*w,0.87*t-1.16*t*t,t,0.5+side*0.015,t)
    if(i){
      const a=i*2
      faces.push(a-2,a-1,a,a,a-1,a+1)
    }
  }
  for(const s of [-1,1])for(let i=0;i<54;i++){
    const t=0.088+(i+(s+1)*0.18+0.25*Math.sin(i*37+s))/59.8
    const width=Math.sin(Math.PI*t)**0.8*(0.128+0.023*Math.cos(i*47+s))
    const droop=0.83+0.19*Math.sin(i*1.73+s)
    const base=vertices.length/3
    for(let k=0;k<=3;k++){
      const v=k/3
      for(const edge of [-1,0,1]){
        const spread=edge*(0.0065+0.0016*Math.sin(i*8+s))*(1-v**4)
        const height=0.87*t-1.16*t*t-width*v*(0.51+0.81*v)*droop
        point(s*(width*v-spread*0.42),height-Math.abs(spread)*0.35+spread*(0.5-1.4*t),
          t+spread+width*v*(0.64+0.83*t),0.5+edge*0.5,v)
      }
      if(k) for(let j=0;j<2;j++){
        const a=base+3*k+j
        faces.push(a-3,a-2,a,a,a-2,a+1)
      }
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(faces)
  geo.computeVertexNormals()
  return geo
}

// A soft fold along the midrib and irregular lateral curl catch grazing light.
export function broadBlade(){
  const geo=new T.PlaneGeometry(1,1,4,8)
  const {position,uv}=geo.attributes
  for(let i=0;i<position.count;i++){
    const t=uv.getY(i),u=uv.getX(i)*2-1
    const width=Math.sin(Math.PI*t)**0.78*(0.255-0.09*t)
    const x=u*width*(1+0.07*Math.sin(16*t+u))
    const fold=0.36*Math.abs(x)+0.13*x*Math.cos(21*t)
    position.setXYZ(i,x+0.025*t*t,0.87*t-1.16*t*t-fold,t+0.15*Math.abs(x))
  }
  geo.computeVertexNormals()
  return geo
}

export function frondGeometry() {
  const geometry = new T.PlaneGeometry(1, 1, 2, 6)
  const { position, uv } = geometry.attributes
  for (let i = 0; i < position.count; i++) {
    const t = uv.getY(i)
    const side = uv.getX(i)*2-1
    const width = 0.18 * Math.sin(Math.PI * t) ** 0.65
    position.setXYZ(i, side*width, 1.55*t - 1.25*t*t - Math.abs(side)*width*0.34, t*t*0.45+t*0.45)
  }
  geometry.computeVertexNormals()
  return geometry
}

