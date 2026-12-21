import {ImprovedNoise} from 'three/addons/math/ImprovedNoise.js'
import {layers} from './surfaceMaps.js'
import {waterAndWildlife} from './cenoteLife.js'
import * as T from 'three'
import {origin} from './cenoteLayout.js'

export function proxy(){
  const group=new T.Group()
  group.position.set(...origin)
  const sun=new T.PointLight(0xfff5dc,100)
  sun.position.set(0,6,0)
  group.add(sun)
  function shape(geo,color,x,y,z){
    const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,side:T.DoubleSide}))
    group.add(m)
    m.position.set(x,y,z)
    return m
  }
  shape(new T.CylinderGeometry(8,9,10,32,1,true),0x72695e,0,3,0)
  const roof=shape(new T.RingGeometry(1.7,9,40),0x635b51,0,8,0)
  roof.rotation.x=Math.PI/2
  shape(new T.CylinderGeometry(.3,.15,9),0x875531,.3,4,0)
  shape(new T.CylinderGeometry(1,1.45,8),0xa66236,-5,4,0)
  shape(new T.CircleGeometry(12,48),0x196658,0,0,0).rotation.x=-Math.PI/2
  shape(new T.SphereGeometry(1),0xab9987,7,-.5,-4).scale.set(3,1.2,4)
  return group
}

const noise=new ImprovedNoise()
const {sin,cos,PI}=Math
const tau=2*PI
const v=(...p)=>new T.Vector3(...p)

function grid(w,h,point,skip=()=>false){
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

function vault(group,edge,rock){
  // The missing sector faces the submerged end of the old vault.
  const w=256,h=112
  const shell=grid(w,h,(i,j)=>{
    const a=.31+(i-128)*tau/w
    const b=Math.max(0,(j-60)/52)
    let r=8.5-6.85*b**1.25
    let y=-2+j*.117-Math.max(0,j-60)*.055
    const x=r*sin(a),z=r*cos(a)
    const n=noise.noise(x*.45,y*.63,z*.45)+.45*noise.noise(x*1.35,y*2,z*1.35)+.17*noise.noise(x*4,y*4,z*4)
    // Round the portal and break the wall into recessed beds and projecting ledges.
    const portal=Math.max(0,1-Math.abs(i-128)/14)
    y+=portal*Math.max(0,1-Math.abs(j-34)/12)*(.86*portal-.42)
    r+=.34*sin(4*y+2*n+sin(7*a))*(1-b)
    r+=n*.87+(.5*cos(5*a)+.25*sin(11*a))*(1-b)
    y+=n*(.25+b*.8)+.4*sin(4*a)*b
    return [r*sin(a),y,r*cos(a),i/w*10,j/27,.55+n*.63+.15*sin(y*4+sin(7*a))]
  },(i,j)=>i>=116&&i<140&&j<34)
  group.add(new T.Mesh(shell,rock))
  const rim=[]
  for(let j=0;j<34;j++)rim.push([116,j])
  for(let i=116;i<=140;i++)rim.push([i,34])
  for(let j=33;j>=0;j--)rim.push([140,j])
  const lip=rim.map(([i,j])=>v().fromBufferAttribute(shell.attributes.position,j*(w+1)+i))
  const last=edge.attributes.position
  const offset=v(...origin)
  // Preserve all 241 displaced vertices at the join and all 93 jamb vertices.
  const tunnel=grid(240,36,(i,j)=>{
    const t=j/36,segment=Math.min(91,Math.floor(i*92/240))
    const left=Math.ceil(segment*240/92),right=Math.ceil((segment+1)*240/92)
    const k=segment+(i-left)/(right-left),l=Math.floor(k)
    const start=lip[l].clone().lerp(lip[Math.min(92,l+1)],k-l)
    const p=v().fromBufferAttribute(last,last.count-241+i).sub(offset)
    start.lerp(p,t)
    start.y+=sin(t*PI)*(.6+.25*noise.noise(i*.09,t*6,1))
    return [...start.toArray(),i/96,j/26,.55*(1-t)**3+.009]
  })
  group.add(new T.Mesh(tunnel,rock))
  return shell.attributes
}

export function cenote(actions,edge,limestone){
  const scene=new T.Scene(),group=new T.Group(),simple=proxy()
  scene.add(simple,group)
  group.position.set(...origin)
  scene.background=new T.Color(0x102425)
  const opening=new T.Mesh(new T.CircleGeometry(7,48),new T.MeshBasicMaterial({color:0xfffee5,side:T.DoubleSide}))
  opening.rotation.x=PI/2
  opening.position.y=10.4
  scene.add(opening)
  opening.position.add(group.position)
  scene.fog=new T.FogExp2(0x415248,.022)
  const sky=new T.PointLight(0xfff8ee,53,19,1.8)
  sky.position.set(.3,6.65,-.3)
  const bounce=new T.PointLight(0xb6f8e7,26,13,1.65)
  bounce.position.set(-1,1.7,1)
  group.add(sky,bounce)
  scene.add(new T.HemisphereLight(0xffeed9,0x899f99,.52))
  let seed=712
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  function mineral(color,map=layers.gravel,roughness=.77){
    return new T.MeshStandardMaterial({color,map,bumpMap:map,bumpScale:.14,roughness,vertexColors:true,side:T.DoubleSide})
  }
  const rock=mineral(0xeee5ce,limestone)
  const {position:wall,color:tint}=vault(group,edge,rock)
  for(let i=0;i<wall.count;i++){
    const x=wall.getX(i),y=wall.getY(i),z=wall.getZ(i)
    const moss=T.MathUtils.smoothstep(noise.noise(x*.65,y*1.6,z*.65)+.16*sin(y*3),.06,.58)
    const c=Math.max(.15,tint.getX(i))*T.MathUtils.lerp(.48,1,T.MathUtils.smoothstep(y,0,.7))
    tint.setXYZ(i,c*(1-.55*moss),c*(1-.21*moss),c*(1-.73*moss))
  }
  const curtain=grid(168,96,(i,j)=>{
    const a=tau*i/168,t=j/96,y=9*t-1.42
    const flute=.13*sin(a*22+.3*y)+.06*sin(a*49+.3*y)+.035*sin(a*71+y)
    const r=.84+flute+.23*sin(5*a)+1.32*(1-t)**6+1.6*t**5+.12*sin(2*y+a)
    return [-5.92+sin(a)*r,y,cos(a)*r-.15,i/80,j/85,.77+flute*1.8]
  })
  group.add(new T.Mesh(curtain,mineral(0xffa05a,layers.bark,.29)))
  const beach=(x,z)=>.30*(x-4.3)-.033*(z+2.55)**2+.09*noise.noise(x*2,0,z*2)
    -.28*Math.max(0,4-x)**2
  group.add(new T.Mesh(grid(122,169,(i,j)=>{
    const x=-1+i*.085,z=-9+j*.085
    return [x,beach(x,z),z,x/2,z/2,T.MathUtils.smoothstep(beach(x,z),-1.24,.15)]
  }),mineral(0xfff9ef)))
  function scatter(geo,count,pose){
    const material=new T.MeshStandardMaterial({map:layers.gravel,roughness:.72})
    const m=new T.InstancedMesh(geo,material,count),o=new T.Object3D()
    for(let i=0;i<count;i++){
      const [x,y,z,w,h,d,c,tilt=0]=pose(i)
      o.position.set(x,y,z)
      o.scale.set(w,h,d)
      o.rotation.set(tilt,rand()*tau,0)
      o.updateMatrix()
      m.setMatrixAt(i,o.matrix)
      m.setColorAt(i,new T.Color(c).multiplyScalar(.55+.86*rand()))
    }
    group.add(m)
    return m
  }
  scatter(new T.IcosahedronGeometry(1,0),2100,()=>{
    const x=4.1+rand()*2.9,z=-6.8+rand()*8,r=.015+.095*rand()**3
    return [x,beach(x,z)+.01,z,r,r*.65,r*1.4,0xffe6c6]
  })
  const stone=new T.IcosahedronGeometry(1,3)
  const positions=stone.attributes.position
  for(let i=0;i<positions.count;i++){
    const p=v().fromBufferAttribute(positions,i)
    p.multiplyScalar(1+.26*noise.noise(p.x*3,p.y*3,p.z*3))
    positions.setXYZ(i,p.x,p.y,p.z)
  }
  stone.computeVertexNormals()
  scatter(stone,3,i=>[
    [-.48,.09,.04,.68,.61,.66],[.67,.04,.44,.62,.44,.57],[.27,0,-.56,.63,.54,.6]
  ][i].concat(0xfff4d6)).material.map=limestone
  const fang=new T.ConeGeometry(1,1,7,5).rotateX(PI)
  const p=fang.attributes.position
  for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+.5)
  scatter(fang,910,()=>{
    const k=(65+Math.floor(rand()*45))*257+Math.floor(rand()*256)
    const p=v().fromBufferAttribute(wall,k)
    const s=.055+.32*rand()**3
    return [p.x,p.y-s*(1+rand()*4),p.z,s,s*6+.45,s,0xd7ccb3,.07*sin(k)]
  }).material.map=limestone
  scatter(new T.IcosahedronGeometry(1,0),560,()=>{
    const a=rand()*tau,r=1.48+1.9*rand()
    return [sin(a)*r,8.1+rand()*1.7,cos(a)*r,.18,.07,.37,0x426a27,rand()]
  }).material.map=null
  // Small ledges along the foot of the wall, clear of the tunnel and beach.
  scatter(stone,140,()=>{
    const a=1.98+rand()*3.84,r=7.95+rand()*.45,s=.16+.72*rand()**3
    return [sin(a)*r,rand()*.64-.21,cos(a)*r,s,s*.66,s*1.3,0x848765]
  }).material.map=limestone
  const animate=waterAndWildlife(group,actions,rand)
  return {scene,update(time,detailed,mirror){
    group.visible=detailed
    simple.visible=!detailed
    if(detailed)animate(time,mirror)
  }}
}
