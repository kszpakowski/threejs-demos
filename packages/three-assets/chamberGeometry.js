import {woodAxis} from './woodAxis.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import * as T from 'three'
import {ImprovedNoise} from 'three/addons/math/ImprovedNoise.js'
import {grid} from './cenoteGrid.js'
import {bedLevel} from './cenoteStone.js'

export const origin=[-11,0,-27]
export const waterJoin=-7.6
const noise=new ImprovedNoise()
const {sin,cos,PI}=Math
const tau=2*PI
const v=(...p)=>new T.Vector3(...p)

export function chamberShell(){
  // The missing sector faces the open end of the old vault.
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
    y+=portal*Math.max(0,1-Math.abs(j-34)/12)*(1.17*portal-.53)
    // Undercut the east wall above the rising gravel and leave a lip.
    const east=T.MathUtils.smoothstep(sin(a),.77,.98)
    r+=east*(1.07*Math.exp(-((y-1.6)**2)/.94)-.64*Math.exp(-((y-3.1)**2)/.42))
    const ledge=sin(4*y+2*n+sin(7*a)+1.2*sin(3*a))
    // Preserve the passage seam and the rim used by the root sockets.
    // Broken limestone beds weather at different rates along vertical joints.
    const blend=T.MathUtils.smoothstep(Math.abs(i-128),14,28)*(1-T.MathUtils.smoothstep(b,.32,.78))
    const joint=noise.noise(x*.61,1.3,z*.61)
    const fault=noise.noise(x*.29,y*.25,z*.29)
    const bed=y+.42*fault+.21*sin(a*5)+.28*joint
    const notch=Math.exp(-((bed-2.21)**2)/.21)
    const pocket=T.MathUtils.smoothstep(fault+.34*n,-.08,.46)
    const fracture=noise.noise(x*.55,y*.32,z*.55)
    const step=Math.tanh(3*sin(2.1*bed+2.7*joint+2.1*fracture))
      *T.MathUtils.smoothstep(fracture,-.54,.34)
    r+=.35*ledge*(1-b)*(1-.88*blend)
    r+=blend*(1.02*joint+.47*step+.65*fault+.38*fracture+1.34*notch*pocket+.38*Math.exp(-62*joint*joint))
    y+=blend*(.16*joint+.12*fault)
    y+=b*(.14*noise.noise(x*6,y*6,z*6)+.24*sin(9*a)*cos(3*r))
    r+=n*.87+(.5*cos(5*a)+.25*sin(11*a))*(1-b)
    y+=n*(.25+b*.8)+.4*sin(4*a)*b
    // Project the western beds over the calcite crown. Fade back into
    // the original roof well before the skylight and the tunnel seam.
    const west=T.MathUtils.smoothstep(-sin(a),.73,.98)
    const shelf=T.MathUtils.smoothstep(y+.58*n,3.6,6.15)*(1-T.MathUtils.smoothstep(b,.12,.68))
    r-=west*shelf*(1.83+.41*ledge+.76*n)
    return [r*sin(a),y,r*cos(a),i/w*10,j/27,.71+n*.64+.17*ledge-blend*(.23*notch+.19*pocket+.11*step)]
  },(i,j)=>i>=116&&i<140&&j<34)
  const {position:wall,color:tint}=shell.attributes
  for(let i=0;i<wall.count;i++){
    const x=wall.getX(i),y=wall.getY(i),z=wall.getZ(i)
    const moss=T.MathUtils.smoothstep(noise.noise(x*.65,y*1.6,z*.65)+.16*sin(y*3),.06,.58)
    const c=Math.max(.15,tint.getX(i))*T.MathUtils.lerp(.48,1,T.MathUtils.smoothstep(y,0,.7))
    tint.setXYZ(i,c*(1-.55*moss),c*(1-.21*moss),c*(1-.73*moss))
  }
  return shell
}

export function passageShell(shell,edge){
  const w=256
  const rim=[]
  for(let j=0;j<34;j++)rim.push([116,j])
  for(let i=116;i<=140;i++)rim.push([i,34])
  for(let j=33;j>=0;j--)rim.push([140,j])
  const lip=rim.map(([i,j])=>v().fromBufferAttribute(shell.attributes.position,j*(w+1)+i))
  const last=edge.attributes.position
  const offset=v(...origin)
  // Preserve all 241 displaced vertices at the join and all 93 jamb vertices.
  return grid(240,36,(i,j)=>{
    const t=j/36,segment=Math.min(91,Math.floor(i*92/240))
    const left=Math.ceil(segment*240/92),right=Math.ceil((segment+1)*240/92)
    const k=segment+(i-left)/(right-left),l=Math.floor(k)
    const start=lip[l].clone().lerp(lip[Math.min(92,l+1)],k-l)
    const p=v().fromBufferAttribute(last,last.count-241+i).sub(offset)
    start.lerp(p,t)
    start.x-=1.22*sin(t*PI)
    start.y+=sin(t*PI)*(.24+.17*noise.noise(i*.09,t*6,1))
    // Terminate bedding planes at oblique faults before the two jambs.
    const a=PI*i/240
    const fold=noise.noise(start.x*.74,start.y*.61,start.z*.86)
    const fault=noise.noise(start.x*1.7,start.y*2.7,start.z*1.36)
    const pocket=Math.exp(-9*Math.abs(fold+.15*fault))
    const grain=noise.noise(start.x*4,start.y*4,start.z*4)
    // Warp each bedding contact through the rock, then cut back the
    // softer stratum below it. The relief fades at both surveyed ends.
    const level=start.y+.12*start.z+.17*fold+.038*fault
    const bed=noise.noise(start.x*.45,level*3.1,start.z*.54)
    const ledge=Math.tanh(5*bed+1.4*fold)
    const seam=Math.exp(-10*Math.abs(bed+.1))
    const side=cos(a)**2
    const d=sin(PI*t)*(.32*fold+.16*fault+.18*pocket+.094*grain+side*(.21*ledge+.12*seam))
    start.x-=d*cos(a)
    start.y+=d*sin(a)
    const light=(.71+.22*(1-t)**2+.25*fold-.21*pocket+.18*fault-.32*side*seam)*(.64+.36*T.MathUtils.smoothstep(start.y,-.2,.6))
    return [...start.toArray(),i/63+.16*fold,j/14+.07*fault,Math.max(.16,light)]
  })
}

export function flowstone(width=768,height=192){
  // Flowstone thickens where water fans onto the floor and at the ceiling.
  const body=grid(width,height,(i,j)=>{
    const a=tau*i/width,t=j/height,y=10.6*t-1.42
    const foot=Math.exp(-Math.max(0,y)*.97)
    const sheet=noise.noise(4*sin(a),.37*y,4*cos(a))
    const phase=a+.145*sheet+.022*sin(1.6*y+4*a)+.012*sin(3*y+7*a)
    const runnel=(1-Math.abs(sin(phase*17+.35*sin(11*a)+.12*y)))**2
    const crinkle=noise.noise(11*sin(a),y*.71,11*cos(a))
    const grain=noise.noise(36*sin(a),y*6,36*cos(a))
    const flute=.14*sin(phase*15)+.09*sin(phase*31)-.105*runnel+.1*crinkle
    const crown=T.MathUtils.smoothstep(y+.31*sin(9*a),3.75,6.45)
    const seam=Math.abs(sin(phase*39+.65*crinkle+.24*sin(y*2)))
    const ribs=.071*sin(phase*54+crinkle)+.036*cos(phase*93+.37*y)-.048*runnel-.072*(1-seam)**3
    // Travertine lips accrete at different heights along the wet face.
    const level=y+.52*sin(3*a)+.33*sheet
    const lobe=sin(7*a+.58*y+.8*sheet)
    const ledge=Math.exp(-((level-1.34)**2)/.26)+.71*Math.exp(-((level-3.63)**2)/.38)
    const drape=T.MathUtils.smoothstep(level+.63*lobe,1.3,4.2)
    const fan=.5+.5*cos(13*phase+2*sheet)
    const deposit=.35*ledge*(.68+.46*lobe)+.28*sheet+.39*drape*fan**3+.19*foot*lobe
    const r=1.03+deposit+(flute+ribs)*(.67+.34*drape-.5*crown)+.19*sin(5*a)+.68*foot+
      1.04*crown+.082*grain+.14*crown*crinkle
    const shade=.84+.18*ledge+.12*fan+1.98*ribs+flute*1.35+.46*crinkle+.24*grain-.47*runnel
    // Extend the back into the west wall, leaving the near face clear of B.
    const back=T.MathUtils.smoothstep(-sin(a),.04,.98)
    const apron=T.MathUtils.smoothstep(-cos(a),.05,1)
    const recede=T.MathUtils.smoothstep(y+.11*sin(6*a)+.14*crinkle,4.18,7.36)
    const skirt=apron*(2.33+1.47*foot+.4*crinkle)
    const span=1+.56*apron+.16*cos(3*a)
    const end=(t**18-(1-t)**18)*(.39*sheet+.18*lobe+.23*fan)
    return [-6.15+sin(a)*r*span-3.65*back-2.8*recede,y+end,cos(a)*r-.34-skirt,18*i/width,6*t,
      Math.max(.13,shade)*(.56+.44*T.MathUtils.smoothstep(y,0,.32))*(1-.5*crown)]
  })
  // Close the submerged foot and hidden ceiling end in the portable asset.
  const parts=[body]
  for(const top of [false,true]){
    const {position,color}=body.attributes
    const start=top?height*(width+1):0
    // Span opposing folds with short cross sections instead of a polar fan.
    const cap=grid(width/2,10,(i,j)=>{
      const k=start+(top?width-i:i),l=start+(top?i:width-i),f=j/10
      const q=v().fromBufferAttribute(position,k).lerp(v().fromBufferAttribute(position,l),f)
      const relief=noise.noise(q.x*.92,top?2:5,q.z*.92)
      const bulge=sin(PI*f)*sin(tau*i/width)**.45
      q.y+=bulge*(.57+.42*relief+.1*sin(3*q.z))*(top?1:-1)
      const edge=T.MathUtils.lerp(color.getX(k),color.getX(l),f)
      return [...q,q.x*.82,q.z*.82,T.MathUtils.lerp(edge,.37+.22*relief,bulge)]
    })
    parts.push(cap)
  }
  return mergeGeometries(parts)
}

// Sweep the gravel shelf around the southeast wall. Continue the
// same grade below the water and steepen only beyond the shallows.
export function beach(x,z){
  const south=.71*x-.70*z-3.41-.008*(x+z-1.6)**2
  const east=x-4.78-.068*(z+.28)**2
  const d=Math.max(south,east)+.19*noise.noise(x*.8,1,z*.8)
  const rise=T.MathUtils.smoothstep(z,-1.7,1.9)*T.MathUtils.smoothstep(x,4.95,7.5)
  return .28*d+.68*rise-.19*Math.min(0,d)**2+.065*noise.noise(x*2,0,z*2)
}

export function gravelBeach(){
  return grid(164,169,(i,j)=>{
    const x=-4.5+i*.085,z=-9+j*.085
    return [x,beach(x,z),z,x/2,z/2,T.MathUtils.smoothstep(beach(x,z),-1.32,.08)]
  })
}

export function foldedLeaf(){
  // Fold each leaf along its midrib and let the tip droop.
  return grid(6,2,(i,j)=>{
    const t=i/6,w=sin(t*PI)**.8
    return [t*2,.24*w-.36*t*t-.16*w*Math.abs(j-1),.43*(j-1)*w,t,j/2,.67+.46*t]
  })
}

// Use the displaced rim for the buried ends of both roots and branches.
export function rimSample(wall,a){
  const column=(Math.round((a-.31)*256/tau)+128+256)%256
  const point=v().fromBufferAttribute(wall,106*257+column)
  // Bury the complete cross section beyond the displaced ceiling.
  point.y+=.86
  return point
}

export function rimBranch(i,rand,rimPoint){
  const a=i*2.4,r=.15+1.16*rand(),y=8.86+rand()*1.1
  const bend=.34*sin(7*a)
  const root=rimPoint(a),end=v(r*sin(a),y,r*cos(a))
  const limb=new T.CubicBezierCurve3(root,
    v(2.03*sin(a+bend),8.09,2.03*cos(a+bend)),
    v(1.34*sin(a+.57),y-.43,1.34*cos(a+.57)),end)
  const radius=.022+.045*rand()
  const parts=[woodAxis(limb,radius,.14,i,27,12)]
  const sites=[]
  for(let k=0;k<4;k++){
    const t=.24+.16*k+.025*sin(i+k)
    const p=limb.getPointAt(t),yaw=a+(k%2?1:-1)*(1.08+.31*cos(i+k))
    const reach=.34+.29*cos(i+4*k)**2
    const q=p.clone().add(v(reach*sin(yaw),.13+.16*sin(a+k),reach*cos(yaw)))
    const mid=p.clone().lerp(q,.51).add(v(.059*cos(yaw),.096,-.059*sin(yaw)))
    const spur=new T.CatmullRomCurve3([p,mid,q])
    parts.push(woodAxis(spur,radius*(.63-.081*k),.16,i+k,12,8))
    const joint=spur.getPointAt(.59)
    const tip=joint.clone().add(v(.19*sin(yaw+.88),.17,.23*cos(yaw+.88)))
    parts.push(woodAxis(new T.LineCurve3(joint,tip),radius*.22,.19,k,6,6))
    sites.push(q)
    sites.push(tip)
  }
  sites.push(limb.getPointAt(.98))
  return {twig:mergeGeometries(parts),sites}
}

export function wallSockets(rand,wall){
  // The flowstone apron covers the west wall. Move buried crowns
  // around the same surveyed course without consuming new random draws.
  const sockets=[]
  for(let i=0;i<56;i++){
    const row=21+Math.floor(rand()*16),column=Math.floor(rand()*154)
    for(let n=0;n<154;n++){
      const k=row*257+(185+(column+17*n)%154)%256
      const p=v().fromBufferAttribute(wall,k)
      if(p.x< -3.4&&p.z> -5.35&&p.z<2.85)continue
      if(sockets.some(q=>q.distanceTo(p)<.53))continue
      sockets.push(p)
      break
    }
  }
  return sockets
}

export function crownPose(i,rand,crowns){
  const p=crowns[i%crowns.length],s=(.041+.105*rand()**2)*(.91+.3*sin(5*(i%crowns.length)))
  return [p.x,p.y,p.z,s,s*(1+.49*sin(i)),s*(.87+.37*cos(i)),i%3?0x47692d:0x769336,rand()*2-1]
}

// Spiral leaves grow from a short overlapping sheath. Orient the cup
// away from the limestone and vary the spread with the socket index.
export function wallPlant(p,index){
  const inward=v(-p.x,0,-p.z).normalize()
  const up=inward.clone().multiplyScalar(.69).add(v(0,1,0)).normalize()
  const across=v(-inward.z,0,inward.x),front=across.clone().cross(up)
  const base=p.clone().addScaledVector(inward,.064)
  const leaves=[]
  for(let k=0;k<20;k++){
    const rank=k/19,a=k*2.39996+index*1.72+.17*sin(7*k)
    const radial=front.clone().multiplyScalar(cos(a)).addScaledVector(across,sin(a))
    const side=radial.clone().cross(up)
    const length=(.49-.22*rank)*(.94+.23*sin(15*k+index))
    const w=.055*(1-.5*rank)*(1+.24*cos(a*3))
    const g=grid(15,6,(i,j)=>{
      const t=i/15,u=j/3-1,flare=1-rank
      const angle=.13+flare*(.64+t*1.33)+.12*sin(a)
      const width=w*(.73+.39*sin(PI*t))*(1-t**4)**.63
      const q=base.clone().addScaledVector(radial,.043*flare+length*t*sin(angle))
        .addScaledVector(up,-.067+rank*.051+t*length*(1.05-.89*flare*t)+width*(.36*u*u-.14*Math.exp(-25*u*u)))
        .addScaledVector(side,width*u+.033*t*t*sin(9*a))
      return [...q,j/6,t,.46+.54*t+.2*rank+.18*u*u]
    })
    const tint=new T.Color(k<3?0x998141:k%3?0x79a241:0x52722b)
    const c=g.attributes.color
    for(let i=0;i<c.count;i++){
      const l=c.getX(i)
      c.setXYZ(i,tint.r*l,tint.g*l,tint.b*l)
    }
    leaves.push(g)
  }
  return mergeGeometries(leaves)
}

export function litterPose(i,rand){
  const a=rand()*tau,r=2+5.25*rand(),s=.021+.059*rand()
  return [sin(a)*r,.006,cos(a)*r,s,.009,s*.76,rand()<.4?0xdb8a28:0xbbaf45]
}

export function fringePose(i,rand,wall){
  const k=(110+i%3)*257+Math.floor(i/14)*6
  const s=.035+.116*rand()
  return [wall.getX(k),wall.getY(k),wall.getZ(k),s,s*2,s,i%3?0x51672a:0x788442,rand()-.5]
}

export function poolSheet(){
  const reach=waterJoin-origin[2]
  return new T.PlaneGeometry(26,reach+13).translate(0,-(reach-13)/2,0)
}

// Keep the tunnel approach and central root footings at the surveyed level.
export function shelfHeight(x,z){
  const r=Math.hypot(x,z)
  const shelf=T.MathUtils.smoothstep(r+noise.noise(x*.6,z*.6,.37),2.3,8.2)
  const taper=1-T.MathUtils.smoothstep(r,8.2,11.8)
  const passage=T.MathUtils.smoothstep(z,5,8)*(1-T.MathUtils.smoothstep(Math.abs(x-3),2,5))
  return bedLevel+shelf*taper*(1-passage)*(.38+.22*noise.noise(x*.47,z*.47,.65))
}

export function poolBed(){
  const bed=new T.RingGeometry(0,12,96,44).rotateX(-PI/2)
  const {position:p,uv}=bed.attributes
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i)
    p.setY(i,shelfHeight(x,z))
    uv.setXY(i,4+x/3,4-z/3)
  }
  bed.computeVertexNormals()
  return bed
}

export function poolExtension(material){
  const bedExtension=new T.Mesh(new T.PlaneGeometry(13,11),material)
  bedExtension.position.set(3,-1.27,14.4)
  bedExtension.rotation.x=-PI/2
  return bedExtension
}
