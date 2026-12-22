import * as T from 'three'
import {sprayGeometry} from './forestGeometry.js'
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
import {trailZ,ridgeRock,ridgeSection,relief,shoreHeight,shoreline,approachHeight,pathZ,pathY,timberGeometry} from './riverTerrain.js'

const {sin,cos,abs,max,min}=Math
const {smoothstep:s,lerp}=T.MathUtils

// Clip the same height fields used for planting to the local feature.
// Outside this section Jungle continues beneath the adjoining terrain.
export function landSection(id,side,source,add,paint){
  const clearing=id==='clearing',terrace=id==='terraceBank'||clearing
  const river=id==='riverBend',hill=id==='forestSlope',trail=id==='bankTrail',ring=id==='highlandRidge'
  const g=source.terrain??source
  const {position:p,uv}=g.attributes
  const {widthSegments:w,heightSegments:h}=g.parameters
  const stride=w+1,idx=(i,j)=>j*stride+i
  const point=k=>new T.Vector3().fromBufferAttribute(p,k)
  let seed=73
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647
  const cut=new T.Color(0x875b3e),green=new T.Color(0x65772e),earth=new T.Color(0xb9a172)
  for(let k=0;k<p.count;k++){
    const u=2*(k%stride)/w-1,t=Math.floor(k/stride)/h
    let x=p.getX(k),z=p.getZ(k),y=p.getY(k)
    if(river){
      x=u*(24.85-3.74*(2*t-1)**2)
      // Taper the ends into shallow sandbars.
      z=shoreline(x)-1.21+t*(9.6+3.4*relief(.091*x,2.4)+3.42*sin(.27*x))
      y=shoreHeight(x,z)
      y=lerp(-.52,y,s(min(1-abs(u),1-t),0,.19))
      y+=.16*relief(1.7*x,z)*s(t,0,.24)
    }else if(clearing){
      // Keep the 89 shared trail samples and the station pad. The sides
      // return beneath the surrounding forest outside the usable route.
      const shoulder=s(abs(u),.54,.99)+s(t,.79,1)
      const fade=min(1,shoulder)*s(t,0,.13)
      x+=fade*(1.4*relief(z*.21,x*.17)-2.46*u*u)
      z+=fade*(1.72*relief(x*.21,z*.27)-2.41*u*(2*t-1)**2)
      y=lerp(y,8.52+.64*relief(.41*x,.32*z),fade)
    }else if(terrace){
      // Keep the planted saddle. Roll the buried edges into talus.
      const toe=s(min(1-abs(u),2*t,2-2*t),0,.61+.15*relief(x*.2,z*.3))
      x+=(1-toe)*(.78*relief(x*.4,z*.43)-1.9*u*(2*t-1)**2)
      z+=(1-toe)*(.93*relief(x*.25,z*.3)-1.35*(2*t-1)*u*u)
      y=lerp(3.42+1.06*relief(x*.5,z*.5),max(4.24,y),toe)
    }else if(hill){
      x=side*(19.8+u*(13.9-4.2*(2*t-1)**2)+2*relief(2*t,1)+4.2*(1-t))
      z=1+34*t+4.1*relief(2*u,t)
      const toe=s(min(1-abs(u),2*t,2-2*t),0,.52+.2*relief(.11*x,.16*z))
      y=lerp(-1.6,approachHeight(x,z),toe)+(.27+.91*toe)*relief(.25*x,.35*z)
    }else if(trail){
      const offset=pathZ(abs(x)-5.99,side)
      const width=.63+.12*relief(.38*x,2)
      const blend=s(abs(u),.23,1)
      z=lerp(z,offset+9.24*side*u*width,blend)
      y=lerp(y,pathY(abs(x)-5.99)-1.6+relief(.46*x,.42*z),blend)
      if(t<.08)y=lerp(y,2.9+relief(.22*x,z),1-s(t,0,.08))
      x+=blend*.85*relief(.16*x,.63*z)
      const shoulder=s(min(1-abs(u),2*(1-t)),0,.35+.12*relief(x*.2,z*.22))
      y=lerp(2.42+.44*relief(.33*x,.33*z),y,shoulder)
    }
    if(ring){
      const a=2*Math.PI*(k%stride%w)/w
      const section=ridgeSection(a,t)
      x=section.x
      z=section.z
      y=section.y
    }
    p.setXYZ(k,x,y,z)
    uv.setXY(k,x*.24+.09*y,z*.24+.14*y)
  }
  // Diffuse sharp ridges in both grid directions, wrapping only at the
  // angular seam. Retain the final band of fine weathering afterwards.
  if(ring||hill){
    const sample=new Float32Array(p.count)
    for(let pass=0;pass<(ring?9:13);pass++){
      for(let k=0;k<p.count;k++)sample[k]=p.getY(k)
      for(let j=1;j<h;j++)for(let i=ring?0:1;i<(ring?w+1:w);i++){
        const k=idx(i,j),left=idx(i===0?w-1:i-1,j),right=idx(i===w?1:i+1,j)
        const mean=(sample[left]+sample[right]+sample[k-stride]+sample[k+stride])*.25
        p.setY(k,lerp(sample[k],mean,.83))
      }
    }
    for(let k=0;k<p.count;k++)p.setY(k,p.getY(k)+.19*relief(p.getX(k),p.getZ(k)))
  }
  if(ring){
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),z=p.getZ(i),y=p.getY(i)
      p.setY(i,y+s(y,-1,4)*ridgeRock(x,y,z))
    }
  }
  if(hill&&side<0){
    const ix=g.index.array
    for(let i=0;i<ix.length;i+=3)[ix[i],ix[i+1]]=[ix[i+1],ix[i]]
  }
  g.computeVertexNormals()
  const n=g.attributes.normal
  paint(g,0xffffff,(c,k,x,y,z)=>{
    const wet=relief(.24*x,.24*z),steep=1-abs(n.getY(k))
    const path=abs(z-pathZ(abs(x)-5.99,side))
    if(!trail){
      // Keep horizontal soil grain nearly orthogonal on gentle banks.
      uv.setXY(k,.23*x+.074*y,.23*z+.035*y)
    }
    c.copy(cut).lerp(green,s(wet+.39-.76*steep,-.31,.37))
    c.lerp(earth,s(steep+.28*wet,.27,.68))
    if(clearing){
      const margin=abs(z-trailZ(x))-(1.14+5.9*s(x,23,26.4))
      c.lerp(earth,1-s(margin+.42*wet,-.44,.68))
    }
    if(trail)c.lerp(earth,1-s(path+.21*wet,.46,1.22))
    if(river)c.lerp(earth,1-s(y,.22,1.42))
    c.multiplyScalar(.94+.33*wet+.21*relief(x,z)+.16*n.getY(k))
  })
  if(hill||ring||terrace){
    // Weathered ribs cross the slope obliquely to the erosion channels.
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
      const fracture=abs(relief(.18*x+.07*y,.16*z))
      const ledge=ring?s(ridgeRock(x,y,z),.45,1.52):0
      const face=max(ledge,s(1-abs(n.getY(i)),.12,.62))
      const rock=new T.Color(0x95816e).multiplyScalar(.51+.57*s(fracture,.015,.25)+.27*sin(5*y+z))
      const tint=new T.Color().fromBufferAttribute(g.attributes.color,i).lerp(rock,.74*face)
      g.attributes.color.setXYZ(i,tint.r,tint.g,tint.b)
    }
  }
  // Use one orthogonal UV projection per steep triangle and share
  // vertices within each projection. This avoids stretching the soil
  // pattern across nearly vertical exposures without splitting normals.
  if(ring||hill||terrace){
    const skin=g.toNonIndexed()
    const {position,uv}=skin.attributes
    const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
    for(let i=0;i<position.count;i+=3){
      a.fromBufferAttribute(position,i)
      b.fromBufferAttribute(position,i+1).sub(a)
      c.fromBufferAttribute(position,i+2).sub(a).cross(b)
      const axes=c.toArray().map(abs)
      const axis=axes.indexOf(max(...axes))
      for(let j=i;j<i+3;j++){
        uv.setXY(j,.33*position.getComponent(j,(axis+1)%3),.33*position.getComponent(j,(axis+2)%3))
      }
    }
    add(mergeVertices(skin,1e-6),'riverbed')
  }else add(g,'riverbed')
  g.computeBoundingBox()
  const base=g.boundingBox.min.y-.34
  const center=g.boundingBox.getCenter(new T.Vector3())
  // Trace the upper perimeter into eroded bedding, then back under the
  // section. The highlands have separate inside and outside rims.
  function rim(border,outer){
    const wall=new T.PlaneGeometry(1,1,border.length,10)
    const pos=wall.attributes.position
    for(let i=0;i<pos.count;i++){
      const j=i%(border.length+1)%border.length,row=Math.floor(i/(border.length+1))
      const q=point(border[j]),t=min(row/8,1)
      const dir=ring?new T.Vector3(q.x,0,q.z).normalize().multiplyScalar(outer?1:-1)
        :new T.Vector3(q.x-center.x,0,q.z-center.z).normalize()
      const v=relief(.41*q.x,.4*q.z+t)
      const extend=terrace?.67+.49*v:trail?max(.48,(q.y-base)*.55):.31
      const r=extend*(s(t,0,.88)+(.32*v+.13*sin(row*2.7))*sin(t*Math.PI))
      const floor=terrace?base+.76*v+.22*sin(q.x+q.z):base
      const y=lerp(q.y,lerp(floor,base,s(row,8,10)),t)+min(1,extend)*.47*v*sin(t*Math.PI)
      if(row>8){
        if(ring){
          const end=point(border[j]+(outer?h:-h)*stride)
          q.lerp(end,(row-8)*.25)
        }else if(river){
          // Close each transverse section locally so no chord crosses the bend.
          const col=border[j]%stride
          const end=point(idx(col,Math.floor(h/2)))
          if(col===0||col===w){
            const along=Math.floor(border[j]/stride)/h
            end.lerp(q,abs(along*2-1))
          }
          q.lerp(end,(row-8)*.5)
        }else q.lerp(center,(row-8)*.5)
      }
      const offset=r*(1-s(row,8,10))
      pos.setXYZ(i,q.x+dir.x*offset,y,q.z+dir.z*offset)
    }
    wall.computeVertexNormals()
    paint(wall,0x89765a,(c,k,x,y,z)=>{
      const v=relief(.44*x+.2*y,.31*z)
      wall.attributes.uv.setXY(k,.31*(x+.47*z),.34*y+.07*z)
      c.lerp(green,s(v+.12*y,.29,1.3)).multiplyScalar(.47+.57*s(y-base,0,1.6)+.28*v)
    })
    add(wall,'riverbed')
  }
  const top=Array.from({length:w},(_,i)=>idx(i,0))
  const bottom=top.map(i=>idx(i,h))
  if(ring){
    rim(top.reverse(),true)
    rim(bottom,false)
  }else{
    const border=[...top]
    for(let j=0;j<h;j++)border.push(idx(w,j))
    for(let i=w;i>0;i--)border.push(idx(i,h))
    for(let j=h;j>0;j--)border.push(idx(0,j))
    if(trail||hill&&side<0)border.reverse()
    rim(border)
  }
  const rocks=[],sites=[],trees=[]
  // Weathering deposits gravel at the waterline and on the cut trail banks.
  if(trail||river){
    for(let i=0;i<164;i++){
      const col=trail?(i%2?w-1-i%10:1+i%10):1+i*29%(w-1)
      const row=trail?1+i*37%(h-1):2+i%13
      const {x,y,z}=point(idx(col,row))
      const r=.056+.41*rnd()**3
      const chip=new T.SphereGeometry(1,5,3).scale(1.47*r,.76*r,r)
        .rotateY(i).translate(x,y-.21*r,z)
      rocks.push(paint(chip,0x92826a,(c,k)=>c.multiplyScalar(.72+.24*sin(k+i))))
    }
  }
  for(let j=0;j<(ring?690:hill?448:340);j++){
    const k=idx(1+Math.floor(rnd()*(w-1)),1+Math.floor(rnd()*(h-1)))
    const {x,y,z}=point(k)
    if(clearing&&abs(z-trailZ(x))<1.53+6.05*s(x,23,26.4))continue
    if(terrace&&abs(n.getY(k))<.61)continue
    if(trail&&abs(z-pathZ(abs(x)-5.99,side))<1.02)continue
    const a=relief(x*.23,z*.23)
    const r=(terrace?.74:trail?.57:river?.93:ring?2.36:1.72)*(.077+1.17*rnd()**2.8)
    if(!trail&&(!terrace||y>6.8)&&y>.7&&a>-.14&&j%3){
      // A stand of interlocking crowns follows each sheltered drainage.
      const size=r+(terrace?1.06:.65),H=size*(1.16+1.7*rnd())
      const trunk=new T.CylinderGeometry(.036*size,.084*size,H+.25,6,1)
        .translate(x,y+H*.5-.25,z)
      rocks.push(paint(trunk,0x725441))
      for(let b=0;b<8;b++){
        const angle=2.4*b+j
        const reach=size*(1.17+.77*rnd())
        const crown=sprayGeometry((b+j)%4,2).scale(reach,reach,reach)
          .rotateX(.24+1.27*rnd()).rotateY(angle)
          .translate(x,y+H-size*(.91-.091*b),z)
        trees.push(paint(crown,j%3===1?0x99b566:0x66975b,(c,i)=>c.multiplyScalar(.62+.084*b+.16*sin(i))))
      }
    }else{
      const outcrop=(hill||ring)&&r>.51
      const rock=outcrop?new T.SphereGeometry(1,8,5):new T.SphereGeometry(1,5,3)
      const v=rock.attributes.position
      for(let i=0;i<v.count;i++){
        const f=1+(outcrop?.16:.38)*relief(2*v.getX(i)+j,v.getZ(i)+v.getY(i))
        v.setXYZ(i,f*v.getX(i)+.29*v.getY(i),f*v.getY(i),f*v.getZ(i))
      }
      rock.scale(r*(.92+.61*sin(j)**2),r*(.46+.36*cos(j)**2),r).rotateY(j)
      if(!trail){
        // Seat the broad axis in the tangent plane, including steep outcrops.
        const normal=new T.Vector3().fromBufferAttribute(n,k)
        if(normal.y<0)normal.negate()
        if(hill||ring){
          // Restrict tilt to retain a bedded, weight-bearing foot.
          normal.lerp(new T.Vector3(0,1,0),.48).normalize()
          rock.scale(.78,.93,.78)
        }
        rock.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),normal))
        const burial=outcrop?.37:.21
        rock.translate(x-burial*r*normal.x,y-burial*r*normal.y,z-burial*r*normal.z)
      }else rock.translate(x,y-.15*r,z)
      rock.computeVertexNormals()
      rocks.push(paint(rock,0x998e75,(c,i,u,v,w)=>c.lerp(green,s(a+(v-y)/r,.24,.86)).multiplyScalar(.74+.32*relief(u,w))))
      if((trail||river)&&r>.32&&sites.length<26&&y>.22)sites.push([x,y+.39*r,z,1.24*r,j])
    }
  }
  if(!trail){
    // Broken groups of talus and low, spreading understory follow the
    // exposed seam rather than forming isolated stones above the face.
    for(let i=0;i<(ring?202:127);i++){
      const col=1+Math.floor((w-1)*rnd())
      const row=river?4+Math.floor(rnd()*24):1+Math.floor((h-1)*rnd())
      const k=idx(col,row),q=point(k)
      if(clearing&&abs(q.z-trailZ(q.x))<1.46+6.1*s(q.x,23,26.4))continue
      if(q.y<(river?-.01:0))continue
      const size=(river?.49:ring?1.54:1.04)*(.38+.81*rnd())
      const normal=new T.Vector3().fromBufferAttribute(n,k)
      if(normal.y<0)normal.negate()
      if(terrace&&normal.y<.59)continue
      if(!river&&normal.y<.85){
        const toe=new T.SphereGeometry(1,5,3).scale(1.24*size,.84*size,size)
          .rotateY(i).translate(q.x,q.y-size*.31,q.z)
        rocks.push(paint(toe,0x897761,(c,k)=>c.multiplyScalar(.7+.24*sin(k+i))))
      }
      for(let j=0;j<4;j++){
        const a=i+2.4*j
        const reach=size*(1+.67*rnd())
        const fan=sprayGeometry((j+i)%4,2).scale(reach,reach,reach)
          .rotateX(.72+.72*rnd()).rotateY(a).translate(q.x,q.y-.07*size,q.z)
        trees.push(paint(fan,j%2?0x789550:0x688041))
      }
    }
  }
  if(terrace){
    // Bedding outcrops grow in overlapping groups along exposed shoulders.
    for(let j=0;j<57;j++){
      const i=idx(8+Math.floor(rnd()*(w-16)),8+Math.floor(rnd()*(h-16)))
      const q=point(i)
      if(clearing&&abs(q.z-trailZ(q.x))<2.1+6*s(q.x,23,26.4))continue
      if(q.y<5.4||Math.abs(n.getY(i))>.86)continue
      for(let m=0;m<4;m++){
        const k=i+m*2,q=point(k)
        const r=.55+.86*rnd()
        const g=new T.SphereGeometry(1,8,5)
        const v=g.attributes.position
        for(let l=0;l<v.count;l++){
          const a=v.getX(l),b=v.getY(l),d=v.getZ(l)
          const erode=1+.38*relief(q.x+2*a,q.z+2*d)-.17*Math.exp(-11*abs(b+.18))
          v.setXYZ(l,a*erode,b+.1*a,d*erode)
        }
        g.scale(r,.52*r,r*1.14).rotateY(.31*m).translate(q.x,q.y-.19*r,q.z)
        g.computeVertexNormals()
        rocks.push(paint(g,m%3?0x786952:0x646338,(c,k)=>c.multiplyScalar(.81+.24*v.getY(k)/10)))
      }
    }
  }
  if(ring||hill){
    // Accumulate smaller pieces on the downhill side of each rock seam.
    for(let i=0;i<112;i++){
      const col=2+Math.floor((w-3)*rnd()),row=2+Math.floor((h-3)*rnd())
      const k=idx(col,row),q=point(k)
      if(q.y<.46||abs(n.getY(k))>.91)continue
      const r=(ring?1.52:1.04)*(.34+.68*rnd())
      for(let j=0;j<3;j++){
        const site=point(idx(col+j-1,row+(j%2)))
        const size=r*(1-.23*j)
        const debris=new T.SphereGeometry(1,5,3).scale(size,size*.61,size*.85)
          .rotateY(i*.41).translate(site.x,site.y-.27*size,site.z)
        rocks.push(paint(debris,j===1?0x666438:0x877555,(c,k)=>c.multiplyScalar(.71+.23*sin(k))))
      }
      for(let j=0;j<5;j++){
        const size=r*(.91+.8*rnd())
        const shoot=sprayGeometry((j+i)%4,2).scale(size,size,size).rotateX(.56+j*.19)
          .rotateY(j*2.4+i).translate(q.x,q.y-.08,q.z)
        trees.push(paint(shoot,j%2?0x829f51:0x496c37))
      }
    }
  }
  if(ring){
    // Concentrate fractured strata at measured exposure points.
    for(let j=0;j<258;j++){
      const site=point(idx(1+Math.floor((w-1)*rnd()),2+Math.floor((h-3)*rnd())))
      const {x,y,z}=site
      if(y<1.6||ridgeRock(x,y,z)<.71)continue
      const size=.57+1.53*rnd(),angle=Math.atan2(x,z)
      const block=new T.SphereGeometry(1,6,4)
      const v=block.attributes.position
      for(let i=0;i<v.count;i++){
        const u=v.getX(i),t=v.getY(i),b=v.getZ(i)
        const split=relief(u+.17*j,b-.22*t)
        const layer=t+.19*split+.08*u
        v.setXYZ(i,u*(1+.21*split),layer,b*(1+.22*split)+.2*layer)
      }
      block.scale(size*1.35,size*(.58+.91*rnd()),size).rotateY(angle+.46*rnd())
        .translate(x,y-.33*size,z)
      block.computeVertexNormals()
      rocks.push(paint(block,0xa59376,(c,i,u,v,w)=>c.lerp(green,s(relief(u,w)+.38*(v-y),.12,.79))
        .multiplyScalar(.69+.23*(v-y)/size+.21*relief(.36*u,.26*w))))
    }
  }
  if(rocks.length)add(mergeGeometries(rocks),'riverbed')
  if(trees.length)add(mergeGeometries(trees),'sprigs')
  if(trail){
    const logs=source.posts.map(({d,skew},i)=>paint(timberGeometry(false).scale(1,1.38+.32*sin(i),1)
      .rotateX(Math.PI/2).rotateY(skew).translate(side*(5.99+d),pathY(d)+.018-.049*max(0,sin(d*3.58+side))**3,pathZ(d,side)),0x805038))
    add(mergeGeometries(logs),'bark')
  }
  return sites
}
