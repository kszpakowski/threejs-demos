import * as T from 'three'
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
import {grid} from './cenoteGrid.js'
import {beach} from './chamberGeometry.js'
import {noise} from './poolMaps.js'

const {sin,cos,PI,abs}=Math
const smooth=T.MathUtils.smoothstep

// Follow a contour of the actual southeast shelf, including the dry berm
// and its shallow return. Keep distant buried portions in the scene only.
function site(u,v){
  const z=-8.51+13.22*u+.38*sin(PI*v)*(1-2*u)
  let a=-4.5,b=9.38
  for(let i=0;i<13;i++){
    const mid=(a+b)*.5
    if(beach(mid,z)<0)a=mid
    else b=mid
  }
  const span=.55+.47*sin(PI*u)**.45+.16*noise(u*8,3)
  const x=b+span*(-1.16+v*(4.42+1.36*noise(u*4,2)))
  const w=z+.29*noise(v*4,u*6)
  return [x,beach(x,w),w]
}

export function shoalSection(){
  const w=48,h=128
  const top=grid(w,h,(i,j)=>{
    const [x,y,z]=site(j/h,i/w)
    return [x,y,z,.77*x+.19*y,.77*z,.53+.6*smooth(y,-.28,.27)+.14*noise(x*3,z*3)]
  })
  const edge=[]
  for(let i=0;i<w;i++)edge.push(i)
  for(let j=0;j<h;j++)edge.push(j*(w+1)+w)
  for(let i=w;i>0;i--)edge.push(h*(w+1)+i)
  for(let j=h;j>0;j--)edge.push(j*(w+1))
  const skirt=grid(edge.length,9,(i,j)=>{
    const k=edge[i%edge.length],q=top.attributes.position
    const x=q.getX(k),z=q.getZ(k),y=q.getY(k)
    const t=j/9,d=sin(PI*t)*.57
    const a=x+d*noise(x*2,t*3),b=z+d*noise(t*2,z*3)
    const level=T.MathUtils.lerp(y,-1.17,t)+d*noise(x*4+t,z*2)
    return [a,level,b,.72*(x+z),.76*level,.76-.34*t]
  })
  const base=top.clone(),p=base.attributes.position
  for(let i=0;i<p.count;i++)p.setY(i,-1.17)
  base.index.array.reverse()
  base.computeVertexNormals()
  return mergeGeometries([top,skirt,base])
}

// Pebble placement is deterministic and independent of the canopy seed.
// The scene uses the same coarse drift on top of its existing fine scatter.
export function shingle(count,place){
  let seed=341
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647
  for(let i=0;i<count;i++){
    const u=.016+.968*rnd(),v=.03+.94*rnd()**1.32
    const [x,y,z]=site(u,v)
    const r=(.028+.154*rnd()**3)*(.72+.42*smooth(noise(x,z),-.31,.4))
    const rock=[0x817873,0xc0ad95,0xb6aea7,0x6a6960,0xaaa18e,0xbdb6a4][i%6]
    const c=new T.Color(rock).multiplyScalar(.52+.49*smooth(y,-.23,.29))
    place(x,y-.16*r,z,r,r*(.34+.53*rnd()),r*(.83+.89*rnd()),rnd()*PI,.93*rnd()-.45,c)
  }
}

export function gravelDrift(){
  const stones=[]
  shingle(1650,(x,y,z,w,h,d,yaw,roll,c)=>{
    const g=new T.SphereGeometry(1,5,3)
    const p=g.attributes.position
    for(let i=0;i<p.count;i++){
      const a=p.getX(i),b=p.getZ(i),t=p.getY(i)
      const r=1+.33*noise(a+x,b+z)
      p.setXYZ(i,a*r+.13*t,t*r,b*r)
    }
    g.scale(w,h,d).rotateZ(roll).rotateY(yaw).translate(x,y,z)
    g.computeVertexNormals()
    const colors=new T.BufferAttribute(new Float32Array(p.count*3),3)
    for(let i=0;i<p.count;i++){
      const f=.85+.37*(p.getY(i)-y)/h
      colors.setXYZ(i,c.r*f,c.g*f,c.b*f)
    }
    stones.push(g.setAttribute('color',colors))
  })
  for(let j=0;j<130;j++){
    const u=(.61803398875*j+.029*sin(j*9))%1
    const v=.51+.29*sin(24*u+sin(j)*.8)+.145*cos(j*7.35)
    const [x,y,z]=site(u,v)
    const r=.084+(.26+.19*cos(18*u))*sin(j*4.06)**4
    const g=new T.SphereGeometry(1,7,4)
    const p=g.attributes.position
    for(let k=0;k<p.count;k++){
      const a=p.getX(k),b=p.getY(k),d=p.getZ(k)
      const scale=1+.44*noise(x+a*2,z+d*2)+.18*b
      p.setXYZ(k,a*scale+.23*b,b*scale,d*scale)
    }
    g.scale(r*1.32,r*(.5+.25*sin(j)),r).rotateY(j).translate(x,y-.09*r,z)
    g.computeVertexNormals()
    const colors=new T.BufferAttribute(new Float32Array(g.attributes.position.count*3),3)
    for(let i=0;i<colors.count;i++){
      const m=.32+.23*g.attributes.normal.getY(i)+.08*cos(i+j)
      colors.setXYZ(i,m,m*.91,m*.78)
    }
    stones.push(g.setAttribute('color',colors))
  }
  return mergeGeometries(stones)
}

// Return the open passage onto an outer weathered surface, preserving
// every inner vertex. In Jungle this face is buried behind the cave wall.
export function passageBack(inner,depth=36){
  const {position:p}=inner.attributes
  const outside=grid(240,depth,(i,j)=>{
    const k=j*241+i,a=PI*i/240
    const x=p.getX(k),y=p.getY(k),z=p.getZ(k)
    if(depth>36){
      // Build the exterior along the bend, independently of the inner
      // runnels. Continuous oblique bedding replaces the radial folds.
      const t=j/depth
      const center=-3.64-1.42*t*t
      const block=v=>Math.sign(v)*abs(v)**.58
      const u=center-(5.27-1.19*t)*block(cos(a))
      const v=-1.57+(7.54-1.37*t)*block(sin(a))
      const w=-3.82-6.46*t+.26*sin(a*3.1)
      const seam=noise(u*.68+.24*v,w*.72)
      const level=v+.21*w+.24*seam
      const bed=noise(u*.55+w*.28,level*1.83)
      const fault=Math.exp(-10*abs(bed+.05))
      const r=.62*seam+.22*Math.tanh(7*bed)-.21*fault+.15*noise(4*u+w,3*v)
      return [u-r*cos(a),v+r*sin(a),w+.18*seam,.61*u,.51*v,.8+.24*seam-.36*fault]
    }
    const width=.48+.34*noise(x*.87,z)+.15*noise(y*4,z*3)
    return [x-width*cos(a),y+width*sin(a),z,.63*(x+z),.61*(y+.43*z),.67+.34*noise(x,y)]
  })
  outside.index.array.reverse()
  outside.computeVertexNormals()
  const edge=[]
  for(let i=0;i<240;i++)edge.push(i)
  for(let j=0;j<depth;j++)edge.push(j*241+240)
  for(let i=240;i>0;i--)edge.push(depth*241+i)
  for(let j=depth;j>0;j--)edge.push(j*241)
  const rim=grid(edge.length,5,(i,j)=>{
    const k=edge[i%edge.length],t=j/5
    const q=new T.Vector3().fromBufferAttribute(p,k)
      .lerp(new T.Vector3().fromBufferAttribute(outside.attributes.position,k),t)
    q.z+=.093*sin(t*PI)*noise(q.x*4,q.y*3)
    return [...q,.47*(q.y+q.x),.71*(q.z+t),.72+.21*noise(q.x,q.z)]
  })
  return mergeGeometries([outside,rim])
}

// Secondary mineral deposits start on measured tunnel vertices. The
// crossing clearance test includes these ledges in the swept lens volume.
export function passageDeposits(inner){
  let seed=846
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647
  const out=[]
  for(let i=0;i<106;i++){
    const row=2+Math.floor(rnd()*33)
    const col=91+Math.floor(rnd()*57)
    const site=new T.Vector3().fromBufferAttribute(inner.attributes.position,row*241+col)
    const r=.041+rnd()**3*.165
    const g=new T.SphereGeometry(1,8,5)
    const {position:p,uv}=g.attributes
    for(let k=0;k<p.count;k++){
      const x=p.getX(k),y=p.getY(k),z=p.getZ(k)
      const lobe=1+.22*noise(x*2+row,3*z+y)+.089*sin(6*x+8*y)
      const flute=.79+.59*y
      p.setXYZ(k,x*lobe*flute,y+.18*noise(z*3,x*3),z*flute*lobe)
      uv.setXY(k,uv.getX(k)*2,uv.getY(k))
    }
    g.scale(r*.86,r*(1.12+1.37*rnd()),r*1.15)
      .rotateZ(.27*sin(i)).rotateY(.42*cos(i)).translate(...site)
    g.computeVertexNormals()
    const c=new T.BufferAttribute(new Float32Array(p.count*3),3)
    for(let k=0;k<p.count;k++){
      const shade=(.48+.38*smooth(p.getY(k),-.1,.84)+.26*noise(site.x,site.z))*(.81+.22*g.attributes.normal.getY(k))
      c.setXYZ(k,shade,.93*shade,.81*shade)
    }
    out.push(g.setAttribute('color',c))
  }
  return mergeGeometries(out)
}

// Flat rock faces use their two widest projected axes. Shared vertices
// are retained inside an island, with split UVs at changes of direction.
export function mineralUV(geo){
  const g=geo.toNonIndexed(),{position,uv}=g.attributes
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
  for(let i=0;i<position.count;i+=3){
    a.fromBufferAttribute(position,i)
    b.fromBufferAttribute(position,i+1).sub(a)
    c.fromBufferAttribute(position,i+2).sub(a).cross(b)
    const axes=c.toArray().map(abs),skip=axes.indexOf(Math.max(...axes))
    for(let j=i;j<i+3;j++)uv.setXY(j,.87*position.getComponent(j,(skip+1)%3),.87*position.getComponent(j,(skip+2)%3))
  }
  return mergeVertices(g,1e-6)
}

// Export the entrance through the first bend. The installed vault continues
// through the surveyed downstream joint to the separate passage.
export function vaultMouth(shell){
  const depth=76,{position:p,color}=shell.attributes
  const face=grid(240,depth,(i,j)=>{
    const k=(j+12)*241+i
    return [p.getX(k),p.getY(k),p.getZ(k),i/40,j/20,color.getY(k)]
  })
  return mineralUV(mergeGeometries([face,passageBack(face,depth)]))
}
