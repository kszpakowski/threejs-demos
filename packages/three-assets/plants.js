import {variation} from './variation.js'
import {fruit,bananas,fiddleheads,tube} from './organs.js'
import {leafLight} from './leafLight.js'
import {bladeGeometry,pinnate,palmStations,axis as frondAxis} from './fronds.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import * as T from 'three'
import {maps} from './maps.js'

const {sin,cos,PI}=Math
const vec=(x,y,z)=>new T.Vector3(x,y,z)
const both=T.DoubleSide

export function mesh(group,g,color,props={}){
  const m=new T.Mesh(g,new T.MeshStandardMaterial({color,...props}))
  if(props.alphaTest)leafLight(m.material)
  group.add(m)
  return m
}

function rod(group,a,b,r,color,end=r*0.68,sides=5,props={}){
  const delta=b.clone().sub(a)
  // Extend into adjacent joints to hide the open ends of tapered segments.
  const overlap=Math.min(delta.length()*0.16,r*0.82)
  const woody=!!props.map,petiole=color===0x82923d||color===0x94a554
  const root=a.y===0
  const span=delta.length(),direction=delta.clone().normalize()
  const rows=woody?6:petiole?9:4
  const rings=woody?Math.max(sides,8):Math.max(sides,6)
  const points=[]
  for(let i=0;i<=rows;i++){
    const t=i/rows,envelope=sin(PI*t)
    const q=a.clone().lerp(b,t)
    if(i===rows&&!petiole)q.addScaledVector(direction,overlap)
    if(!i&&!root)q.addScaledVector(direction,-overlap)
    const sway=envelope*span
    q.x+=sway*(woody?0.068:0.036)*sin(13*b.x+7*b.z+4*t)
    q.z+=sway*(woody?0.045:0.034)*cos(3*b.x+3*t)
    if(petiole)q.y+=sway*0.166
    if(woody)q.y+=sway*(0.058*cos(13*b.z)+0.031*sin(9*t))
    points.push(q)
  }
  const path=new T.CatmullRomCurve3(points)
  const g=new T.TubeGeometry(path,rows,1,rings,false)
  const {position:p,uv,normal}=g.attributes
  for(let j=0;j<=rows;j++){
    const t=j/rows,center=path.getPointAt(t)
    for(let i=0;i<=rings;i++){
      const k=j*(rings+1)+i
      const scale=(petiole?1-0.92*t**11:1)*(r+(end-r)*t)*(1+(woody?0.15:0.22)*Math.exp(-15*t)+0.04*sin(PI*6*i/rings+4*t))
      const q=vec(0,0,0).fromBufferAttribute(normal,k).multiplyScalar(scale).add(center)
      p.setXYZ(k,q.x,Math.max(0,root&&!j?0:q.y),q.z)
      uv.setXY(k,i/rings,t)
    }
  }
  const m=mesh(group,g,color,props)
  return m
}

function shaft(group,{height,bend=0,fibres,seed,coconuts},palm){
  const surface=maps(palm?'shaft':'sheath')
  if(palm){
    if(!coconuts)for(let i=0;i<23;i++){
      const a=i*2.4,h=0.69+0.31*cos(i*23),r=0.36+0.12*sin(i*15)
      rod(group,vec(r*sin(a),0,r*cos(a)),vec(0.055*sin(a)+bend*(h/height)**2,h,0.055*cos(a)),0.017,i%5?0x624732:0x9a5432,0.032,4)
    }
  }else{
    for(let i=0;i<9;i++){
      const sheath=new T.PlaneGeometry(1,1,4,9)
      const {position:p,uv}=sheath.attributes
      for(let j=0;j<p.count;j++){
        const t=uv.getY(j),u=2*uv.getX(j)-1
        const a=i*2.4+u*(0.61-0.44*t)+0.21*t
        const r=0.15-0.037*t+0.062*t**6+0.009*sin(18*t+i)+0.012*u*u+0.062*(1-t)*u*u+0.085*(1-t)**5*(0.57+0.42*sin(i*7))
        p.setXYZ(j,r*sin(a),height*((0.063+0.059*sin(i*7.33))*(1-t)+t*(0.74+0.19*cos(i*17)+0.048*sin(5*u+i)+0.021*cos(11*u-i)))+(0.04*u*sin(i)+0.055*u*u)*(1-t),r*cos(a))
      }
      sheath.computeVertexNormals()
      mesh(group,sheath,i%3?0xc8be7c:0xa26641,{...surface,side:both})
    }
  }
  const scars=Math.max(9,Math.round(height*5))
  const g=new T.CylinderGeometry(1,1,1,18,palm?scars*3:14,true)
  if(palm){
    const heart=mesh(group,new T.SphereGeometry(1,13,9),0x8c753a,surface)
    heart.position.set(bend*(1-0.085/height)**2,height-0.085,0)
    heart.scale.set(0.152,0.208,0.152)
    // Overlapping leaf sheaths hide the circular end of the shaft.
    for(let i=0;i<13;i++){
      const sheath=new T.PlaneGeometry(1,1,4,3)
      const {position,uv}=sheath.attributes
      const angle=i*2.39996
      for(let j=0;j<position.count;j++){
        const u=uv.getX(j)*2-1,t=uv.getY(j)
        const a=angle+u*(0.91-0.64*t)+0.4*t
        const y=height-0.24+t*(0.37+0.068*sin(11*i)-0.07*u*u)
        const r=0.128+0.066*sin(PI*t)+0.023*t-0.033*u*u
        position.setXYZ(j,bend*(y/height)**2+r*sin(a),y,r*cos(a))
      }
      sheath.computeVertexNormals()
      mesh(group,sheath,i%3?0xb5ab56:0xb9844d,{...surface,side:both})
    }
    heart.rotation.z=-Math.atan2(2*bend,height)
    // Remnants of old leaf bases. Each lip emerges from the bent shaft
    // and curls outwards. Keep the two edges buried in the trunk.
    const scales=Math.round(36*fibres)
    for(let i=0;i<scales;i++){
      const lip=new T.PlaneGeometry(1,1,4,2)
      const {position,uv}=lip.attributes
      const level=0.99-(i+0.3)*Math.min(0.019,0.096/height)
      const yaw=i*2.39996+0.35*variation(seed,i,21)
      for(let j=0;j<position.count;j++){
        const side=uv.getX(j)*2-1,t=uv.getY(j)
        const a=yaw+side*(1.18-0.36*t)
        const y=level*height-0.14*(1-t)-0.073*side*side+0.013*sin(j+i)
        const h=y/height
        const radius=0.124+0.044*h**9+(0.017+0.057*t*t)*(1-side*side)
        position.setXYZ(j,bend*h*h+radius*sin(a),y,radius*cos(a))
      }
      lip.computeVertexNormals()
      mesh(group,lip,i%4?0xbb8850:0x916a45,{...surface,side:both})
    }
    // Dead sheath margins and tapering fibres cluster below the crown.
    for(let i=0;i<Math.round(75*fibres);i++){
      const a=i*2.4,t=1-0.011-Math.min(0.36,1.7/height)*variation(seed,i,15)**2
      const center=vec(bend*t*t,height*t,0)
      const point=(r,y)=>center.clone().add(vec(r*sin(a),y,r*cos(a)))
      const path=new T.QuadraticBezierCurve3(point(0.07,0.01),point(0.21,0.07),point(0.16+0.11*variation(seed,i,16),-0.04-0.31*variation(seed,i,17)))
      mesh(group,tube(path,0.005,0.0004,4,3),i%3?0x80552f:0xb18457)
    }
  }
  const p=g.attributes.position
  for(let i=0;i<p.count;i++){
    const t=p.getY(i)+0.5
    if(palm)g.attributes.uv.setY(i,t*Math.max(1,Math.round(height/1.26)))
    const rim=Math.floor(i/19)%3===1
    const radius=palm?0.139+0.149*(1-t)**8+0.044*t**9+(rim?0.011:0):0.14-0.049*t
    p.setXYZ(i,radius*p.getX(i)+bend*t*t,height*t+(palm?0.016*sin(3*Math.atan2(p.getX(i),p.getZ(i))+17*t)*sin(PI*t):0),radius*p.getZ(i))
  }
  g.computeVertexNormals()
  mesh(group,g,palm?0xb5b09a:0xb1b671,{side:both,...surface})
}

function bracts(group,base,length,count,{arch,blooms,seed}){
  const tip=base.clone().add(vec(arch,0.024,0.23).multiplyScalar(length))
  const path=new T.CubicBezierCurve3(base,base.clone().add(vec(0.02,0.38,0).multiplyScalar(length)),tip.clone().add(vec(0,0.29,0).multiplyScalar(length)),tip)
  // Overlap the last straight ring and fade to the red hanging axis.
  const neck=tube(path,length*0.024,length*0.01,18,10)
  const {position,uv}=neck.attributes
  const colors=new T.BufferAttribute(new Float32Array(3*position.count),3)
  for(let k=0;k<position.count;k++){
    const t=uv.getX(k)
    const shade=new T.Color(0x71863e).lerp(new T.Color(0xb82f21),T.MathUtils.smoothstep(t,0.74,1))
    colors.setXYZ(k,shade.r,shade.g,shade.b)
    if(!t)position.setY(k,position.getY(k)-0.011*length)
  }
  neck.setAttribute('color',colors)
  mesh(group,neck,0xffffff,{vertexColors:true})
  let anchor=tip
  const surface=maps('bract')
  for(let i=0;i<count;i++){
    const side=i%2?1:-1,t=i/count
    const g=new T.CylinderGeometry(0.0004,0.029,1,10,12,true)
    const p=g.attributes.position
    for(let j=0;j<p.count;j++){
      const v=p.getY(j)+0.5
      p.setXYZ(j,side*(0.195*v+p.getX(j)*0.33),0.027*v+0.024*sin(PI*v)-0.012*sin(PI*2*v)+1.27*p.getX(j)*(0.55+1.21*sin(PI*v)),p.getZ(j)*(0.56+1.39*sin(PI*v)))
    }
    g.computeVertexNormals()
    const m=mesh(group,g,0xffffff,{...surface,side:both,roughness:0.51})
    m.position.copy(tip).add(vec(-0.013*side,-0.04-t*0.63,0.009*sin(i)).multiplyScalar(length))
    mesh(group,tube(new T.LineCurve3(anchor,m.position),length*0.01,length*0.01,1),0xb82f21)
    anchor=m.position
    if(i===count-1)m.rotation.z=-side*1.36
    m.scale.setScalar(length*(1-0.57*t*t))
    m.rotation.y=-0.3+0.24*sin(i+variation(seed,i,18))
    m.updateMatrix()
    for(let j=i;j<blooms;j+=count){
      const offset=0.019*(Math.floor(j/count)-0.5)
      const at=(x,y)=>vec(side*x,y,offset).applyMatrix4(m.matrix)
      const petal=new T.QuadraticBezierCurve3(at(0.106,0.056),at(0.167,0.026),at(0.174+variation(seed,j,19)*0.024,-0.013-offset))
      mesh(group,tube(petal,0.009*m.scale.x,0.003*m.scale.x,6,5),0xffda49)
    }
  }
}

export function plant(group,id,config){
  const {height=0,bend=0,length,count,spread,color,flowers,seed:key,windows}=config
  const palm=id==='palm',banana=id==='broad',claw=id==='heliconia'
  const vine=id==='heart'||id==='monstera'
  const kind=claw?'broad':id
  const surface=maps(palm?'pinna':id==='fern'?'leaflet':claw?'heliconia':kind,windows)
  const dry=palm?maps('dry'):null
  const alternate=id==='monstera'?maps('monsteraB',windows):banana?maps('torn'):surface
  const rosette=id==='nest'||id==='fern'
  if(rosette){
    const nest=id==='nest'
    const husk={...maps('bark'),side:both}
    const clump=new T.SphereGeometry(1,12,6)
    const p=clump.attributes.position
    for(let i=0;i<p.count;i++){
      const a=Math.atan2(p.getX(i),p.getZ(i)),h=(p.getY(i)+1)/2
      const r=length*(nest?0.121:0.081)*(1+0.17*sin(5*a+3*h))
      p.setXYZ(i,r*p.getX(i),length*h*(nest?0.12:0.047),r*p.getZ(i))
    }
    clump.computeVertexNormals()
    mesh(group,clump,0x483022,husk)
    const fibers=nest?39:19
    for(let i=0;i<fibers;i++){
      const g=new T.PlaneGeometry(1,1,1,4)
      const {position,uv}=g.attributes
      for(let j=0;j<position.count;j++){
        const t=uv.getY(j)
        const x=(uv.getX(j)-0.5)*(1-t**2)*0.024+0.008*sin(t*6+i)
        const y=0.022+0.032*sin(t*PI)+t*(0.024+0.022*cos(i*7))
        const z=0.036+t*(0.084+0.024*cos(i*3))
        position.setXYZ(j,x*length,y*length*(nest?2:0.67),z*length)
      }
      g.computeVertexNormals()
      const fiber=mesh(group,g,i%3?0x765030:0x95814b,husk)
      fiber.rotation.y=i*2.39996
    }
  }
  if(palm||banana)shaft(group,config,palm)
  const origin=vec(bend,height,0)
  if(palm)fruit(group,mesh,origin,config)
  if(banana)bananas(group,mesh,origin,config)
  if(id==='fern')fiddleheads(group,mesh,config)
  let last=vec(0,0,0)
  if(claw){
    origin.y=length*1.13
    mesh(group,tube(new T.LineCurve3(last,origin),0.029*length,0.024*length,1,10),0x71863e)
    bracts(group,origin,length,flowers,config)
  }
  for(let i=0;i<count;i++){
    const a=i/(count-1),seed=i*73.42+variation(key,i,0)*5
    const yaw=0.21*(variation(key,i,1)-0.5)+(id==='fern'?i*2.39+0.47*sin(i*1.35):claw?(i%2?2.16:-1.27)+0.23*sin(seed):
      vine?i*2.06+0.53*sin(i*1.13):i*2.39996+0.23*sin(seed))
    const base=origin.clone()
    const size=length*(0.6+0.39*sin(2.54*a)+0.136*sin(seed))
    const tint=new T.Color(color).multiplyScalar(1.6-0.69*a+0.26*cos(37*i))
    let start=1.46-spread*a*0.97,curve=0.36+a*1.06
    if(palm){
      base.y-=Math.min(0.32,height*0.12)*a
      base.x=bend*(base.y/height)**2
      start=1.54-1.8*a*spread+0.17*sin(seed)
      curve=0.18+1.25*sin(2.6*a)
      if(a>0.88)curve+=0.21+0.28*variation(key,i,27)
      const root=base.clone()
      const reach=Math.min(size*0.15,0.37)
      base.add(vec(sin(yaw)*cos(start),sin(start),cos(yaw)*cos(start)).multiplyScalar(reach))
      // Continue the round petiole along the first six leaf stations.
      // Use the blade's own centreline to prevent a visible cut at the join.
      const path=[root,root.clone().lerp(base,0.48).add(vec(0,0.027,0)),base]
      const axis=vec(0,1,0)
      let tip=base
      for(let j=1;j<=6;j++){
        tip=tip.clone().addScaledVector(frondAxis((j-0.5)/palmStations,start,curve,seed).applyAxisAngle(axis,yaw),size/palmStations)
        if(j%2===0)path.push(tip)
      }
      const rachis=tube(new T.CatmullRomCurve3(path),0.048,0.003,10,5)
      mesh(group,rachis,a>0.88?0x926936:0x798339)
      if(a>0.88)tint.lerp(new T.Color(0xac733b),0.84)
    }else if(vine){
      base.set(length*0.045*sin(i*0.83),length*(0.52+(id==='heart'?config.internode:0.146)*i),length*0.045*cos(i*0.83))
      rod(group,last,base,length*0.022,0x546a2c,length*0.022)
      if(i%2===0){
        const roots=id==='heart'?config.rootlets:Number(config.aerial>0)
        for(let j=0;j<roots;j++){
          const drop=id==='monstera'?Math.min(base.y/length,config.aerial*(1+0.35*sin(seed))):0.11+0.043*sin(j*8+i)
          const root=base.clone().add(vec((roots===1?0.15:0.068)*cos(seed+j),-drop,0.063*sin(seed+j)).multiplyScalar(length))
          const control=base.clone().lerp(root,0.55)
          control.x+=length*0.045*sin(j*13+seed)
          control.z+=length*0.039*cos(j*19+seed)
          mesh(group,tube(new T.QuadraticBezierCurve3(base,control,root),length*0.009,length*0.002,5,4),0x985e33)
        }
      }
      last=base.clone()
      const reach=0.37+0.16*cos(i*2.84)
      base.add(vec(reach*sin(yaw)*spread,0.25+0.17*cos(seed),reach*cos(yaw)*spread).multiplyScalar(length))
      if(id==='monstera'){
        const collar=last.clone().lerp(base,0.28)
        collar.y+=last.distanceTo(base)*0.13
        rod(group,last,collar,length*0.036,0x718239,length*0.014,8)
      }
      rod(group,last,base,length*(id==='heart'?0.014:0.019),0x82923d)
      start=-0.48-0.24*sin(seed)
      curve=0.96
    }else if(banana||claw){
      base.y-=a*height*0.16+(claw?a*length*0.76:0)
      base.x=height?bend*(base.y/height)**2:0
      const attach=base.clone()
      start=Math.min(claw?1.13:1.51,1.51-1.23*a*spread)
      curve=0.25+1.32*a
      base.add(vec(sin(yaw)*cos(start),sin(start),cos(yaw)*cos(start)).multiplyScalar(length*0.31))
      // Continue the petiole beneath the first few millimetres of lamina.
      const under=base.clone().add(vec(sin(yaw)*cos(start),sin(start),cos(yaw)*cos(start)).multiplyScalar(0.012*size))
      if(claw){
        // Keep the entire root ring inside the stem, then sweep outwards.
        const joint=attach.clone().lerp(under,0.51)
        joint.y+=length*0.043
        mesh(group,tube(new T.QuadraticBezierCurve3(attach,joint,under),length*0.017,length*0.006,9,7),0x94a554)
      }else rod(group,attach,under,length*0.017,0x94a554)
    }else{
      start=Math.max(0.58,start+0.27*sin(seed))
      curve+=0.19*cos(i*9.3)+0.14
      base.set(length*0.062*sin(i),length*0.026,length*0.041*cos(i*2))
      if(id==='nest'){
        base.set(0.065*length*sin(yaw),length*0.075,0.065*length*cos(yaw))
        start=Math.min(1.7,Math.max(0.48,1.67-1.08*a*spread+0.13*cos(i*17)+config.cup-1))
      }
    }
    const g=palm||id==='fern'?pinnate(palm,size,start,curve,seed,config.droop,palm&&a>0.88?config.dry:0):bladeGeometry(kind,size,start,curve,seed,config.ripple)
    // Keep tips above the substrate even at extreme spread settings.
    const pos=g.attributes.position
    for(let j=0;j<pos.count;j++){
      const bottom=-base.y+0.003
      // In the leaf frame +Z points away from the straight stem.
      // Keep every triangle in the outward half-space at any spread.
      if(claw)pos.setZ(j,Math.max(pos.getZ(j),0.034*length-length*0.31*cos(start)))
      if(pos.getY(j)<bottom)pos.setY(j,bottom)
    }
    g.computeVertexNormals()
    const leaf=mesh(group,g,tint,{side:both,...(palm&&a>0.88?dry:(banana?a<0.44:i%3)?surface:alternate),alphaTest:0.43,roughness:vine?0.5:0.65})
    leaf.rotation.y=yaw
    leaf.position.copy(base)
  }
}

export function ceiba(group,{height,radius,bend,color,count,seed:key,buttress,flutes=5,crown:reachScale}){
  const tree=Boolean(count),phase=variation(key,1,4)*2*PI
  const bark={...maps('bark'),side:both}
  const tint=tree?0x95816e:color
  const sides=tree?80:112,rows=tree?22:30
  const g=new T.CylinderGeometry(1,1,1,sides,rows,true)
  const p=g.attributes.position
  // Five unequal fins flare out from the shaft, with more rings near ground.
  for(let i=0;i<p.count;i++){
    const t=(p.getY(i)+0.5)**2
    const a=Math.atan2(p.getX(i),p.getZ(i))
    const ridge=(0.5+0.5*cos(flutes*a+phase+0.94*sin(2*a)+0.48*cos(3*a)+0.7*t+0.44*sin(16*t+3*a)))**(tree?6.3:10)
    const rib=buttress*ridge*(2.84+0.9*cos(3*a))*Math.max(0,1-t*(tree?2.15:1.13))**(tree?2.5:3.1)
    const r=radius*(1-0.39*t+rib+0.08*sin(4*a+5*t)+0.026*sin(14*a+13*t))
    p.setXYZ(i,r*p.getX(i)+bend*radius*sin(t*4),t*height,r*p.getZ(i))

  }
  // Measure each deformed ring and longitudinal column in metres.
  // Keep the seam on a whole tile and preserve the root-wall texel density.
  const uv=g.attributes.uv,step=sides+1
  const a=vec(),b=vec()
  const distance=(i,j)=>a.fromBufferAttribute(p,i).distanceTo(b.fromBufferAttribute(p,j))
  const tile=tree?2.45:0.9
  // One common U layout avoids sliding across several tiles from one
  // row to the next where the buttresses flare. Weight by arc length.
  const widths=new Float32Array(step)
  for(let row=0;row<=rows;row++){
    for(let j=1;j<=sides;j++){
      const k=row*step+j
      widths[j]+=distance(k,k-1)/(rows+1)
    }
  }
  const perimeter=widths.reduce((sum,w)=>sum+w,0)
  const repeats=Math.max(1,Math.round(perimeter/tile))
  for(let row=0;row<=rows;row++){
    let u=0
    for(let j=0;j<=sides;j++){
      const k=row*step+j
      u+=widths[j]/perimeter
      uv.setXY(k,u*repeats,row?uv.getY(k-step)-distance(k,k-step)/tile:0)
    }
  }
  g.computeVertexNormals()
  // Damp discoloration and irregular lichen follow the same local field
  // on the flutes and the smaller roots, including at the junctions.
  function weather(geometry){
    const p=geometry.attributes.position,col=new T.Color(tint)
    const rgb=new T.BufferAttribute(new Float32Array(3*p.count),3)
    for(let i=0;i<p.count;i++){
      const x=p.getX(i)/radius,y=p.getY(i)/radius,z=p.getZ(i)/radius
      const mottling=sin(9*x+2*z+cos(6*y))+cos(8*z+3*y)+.46*sin(31*y+16*x)
      const moss=T.MathUtils.smoothstep(mottling-.26*y,.18,1.42)
      const light=.84+.19*mottling+.29*T.MathUtils.smoothstep(y,0,1.87)
      rgb.setXYZ(i,col.r*light*(1-.28*moss),col.g*light*(1+.58*moss),col.b*light*(1+.17*moss))
    }
    geometry.setAttribute('color',rgb)
  }
  if(!tree)weather(g)
  mesh(group,g,tint,bark)
  // Short secondary buttresses follow the flared ridges into the ground.
  for(let i=0;i<flutes;i++){
    let a=(2*PI*i-phase)/flutes
    for(let k=0;k<4;k++)a=(2*PI*i-phase-0.94*sin(2*a)-0.48*cos(3*a))/flutes
    const reach=buttress*(2.92+0.76*cos(3*a))
    if(!tree){
      // A broad root spine sinks into the soil and splits before its tip.
      const offset=1.6*variation(key,i,7)-.8
      const at=(d,h,w)=>vec(radius*(d*sin(a)+w*cos(a)+bend*sin(4*h)),height*h,radius*(d*cos(a)-w*sin(a)))
      const curve=new T.CatmullRomCurve3([at(.24,.54,0),at(.73,.32,.11),at(1+.36*reach,.108,-.07),
        at(.79+.69*reach,.049,.65*offset+.14),at(.91+reach,.018,offset*1.32),at(1.35+reach,0,offset*1.6+.24)])
      const root=tube(curve,radius*.39,.105*radius,23,9)
      const ground=g=>{
        const p=g.attributes.position
        for(let j=0;j<p.count;j++){
          const t=g.attributes.uv.getX(j)
          p.setY(j,Math.max(0,p.getY(j)-radius*.16*t**8))
          const ripple=1+.022*sin(t*24+i)+.017*cos(t*41-i)
          p.setX(j,p.getX(j)*ripple)
          g.attributes.uv.setXY(j,g.attributes.uv.getY(j),t*2.7)
        }
        g.computeVertexNormals()
        weather(g)
        mesh(group,g,tint,bark)
      }
      ground(root)
      const fork=new T.CatmullRomCurve3([curve.getPointAt(.48),at(.58+.73*reach,.049,offset*.58-.38),
        at(.86+.84*reach,.021,offset*.84-.92),at(.99+reach,0,offset-1.42)])
      ground(tube(fork,radius*.31,radius*.076,13,7))
      continue
    }
    const root=new T.CylinderGeometry(0.07,0.24,1,9,9,true)
    const pos=root.attributes.position
    for(let j=0;j<pos.count;j++){
      const t=pos.getY(j)+0.5
      const z=reach*(1-t)**2+0.46*t
      const level=t*(tree?0.25:0.62)
      const shift=bend*sin(4*level)
      pos.setXYZ(j,radius*(pos.getX(j)+0.48*cos(i*9)*(1-t)+0.22*sin(9*t+i)*sin(PI*t)+shift*cos(a)),height*level,radius*(z+pos.getZ(j)+shift*sin(a)))
    }
    root.computeVertexNormals()
    mesh(group,root,tint,bark).rotation.y=a
  }
  if(!tree){
    const cut=maps('cut')
    // Reuse the two deformed border loops, with UVs in the cut plane.
    for(const top of [true,false]){
      const disk=new T.CircleGeometry(1,sides)
      const {position,uv}=disk.attributes
      const shift=top?bend*radius*sin(4):0
      position.setXYZ(0,shift,top?height:0,0)
      for(let i=0;i<=sides;i++){
        const k=(top?0:rows*step)+i
        position.setXYZ(i+1,p.getX(k),p.getY(k),p.getZ(k))
        uv.setXY(i+1,0.5+0.62*(p.getX(k)-shift)/radius,0.5+0.62*p.getZ(k)/radius)
      }
      disk.computeVertexNormals()
      mesh(group,disk,0xe0c49f,{...cut,side:both})
    }
    return
  }
  const canopy=maps('sprig')
  const leaf=maps('leaflet')
  for(let i=0;i<count;i++){
    const yaw=i*2.4+0.32*sin(i*51+phase),t=i/count
    const h=0.56+0.41*t
    const start=vec(bend*radius*sin(4*h),height*h,0)
    const reach=height*reachScale*(0.61-0.31*t+0.069*sin(i*14))
    const joint=start.clone().add(vec(sin(yaw)*reach*0.53,height*(0.21-0.11*t+0.037*sin(i)),cos(yaw)*reach*0.53))
    rod(group,start,joint,radius*0.56,tint,radius*0.28,7,bark)
    for(const side of [-1,1]){
      const angle=yaw+side*(0.53+0.23*cos(i*3+side))
      const tip=joint.clone().add(vec(sin(angle)*reach*0.5,height*(0.29-0.19*t+0.043*sin(i*4+side)),cos(angle)*reach*0.5))
      rod(group,joint,tip,radius*0.3,tint,radius*0.057,5,bark)
      const fork=tip.clone().add(vec(0.12*side*cos(yaw),0.065,-0.12*side*sin(yaw)).multiplyScalar(height))
      rod(group,joint.clone().lerp(tip,0.69),fork,radius*0.11,tint,radius*0.035,4,bark)
      const twig=tip.clone().add(vec(0.13*sin(angle),0.042,0.13*cos(angle)).multiplyScalar(height))
      rod(group,tip,twig,radius*0.068,tint,radius*0.017,4,bark)
      const shade=new T.Color(color).multiplyScalar(0.82+t*0.66+0.18*cos(i*24+side))
      // Seven separate lanceolate leaflets around the last visible node.
      for(let j=0;j<7;j++){
        const a=angle+(j-3)*0.76
        const reach=Math.min(0.31,height*0.017)*(1+0.26*cos(j*2.31+i))
        const g=new T.PlaneGeometry(1,1,2,3)
        const {position:p,uv}=g.attributes
        for(let k=0;k<p.count;k++){
          const t=uv.getY(k),u=uv.getX(k)*2-1
          p.setXYZ(k,reach*0.146*u*(0.06+sin(PI*t)),reach*(t*(0.42+0.24*cos(a))-0.46*t*t-0.043*u*u),reach*t)
        }
        g.computeVertexNormals()
        const m=mesh(group,g,shade,{...leaf,side:both,alphaTest:0.38,roughness:0.59})
        m.position.copy(twig)
        m.rotation.y=a
      }
      for(let j=0;j<8;j++){
        const seed=i*17+j*2.4+side+variation(key,9*i+j,side+28)*2
        const base=j===3||j===7?twig:j%3===0?fork:j%3===1?tip:joint.clone().lerp(tip,j===2?0.27:0.68)
        const extent=height*(0.338+0.082*sin(seed*7))
        const card=new T.PlaneGeometry(extent,extent*(0.75+0.23*cos(seed*23)),3,2)
        const p=card.attributes.position
        for(let k=0;k<p.count;k++){
          const x=p.getX(k)/extent,y=p.getY(k)/extent
          p.setZ(k,extent*(0.016-0.46*(x*x+y*y)+0.035*sin(k+seed)))
        }
        card.computeVertexNormals()
        const crown=mesh(group,card,shade.clone().multiplyScalar(0.93+0.24*cos(seed)),
          {side:both,...canopy,alphaTest:0.36,roughness:0.68})
        // Centre one spray directly on each fork. Offset the others
        // within its radius so their twigs overlap the main spray.
        crown.position.copy(base)
        if(j>=4)crown.position.add(vec(0.081*sin(seed),0.049*cos(4*seed),0.092*cos(seed)).multiplyScalar(height))
        crown.rotation.set(-1.28+0.64*sin(seed*5),seed,0.45*cos(seed),'YXZ')
      }
    }
  }
}

// Bake local transforms and tint into vertex colours. Only static surfaces
// with identical PBR inputs are batched. The butterfly keeps its hinges.
export function batchPlant(group){
  const batches=new Map()
  for(const part of group.children){
    const m=part.material
    const key=[m.map?.uuid,m.roughness,m.side,m.alphaTest].join('/')
    if(!batches.has(key))batches.set(key,[])
    batches.get(key).push(part)
  }
  for(const parts of batches.values()){
    if(parts.length<2)continue
    const material=parts[0].material
    const geometries=parts.map(part=>{
      const g=part.geometry
      part.updateMatrix()
      g.applyMatrix4(part.matrix)
      const n=g.attributes.position.count
      if(!g.attributes.color){
        const c=new T.BufferAttribute(new Float32Array(3*n),3)
        for(let i=0;i<n;i++){
          const tint=part.material.color
          const v=g.attributes.uv.getY(i)
          const light=material.alphaTest?0.57+0.46*Math.sqrt(v):0.94+0.06*cos(18*v)
          c.setXYZ(i,tint.r*light,tint.g*light,tint.b*light)
        }
        g.setAttribute('color',c)
      }
      group.remove(part)
      if(part.material!==material)part.material.dispose()
      return g
    })
    material.color.set(0xffffff)
    material.vertexColors=true
    group.add(new T.Mesh(mergeGeometries(geometries),material))
    geometries.forEach(g=>g.dispose())
  }
}
