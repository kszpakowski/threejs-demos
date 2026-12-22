import * as T from 'three'
export const pathY = d => 5.2+Math.max(0,d-2.2)*0.32
export const pathZ = (d,side) => side*0.095*Math.max(d-2,0)**1.55

export function litterBlade(){
  const g=new T.PlaneGeometry(1,1,6,2)
  const p=g.attributes.position
  for(let i=0;i<p.count;i++){
    const x=p.getX(i)*2,z=p.getY(i)*2
    p.setXYZ(i,x,0.18*x*x+0.11*Math.abs(z)+0.06*x*z,z*(1-x*x)+0.21*x*x)
  }
  g.computeVertexNormals()
  return g
}


export function timberGeometry(){
  const log=new T.CylinderGeometry(0.055,0.047,1,10,14)
  const vertices=log.attributes.position
  for(let i=0;i<vertices.count;i++){
    const t=vertices.getY(i)
    vertices.setZ(i,vertices.getZ(i)+0.012*Math.sin(t*9)+0.004*Math.cos(t*21))
    vertices.setX(i,vertices.getX(i)+0.018*Math.cos(t*8)+0.006*Math.sin(t*24))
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
      p.setXYZ(j*89+i,side*(x+end*(1.46+0.21*Math.sin(j))),height-drop*0.89-fall-end*6.8,side*s+pathZ(d,side))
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
export function elevation(x,z){
  const side=Math.abs(z-trailZ(x))
  const width=1.14+5.9*smooth(x,23,26.4)
  const margin=Math.min(Math.max(side-width,x-39),Math.hypot(x-27.5,z-19.5)-4.5)
  const rough=Math.sin(x*1.83+z)+0.62*Math.cos(2.7*z-x)+0.34*Math.sin(6*x+4*z)
  const run=x+0.46*T.MathUtils.clamp(z-trailZ(x),-2,2)*smooth(x,23,24.3)*(1-smooth(x,26,28))
  return grade(run)+0.014*rough+smooth(margin,-0.5,2.4)*(0.29+0.26*rough)
    +Math.min(5,Math.max(0,margin-1.3)*0.46)
}

// Lower the old horizon only where the new terrain covers it.
export function underClearing(x,y,z){
  const blend=smooth(x,20.8,22.94)*(1-smooth(Math.abs(z-trailZ(x)),12,15))
  return Math.min(y,T.MathUtils.lerp(y,elevation(x,z)-1.4,blend))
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
export function shoreHeight(x,z){
  const edge=10.72+0.006*x*x+0.22*Math.sin(1.7*x)+0.13*Math.cos(x*3)
  const rise=T.MathUtils.smoothstep(z-edge,-0.65,5.6)
  return -0.28+3.45*rise+0.26*Math.sin(x*1.23+z)*rise+0.12*Math.cos(x*3-z*2)
}

export function riverBend(){
  const ridge=new T.PlaneGeometry(54,22,180,84).rotateX(-Math.PI/2).translate(0,0,20)
  const p=ridge.attributes.position
  for(let i=0;i<p.count;i++)p.setY(i,shoreHeight(p.getX(i),p.getZ(i)))
  ridge.computeVertexNormals()
  return ridge
}

export function approachHeight(x,z){
  const rise=T.MathUtils.smoothstep(Math.max((Math.abs(x)-18)*1.48,z-19),0,13)
  return underClearing(x,-1.5+rise*(10+2*Math.cos(x*0.52)+1.6*Math.sin(z*0.72+x*0.19)),z)
}

export function forestSlope(side){
  const hill=new T.PlaneGeometry(34,40,52,55).rotateX(-Math.PI/2)
  const points=hill.attributes.position
  for(let j=0;j<points.count;j++){
    const x=points.getX(j)+side*17,z=points.getZ(j)+18
    points.setXYZ(j,x,approachHeight(x,z),z)
  }
  hill.computeVertexNormals()
  return hill
}

export function highlandRidge(cenoteDistance){
  function terrain(angle,t){
    const r=19+18*t+1.6*Math.cos(5*angle)+1.2*Math.sin(11*angle+3*t)
    const x=r*Math.cos(angle),z=r*Math.sin(angle)
    const undulation=2.1*Math.sin(5*angle+1.2*t)+1.2*Math.sin(13*angle)+0.4*Math.cos(x*1.1+z)
    const height=-2+T.MathUtils.smoothstep(t,0,0.91)*(16.6+undulation)
    // Lift the terrain and its planting together over the cave and skylight.
    const roof=11-14*T.MathUtils.smoothstep(cenoteDistance(x,z),11.5,14.5)
    const valley=T.MathUtils.smoothstep(-z,19,25)*(1-T.MathUtils.smoothstep(Math.abs(x-10),8,13))
    // The ravine must not lower the roof or the trees rooted on it.
    return [x,underClearing(x,Math.max(roof,T.MathUtils.lerp(height,-3,valley)),z),z]
  }
  const ridge=new T.PlaneGeometry(1,1,176,16)
  const p=ridge.attributes.position
  for(let i=0;i<p.count;i++){
    p.setXYZ(i,...terrain((p.getX(i)+0.5)*Math.PI*2,p.getY(i)+0.5))
  }
  ridge.computeVertexNormals()
  return {ridge,terrain}
}
