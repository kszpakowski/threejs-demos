import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// The full assembly follows a sampled bank. Isolated roots rest on level ground.
export function terraceTimber({base=7.879,support=()=>base,only,seed=8736}={}){
  const {sin,cos}=Math
  const random=()=> (seed=seed*16807%2147483647)/2147483647
  const parts=[]
  function stem(points,radius,tint,sides,rows,broken=false){
    const curve=new T.CatmullRomCurve3(points)
    const geo=new T.TubeGeometry(curve,rows,1,sides,false)
    const {position,normal,uv}=geo.attributes
    const colors=new T.BufferAttribute(new Float32Array(position.count*3),3)
    const length=curve.getLength(),phase=random()*6.28
    const wraps=Math.max(1,Math.round(radius(0)*6))
    const color=new T.Color(tint)
    const tangent=curve.getTangentAt(0)
    for(let i=0;i<=rows;i++){
      const t=i/rows,center=curve.getPointAt(t)
      for(let j=0;j<=sides;j++){
        const k=i*(sides+1)+j,a=2*Math.PI*j/sides+phase
        const ridge=Math.sin(5*a+3*t)+0.62*Math.cos(3*a-5*t)+0.38*Math.sin(9*a+8*t)
        const r=radius(t)*(1+0.067*ridge+0.032*Math.sin(19*t+a))
        const p=new T.Vector3().fromBufferAttribute(normal,k).multiplyScalar(r).add(center)
        if(broken){
          const split=sin(13*a)+.46*sin(8*a)+.7*cos(3*a)
          p.addScaledVector(tangent,r*.21*split*(t**20-(1-t)**20))
        }
        position.setXYZ(k,p.x,p.y,p.z)
        uv.setXY(k,j/sides*wraps,t*length*0.86+phase)
        let light=0.93+0.12*ridge
        if(broken){
          light*=.77+.22*sin(14*a+1.9*sin(t*12)+t*7)+.13*cos(7*a-4*t)
          if(p.y>center.y+r*.48&&sin(34*t+cos(3*a))>.27)light*=.62
        }
        const tint=color.clone()
        if(broken){
          const patch=sin(14*p.x+cos(23*p.z))+cos(19*p.z+8*p.y)+.4*sin(37*p.x)
          const moss=T.MathUtils.smoothstep((p.y-center.y)/r+.45*patch,.43,1.18)
          tint.lerp(new T.Color(0x627024),moss*.87)
          light*=.92+.19*patch
        }
        colors.setXYZ(k,tint.r*light,tint.g*light,tint.b*light)
      }
    }
    geo.setAttribute('color',colors)
    geo.computeVertexNormals()
    const n=new T.Vector3(),m=new T.Vector3()
    for(let i=0;i<=rows;i++){
      const k=i*(sides+1)
      n.fromBufferAttribute(normal,k).add(m.fromBufferAttribute(normal,k+sides)).normalize()
      normal.setXYZ(k,n.x,n.y,n.z)
      normal.setXYZ(k+sides,n.x,n.y,n.z)
    }
    if(broken)for(const end of [0,1]){
      const center=curve.getPointAt(end),offset=end*rows*(sides+1)
      const cap=new T.RingGeometry(0,1,sides,14)
      const {position:p,uv:tex}=cap.attributes
      const rgb=new T.BufferAttribute(new Float32Array(p.count*3),3)
      for(let i=0;i<p.count;i++){
        const j=i%(sides+1),f=Math.floor(i/(sides+1))/14,a=j*2*Math.PI/sides
        const point=new T.Vector3().fromBufferAttribute(position,offset+j)
        point.lerp(center,1-f)
        const grain=.71+.24*cos(53*f+.43*sin(a*3))-.49*(j%11===2&&f>.39)
        const c=new T.Color(f>.91?0x573d28:0xd9ac72).multiplyScalar(grain)
        rgb.setXYZ(i,c.r,c.g,c.b)
        p.setXYZ(i,...point)
        tex.setXY(i,.5+.48*f*cos(a),.5+.48*f*sin(a))
      }
      if(end)for(let i=0;i<cap.index.count;i+=3){
        const idx=cap.index.array,b=idx[i+1]
        idx[i+1]=idx[i+2]
        idx[i+2]=b
      }
      cap.setAttribute('color',rgb)
      cap.computeVertexNormals()
      parts.push(cap)
    }
    parts.push(geo)
    return curve
  }

  const v=(...args)=>new T.Vector3(...args)
  if(only!=='log'){
    const y=base
    const trunk=stem([v(10.3,y-0.42,-16.5),v(10.3,y+1,-16.5),v(10.05,10.6,-16.64),
      v(10.36,13,-16.3),v(10.06,15,-16.2),v(10.72,18.3,-16.8)],
      t=>0.245*(1-0.68*t)+0.32*Math.exp(-15*t),0x706347,40,104)
    for(let i=0;i<5;i++){
      const p=trunk.getPointAt(0.44+i*0.105),a=2.4*i
      const offset=(d,h)=>p.clone().add(v(d*Math.cos(a),h,d*Math.sin(a)))
      stem([p,offset(0.55,0.55),offset(1.47,1.08),offset(2.4,2.4)],t=>0.115*(1-t)+0.005,0x574b36,10,16)
    }

    // Branches inherit a point on the parent's centerline. Bury each tip
    // while letting the central ridge stand just proud of the support.
    function root(start,path,r,primary=true){
      const guide=new T.CatmullRomCurve3([start,...path.map(([x,z])=>v(x,start.y,z))])
      const steps=Math.ceil(guide.getLength()*11)+4
      const points=[start]
      for(let j=1;j<=steps;j++){
        const t=j/steps,p=guide.getPointAt(t)
        const height=support(p.x,p.z)+r*(0.83-0.48*t)-0.14*t**12
        // End fine roots at the edge instead of following a vertical drop.
        if(!primary && height<points[j-1].y-.24){
          p.y=points[j-1].y-.12
          points.push(p)
          break
        }
        const weight=T.MathUtils.smoothstep(t,0,primary?0.34:0.27)
        p.y=T.MathUtils.lerp(start.y,height,weight)
        points.push(p)
      }
      // Bridge small hollows in the bank and ease changes of slope.
      for(let pass=0;pass<(primary?4:1);pass++){
        const heights=points.map(p=>p.y)
        for(let j=1;j<points.length-1;j++){
          points[j].y+=0.24*(heights[j-1]+heights[j+1]-2*heights[j])
        }
      }
      return stem(points,t=>r*(1.02-0.88*t+0.67*Math.exp(-12*t)+(primary?0.17:0)*Math.sin(t*Math.PI)),primary?0xa2937a:0x796549,primary?14:7,steps*2)
    }
    const paths=[
      [[10.19,-16.14],[9.92,-15.91],[9.85,-15.64],[10.01,-15.26],[10.12,-14.86],[10.12,-14.42],[9.93,-14.05],[10.17,-13.21]],
      [[10.04,-16.33],[9.84,-16.13],[9.76,-15.81],[9.82,-15.46],[9.97,-15.04],[10.03,-14.49],[9.77,-13.93]],
      [[10.14,-16.14],[10.11,-15.79],[10.24,-15.41],[10.29,-14.83],[10.41,-13.48]],
      [[10,-16.48],[9.73,-16.46],[9.53,-16.15],[9.28,-15.89],[9.02,-15.84]],
      [[10.06,-16.68],[9.79,-17.07],[9.96,-17.68],[9.56,-18.48]],
      [[10.36,-16.83],[10.73,-17.53],[10.65,-18.22],[11.27,-18.82]],
      [[10.56,-16.56],[10.91,-16.72],[11.56,-16.39],[12.35,-16.48]],
      [[10.53,-16.26],[10.76,-15.88],[11.43,-15.55],[11.7,-14.63]]
    ]
    paths.forEach((path,index)=>{
      const a=trunk.getPointAt(0.094+0.04*random())
      const parent=root(a,path,0.079+random()*0.036)
      // A lateral fork runs over the upstream shoulder of the ironstone.
      if(index===1){
        const fork=root(parent.getPointAt(.36),[
          [9.78,-15.58],[9.69,-15.31],[9.67,-15.06],[9.55,-14.79],[9.47,-14.41]
        ],.068,false)
        root(fork.getPointAt(.55),[[9.71,-14.88],[9.73,-14.63],[9.83,-14.41]],.035,false)
      }
      for(let j=0;j<4;j++){
        const t=0.39+j*0.14,p=parent.getPointAt(t),dir=parent.getTangentAt(t)
        const sign=j%2?1:-1
        const offset=(d,w)=>[p.x+d*dir.x+w*sign*dir.z,p.z+d*dir.z-w*sign*dir.x]
        root(p,[offset(0.19,0.16),offset(0.37,0.19+0.19*random()),offset(0.69,0.47)],0.038-0.006*j,false)
      }
    })
  }
  if(only!=='bankTree'){
    // Extend the straight chord into both banks beyond the visible contacts.
    const left=v(3.68,6.98,-18.68),right=v(9.6,8.91,-21.85)
    const chord=t=>left.clone().lerp(right,t)
    const log=stem([chord(-0.09),left,chord(0.71).add(v(0,1.08,0.035)),right,chord(1.15)],
      t=>.248-.134*t+.016*sin(19*t)+.07*Math.exp(-32*t),0xb8a282,34,76,true)
    for(const [t,h,z] of [[.17,.54,-.27],[.31,.26,.48],[.55,.46,-.32],[.72,-.13,.37],[.83,.21,.23]]){
      const p=log.getPointAt(t)
      stem([p,p.clone().add(v(.08,h*.56,z*.58)),p.clone().add(v(.28,h,z))],
        s=>(.029+.023*sin(29*t)**2)+.113*(1-s)**1.8,0x92755c,12,8,true)
    }
  }
  return mergeGeometries(parts)
}
