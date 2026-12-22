import * as T from 'three'
import {ImprovedNoise} from 'three/addons/math/ImprovedNoise.js'

const field=new ImprovedNoise()
const n=(x,z)=>field.noise(x,.37,z)
// Bend the drainage divides with long wavelengths before cutting fine gullies.
export function relief(x,z){
  const u=x+.19*n(x,z),v=z+.35*n(z,x)
  return n(u,v)+.49*n(2.4*u,2.4*v)+.19*n(6*u,6*v)+.09*n(13*u,13*v)
}
export const pathY = d => 5.2+Math.max(0,d-2.2)*0.32
export const pathZ = (d,side) => side*0.095*Math.max(d-2,0)**1.55

// Weathered cobbles, broken shale and a thin scatter of sharp chips.
// Displace by direction so duplicated face vertices stay joined.
export function trailChip(type){
  const g=type===3?new T.OctahedronGeometry(1):new T.IcosahedronGeometry(1,type===0?2:1)
  const p=g.attributes.position
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const w=1+.09*Math.sin(5*x+3*y+type)+.082*Math.cos(4*z-3*y)+.053*field.noise(4*x,4*y,4*z)
    const h=type===1?.58:type===2?1.26:1
    const d=[.92,.47,.8,.54][type]
    p.setXYZ(i,(x+.17*z)*w,Math.min(.92,y*w+.08*x)*h,z*w*d)
  }
  // Blend the original smooth stone normals with the fractured surface.
  const smooth=g.attributes.normal.clone()
  g.computeVertexNormals()
  const n=g.attributes.normal
  if(type!==3)for(let i=0;i<p.count;i++){
    const v=new T.Vector3().fromBufferAttribute(n,i)
    v.lerp(new T.Vector3().fromBufferAttribute(smooth,i),type===1?.37:.69).normalize()
    n.setXYZ(i,...v)
  }
  return g
}

export function litterBlade(detailed=true){
  // The first two rings form a short petiole. Curl each margin
  // independently so that a low view shows the twist of the blade.
  const g=new T.PlaneGeometry(1,1,detailed?36:14,detailed?10:4)
  const {position:p,uv}=g.attributes
  for(let i=0;i<p.count;i++){
    const t=p.getX(i)+.5,u=p.getY(i)*2
    const v=Math.max(0,(t-.111)/.889),x=2*t-1
    const w=.026+.97*Math.sin(Math.PI*v)**.71*(1.17-.38*v)
    const curl=.24+.125*Math.sin(8*v+u)+.116*Math.sin(4*v-u*2)
    const edge=.044*Math.cos(23*v+u*4)+.024*Math.sin(41*v-u)
    const y=.16*x*x+.23*v**6+.059*Math.sin(8*v)*x+u*u*w*(curl+edge)
    p.setXYZ(i,x,y,.21*x*x+u*w*(1-.38*curl+edge))
    uv.setXY(i,.5+u*.44,v)
  }
  g.computeVertexNormals()
  return g
}


export function timberGeometry(detailed=true){
  const sides=detailed?80:10,rows=detailed?52:14
  const log=new T.CylinderGeometry(.055,.047,1,sides,rows)
  const {position:p,uv}=log.attributes
  for(let i=0;i<p.count;i++){
    const t=p.getY(i),x=p.getX(i),z=p.getZ(i),a=Math.atan2(x,z)
    if(!detailed){
      p.setXYZ(i,x+.018*Math.cos(t*8)+.006*Math.sin(t*24),t,z+.012*Math.sin(t*9)+.004*Math.cos(t*21))
      continue
    }
    const end=i>=(rows+1)*(sides+1)
    const edge=Math.pow(2*t,12)
    const split=Math.exp(-150*(1-Math.cos(a-2.67+.1*Math.sin(41*t))))
    const fissure=Math.sin(9*a+.86*Math.sin(14*t+2*a)+.47*Math.sin(33*t))
    const knot=Math.exp(-380*(t+.14)**2-6*(1+Math.sin(a)))
    const bark=.55+.35*Math.sin(3*a+17*t)+.1*Math.cos(9*a-46*t)
    const chip=edge*(.065+.16*Math.max(0,Math.sin(5*a+2*t))**7+.21*split)
    const ridge=1-chip+.025*Math.cos(5*a+9*t)+.16*knot+
      bark*(.023*Math.sin(19*a+55*t)-.042*Math.exp(-10*fissure*fissure))
    const wear=Math.max(0,-z/.055)**4*Math.exp(-13*t*t)
    const cut=.004*Math.sin(13*a)+.002*Math.sin(21*a)-t*(.047*split+.026*Math.max(0,Math.cos(3*a))**7)
    p.setXYZ(i,x*ridge+.018*Math.cos(t*8)+.006*Math.sin(t*24),
      t+cut*edge*Math.hypot(x,z)/.055,
      z*(ridge-.17*wear)+.012*Math.sin(t*9)+.004*Math.cos(t*21))
    if(end)uv.setXY(i,.5+x*8,.15+z*2.45)
    else uv.setXY(i,uv.getX(i)+.051*knot+.014*Math.sin(4*a+19*t)+.004*Math.sin(7*a-53*t),.31+.69*uv.getY(i))
  }
  log.computeVertexNormals()
  return log
}

export function bankTrail(side,rnd){
  // Place a pair of rows around each timber to form a banked tread.
  const rows=Array.from({length:19},(_,j)=>({d:Math.max(0,j-8)*0.22,rise:0}))
  const posts=[]
  for(let i=0;i<23;i++){
    const d=2.395+i*0.49+(rnd()-0.5)*0.079
    const skew=0.175*(rnd()-0.5)
    posts.push({d,skew})
    rows.push({d:d-0.073,rise:-0.042,skew},{d:d+0.073,rise:0.039,skew},
      {d:d+0.24,rise:0,skew:0})
  }
  for(let d=13.7;d<=17;d+=0.22)rows.push({d,rise:0})
  const terrain=new T.PlaneGeometry(1,1,88,rows.length-1)
  const p=terrain.attributes.position
  for(const [j,row] of rows.entries()){
    for(let i=0;i<=88;i++){
      const s=(i-44)*0.21
      const border=T.MathUtils.smoothstep(Math.abs(s),0.68,1.67)
      const d=row.d+(row.skew||0)*s*(1-border)
      const height=pathY(d)+row.rise*(1-border)+border*(0.14+0.09*Math.sin(i*0.81+d)+0.046*rnd())+0.013*(rnd()-0.5)
      const drop=Math.max(0,8-j)
      const recess=side<0?1.23*T.MathUtils.smoothstep(drop,0,5):0.98*T.MathUtils.smoothstep(drop,0,3)*T.MathUtils.smoothstep(s,0.8,2.4)
      // Pull the bank back at the river bend without folding the outer grid.
      const shoulder=Math.max(0,Math.abs(s)-2.5)
      const edge=border*(0.14*Math.sin(i)+0.07*Math.sin(i*0.52+d*1.7))+Math.min(3.2,shoulder*0.65)
      const x=5.99+recess+d-drop*(side>0?0.065:0.17)+edge*Math.exp(-d/5)
      const fall=0.36*shoulder*Math.exp(-d/2.5)+0.42*T.MathUtils.smoothstep(Math.abs(s),1.85,3.55)*Math.exp(-d/1.26)
      // Return the exposed west bank into the forest floor beyond the bend.
      const end=side<0?T.MathUtils.smoothstep(-s,7.36+0.21*Math.sin(d*3),9.24):0
      p.setXYZ(j*89+i,side*(x+end*(1.46+0.21*Math.sin(j))),height-drop*0.89-fall-end*6.8+
        border*(1-smooth(d,13,16))*(.36*relief(s*.46,d*.48)-.22*smooth(drop,0,6)*n(s,drop)),side*s+pathZ(d,side))
    }
  }
  // Rows advance along X and columns along Z. Reverse the plane's winding
  // so the normal bias pushes receivers out of the trail, not into it.
  const indices=terrain.index.array
  for(let i=0;i<indices.length;i+=3){
    const a=indices[i]
    indices[i]=indices[i+1]
    indices[i+1]=a
  }
  terrain.computeVertexNormals()
  return {terrain,p,rows,posts}
}

const smooth=T.MathUtils.smoothstep
const bend=x=>pathZ(x-5.99,1)
export const trailZ=x=>T.MathUtils.lerp(bend(x),14.8+0.32*(x-32),smooth(x,23,31))
const grade=x=>T.MathUtils.lerp(pathY(x-5.99),11.65,smooth(x,23,28.5))
export function elevation(x,z,buried=false){
  const side=Math.abs(z-trailZ(x))
  const width=1.14+5.9*smooth(x,23,26.4)
  const margin=Math.min(Math.max(side-width,x-39),Math.hypot(x-27.5,z-19.5)-4.5)
  // Retain the former burial surface for neighboring terrain exports.
  const rough=buried?Math.sin(x*1.83+z)+.62*Math.cos(2.7*z-x)+.34*Math.sin(6*x+4*z)
    :1.38*relief(.43*x,.39*z)+.47*n(1.81*x,1.77*z)
    +.24*n(3.84*x,4.78*z)
  const run=x+0.46*T.MathUtils.clamp(z-trailZ(x),-2,2)*smooth(x,23,24.3)*(1-smooth(x,26,28))
  return grade(run)+0.014*rough+smooth(margin,-0.5,2.4)*(0.29+0.26*rough)
    +Math.min(5,Math.max(0,margin-1.3)*0.46)
}

// Lower the old horizon only where the new terrain covers it.
export function underClearing(x,y,z){
  const blend=smooth(x,20.8,22.94)*(1-smooth(Math.abs(z-trailZ(x)),12,15))
  return Math.min(y,T.MathUtils.lerp(y,elevation(x,z,true)-1.4,blend))
}

export function clearing(edge){
  const rows=144
  const geo=new T.PlaneGeometry(1,1,88,rows)
  const {position:p,uv}=geo.attributes
  for(let j=0;j<=rows;j++)for(let i=0;i<89;i++){
    const t=j/rows,u=(i-44)/44
    const a=edge[i],x=a.x+t*24
    const z=trailZ(x)+u*(9.24+7*smooth(t,0,0.44))
    const y=elevation(x,z)+(a.y-elevation(a.x,a.z))*(1-smooth(t,0,0.049))
    const k=j*89+i
    if(!j)p.setXYZ(k,a.x,a.y,a.z)
    else p.setXYZ(k,x,y,z)
    uv.setXY(k,0.5+(z-trailZ(x))/18.48,t)
  }
  const index=geo.index.array
  for(let k=0;k<index.length;k+=3){
    const a=index[k]
    index[k]=index[k+1]
    index[k+1]=a
  }
  geo.computeVertexNormals()
  return geo
}

// The river bends out of sight behind a low, wooded bank.
export function shoreline(x){
  return 11.46+.006*x*x+2.03*Math.sin(.22*x-.46)+1.21*relief(.18*x,4)
}

export function shoreHeight(x,z){
  const bank=z-shoreline(x)
  const rise=smooth(bank,-.8,4.8+1.53*n(x*.16,3))
  const bar=Math.exp(-.6*(bank-1.6)**2)
  return -.39+rise*(3.46+1.62*relief(x*.14,z*.19))+.42*bar+.14*n(x*1.6,z*1.6)
    +smooth(bank,3,7)*1.75*relief(x*.06,z*.14)
}

export function riverBend(){
  const ridge=new T.PlaneGeometry(54,22,180,84).rotateX(-Math.PI/2).translate(0,0,20)
  const p=ridge.attributes.position
  for(let i=0;i<p.count;i++)p.setY(i,shoreHeight(p.getX(i),p.getZ(i)))
  ridge.computeVertexNormals()
  return ridge
}

export function approachHeight(x,z){
  const u=Math.abs(x)-18,v=z-19
  const divide=Math.max(u*1.48,v)+2.62*relief(x*.088,z*.081)
  const rise=smooth(divide,-4,14)
  const spur=relief(.091*x,.074*z)
  const gully=Math.exp(-11*Math.abs(n(.12*x+.033*z,.094*z)+.12*spur))
  const y=-1.5+rise*(9.6+7.82*spur+2.14*relief(x*.22,z*.22)-2.5*gully)
  return underClearing(x,y,z)
}

export function forestSlope(side){
  const hill=new T.PlaneGeometry(34,40,92,98).rotateX(-Math.PI/2)
  const points=hill.attributes.position
  for(let j=0;j<points.count;j++){
    const x=points.getX(j)+side*17,z=points.getZ(j)+18
    points.setXYZ(j,x,approachHeight(x,z),z)
  }
  hill.computeVertexNormals()
  return hill
}

// Offset faults create runs of exposed limestone interrupted by gullies.
// Both the complete section and installed inward face sample this field.
export function ridgeRock(x,y,z){
  const fault=relief(.128*x+.033*y,.121*z-.021*x)
  const bedding=n(.16*x,.35*y+.094*z)
  const wall=smooth(fault+.24*bedding,-.3,.52)
  return wall*(1.18+.61*bedding+.27*relief(.59*x,.42*z))
}

export function ridgeSection(a,t){
  const {cos,sin,abs,max,PI}=Math
  const {smoothstep:s,lerp}=T.MathUtils
  const c=cos(a),v=sin(a)
  // Broad divides run obliquely to the hollow. Carry each summit into
  // its own spur rather than stretching one profile around the valley.
  const divide=relief(1.23*c+7,1.23*v)
  const shoulder=11+10*divide+5*sin(a*3+1.3)+6*c
  const inner=16+3*sin(2*a)+4*relief(1.6*c,1.6*v)
  const outer=39+shoulder+6*relief(2*c,2*v)
  const radius=lerp(outer,inner,t)
  const x=radius*c
  const z=radius*v
  const saddle=.44+.13*sin(3*a)+.11*divide
  const run=t<saddle?t/saddle:(1-t)/(1-saddle)
  const crest=s(run,0,1.1)
  const spur=relief(x*.066,z*.067)
  const seam=relief(.091*x,.059*z)
  const bench=s(seam+.27*run,-.05,.17)
  const ravine=s(-z,16,24)*(1-s(abs(x-10),6,16))
  const rise=(16+5*divide+4.1*sin(3*a+.26)+2.23*cos(5*a))*(1-.82*ravine)
  const y=-2.9+rise*crest+sin(Math.PI*t)*(6.43*spur+2.6*bench)+.56*relief(.24*x,.26*z)
  return {x,y,z,divide,spur,bench}
}

export function highlandRidge(cenoteDistance){
  function terrain(angle,t){
    const u=Math.cos(angle),v=Math.sin(angle)
    const r=19+18*t+2.4*relief(2*u,2*v)+t*5.7*relief(3*u+7,3*v)
    const x=r*Math.cos(angle),z=r*Math.sin(angle)
    const undulation=7.7*relief(x*.083,z*.074)+2.86*relief(x*.21,z*.21)
    // Fit the same divides to the installed inner approach. Reserve
    // the outer descending face for the complete standalone landform.
    const {divide,spur,bench}=ridgeSection(angle,1-.56*t)
    const saddle=.62*divide+.38*relief(1.63*u,1.63*v)
    const height=-2+smooth(t,0,.91+.19*saddle)*(15.7+.61*undulation+3.1*spur+2.6*bench+4.38*saddle)
    // Lift the terrain and its planting together over the cave and skylight.
    const roof=11-14*smooth(cenoteDistance(x,z),11.5,17.8)+Math.max(0,undulation*.42)
    const valley=T.MathUtils.smoothstep(-z,19,25)*(1-T.MathUtils.smoothstep(Math.abs(x-10),8,13))
    // The ravine must not lower the roof or the trees rooted on it.
    const shoulder=smooth(z,12,24)*(1-smooth(x,11,19))*smooth(t,.21,.56)
    const exposure=shoulder*ridgeRock(x,height,z)
    return [x,underClearing(x,Math.max(roof,T.MathUtils.lerp(height,-3,valley)+exposure),z),z]
  }
  const ridge=new T.PlaneGeometry(1,1,224,32)
  const p=ridge.attributes.position
  for(let i=0;i<p.count;i++){
    p.setXYZ(i,...terrain((p.getX(i)+0.5)*Math.PI*2,p.getY(i)+0.5))
  }
  ridge.computeVertexNormals()
  return {ridge,terrain}
}

// A bedding joint retreats below a cantilevered cap. Keep a low resolution
// version for the repeated riverbank instances, with the same cross-section.
export function bankShelf(detail=1){
  const count=detail*16,steps=5
  const bands=[[0,-.8],[.72,-.76],[.91,-.56],[.86,-.24],[.69,-.12],
    [.76,.01],[1.04,.12],[1.06,.43],[.96,.6],[.81,.69],[.51,.76],[0,.8]]
  const g=new T.PlaneGeometry(1,1,count,bands.length-1)
  const {position:p,uv}=g.attributes
  for(let i=0;i<p.count;i++){
    const a=(i%(count+1)%count)*Math.PI*2/count
    const [r,h]=bands[Math.floor(i/(count+1))]
    const c=Math.cos(a),s=Math.sin(a)
    const radius=r/(Math.abs(c)**4+Math.abs(s)**4)**.25
    const x=c*radius,z=s*radius
    const seam=n(x*1.6,z*1.6)
    const edge=1+.14*seam+.098*n(steps*x,steps*z)-.32*smooth(x+.73*z,.69,1.36)
    const crack=Math.exp(-24*Math.abs(z+.36*x-.38+.094*seam))
    const joint=smooth(x-.69*z+.19*seam,.25,.32)
    const y=h+.126*seam-.12*x+.082*n(5*x,5*z)-.27*crack-.16*joint
    const u=Math.min(.91+.15*z,x*edge+.23*h-.14*z),v=z*edge+.12*h+.15*seam-.17*joint
    p.setXYZ(i,u,y,v)
    uv.setXY(i,.72*u+.24*y,.72*v+.53*y)
  }
  g.computeVertexNormals()
  return g
}
