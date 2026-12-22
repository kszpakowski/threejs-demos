import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {detailMaterial} from './detailMaps.js'
import {grid,weldRings} from './cenoteGrid.js'

const {sin,cos,PI}=Math
const v=(...p)=>new T.Vector3(...p)
const ink=0x100e0b
// Millimetres in the anatomical profiles. Batch each rigid or moving part.
function assembly(){
  const parts=[]
  function part(g,color){
    const p=g.attributes.position
    const rgb=new T.BufferAttribute(new Float32Array(p.count*3),3)
    const solid=typeof color!=='function'&&new T.Color(color)
    for(let i=0;i<p.count;i++){
      const c=solid||color(p.getX(i),p.getY(i),p.getZ(i))
      rgb.setXYZ(i,c.r,c.g,c.b)
    }
    parts.push(g.setAttribute('color',rgb))
    return g
  }
  function oval(c,x,y,z,w,h,d,segments=10){
    return part(new T.SphereGeometry(1,segments,Math.round(segments*.7)).scale(w,h,d).translate(x,y,z),c)
  }
  function line(color,r,...points){
    const path=new T.CatmullRomCurve3(points)
    part(new T.TubeGeometry(path,points.length===2?1:6,r,5),color)
  }
  function finish(parent,kind){
    const material=detailMaterial(kind,{vertexColors:true,side:T.DoubleSide})
    const mesh=new T.Mesh(mergeGeometries(parts).scale(.001,.001,.001),material)
    parent.add(mesh)
    return mesh
  }
  return {part,oval,line,finish}
}

// A ray fan spans the curved leading and trailing edges of a fin or membrane.
function fan(batch,base,edge,color,depth=2,segments=12){
  const inner=new T.CatmullRomCurve3(base),outer=new T.CatmullRomCurve3(edge)
  batch.part(grid(segments,5,(i,j)=>{
    const u=i/segments,t=j/5
    const p=inner.getPoint(u).lerp(outer.getPoint(u),t)
    p.z+=depth*sin(PI*t)*sin(PI*u)
    return [...p,u,t]
  }),color)
  for(let i=0;i<=segments;i+=2){
    const u=i/segments,a=inner.getPoint(u),b=outer.getPoint(u)
    if(a.distanceTo(b)<1)continue
    const mid=a.clone().lerp(b,.5)
    mid.z+=depth*sin(PI*u)
    batch.line(new T.Color(color).multiplyScalar(1.48),.43,a,mid,b)
  }
}

export function fish(group,color=0x236357){
  const b=assembly(),tail=assembly()
  const back=new T.Color(color),belly=new T.Color(0xece1c3)
  const body=grid(36,30,(i,j)=>{
    const t=j/30,a=-2*PI*i/36
    const r=sin(PI*t)**.62*(.53+.97*t)+.18*(1-t)**5
    const x=-126+303*t,y=59*r*cos(a)+6*sin(PI*t)
    return [x,y,37*r*sin(a),t,i/36]
  })
  weldRings(body,36)
  b.part(body,(x,y,z)=>{
    const c=back.clone().lerp(new T.Color(0xd0e1e3),.65*T.MathUtils.smoothstep(-y,-61,4))
    c.lerp(belly,T.MathUtils.smoothstep(-y,-4,45)*.83)
    if(y>2&&y<10&&x<75)c.lerp(back,.7)
    if(y>11&&y<21)c.lerp(new T.Color(0x9bdad7),.33)
    return c
  })
  for(const s of [-1,1]){
    // Conform the face to the same section curve as the body.
    function skin(x,y,offset=0){
      const t=(126+x)/303,r=sin(PI*t)**.62*(.53+.97*t)+.18*(1-t)**5
      const dy=(y-6*sin(PI*t))/59
      return v(x,y,s*(37*Math.sqrt(Math.max(0,r*r-dy*dy))+offset))
    }
    function lens(c,x,y,width,height,depth){
      b.part(grid(24,5,(i,j)=>{
        const a=i*PI/12,r=j/5
        const point=skin(x+cos(a)*width*r,y+sin(a)*height*r,depth-1.6*r*r)
        return [...point,.83+.02*r*cos(a),.5+.02*r*sin(a)]
      }),c)
    }
    lens(0x364442,120,13,16,17,1.9)
    lens(0xdac483,120,13,14,15,2.4)
    lens(ink,121,13,10,11,3.2)
    b.oval(0xffffff,...skin(125,17,3.2),2,2,.8,6)
    b.line(0x645346,.85,skin(177,-1),skin(170,-5),skin(159,-7),skin(150,-6))
    b.part(grid(5,20,(i,j)=>{
      const y=43-j*4.05,x=80+.008*y*y+i*1.6
      return [...skin(x,y,.23),.8+i*.008,j/20]
    }),(x,y)=>new T.Color(0x787263).lerp(new T.Color(0xd4d3b9),(x-80-.008*y*y)/8))
    fan(b,[v(68,-5,32*s),v(60,-18,32*s)],[v(65,-5,33*s),v(3,-21,56*s),v(23,-33,50*s),v(60,-18,32*s)],0xbc9458,4*s,8)
    fan(b,[v(22,-49,10*s),v(0,-46,9*s)],[v(22,-49,10*s),v(-16,-73,25*s),v(-19,-56,18*s),v(0,-46,9*s)],0xc99359,2*s,6)
  }
  fan(b,[v(33,58,0),v(-49,39,0)],[v(33,58,0),v(-20,94,0),v(-33,74,0),v(-49,39,0)],0x66786a)
  fan(b,[v(-28,-39,0),v(-107,-14,0)],[v(-28,-39,0),v(-62,-56,0),v(-86,-33,0),v(-107,-14,0)],0xd6a464)
  fan(tail,[v(6,13,0),v(6,-13,0)],[v(5,12,0),v(-69,59,0),v(-43,0,0),v(-69,-58,0),v(5,-12,0)],0xc59852,4,20)
  const root=b.finish(group,'scales')
  tail.finish(root,'membrane').position.x=-126*.001
  root.scale.y=.76
  return root
}

export function bat(group){
  const b=assembly()
  b.oval((x,y,z)=>new T.Color(0x453731).lerp(new T.Color(0xbea68a),T.MathUtils.smoothstep(z,2,39)),0,-5,0,43,82,38,20)
  b.part(grid(16,7,(i,j)=>{
    const u=i/8-1,t=j/7
    return [u*(23+19*t),-42-t*(93-28*Math.abs(u)),7*t-10*cos(u*PI/2),i/16,t]
  }),0x6d4a3b)
  b.line(0x896048,1.6,v(0,-54,0),v(0,-99,-3),v(0,-135,-2))
  b.oval(0x745a45,0,59,16,39,37,35,16)
  b.oval(0x896557,0,51,43,17,13,12)
  b.oval(0x231815,0,55,54,10,6,4)
  for(const s of [-1,1]){
    b.part(grid(14,32,(i,j)=>{
      const u=i/7-1,t=j/32
      const w=sin(PI*t)**.62*(22-10*t)
      const z=24+14*u*u+2.4*sin(66*t)*(1-u*u)
      return [s*(20+26*t+u*w),69+83*t, z-11*t,i/14,t]
    }),(x,y,z)=>new T.Color(0x532e21).lerp(new T.Color(0xe4ac87),T.MathUtils.smoothstep(z,16,36)))
    b.line(0xa8765b,2,v(s*19,78,38),v(s*17,99,36),v(s*34,127,30),v(s*46,151,27))
    b.oval(0x422f28,s*20,63,42,9,8,4)
    b.oval(ink,s*20,64,45,4.7,4.7,3)
    b.oval(0xf3dcbe,s*19,66,48,1,1,.6,6)
    b.oval(ink,s*5,56,57,2.7,2,2,6)
    b.line(0x5c382c,4,v(s*20,-43,0),v(s*39,-79,-1),v(s*37,-107,7))
    for(let i=-1;i<=1;i++)b.line(0xa98266,1,v(s*37,-107,7),v(s*37+i*4,-115,11),v(s*37+i*4,-112,14))
  }
  const root=b.finish(group,'fur')
  for(const side of [-1,1]){
    const w=assembly()
    const joint=v(173,112,39)
    const digits=[v(401,62,-8),v(304,-26,-17),v(205,-77,-27),v(110,-92,-12),v(37,-107,7)]
    const bone=0x9b6551
    const arm=new T.CatmullRomCurve3([v(22,42,0),v(89,22,-12),joint])
    w.part(grid(12,5,(i,j)=>{
      const u=i/12,t=j/5
      const top=arm.getPoint(u)
      const p=top.lerp(v(24,28,0).lerp(joint,u),t)
      p.z+=8*sin(PI*t)*sin(PI*u)
      return [...p,u,t]
    }),0x57352c)
    w.line(bone,6,v(22,42,0),v(89,22,-12),joint)
    w.line(bone,2,joint,v(170,134,42),v(176,143,45))
    for(let i=0;i<digits.length-1;i++){
      const a=digits[i],d=digits[i+1]
      const middle=a.clone().lerp(d,.5)
      middle.y+=24
      const start=i===3?v(24,28,0):joint
      const rim=new T.QuadraticBezierCurve3(a,middle,d)
      w.part(grid(22,9,(k,j)=>{
        const u=k/22,t=j/9
        const base=i===3?joint.clone().lerp(start,u):joint.clone()
        const p=base.lerp(rim.getPoint(u),t)
        p.z+=(17*sin(PI*u)+1.2*sin(17*PI*u))*sin(PI*t)
        p.y+=10*sin(PI*t)
        // The inner edge follows the leg and overlaps the tail membrane.
        if(i===3)p.lerp(v(19+16*t,28-135*t,7*t),u**5)
        return [...p,u,t]
      }),(x,y,z)=>new T.Color(0x523636).lerp(new T.Color(0xb5806b),.44+.3*sin(x*.034+y*.027)))
      const mid=joint.clone().lerp(a,.5)
      mid.y+=10
      w.line(bone,i===0?3:2,joint,mid,a)
    }
    w.finish(root,'membrane').scale.x=side
  }
  root.rotation.x=.48
  return root
}

// Local right-wing coordinates are mirrored by scale.x. Keep the leg and
// shoulder fixed and bend into the stroke outside the body.
const rest=new WeakMap()
export function flap(body,angle){
  for(const wing of body.children){
    const g=wing.geometry
    const {position,normal}=g.attributes
    if(!rest.has(g))rest.set(g,[position.array.slice(),normal.array.slice()])
    const [p,n]=rest.get(g)
    for(let i=0;i<p.length;i+=3){
      const x=p[i]-.04,y=p[i+1]-.026
      const a=angle*T.MathUtils.smoothstep(x,0,.115)
      const c=cos(a),s=sin(a)
      position.setXYZ(i/3,.04+c*x-s*y,.026+s*x+c*y,p[i+2])
      normal.setXYZ(i/3,c*n[i]-s*n[i+1],s*n[i]+c*n[i+1],n[i+2])
    }
    position.needsUpdate=normal.needsUpdate=true
    g.boundingSphere=null
    g.boundingBox=null
  }
}
