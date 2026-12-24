import {wing as makeWing,wingPoint} from './wreckWing.js'
import * as T from 'three'
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {flightInstruments,windscreen} from './wreckInstruments.js'

// UV.x identifies the substrate inside the single static mesh. Dimensions
// are in metres, so the scratches and paint flakes retain their scale.
export const finish={metal:0,skin:1,lining:2,plank:3,cloth:4,leather:5,leaf:7,deck:8}

const pi=Math.PI, tau=2*pi
const paint=0xd6c9a1, oxide=0xae4220, alloy=0x817762, dark=0x202421, brass=0xcb9b53
const v=(...p)=>new T.Vector3(...p)
export function wreck(plane,actions,wreckSurface,only,damaged=false,variant=0,rig){
  const parts=[]
  // Keep the catalog mesh merged. Only the interactive scene needs pivots.
  function movingPart(first,x,y,z,name){
    const geometry=mergeVertices(mergeGeometries(parts.splice(first)),1e-6)
    geometry.translate(-x,-y,-z)
    const mesh=new T.Mesh(geometry,wreckSurface())
    mesh.position.set(x,y,z)
    mesh.name=name
    plane.add(mesh)
    return mesh
  }
  let surface=finish.metal,seed=69123
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647
  function add(color,g,x=0,y=0,z=0,rx=0,ry=0,rz=0){
    if(g.index)g=g.toNonIndexed()
    g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz))).translate(x,y,z)
    const tint=new T.Color(color)
    const colors=new T.BufferAttribute(new Float32Array(g.attributes.position.count*3),3)
    for(let i=0;i<colors.count;i++)colors.setXYZ(i,tint.r,tint.g,tint.b)
    g.setAttribute('color',colors)
    const uv=new T.BufferAttribute(new Float32Array(colors.count*2),2)
    for(let i=0;i<colors.count;i++)uv.setX(i,surface)
    g.setAttribute('uv',uv)
    parts.push(g)
  }
  const box=(c,x,y,z,w,h,d,...rot)=>add(c,new T.BoxGeometry(w,h,d),x,y,z,...rot)
  const pad=(c,x,y,z,w,h,d,r)=>add(c,new RoundedBoxGeometry(w,h,d,2,r),x,y,z)
  const ring=(c,x,y,z,r,w)=>add(c,new T.TorusGeometry(r,w,6,40),x,y,z)
  const disc=(c,x,y,z,r,d)=>add(c,new T.CylinderGeometry(r,r,d,32),x,y,z,pi/2)
  function cargo(x,z){
    surface=finish.plank
    const ironBand=0x423827
    pad(0x845d36,x,-.532,z,.504,.494,.786,.009)
    for(let i=0;i<5;i++){
      const board=i%2?0xa27242:0x956537
      add(board,new RoundedBoxGeometry(.098,.019,.79,1,.003),x+(i-2)*.1,-.276,z)
    }
    for(const d of [-1,1]){
      surface=finish.plank
      for(const h of [-.745,-.315]){
        box(0xb88751,x,h,z+d*.405,.55,.069,.026)
        box(0x976937,x+d*.264,h,z,.024,.069,.784)
      }
      for(const side of [-1,1]){
        box(0x996c41,x+side*.241,-.53,z+d*.405,.065,.36,.025)
        box(0xb18050,x+d*.264,-.53,z+side*.359,.024,.36,.065)
      }
      box(0x724b28,x+d*.19,-.8,z,.071,.042,.8)
      surface=finish.metal
      for(const side of [-1,1])for(const h of [-.756,-.728,-.332,-.301]){
        add(dark,new T.CylinderGeometry(.005,.005,.005,8),x+side*.24,h,z+d*.419,pi/2)
        add(dark,new T.CylinderGeometry(.005,.005,.005,8),x+d*.278,h,z+side*.36,0,0,pi/2)
      }
      const band=z+d*.29
      box(ironBand,x,-.264,band,.558,.005,.036)
      box(ironBand,x,-.783,band,.558,.005,.036)
      for(const side of [-1,1]){
        box(ironBand,x+side*.278,-.523,band,.005,.52,.036)
        box(alloy,x+side*.282,-.477,band,.006,.078,.042)
      }
    }
    surface=finish.cloth
    for(const h of [-.258,-.789])box(0x726437,x,h,z,.061,.007,.846)
    for(const d of [-1,1])box(0x726437,x,-.524,z+d*.421,.061,.53,.007)
    box(0x918352,x,-.627,z+.428,.052,.18,.007)
    surface=finish.metal
    for(const d of [-1,1]){
      box(brass,x+d*.035,-.57,z+.432,.009,.093,.017)
      box(brass,x,-.57+d*.041,z+.432,.071,.009,.017)
    }
    box(alloy,x,-.57,z+.436,.061,.013,.012)
  }
  function pipe(c,r,...points){
    add(c,new T.TubeGeometry(new T.CatmullRomCurve3(points),points.length*3,r,6))
  }
  function sheet(c,...points){
    const g=new T.BufferGeometry().setFromPoints(points)
    g.setIndex([0,1,2,2,3,0])
    g.computeVertexNormals()
    add(c,g)
  }
  // Separate seed keeps added damage independent of the existing scatter.
  let wearSeed=3437
  const wear=()=> (wearSeed=wearSeed*16807%2147483647)/2147483647
  function pilotSeat(seat){
    const leather=0x6a462c
    for(const d of [-1,1]){
      const x=seat+d*.195
      box(alloy,x,-.79,-1.47,.071,.06,.65)
      for(const q of [-1,1])pipe(dark,.029,v(x,-.78,-1.47+.23*q),v(x,-.45,-1.47-.23*q))
      pipe(alloy,.021,v(x,-.42,-1.16),v(x,-.31,-1.018),v(x,.114,-1.031))
    }
    box(dark,seat,-.451,-1.47,.49,.035,.56)
    surface=finish.leather
    pad(leather,seat,-.36,-1.49,.62,.18,.62,.08)
    pad(leather,seat,.015,-1.16,.64,.8,.17,.078)
    pad(0x453526,seat,.47,-1.16,.4,.23,.18,.07)
    // The cockpit faces -Z. Route webbing over the crown and down to
    // the lap, retaining the attachment tabs on the aisle side.
    for(const sign of [-1,1]){
      const side=seat+sign*.195
      surface=finish.metal
      for(const [y,z] of [[-.613,-1.47],[-.773,-1.7],[-.773,-1.24],[-.45,-1.7],[-.45,-1.24]]){
        add(alloy,new T.CylinderGeometry(.038,.038,.079,12),side,y,z,0,0,pi/2)
        add(brass,new T.CylinderGeometry(.019,.019,.089,6),side,y,z,0,0,pi/2)
      }
      box(alloy,side,.125,-1.048,.106,.067,.067)
      disc(dark,side,.125,-1.009,.014,.019)
      surface=finish.cloth
      const path=new T.CatmullRomCurve3([
        [.195,.125,-1.028],[.227,.345,-1.051],[.227,.423,-1.11],
        [.222,.423,-1.21],[.194,.34,-1.263],[.135,.015,-1.268],
        [.078,-.19,-1.29],[.054,-.252,-1.36],[.043,-.26,-1.438]
      ].map(([x,y,z])=>v(seat+sign*x,y,z)))
      const belt=new T.BoxGeometry(.061,1,.011,1,36,1)
      const pos=belt.attributes.position
      for(let i=0;i<pos.count;i++){
        const t=pos.getY(i)+.5
        const point=path.getPointAt(t),axis=path.getTangentAt(t)
        const normal=v(0,-axis.z,axis.y).normalize()
        point.addScaledVector(normal,pos.getZ(i)).addScaledVector(axis.cross(normal),pos.getX(i))
        pos.setXYZ(i,point.x,point.y,point.z)
      }
      belt.computeVertexNormals()
      add(0xa58c60,belt)
      // Fold the lap belt down around the seat edge to the pan fitting.
      box(0x887349,seat+sign*.142,-.264,-1.439,.216,.013,.063)
      box(0x887349,seat+sign*.28,-.282,-1.439,.078,.013,.063,0,0,-sign*.51)
      box(0x887349,seat+sign*.315,-.344,-1.439,.013,.095,.063)
      surface=finish.metal
      box(alloy,seat+sign*.287,-.408,-1.439,.08,.08,.076)
      add(brass,new T.CylinderGeometry(.017,.017,.016,8),seat+sign*.33,-.391,-1.439,0,0,pi/2)
      for(const d of [-1,1]){
        box(brass,seat+sign*.135+d*.036,.015,-1.271,.009,.072,.022,0,0,-sign*.19)
        box(brass,seat+sign*(.135+d*.006),.015+.031*d,-1.278,.08,.011,.017,0,0,-sign*.19)
      }
      pipe(0x392513,.008,v(seat+sign*.27,-.28,-1.08),v(seat+sign*.27,.17,-1.08),v(seat+sign*.238,.38,-1.08))
    }
    add(alloy,new T.CylinderGeometry(.064,.064,.029,24),seat,-.241,-1.44)
    add(brass,new T.CylinderGeometry(.044,.044,.014,24),seat,-.22,-1.44)
    box(dark,seat,-.208,-1.44,.067,.011,.016)
  }
  function yoke(seat){
    add(alloy,new RoundedBoxGeometry(.198,.078,.213,1,.012),seat,-.785,-2.15)
    for(const x of [-.076,.076])for(const z of [-.081,.081]){
      add(brass,new T.CylinderGeometry(.009,.009,.009,6),seat+x,-.744,-2.15+z)
    }
    pipe(dark,.036,v(seat,-.83,-2.15),v(seat,-.12,-2.04),v(seat,.016,-2))
    // Open upper quadrant, three cast spokes and a bolted control boss.
    const hub=v(seat,.014,-1.982)
    const wheel=a=>v(seat+.194*Math.cos(a),.014+.194*Math.sin(a),-1.982)
    const start=pi*.754,end=pi*2.246
    const path=new T.CatmullRomCurve3(Array.from({length:25},(_,i)=>wheel(start+(end-start)*i/24)))
    add(0x211c16,new T.TubeGeometry(path,52,.017,9))
    for(const a of [start,end]){
      add(dark,new T.SphereGeometry(.02,9,6),...wheel(a))
      const sign=a===start?1:-1
      const grip=new T.CatmullRomCurve3(Array.from({length:7},(_,i)=>wheel(a+sign*i*.127)))
      add(0x37291b,new T.TubeGeometry(grip,12,.019,8))
    }
    for(const angle of [pi*.87,pi*1.5,pi*2.13]){
      const arm=wheel(angle).sub(hub)
      const g=new T.CylinderGeometry(.011,.019,arm.length(),8)
      g.applyQuaternion(new T.Quaternion().setFromUnitVectors(v(0,1,0),arm.clone().normalize()))
      add(alloy,g,...hub.clone().addScaledVector(arm,.5))
    }
    disc(dark,seat,.014,-1.975,.044,.064)
    disc(alloy,seat,.014,-1.939,.039,.01)
    disc(0x211e19,seat,.014,-1.931,.03,.008)
    for(let i=0;i<5;i++){
      const a=i*tau/5
      add(brass,new T.CylinderGeometry(.003,.003,.006,6),seat+.034*Math.cos(a),.014+.034*Math.sin(a),-1.932,pi/2)
    }
    for(let i=0;i<4;i++)add(dark,new T.CylinderGeometry(.054+i*.008,.061+i*.008,.016,16),seat,-.687-.016*i,-2.131)
  }
  function panel(){
    for(let i=0;i<19;i++){
      const x=i*.108-.97
      disc(alloy,x,-.376,-2.544,.015,.045)
      disc(dark,x,-.376,-2.517,.009,.012)
      box(alloy,x,.113,-2.55,.069,.009,.034)
    }
    for(let k=0;k<94;k++){
      const x=wear()*2-1,r=.014+.052*wear()
      add(k%3?0x667126:0x434e17,new T.IcosahedronGeometry(r).scale(1,.51,1),x,.21,-2.78+.17*wear())
    }
    pad(0x45473f,0,-.32,-2.71,2.18,1,.27,.11)
    pad(dark,0,.17,-2.69,2.22,.085,.38,.04)
    flightInstruments(plane,actions,{box,disc,ring,add},only!=='panel')
  }
  function throttle(){
    surface=finish.metal
    pad(0x39403c,0,-.56,-2.1,.32,.6,1.19,.04)
    box(alloy,0,-.84,-2.1,.35,.035,1.2)
    box(dark,0,-.264,-2.36,.3,.03,.52)
    for(const side of [-1,1]){
      box(alloy,side*.156,-.47,-2.1,.014,.038,1.13)
      for(let j=0;j<7;j++)box(dark,side*.16,-.6-j*.021,-1.79,.009,.009,.28)
    }
    const arc=t=>-.219-.036*t*t
    for(let i=-1;i<=1;i++){
      const x=i*.091
      function rail(c,offset,w,h,depth){
        const g=new T.BoxGeometry(w,h,.472,1,1,24)
        const p=g.attributes.position
        for(let j=0;j<p.count;j++)p.setY(j,p.getY(j)+arc(p.getZ(j)/.236))
        g.computeVertexNormals()
        add(c,g,x+offset,depth,-1.91)
      }
      rail(0x101210,0,.091,.053,-.035)
      for(const side of [-1,1])rail(0x616359,side*.031,.031,.029,0)
      for(let j=0;j<16;j++){
        const t=(j-7.5)/8
        box(j<3?oxide:paint,x+.033,arc(t)+.015,-1.91+t*.236,j%4?.013:.024,.002,.006,-t*.29)
      }
      const first=parts.length
      const z=-1.94+i*.067,h=-.04-(i===1?.053:0)
      pipe(alloy,.012,v(x,-.25,-1.91),v(x,h,z))
      add(i===1?0xce3519:0x171815,new T.SphereGeometry(.035,16,10).scale(.94,1.08,.94),x,h,z,0,0,pi/2)
      for(const side of [-1,1])add(alloy,new T.CylinderGeometry(.009,.009,.005,10),x+.035*side,h,z,0,0,pi/2)
      if(rig&&i===0)rig.lever=movingPart(first,x,-.25,-1.91,"Throttle lever")
    }
    box(0x242522,0,-.465,-1.504,.275,.32,.018)
    for(const x of [-.117,.117])for(const y of [-.33,-.60])disc(alloy,x,y,-1.492,.009,.008)
    for(let i=-1;i<=1;i++){
      const x=i*.071
      disc(brass,x,-.413,-1.493,.024,.016)
      disc(i===1?oxide:dark,x,-.413,-1.475,.018,.036)
      box(paint,x,-.367,-1.493,.042,.008,.004)
      add(alloy,new T.CylinderGeometry(.021,.021,.023,12),x,-.244,-2.38)
      add(dark,new T.CylinderGeometry(.016,.016,.029,12),x,-.224,-2.38)
    }
  }
  function wing(side,engineOnly=false){
    let rotor
    makeWing(side,{startRotor:(...pivot)=>{rotor=[parts.length,...pivot]},box,pipe,add,sheet,ring,disc,engineOnly,propellerOnly:only==='propeller',random:wear,
      skin:()=>{surface=finish.skin},metal:()=>{surface=finish.metal}})
    if(rig)rig.rotors.push(movingPart(...rotor,side<0?"Port propeller":"Starboard propeller"))
  }
  if(only&&only!=='wreck'&&only!=='fuselage'){
    switch(only){
      case 'cargo': cargo(0,0); break
      case 'pilotSeat': pilotSeat(0); break
      case 'yoke': yoke(0); break
      case 'panel': panel(); break
      case 'throttle': throttle(); break
      case 'flightGauge':
      case 'beacon': flightInstruments(plane,actions,{box,disc,ring,add},false,only,variant); break
      case 'propeller':
      case 'engine': wing(damaged?1:-1,true); break
      case 'wing': wing(damaged?1:-1); break
      default: throw new RangeError(only)
    }
    const piece=mergeGeometries(parts)
    plane.add(new T.Mesh(only==='wing'?mergeVertices(piece,1e-6):piece,wreckSurface()))
    return
  }
  // Developed skin panels. Window bays are holes between frames. The torn
  // end is shared by adjacent strips but varies around the circumference.
  const skin=(i,z,r=1.34)=>v(r*Math.cos(i*tau/48),r*Math.sin(i*tau/48),z)
  const breaks=Array.from({length:48},(_,i)=>3.22+.22*Math.cos(i*.79)+.19*rnd()+.11*Math.sin(i*1.7))
  const folds=breaks.map((_,i)=>1.34+.096*Math.sin(i*.72)+.09*(rnd()-.5))
  const torn=i=>breaks[(i+48)%48]
  const spar=(k,z)=>skin(k,z,1.31)
  surface=finish.skin
  for(let i=-24;i<24;i++){
    const side=Math.sign(i+.5)*Math.min(Math.abs(i+.5),24-Math.abs(i+.5))
    for(let j=0;j<7;j++){
      const z=-2.5+j*.84
      if(side>0&&side<4&&j<6){
        // Fold a return around each opening instead of leaving a continuous slot.
        for(const [a,b] of [[z,z+.093],[z+.747,z+.84]]){
          sheet(paint,skin(i,a),skin(i+1,a),skin(i+1,b),skin(i,b))
          sheet(0x958369,skin(i,b),skin(i+1,b),skin(i+1,b,1.25),skin(i,b,1.25))
          sheet(0xc5ac7f,skin(i,a,1.25),skin(i+1,a,1.25),skin(i+1,b,1.25),skin(i,b,1.25))
        }
        continue
      }
      const color=side< -3?0x425855:side< -1?oxide:side<0?0xd89a41:paint
      const end=k=>j===6?torn(k):z+.84
      surface=finish.skin
      if(j===6){
        const edge=k=>skin(k,end(k),folds[(k+48)%48])
        const a=edge(i),b=edge(i+1)
        const crease=skin(i+.5,2.69+.14*rnd(),1.31+.05*rnd())
        sheet(color,skin(i,z),skin(i+1,z),b,crease)
        sheet(color,skin(i,z),crease,b,a)
        // The liner tears back farther than the outer skin. Bent stringers,
        // narrow foil strips and loose cables survive across that gap.
        for(let l=0;l<3;l++){
          const t=l/3,q=a.clone().lerp(b,t),r=a.clone().lerp(b,t+.3)
          const dz=.036+wear()**2*.34,offset=wear()*.27-.19
          const tip=skin(i+t+.06,q.z+dz,1.31+offset)
          if(wear()>.24)sheet(l===0?alloy:color,q,r,skin(i+t+.21,r.z+dz*.68,1.3+offset),tip)
          if(l===1&&i%3===0)pipe(dark,.009,skin(i,2.52,1.24),q,tip,tip.clone().add(v(.05,-.21*wear(),.04)))
        }
        if(rnd()<.42){
          const flap=a.clone().lerp(b,rnd()).add(v(.12*rnd(),-.06,.06+.19*rnd()))
          sheet(0x736345,a,b,flap,flap.clone().lerp(a,.38))
        }
        if(rnd()<.36)pipe(alloy,.011,spar(i,z),spar(i,2.92),skin(i,end(i),1.2+.22*rnd()))
      }else sheet(color,skin(i,z),skin(i+1,z),skin(i+1,end(i+1)),skin(i,end(i)))
      surface=finish.lining
      const inner=k=>j===6?2.69+.38*(torn(k)-2.94):end(k)
      sheet(0xc1aa80,spar(i,z),spar(i+1,z),spar(i+1,inner(i+1)),spar(i,inner(i)))
    }
    if(i%4===0&&(side<0||side>4))pipe(alloy,.016,skin(i,-2.5,1.29),skin(i,2.76,1.29))
    surface=finish.skin
    if(side<0){
      const chin=k=>skin(k,-3.22,1.08).add(v(0,-.13,0))
      sheet(side< -3?0x344c51:side< -1?oxide:0xc39543,skin(i,-2.5),skin(i+1,-2.5),chin(i+1),chin(i))
    }
    if(i>=0){
      const roof=k=>{
        const u=Math.cos(k*pi/24)
        return v(.806*u,.935-.07*Math.abs(u),-3.045+.255*Math.abs(u))
      }
      sheet(paint,skin(i,-2.5),skin(i+1,-2.5),roof(i+1),roof(i))
    }
  }
  // Elliptical sections carry the waist stripe around the cheeks.
  // Compute normals on the continuous shell before splitting paint panels.
  const stations=[
    [-3.22,1.08,-.13,.53],[-3.39,1.046,-.142,.512],[-3.56,1.006,-.155,.504],
    [-3.73,.956,-.17,.493],[-3.90,.897,-.188,.479],[-4.07,.823,-.207,.46],
    [-4.24,.736,-.225,.435],[-4.39,.637,-.24,.401],[-4.51,.532,-.255,.359],
    [-4.61,.419,-.269,.302],[-4.68,.301,-.28,.234],[-4.73,.164,-.29,.138],[-4.75,.001,-.294,.001]
  ]
  const sections=[],faces=[]
  for(const [j,[z,r,y,rise]] of stations.entries()){
    for(let i=0;i<48;i++){
      const angle=i*pi/24
      sections.push(v(r*Math.cos(angle),y+(i<24?rise:r)*Math.sin(angle),z))
      if(j){
        const a=48*j+i,b=48*j+(i+1)%48
        faces.push(a-48,a,b,b,b-48,a-48)
      }
    }
  }
  const shell=new T.BufferGeometry().setFromPoints(sections)
  shell.setIndex(faces)
  shell.computeVertexNormals()
  const forward=shell.toNonIndexed()
  add(paint,forward)
  const tint=forward.attributes.color
  for(let i=0;i<tint.count;i+=6){
    const row=Math.floor(i/288),side=i/6%48
    const stripe=side<24?paint:side>=27&&side<45?0x344c51:side===24||side===47?0xc39543:oxide
    const color=new T.Color(row>=8?0x303738:stripe)
    for(let k=i;k<i+6;k++)tint.setXYZ(k,color.r,color.g,color.b)
  }
  surface=finish.metal
  for(const j of [3,8]){
    const loop=sections.slice(j*48,(j+1)*48)
    pipe(alloy,.005,...loop,loop[0])
    for(const point of loop)add(0x6a6051,new T.IcosahedronGeometry(.009),...point)
  }
  // Wrap the aluminum cowl up to the sill. The two panes sweep back
  // separately, with a solid corner pillar between front and side windows.
  for(const s of [-1,1]){
    const [a,b,c,d]=windscreen(s)
    const foot=v(s*1.067,.14,-3.22),shoulder=v(s*1.023,.698,-2.98)
    surface=finish.skin
    sheet(paint,a,b,foot,v(0,.32,-3.47))
    sheet(paint,b,foot,v(s*1.08,-.13,-3.22),v(s*.98,.015,-3.46))
    sheet(paint,b,c,shoulder,foot)
    // Wiper pivot and parked arm follow each slanted pane.
    const pivot=a.clone().lerp(b,.23).add(v(0,-.014,-.044))
    const elbow=a.clone().lerp(b,.67).add(v(0,.071,-.034))
    const blade=a.clone().lerp(b,.87).add(v(0,.068,-.034))
    const heel=a.clone().lerp(b,.41).add(v(0,.072,-.034))
    disc(dark,...pivot,.024,.044)
    pipe(0x514c39,.009,pivot,elbow)
    pipe(dark,.012,heel,blade)
    surface=finish.metal
    const corners=[a,b,c,d],center=a.clone().lerp(c,.5)
    for(let i=0;i<4;i++){
      const left=corners[i],right=corners[(i+1)%4]
      // Quadratic corner returns around the recessed rubber channel.
      const prev=corners[(i+3)%4],following=corners[(i+2)%4]
      const path=(p,q,r,k)=>{
        const vertex=q.clone().lerp(center,k)
        const step=h=>vertex.clone().lerp(h.clone().lerp(center,k),.061/q.distanceTo(h))
        return new T.QuadraticBezierCurve3(step(p),vertex,step(r)).getPoints(5)
      }
      const seal=path(prev,left,right,.093),trim=path(prev,left,right,-.025)
      seal.push(path(left,right,following,.093)[0])
      trim.push(path(left,right,following,-.025)[0])
      for(let j=0;j<seal.length-1;j++){
        sheet(0xa89876,trim[j],trim[j+1],seal[j+1],seal[j])
      }
      for(const [line,r,tone] of [[seal,.009,dark],[trim,.008,paint]]){
        const end=line.pop()
        pipe(tone,r,...line)
        pipe(tone,r,line.at(-1),end)
      }
      for(let j=1;j<=7;j++){
        const bolt=left.clone().lerp(right,j/8).lerp(center,.035)
        add(0x5c5140,new T.IcosahedronGeometry(.009),...bolt)
      }
    }
    pipe(alloy,.018,b,c)
    pipe(alloy,.014,a,b)
  }
  const [keel,,,brow]=windscreen(1)
  pipe(alloy,.021,keel,brow)
  box(alloy,0,.136,-3.04,2.1,.05,.38)
  for(let j=0;j<=6;j++){
    const z=-2.5+j*.84
    ring(0x756953,0,0,z,1.285,.035)
    ring(alloy,0,0,z,1.342,.006)
    for(let i=0;i<84;i++){
      const angle=i*48/84
      add(0x695a40,new T.IcosahedronGeometry(.011),...skin(angle,z+.024,1.341).toArray())
      add(0x403628,new T.OctahedronGeometry(.012),...skin(angle,z,1.25).toArray())
    }
  }
  for(const s of [-1,1]){
    for(const y of [.052,.594]){
      const x=s*Math.sqrt(1.71-y*y)
      surface=finish.skin
      box(paint,x,y,0,.11,.105,5.08,.0,0,s*y*.8)
      surface=finish.metal
      box(0x736047,x-s*.056,y,0,.016,.034,5.1,0,0,s*y*.8)
      for(let n=0;n<57;n++)add(alloy,new T.IcosahedronGeometry(.009),x-s*.067,y,n*.089-2.5)
      for(let j=0;j<6;j++){
        const z=-2.08+j*.84,h=y<.1?.071:-.071
        pipe(dark,.016,v(x-s*.02,y+2*h,z-.327),v(x,y+h,z-.29),v(x,y+h,z+.29),v(x-s*.02,y+2*h,z+.327))
      }
    }
    // Continue the waist stripe around the lower flight deck. Narrow rolled
    // flanges frame the shattered side windscreen and the rear corner post.
    const corners=[v(s*1.337,0,-2.5),v(s*1.07,-.13,-3.23),v(s*1.067,.14,-3.22),v(s*1.327,.15,-2.5)]
    surface=finish.skin
    sheet(paint,...corners)
    const header=[v(s*1.157,.665,-2.5),v(s*1.023,.698,-2.98),windscreen(s)[2],v(s*.94,.96,-2.5)]
    sheet(paint,...header)
    surface=finish.metal
    pipe(alloy,.028,header[0],header[1])
    pipe(alloy,.032,corners[2],corners[3])
    pipe(dark,.025,header[0],corners[3])
    for(let i=0;i<9;i++){
      const q=header[0].clone().lerp(header[1],i/9)
      add(alloy,new T.IcosahedronGeometry(.012),q.x+.022*s,q.y+.038,q.z)
    }
    for(let j=0;j<6;j++){
      const z=-2.08+j*.84
      for(const d of [-1,1]){
        const post=v(s*1.345,.08,z+d*.33)
        pipe(alloy,.013,post,v(s*1.307,.31,post.z),v(s*1.216,.561,post.z))
        for(let i=0;i<6;i++){
          const y=.094+i*.088
          const x=s*Math.sqrt(1.81-y*y)
          add(dark,new T.IcosahedronGeometry(.009),x,y,z+d*.364)
        }
      }
    }
    pipe(dark,.024,corners[0],corners[1])
    pipe(alloy,.03,header[1],corners[2])
    box(alloy,s*.94,-.77,.18,.056,.084,5.6)
    for(let i=0;i<4;i++){
      const dz=.16*wear(),x=s*(.88+.09*wear())
      pipe(i%2?dark:alloy,.009,v(x,-.75,2.4),v(x,-.73,2.95),
        v(x-.11*s,-.79,3.21+dz),v(x-.13*s,-1.03,3.51+dz),v(x-.07*s,-1.21,3.46+dz))
    }
    for(let n=0;n<7;n++){
      const z=-2.5+.84*n
      box(0x645539,s*1.22,.325,z,.04,.48,.046,0,0,s*.27)
      for(let j=0;j<4;j++)add(dark,new T.IcosahedronGeometry(.012),s*(1.245-j*.031),.14+j*.117,z)
    }
  }

  // Exposed longerons and the ragged remains of the roof overhang.
  for(let j=0;j<16;j++){
    const i=4+j,a=skin(i,3.01),b=skin(i+1,3.01)
    const d=.12+.83*wear(),end=skin(i+.2,3.12+d,1.28+.105*wear())
    pipe(alloy,.013,a,skin(i,3.22),end)
    if(j%4===0)continue
    surface=finish.skin
    sheet(paint,a,b,skin(i+.92,3+d,1.27+.11*wear()),end)
    surface=finish.metal
    if(j%3===0)pipe(dark,.009,end,end.clone().add(v(.018,-.22,.025)),end.clone().add(v(-.035,-.44,.008)))
  }
  surface=finish.deck
  for(let i=0;i<11;i++)box(i%2?0x534d3e:0x655f4e,0,-.87,-2.45+i*.52,1.958,.105,.51)
  for(let i=0;i<13;i++){
    const d=.39+.24*rnd()
    box(i%2?0x534d3e:0x655f4e,(i-6)*.15,-.862,3.012+d*.5,.149,.089,d)
  }
  surface=finish.metal
  for(const x of [-.78,-.31,.31,.78]){
    box(alloy,x,-.81,.35,.052,.02,6.04)
    for(let j=0;j<62;j++)discOnDeck(x,-2.56+j*.096)
  }
  function discOnDeck(x,z){
    add(dark,new T.CylinderGeometry(.013,.012,.005,8),x,-.799,z)
  }

  const shellOnly=only==='fuselage'
  // Low wing, sheared starboard spar and two radial engines.
  if(!shellOnly)for(const s of [-1,1]){
    wing(s)
    pilotSeat(s*.59)
    yoke(s*.59)
  }
  if(!shellOnly){
    panel()
    throttle()
    // Freight secured against the low side, leaving the central aisle free.
    for(const [z,x] of [[.39,.58],[2.35,.67]])cargo(x,z)
  }
  for(let i=0;i<5;i++){
    const a=.06*rnd(),d=.18*rnd()
    pipe(i%2?dark:0x735136,.008,v(-.79,1,1.66),v(-.94-a,.76,2.4),
      v(-.97,.86,2.72+d),v(-.89-d,.66-i*.12,3+d),v(-.95-a,.35-i*.2,3.22+d),
      v(-1.04-d,.43-i*.19,3.29+d),v(-1.17,.54-i*.13,3.04))
  }

  for(let i=0;i<8;i++){
    const a=1.6+rnd()*1.08
    pipe(i%3?dark:0x835533,.007,skin(a*48/tau,2.47,1.285),skin(a*48/tau,2.9,1.24),
      skin(a*48/tau,3.02+rnd()*.38,.86+.36*rnd()),skin(a*48/tau,3.32+rnd()*.36,.85+.3*rnd()))
  }
  // Curled litter collects on the low side, the sill and the top of the wing.
  surface=finish.leaf
  if(!shellOnly)for(let i=0;i<1120;i++){
    const shelf=i<52,wing=i>=410&&i<620
    const x=shelf?rnd()*1.92-.96:wing?1.26+rnd()*3.63:(rnd()<.63?1:-1)*.92*Math.pow(rnd(),.48)
    const z=shelf?-2.8+.24*rnd():wing?-.05+.84*rnd():-.98+rnd()*4.34
    const onWing=wing?wingPoint(1,x,z+.098):null
    if(i>=620&&Math.abs(x)<.57)continue
    const y=shelf?.214:wing?onWing.y:-.814
    const w=.019+rnd()*.043,l=w*(1.5+rnd())
    const g=new T.PlaneGeometry(1,1,4,5).rotateX(-pi/2)
    const p=g.attributes.position
    for(let j=0;j<p.count;j++){
      const t=p.getZ(j)*2,u=p.getX(j)*2
      p.setXYZ(j,u*w*(1-t*t),w*(.32*Math.abs(u)+.43*t*t),l*t)
    }
    g.computeVertexNormals()
    add([0xb47c3d,0x684121,0x676132,0x936131][i%4],g,x,y+rnd()*.005,wing?onWing.z:z,0,rnd()*tau,0)
  }
  surface=finish.metal
  for(let i=0;i<80;i++){
    const a=2.4*i,z=-2.5+Math.floor(i/12)*.84
    add(alloy,new T.OctahedronGeometry(.019),1.222*Math.cos(a),1.222*Math.sin(a),z)
  }
  const body=new T.Mesh(mergeVertices(mergeGeometries(parts),1e-6),wreckSurface())
  body.name='Airframe and flight deck'
  plane.add(body)
}
