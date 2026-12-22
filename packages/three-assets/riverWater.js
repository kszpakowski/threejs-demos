import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import * as T from 'three'
import {ImprovedNoise} from 'three/addons/math/ImprovedNoise.js'
const flowNoise=new ImprovedNoise()

// x, receiving water level, impact z, width, source height, source z
export const spills=[
  [5.12,6,-14.81,0.69,6.72,-15.62],[7.16,6,-15.23,0.42,6.72,-15.98],
  [8.69,6,-14.98,0.52,6.72,-15.7],
  [6.87,6.72,-19.43,0.98,8.25,-21.87],[8.35,6.72,-19.73,0.57,8.25,-21.89]
]
// The three lobes erode different distances downstream. The same offset
// shapes the rock, upper pool perimeter and incident water.
export function lipOffset(x){
  const lobe=(c,w)=>Math.exp(-((x-c)**2)/w)
  return .24*lobe(5.12,.66)-.12*lobe(7.16,.41)+.13*lobe(8.69,.55)
}
export const chuteDrift=t=>.48*(1-t)+.112*Math.sin(t*6.28)

// Each section gives the center of the water surface and the wetted width in metres.
// The foot, lip and head of a step have independent tangents.
export const mainChannel=[
  [6.45,5.63,-9.6,1.3],[6.02,4.52,-8,1.45],[5.9,3.54,-7,0.87],
  [5.4,2.52,-6.2,1.05],[5.28,2.38,-5.7,0.99],[4.98,2.21,-5.1,0.82],
  [4.67,1.76,-4.43,0.78],[4.39,1.59,-3.96,1.08],[4.17,1.56,-3.38,1.54],
  [3.43,1.52,-2.49,1.07],[3.15,1.38,-2.13,1.05],[2.98,0.83,-1.78,1.12],
  [2.81,0.82,-1.44,1.17],[2.65,0.61,-1.1,1.12],[2.44,0.59,-0.28,1.17],[2.21,0.44,0.17,1.09],
  [2.09,-0.11,0.83,1.36]
]
export const sideChannel=[
  [4.57,1.42,-3.42,0.26],[4.54,1.57,-3.07,0.45],[4.49,1.48,-2.67,0.54],[4.48,1.31,-2.4,0.48],
  [4.34,1.06,-1.95,0.66],[4.08,1.02,-1.37,0.87],[3.86,0.87,-0.86,0.91],
  [3.66,0.49,-0.31,0.52],[3.63,0.44,0.16,0.34],[3.62,-0.08,0.9,0.47]
]
export const trickle=[
  [4.16,1.04,-1.68,0.38],[4.57,0.94,-0.94,0.26],[4.63,0.43,-0.37,0.11],
  [4.61,0.29,0.35,0.23],[4.44,-0.06,0.97,0.17]
]
export const outlets=[mainChannel,sideChannel].map(path=>{
  const [x,,z]=path.at(-1)
  return new T.Vector2(x,z)
})

export function channel(rows,index,bed,compact=false){
  const curve=new T.CatmullRomCurve3(rows.map(([x,y,z])=>new T.Vector3(x,y,z)))
  const w=new T.CatmullRomCurve3(rows.map(([,,,width],i)=>new T.Vector3(width,i,0)))
  const g=new T.PlaneGeometry(1,1,compact?14:bed?26:44,rows.length*(compact?6:13))
  const {position,uv}=g.attributes
  for(let i=0;i<position.count;i++){
    const t=1-uv.getY(i), u=uv.getX(i)-0.5
    const p=curve.getPoint(t)
    const width=w.getPoint(t).x
    const across=2*Math.abs(u)
    const a=u*(width+(bed?(index===0?0.42:0.19):0))
    const z=p.z
    p.x+=a+0.026*Math.sin(13*a+5*z)
    p.z+=a*0.19
    p.y+=0.026*Math.cos(17*a+z*2)+0.012*Math.sin(37*a-z*3)
    // Displace perpendicular to the flow so steep runs retain their relief.
    const tangent=curve.getTangent(t)
    const normal=tangent.clone().cross(new T.Vector3(1,0,0.19)).normalize()
    const bank=across**3
    // The branch starts beneath the parent surface, follows its tangent and
    // rises at the outer edge instead of running diagonally over the pool.
    const blend=index===1?T.MathUtils.smoothstep(z,-3.39,-2.75):1
    const scale=Math.min(1,width)*blend
    const twist=Math.sin(3.7*z+index)+0.4*Math.cos(8.9*z+u)
    if(bed){
      p.x+=bank*(0.14*twist+0.043*Math.sin(z*16+u*5))
      const fracture=0.075*Math.sin(13*a+4*z)*Math.cos(6*z-11*a)
      const lip=0.12*Math.sin(3.2*z+6*a)
      p.addScaledVector(normal,-0.13+fracture+bank*(lip-0.44*across**6))
      p.y-=0.24*bank
      if(!compact&&t>0){
        const weather=T.MathUtils.smoothstep(t,0,.09)
        const pocket=flowNoise.noise(3*u,z*1.3,1+index)
        const step=Math.tanh(4*Math.sin(z*4.6+1.45*pocket))
        p.x+=weather*(u*(.29+.48*pocket)+.075*step)
        p.y+=weather*(.086*step+.13*pocket-.06+.16*bank)
      }
    }else{
      const lane=u+0.035*twist
      const ribs=Math.sin(19*lane+0.8*Math.sin(2.6*z))
      const ridge=0.037*ribs+0.019*Math.sin(47*lane+3*z)
      p.addScaledVector(normal,scale*(0.041+ridge-0.17*bank))
      p.x+=scale*bank*0.063*twist
    }
    if(!bed&&!compact&&t>0){
      // Keep the upstream weld exact. Separate fast tongues from the
      // slower margins and let each bank pinch independently.
      const wet=T.MathUtils.smoothstep(t,0,.09)*blend*T.MathUtils.smoothstep(width,.08,.72)
      const curl=flowNoise.noise(4*u,z*.88,index+.3)
      const ripple=flowNoise.noise(u*13+curl,z*2.7,.76)
      const fall=Math.max(0,-tangent.y)
      const impact=Math.exp(-((p.y-.17)**2)/.085)
      const run=flowNoise.noise(z*1.76,u*2.41,index)
      const spread=.41*run+.24*curl+.18*impact-.36*t**10
      // Eddies expand at the foot of a step. Confine the current
      // between the stones before allowing it to fan out again.
      const shelf=1-fall
      const surge=.11*Math.sin(3*z+curl*4)*shelf
      if(index===2){
        // Keep the narrow tributary below the right bank as the flow
        // gathers. Its first crest must not climb above the parent.
        const shoulder=Math.exp(-((z+1.07)**2)/.14)
        p.y-=.14*shoulder
        p.x-=.085*shoulder
      }
      p.x+=wet*(width*u*(spread+surge)+.07*curl+.027*ripple)
      p.z+=wet*.063*Math.sin(12*u+4*z)*shelf
      p.z+=wet*(.21*curl+.085*ripple+.11*fall)*(1+bank)
      p.y+=wet*(.077*ripple+.13*curl-.085*bank+.23*t**9*run)
      p.addScaledVector(normal,wet*(.17*run+.071*ripple+.085*fall)*(1-bank))
    }
    position.setXYZ(i,...p.toArray())
    uv.setXY(i,u+0.5,z+index*17)
  }
  g.computeVertexNormals()
  return g
}

// Bank blocks overlap the continuous bed. Keep each shelf below the
// center of the live flow and leave the upstream boundary untouched.
export function cascadeBanks(){
  const parts=[mainChannel,sideChannel,trickle].map((rows,i)=>channel(rows,i,true))
  // Return both banks under the bed, sharing the top perimeter exactly.
  for(const bed of parts.slice()){
    const {position,uv}=bed.attributes
    const n=bed.parameters.widthSegments,m=bed.parameters.heightSegments
    const base=new T.PlaneGeometry(1,1,n,m+2)
    const p=base.attributes.position
    for(let j=0;j<=m+2;j++){
      const row=Math.min(m,Math.max(0,j-1))*(n+1)
      for(let i=0;i<=n;i++){
        const k=row+n-i,at=j*(n+1)+i
        const depth=j===0||j===m+2||i===0||i===n?0:.32+.24*Math.sin(i*Math.PI/n)
        p.setXYZ(at,position.getX(k),position.getY(k)-depth,position.getZ(k))
        base.attributes.uv.setXY(at,uv.getX(k),uv.getY(k)-depth)
      }
    }
    base.computeVertexNormals()
    parts.push(base)
  }
  for(const [index,rows] of [mainChannel,sideChannel,trickle].entries()){
    for(let i=1;i<rows.length;i++){
      const [x,y,z,w]=rows[i]
      for(const side of [-1,1]){
        const phase=7*i+side+index*4
        const reach=(.22+.25*Math.sin(phase)**2)*Math.min(1,w+.32)
        const stone=new T.SphereGeometry(1,13,9)
        const p=stone.attributes.position
        for(let k=0;k<p.count;k++){
          const a=p.getX(k),b=p.getY(k),c=p.getZ(k)
          const r=1+.22*flowNoise.noise(1.7*a+phase,b*2,1.7*c)
          p.setXYZ(k,(a+.18*c)*r,Math.tanh(1.6*b)*r-.14*a,c*r)
        }
        stone.computeVertexNormals()
        stone.scale(reach*(1.54+.34*Math.cos(phase)),reach*.88,reach*(1.45+.53*Math.sin(phase))).rotateY(phase*.74)
        stone.translate(x+side*(w*.5+reach*.34),y-.24+.11*Math.cos(phase),z+.12*side)
        parts.push(stone)
      }
    }
  }
  return mergeGeometries(parts)
}

export function waterGrid(){
  const g=new T.PlaneGeometry(2,2,236,222).rotateX(-Math.PI/2)
  const p=g.attributes.position
  // Allocate most vertices to the playable pool and keep the far plane covered.
  function stretch(t,limit){
    return 10*t+(limit-10)*Math.sign(t)*Math.abs(t)**12
  }
  for(let i=0;i<p.count;i++)p.setXYZ(i,stretch(p.getX(i),22.5),0,stretch(p.getZ(i),21))
  return g
}


export const bladeRows=19,bladeCols=9,stemVertices=30
export function leafDrift(full=true){
  const blades=[]
  let index=0
  scatterLitter((color,x,y,z,sx,sy,sz,rx,ry)=>{
    const k=index++,phase=4.31*k
    const twist=Math.sin(phase),roll=Math.cos(phase*1.83)
    const length=sx*(1+.23*roll),width=sz*(.92+.28*Math.sin(k*7.9))
    const g=new T.PlaneGeometry(1,1,bladeCols-1,bladeRows-1)
    const {position:p,uv}=g.attributes
    const colors=new T.BufferAttribute(new Float32Array(p.count*3),3)
    const base=new T.Color([0xc47529,0x995025,0xd7ac39,0x956b32,0xc3531d,0x9b962b,0x894122,color][k%8])
    for(let i=0;i<p.count;i++){
      const u=2*uv.getX(i)-1,t=uv.getY(i)
      const skew=.46+.49*roll
      const w=.009+Math.sin(Math.PI*t)**(.68+.21*twist)*(1+skew*(.5-t))
      const nick=Math.exp(-((t-.49-.26*roll)**2)*590)
      const bite=Math.exp(-((t-.62+.21*twist)**2)*282)*(roll<-.2&&u>0?.31:0)
      const scar=k%3===0?.34:.17
      const edge=1+Math.abs(u)**4*(.048*Math.sin(58*t+u*5+phase)-bite-scar*nick*(u*roll>0?1:0))
      const curl=u*u*(1.06+.69*twist)+twist*u*(t-.5)+.21*Math.sin(t*15+phase)*u*u
      const spine=(1.71+1.17*roll)*t**5+.66*(1-t)**5+.42*Math.sin(6*t+phase)
      const rib=Math.exp(-260*u*u)
      p.setXYZ(i,length*(2*t-1),sy*(spine+w*curl+.12*rib),width*w*(edge*u+.42*twist+.16*Math.sin(5*t+phase)))
      const c=base.clone().lerp(new T.Color(0x48220e),.39*Math.abs(u)**3+.13*nick)
      c.lerp(new T.Color(0x482308),Math.min(.7,bite+Math.abs(u)**4*nick))
      c.multiplyScalar(.94+.09*Math.sin(t*37+phase)+.19*rib)
      colors.setXYZ(i,c.r,c.g,c.b)
    }
    g.setAttribute('color',colors)
    g.computeVertexNormals()
    const basePoint=new T.Vector3().fromBufferAttribute(p,p.count-5)
    const stem=new T.TubeGeometry(new T.QuadraticBezierCurve3(basePoint,
      basePoint.clone().add(new T.Vector3(-length*.19,-.003,.003*roll)),
      basePoint.clone().add(new T.Vector3(-length*(.33+.13*twist),.007*twist,.008*roll))),4,.0011,5,false)
    const stalk=new T.BufferAttribute(new Float32Array(stemVertices*3),3)
    for(let i=0;i<stalk.count;i++)stalk.setXYZ(i,.22,.094,.021)
    stem.setAttribute('color',stalk)
    for(const piece of [g,stem]){
      piece.rotateY(ry).translate(x,y-sy*(1.28+.27*twist),z)
      blades.push(piece)
    }
  },full)
  return mergeGeometries(blades)
}

export function scatterLitter(litter,full=true){
  if(full)for(let i=0;i<36;i++) {
    litter(i%3?0xa5742d:0x765030,4.42*Math.sin(i*9.17),0.012,4.5+5*Math.sin(i*4.92),0.079,0.008,0.039,0,i)
  }
  for(let i=0;i<10;i++){
    const x=-1.52+0.29*Math.sin(i*1.52)
    litter(0xc69b27,x,0.011,1.38+0.19*Math.sin(i*2.7),0.063,0.007,0.032,0,i)
  }
}

const smooth=T.MathUtils.smoothstep,mix=T.MathUtils.lerp
// Parameter t increases upstream. The last downstream row is a copy of
// the displaced channel boundary, including the angled underwater apron.
export function basin(upper,bed){
  const join=upper?null:channel(mainChannel,0,bed)
  const cols=upper?56:join.parameters.widthSegments,rows=upper?54:76
  const g=new T.PlaneGeometry(1,1,cols,rows)
  const {position:p,uv}=g.attributes
  for(let i=0;i<p.count;i++){
    const u=uv.getX(i)-0.5,t=uv.getY(i)
    let x=7+u*7.16,y=upper?6.72:6,z=upper?mix(-15.72+lipOffset(x),-20.56,t):mix(-9.6,-15.68,t)
    const s=upper?1:smooth(t,0,.36)
    const shallow=upper?smooth(t,0,.39):smooth(t,.2,.61)
    // Gravel accumulates inside the bend below the broad western spill.
    const shoal=upper?0:(1-smooth(x,4.55,5.88))*(1-smooth(Math.abs(z+13.78),.2,1.14))
    const depth=(.12+.55*shallow)*(1-.78*smooth(Math.abs(u),.23,.46))*(1-.83*shoal)
    const grain=.034*Math.sin(6*x+z)*Math.cos(8*z-x)+.012*Math.sin(17*x+10*z)
    if(bed)y+=grain-depth
    if(!upper){
      const k=i%(cols+1),q=join.attributes.position
      const length=t*6.08
      const ramp=1-Math.exp(-length*1.94)
      x=mix(q.getX(k)+.269*length,x,s)
      z=mix(q.getZ(k)-length,z,s)
      y=mix(q.getY(k)+.358*ramp,y,s)
    }
    p.setXYZ(i,x,y,z)
    uv.setXY(i,s,depth)
  }
  g.computeVertexNormals()
  join?.dispose()
  return g
}

// Water sheets follow the measured scoured profiles. Accelerate the vertical
// drop past each lip and let the last row penetrate the receiving surface.
// The basin and animated shader use a continuous feed. Export sheets
// share vertices across the roll and separate along free edges below it.
export function curtain([x,y,z,w,top,start],index,compact=false){
  const seams=compact?[0,1]:[0,.067,.107,.253,.316,.48,.675,.72,.858,.947,1]
  const ribbons=[]
  for(let strip=0;strip<seams.length-1;strip++){
    const left=seams[strip],right=seams[strip+1]
    const g=new T.PlaneGeometry(1,1,compact?26:Math.max(3,Math.round((right-left)*68)),compact?38:56)
    const {position:p,uv}=g.attributes
    for(let i=0;i<p.count;i++){
      const t=1-uv.getY(i),f=uv.getX(i)
      const u=mix(left,right,f)-.5
      const side=2*Math.abs(u),tall=index>2
      const fall=tall?t**1.35:Math.max(0,(t-.47)/.53)**2
      // Arc forward through the lip. The toe must not curl back upstream.
      const run=tall?t:t*(1.62-.62*t)
      const ribs=.59*Math.sin(24*u+index+6*t)+.44*Math.cos(52*u-7*t)
      // Let the upper channels open over separate shoulders, then
      // converge at the original surveyed impact centers.
      const split=tall?Math.sin(Math.PI*t)*Math.tanh(14*(u+.19))*.085:0
      const fan=tall?1:(1+.28*smooth(t,.42,.71)*smooth(index,0,1))
      const lane=split+fan*w*u*(1+.14*Math.sin(9*t+index)+.18*t+.46*(1-smooth(t,0,.42)))+.043*Math.sin(8*t+index)
      const drift=tall?chuteDrift(t):(.04+.061*index)*Math.sin(Math.PI*t)
      const flight=compact?0:smooth(t,tall?.21:.51,.88)
      const eddy=Math.sin(16*u+index+3*t)+.47*Math.sin(42*u-3*t)
      const braid=flight*.009*eddy
      const toe=compact?0:smooth(t,.9,1)*(.037*Math.sin(35*u+index)+.021*Math.cos(77*u))
      const part=smooth(flight,.04+.21*Math.sin(strip*8)**2,1)
      const tongue=part*(.42+.24*Math.cos(strip*3.4)+.24*smooth(t,.86,1))
      const pull=w*(.5-f)*(right-left)*tongue
      const jet=part*(.014*Math.sin(7*t+strip*3.7)+.019*Math.cos(strip*2.7))
      p.setXYZ(i,x+lane+drift+braid+pull+jet,top+.012-(top-y+.078)*fall+.025*ribs-.034*side**4-toe,
        mix(start,z,run)+.061*part*Math.cos(strip*4.6)+flight*(.02*eddy+.008*Math.sin(82*u+index))+.032*ribs*t+(tall?0:.074*Math.sin(Math.PI*t)))
      uv.setXY(i,u+.5,(tall?2.36:1.41)*t+index*4)
    }
    g.computeVertexNormals()
    ribbons.push(g)
  }
  return compact?ribbons[0]:mergeGeometries(ribbons)
}

// Freeze an impact fan and airborne beads for the static GLB. The scene
// supplies the receiving pool and time-driven spray separately.
export function spillFoam([x,y,z,w]){
  const pieces=[]
  let seed=846
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  // A low continuous raft of aerated water breaks into a ragged
  // perimeter. Keep the highest crests directly under the jets.
  const fan=new T.PlaneGeometry(1,1,112,54)
  const {position:p,uv}=fan.attributes
  for(let i=0;i<p.count;i++){
    const u=uv.getX(i)*2-1,v=uv.getY(i)*2-1
    const a=12*u+2*Math.sin(6*v)
    const b=13*v+Math.sin(19*u)
    const roll=.44*Math.cos(a)+.32*Math.sin(b)+.21*Math.sin(3*a+2*b)
    const edge=1-.23*u*u+.13*roll
    const swell=Math.exp(-3.5*v*v)*(1-u**4)
    const crest=.038*roll+.013*Math.sin(7*a-4*b)+.012*rand()
    p.setXYZ(i,x+u*(.68*w+.05)*(1-.18*v*v+.061*roll),
      y-.049+.061*swell+crest*(.29+.97*swell),z+v*edge*.29+.046*roll)
    uv.setXY(i,.5+.49*u,.5+.49*v)
  }
  fan.computeVertexNormals()
  pieces.push(fan)
  for(let i=0;i<326;i++){
    const u=rand()-.5,a=rand()*6.283,speed=.62+rand()*1.76
    const t=rand()*2*speed/9.81
    const size=.002+.008*rand()**2
    pieces.push(new T.SphereGeometry(1,4,3).scale(size,size*1.72,size).rotateZ(.69*Math.cos(a))
      .translate(x+w*u+.65*t*Math.cos(a),y+speed*t-4.905*t*t,z+.72*t*Math.sin(a)))
  }
  return mergeGeometries(pieces)
}
