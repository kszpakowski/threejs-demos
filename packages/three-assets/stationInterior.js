import {maps} from './maps.js'
import * as T from 'three'
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {sideOpening,fanZ} from './stationDimensions.js'

// 05A establishes the room, 05B the control faces, 05C the sleeping corner.
// Dimensions in metres, station-local. Finished floor .74, writing surface 1.52.
export function stationInterior(parent,actions,house,draw,{roomFinish,paper},only){
  const room=new T.Group()
  room.name='05 | Radio room'
  parent.add(room)
  const open={value:0},material=roomFinish(open,draw)
  const fixed=[],V=(...v)=>new T.Vector3(...v),pi=Math.PI
  let parts=fixed,seed=5021
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647
  const oak=0x875332,dark=0x412518,iron=0x35312a,brass=0xc39857,nickel=0xc8bc9d,black=0x201e1a
  function add(g,c,k=0){
    if(g.index)g=g.toNonIndexed()
    const n=g.attributes.position.count,color=new T.Color(c)
    const rgb=new Float32Array(3*n)
    for(let i=0;i<n;i++)color.toArray(rgb,3*i)
    g.setAttribute('color',new T.BufferAttribute(rgb,3))
    g.setAttribute('finish',new T.BufferAttribute(new Float32Array(n).fill(k),1))
    parts.push(g)
    return g
  }
  function box(c,x,y,z,w,h,d,k=1,r=0,rz=0){
    const g=r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d)
    return add(g.rotateZ(rz).translate(x,y,z),c,k)
  }
  const ball=(c,x,y,z,w,h=w,d=w,k=2)=>add(new T.SphereGeometry(1,20,14).scale(w,h,d).translate(x,y,z),c,k)
  const disc=(c,x,y,z,r,d,k=2)=>add(new T.CylinderGeometry(r,r,d,40).rotateX(pi/2).translate(x,y,z),c,k)
  const ring=(c,x,y,z,r,d)=>add(new T.TorusGeometry(r,d,8,48).translate(x,y,z),c,2)
  function pipe(c,r,...pts){
    const curve=new T.CatmullRomCurve3(pts.map(p=>V(...p)))
    add(new T.TubeGeometry(curve,pts.length===2?1:pts.length*5,r,9),c,2)
  }
  function mount(name,p,build){
    parts=[]
    build()
    const mesh=new T.Mesh(mergeGeometries(parts),material)
    mesh.position.set(...p)
    mesh.name=name
    mesh.userData.mobile=true
    room.add(mesh)
    parts=fixed
    return mesh
  }
  function sheet(kind,x,y,z,w,h,angle=0){
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:paper(kind,draw),color:kind==='map'?0xfff9ef:0xecdac4}))
    mesh.position.set(x,y,z)
    if(kind==='log'){
      const geo=new T.PlaneGeometry(w,h,52,10)
      const p=geo.attributes.position
      for(let i=0;i<p.count;i++){
        const u=Math.abs(p.getX(i))*2/w
        const rise=.019*Math.max(0,Math.sin(u*pi))**.65
        p.setZ(i,rise+.005*u**3*(1+p.getY(i)*5))
      }
      geo.computeVertexNormals()
      mesh.geometry.dispose()
      mesh.geometry=geo
    }
    mesh.rotation.x=angle
    room.add(mesh)
  }
  const pulse=t=>Math.sin(pi*t/5)**2
  if(!only){
    // Tongue-and-groove lining and collar beams.
    for(let i=0;i<32;i++)box(i%2?0x80563c:0x73503b,0,.73,-.08-i*.155,6.93,.02,.153)
    for(let i=0;i<16;i++){
      const y=.83+.18*i
      // Front lining wraps the two windows and meets the open door jambs.
      const panels=i>=5&&i<12
        ? [[-3.45,-2.865],[-1.275,-.26],[.74,1.585],[3.175,3.45]]
        : i<12?[[-3.45,-.26],[.74,3.45]]:[[-3.45,3.45]]
      for(const [a,b] of panels)box(0x909e79,(a+b)*.5,y,-.132,b-a,.177,.04,3)
      box(i%2?0x97a277:0x9ca582,0,y,-4.78,6.86,.178,.044,3)
      for(const x of [-3.41,3.41]){
        if(i>=5&&i<12){
          for(const [a,b] of sideOpening(x).panels)box(0x9aab87,x,y,(a+b)/2,.05,.178,b-a,3)
        }else box(0x9aab87,x,y,-2.5,.05,.178,4.98,3)
      }
    }
    for(const x of [-2.07,2.38]){
      for(const s of [-1,1]){
        box(oak,x+.82*s,2.25,-.11,.07,1.36,.137)
        box(oak,x,2.25+.655*s,-.11,1.69,.06,.142)
      }
    }
    for(const z of [-.29,-1.57,-2.51,-4.65]){
      box(dark,0,3.57,z,6.86,.19,.16)
      for(const s of [-1,1]){
        if(z===-2.51)continue
        box(dark,3.32*s,2.1,z,.12,2.78,.12)
        box(oak,2.92*s,3.19,z,.13,1.14,.12,1,0,s*.85)
      }
    }
    const bay=sideOpening(1)
    for(const z of [bay.rear-.033,bay.front+.033])box(oak,3.37,2.25,z,.16,1.43,.078)
    for(const y of [1.587,2.914])box(oak,3.37,y,bay.center,.18,.082,bay.width+.16)
  }
  if(!only||only==='roomWiring'){
    const fitting=(c,x,y,z,r,d,vertical=false)=>{
      const g=new T.CylinderGeometry(r,r,d,10)
      if(!vertical)g.rotateX(pi/2)
      add(g.translate(x,y,z),c,2)
    }
    function saddle(x,y,horizontal=false){
      const dx=horizontal?0:.039,dy=horizontal?.039:0
      box(iron,x,y,-4.731,2*dx+.027,2*dy+.027,.042,2)
      box(brass,x,y,-4.693,2*dx+.021,2*dy+.021,.009,2)
      for(const s of [-1,1])fitting(nickel,x+s*dx,y+s*dy,-4.704,.008,.039)
    }
    for(const x of [-1.46,1.33]){
      for(const y of [2.4,2.94,3.22])saddle(x,y)
      box(dark,x,2.15,-4.735,.145,.186,.035,1,.006)
      box(brass,x,2.15,-4.66,.092,.13,.012,2)
      fitting(black,x,2.15,-4.646,.042,.022)
      fitting(nickel,x,2.15,-4.63,.031,.013)
      for(const sign of [-1,1]){
        fitting(iron,x+sign*.012,2.15,-4.622,.006,.006)
        fitting(iron,x,2.15+sign*.052,-4.65,.006,.01)
        fitting(brass,x,2.15+sign*.079,-4.71,.025,.026,true)
      }
      pipe(0x857052,.015,[x,2.03,-4.71],[x,3.26,-4.71],[x*.96,3.39,-4.71],[x*.81,3.4,-4.71])
      box(iron,x,2.15,-4.7,.1,.14,.08,2,.009)
    }
    for(const x of [-1.08,-.42,.25,.94])saddle(x,3.4,true)
    pipe(0x857052,.015,[-1.19,3.4,-4.71],[1.08,3.4,-4.71])
  }
  if(!only||only==='chart'){
    box(0xb78d5a,0,2.62,-4.74,2.04,1.19,.03)
    sheet('map',0,2.62,-4.723,2.04,1.19)
    for(const x of [-.99,.99])for(const y of [2.06,3.18])ball(iron,x,y,-4.713,.012)
    const route=mount('River survey',[0,2.62,-4.71],()=>{
      for(const [x,y] of [[-.546,.284],[.36,-.015],[-.059,-.363]])ring(0xff4821,x,y,0,.064,.007)
    })
    actions.add('chart',5,t=>{route.visible=t>0;route.scale.z=1+pulse(t);route.position.z=-4.71+.035*pulse(t)})
  }
  if(!only||only==='desk'||only==='chair'){
    if(only!=='chair'){
      // Two pedestal desk and bentwood chair.
      box(oak,0,1.48,-4.34,2.42,.08,.82,1,.014)
      box(0xb6854f,0,1.494,-3.929,2.408,.009,.006,1,.002)
      // Shallow pencil drawer over the knee opening, with a recessed back.
      box(dark,0,1.383,-4.39,1.23,.12,.68)
      box(oak,0,1.384,-4.021,1.134,.096,.06,1,.005)
      box(0x643a20,0,1.204,-4.678,1.22,.46,.033,1)
      for(const x of [-.32,.32]){
        disc(dark,x,1.38,-3.989,.021,.009)
        disc(brass,x,1.38,-3.979,.016,.018)
      }
      box(0xb3824f,0,1.448,-3.93,2.39,.005,.005,1)
      for(const side of [-1,1]){
        const x=side*.863
        box(dark,x,1.125,-4.36,.562,.64,.74,1,.009)
        box(0x4b2c18,x,.772,-4.368,.504,.064,.686,1,.004)
        box(oak,x,.815,-4.349,.589,.044,.785,1,.007)
        box(0x694021,x,1.424,-4.349,.592,.038,.793,1,.006)
        for(const sign of [-1,1]){
          box(oak,x+sign*.262,1.119,-3.97,.036,.574,.058,1,.004)
          box(0x714124,x+sign*.282,1.121,-4.36,.008,.481,.598)
          for(const y of [.873,1.373])box(oak,x+sign*.283,y,-4.36,.016,.027,.644)
        }
        box(oak,x,1.128,-4.73,.468,.49,.012)
        let bottom=.838
        for(const [i,h] of [.23,.185,.142].entries()){
          const y=bottom+h*.5
          bottom+=h+.004
          box(i===1?0x87512c:0x925c34,x,y,-3.968,.479,h,.042,1,.006)
          box(0x714224,x,y,-3.948,.426,h-.042,.014,1,.004)
          for(const sign of [-1,1])disc(brass,x+.078*sign,y,-3.937,.019,.012)
          pipe(brass,.008,[x-.078,y,-3.937],[x-.063,y-.019,-3.903],
            [x,y-.024,-3.9],[x+.063,y-.019,-3.903],[x+.078,y,-3.937])
          if(i===2)disc(iron,x,y+.035,-3.938,.009,.009)
          if(!i){
            box(brass,x,y+.061,-3.937,.137,.039,.005,2)
            box(0xddc28b,x,y+.061,-3.933,.117,.027,.004,0)
          }
        }
      }
    }
    // A continuous bent back doubles as the rear pair of legs.
    const bend=(r,pts,n)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(
      pts.map(([x,y,z])=>V(x-.3,y,z-3.54))),n,r,8),0x70381c,1)
    for(const side of [-1,1]){
      bend(.016,[[side*.142,.74,-.155],[side*.132,.87,-.136],[side*.134,1.176,-.137]],7)
    }
    bend(.017,[[-.146,.74,.223],[-.125,1.02,.16],[-.126,1.24,.172],
      [-.193,1.54,.242],[-.14,1.64,.25],[0,1.678,.25],[.14,1.64,.25],
      [.193,1.54,.242],[.126,1.24,.172],[.125,1.02,.16],[.146,.74,.223]],68)
    bend(.011,[[-.106,1.168,.173],[-.12,1.33,.195],[-.142,1.496,.231],
      [-.094,1.556,.239],[0,1.577,.24],[.094,1.556,.239],[.142,1.496,.231],
      [.12,1.33,.195],[.106,1.168,.173]],44)
    const hoop=(r,y,w,h,c)=>add(new T.TorusGeometry(r,w,8,44).scale(1,1,h/w)
      .rotateX(pi/2).translate(-.3,y,-3.54),c,1)
    hoop(.196,1.043,.011,.012,0x743c1f)
    hoop(.203,1.18,.023,.025,0x884522)
    hoop(.186,1.196,.006,.006,0xc3894b)
    const cane=new T.CircleGeometry(.194,48).rotateX(-pi/2).translate(-.3,1.192,-3.54)
    room.add(new T.Mesh(cane,new T.MeshStandardMaterial({
      ...maps('cane'),side:T.DoubleSide,alphaTest:.43,color:0xe9b776
    })))
  }
  if(!only||only==='transmitter'){
    // A single transmitter bay. Meter bridge, tuning recess and lower
    // service doors share the original radio-room floor and clearance.
    const x=-1.62,trim=0xad9973,paint=0x8e856e
    const panel=(c,dx,y,z,w,h,d,r=0)=>box(c,x+dx,y,z,w,h,d,2,r)
    panel(black,0,.79,-4.41,.626,.1,.572,.006)
    panel(iron,0,1.699,-4.417,.675,1.73,.612,.018)
    panel(paint,0,2.573,-4.408,.692,.054,.662,.012)
    for(const side of [-1,1]){
      panel(paint,.324*side,1.68,-4.084,.041,1.682,.096,.008)
      panel(trim,.304*side,1.68,-4.033,.008,1.68,.006)
      panel(paint,.337*side,1.693,-4.421,.009,1.61,.522)
      for(let j=0;j<9;j++)
        panel(iron,.342*side,2.246-j*.029,-4.436,.008,.014,.29)
      panel(paint,.15*side,1.122,-4.078,.294,.55,.067,.006)
      panel(black,.045*side,1.316,-4.042,.043,.018,.009)
    }
    panel(paint,0,2.367,-4.072,.609,.344,.074,.007)
    for(const [i,label] of ['kV','mA','RF'].entries()){
      const a=x+.191*(i-1)
      box(black,a,2.377,-4.028,.156,.121,.023,2,.009)
      sheet(label,a,2.389,-4.015,.137,.077)
      box(iron,a-.008,2.389,-4.013,.002,.058,.002,2,0,.32-i*.19)
      disc(brass,a,2.342,-4.011,.008,.012)
    }
    for(const y of [1.422,2.173])panel(trim,0,y,-4.053,.648,.028,.052,.004)
    panel(0x403e32,0,1.799,-4.083,.602,.729,.06,.008)
    for(let i=0;i<6;i++)panel(black,0,1.53+i*.025,-4.049,.493,.012,.014)
    for(let i=-2;i<=2;i++){
      const a=x+i*.102
      disc(black,a,1.804,-4.04,.037,.036)
      disc(iron,a,1.804,-4.014,.028,.034)
      box(trim,a,1.816,-3.996,.004,.018,.004,2)
      disc(black,a,1.931,-4.043,.018,.021)
      disc(i===2?0xa2371a:trim,a,1.931,-4.028,.011,.014)
    }
    panel(black,0,2.054,-4.043,.435,.103,.028,.005)
    sheet('MHz',x,2.054,-4.027,.387,.067)
    for(const side of [-1,1]){
      const a=x+side*.263
      pipe(trim,.007,[a,1.981,-4.05],[a,1.96,-4.002],[a,1.765,-4.002],[a,1.744,-4.05])
      for(const y of [.893,1.367,2.217,2.505])disc(iron,a,y,-4.035,.007,.013)
    }
    for(let i=-1;i<=1;i++){
      const a=x+.141*i
      box(black,a,1.29,-4.042,.059,.089,.012,2)
      pipe(nickel,.006,[a,1.29,-4.038],[a,1.29+(i?.019:-.019),-4.001])
      disc(i?0xad5626:0xa7a979,a,1.194,-4.039,.014,.017)
    }
    sheet('controls',x,1.857,-4.05,.51,.041)
    for(let i=0;i<12;i++)panel(black,0,1.24+.092*i,-4.728,.49,.039,.018)
  }
  if(!only||only==='recorder'){
    // Recording deck with separate reel shafts.
    box(black,-.747,1.806,-4.424,.608,.572,.35,2,.016)
    box(nickel,-.747,1.596,-4.24,.597,.107,.027,2)
  }
  if(!only||only==='recorder'||only==='tapeReel'){
    const shafts=only==='tapeReel'?[-.895]:[-.895,-.599]
    const reels=shafts.map(x=>mount('Tape reel',[x,1.936,-4.2],()=>{
      // Open flange windows reveal unequal tape packs on the two spindles.
      disc(iron,0,0,-.045,.143,.008)
      disc(0x482519,0,0,-.022,x<-.75?.129:.102,.037)
      const face=new T.Shape()
      face.absarc(0,0,.143,0,2*pi,false)
      for(let i=0;i<3;i++){
        const a=i*2*pi/3+(x<-.75?.24:1.04)
        const hole=new T.Path()
        hole.absarc(.088*Math.cos(a),.088*Math.sin(a),.039,0,2*pi,true)
        face.holes.push(hole)
      }
      add(new T.ExtrudeGeometry(face,{depth:.006,curveSegments:18,bevelEnabled:false}),0xd0c8b7,2)
      disc(iron,0,0,.008,.035,.017)
      disc(brass,0,0,.021,.012,.02)
      for(let i=0;i<3;i++){
        const a=i*2*pi/3
        disc(nickel,.024*Math.cos(a),.024*Math.sin(a),.017,.003,.003)
      }
    }))
    actions.add('tape',5,t=>{for(const r of reels)r.rotation.z=2*pi*(2*t-Math.sin(2*pi*t/5)*5/pi)})
    if(only==='tapeReel')return room
    box(0x766e59,-.747,1.87,-4.246,.595,.422,.009,2)
    for(const x of [-.951,-.543]){
      disc(black,x,1.725,-4.225,.028,.04)
      disc(nickel,x,1.725,-4.2,.018,.012)
      disc(iron,x,1.725,-4.192,.006,.008)
    }
    pipe(0x482418,.003,[-1.021,1.91,-4.222],[-.978,1.719,-4.222])
    for(const d of [-1,1]){
      const x=-.747+d*.204
      pipe(0x482418,.003,[x+d*.027,1.719,-4.222],[x+d*.019,1.704,-4.222],[x,1.697,-4.222])
    }
    pipe(0x482418,.003,[-.951,1.697,-4.222],[-.543,1.697,-4.222])
    pipe(0x482418,.003,[-.516,1.719,-4.222],[-.497,1.927,-4.222])
    box(iron,-.747,1.718,-4.216,.308,.106,.064,2,.014)
    box(nickel,-.747,1.723,-4.182,.271,.06,.008,2)
    for(let i=-5;i<=5;i++)box(black,-.747+i*.019,1.723,-4.177,.006,.038,.003)
    for(const x of [-.977,-.517]){
      disc(iron,x,1.59,-4.206,.037,.048)
      disc(nickel,x,1.59,-4.181,.029,.006)
      box(black,x,1.607,-4.177,.003,.019,.002)
      for(let i=-4;i<=4;i++)box(black,x+.046*Math.sin(i*.4),1.59+.046*Math.cos(i*.4),-4.225,.002,.009,.002,2,0,-i*.4)
    }
    for(let i=-2;i<=2;i++)box(i===2?0xa13319:black,-.747+i*.052,1.59,-4.204,.046,.048,.054,2,.004)
    for(let i=0;i<9;i++)box(iron,-.747,1.92-i*.026,-4.6,.41,.012,.005,2)
    pipe(iron,.013,[-.93,2.088,-4.42],[-.907,2.145,-4.42],[-.747,2.15,-4.42],[-.587,2.145,-4.42],[-.564,2.088,-4.42])

  }
  if(!only||only==='receiver'){
    // Analog receiver, dials with independent pointers.
    box(iron,.02,1.752,-4.423,.74,.464,.42,2,.017)
    sheet('panel',.02,1.752,-4.211,.722,.443)
    for(const x of [-.32,.36])for(const y of [1.556,1.95]){
      disc(nickel,x,y,-4.206,.008,.015)
      box(iron,x,y,-4.197,.012,.002,.003,2)
    }
    for(let i=0;i<11;i++)box(black,-.24,1.786+i*.013,-4.207,.174,.008,.013,2,.002)
    const needles=[]
    for(const x of [-.037,.148]){
      box(black,x,1.876,-4.204,.183,.124,.016,2,.006)
      sheet(x<0?'S':'MHz',x,1.876,-4.194,.164,.099)
      needles.push(mount('Pointer',[x,1.83,-4.19],()=>box(black,0,.034,0,.002,.07,.002)))
    }
    const knob=mount('Vernier',[.136,1.687,-4.175],()=>{
      disc(brass,0,0,-.02,.098,.03)
      ring(0xbe995a,0,0,.036,.091,.002)
      disc(black,0,0,.005,.093,.069)
      for(let i=0;i<48;i++){
        const a=i*pi/24
        pipe(iron,.002,[.093*Math.cos(a),.093*Math.sin(a),-.02],[.093*Math.cos(a),.093*Math.sin(a),.03])
      }
      box(nickel,0,.072,.041,.004,.03,.004)
    })
    for(const x of [-.234,-.107,.306])for(const y of [1.73,1.619]){
      ring(brass,x,y,-4.192,.037,.002)
      disc(nickel,x,y,-4.203,.036,.021)
      disc(black,x,y,-4.173,.031,.053)
      box(nickel,x,y+.015,-4.145,.002,.018,.002)
    }
    ball(0xff9325,.306,1.874,-4.194,.016)
    actions.add('tune',5,t=>{
      knob.rotation.z=-5*pulse(t)
      needles.forEach((v,i)=>v.rotation.z=.55-.38*i-(1.14+.09*Math.sin(t*23+i))*pulse(t))
    })
  }
  if(!only||only==='microphone'){
    // Desk stand and bottom swivel. The post ends below the capsule.
    const x=.558,z=-4.114,y=1.829
    const collar=(c,top,bottom,base,h)=>add(new T.CylinderGeometry(top,bottom,h,28)
      .translate(x,base+h/2,z),c,2)
    collar(iron,.086,.086,1.52,.006)
    collar(nickel,.073,.087,1.526,.014)
    collar(nickel,.022,.035,1.54,.012)
    collar(iron,.013,.013,1.552,.134)
    collar(nickel,.016,.016,1.553,.006)
    collar(nickel,.015,.015,1.669,.004)
    // Rear cable gland sits in the sloped lip of the desktop base.
    pipe(iron,.009,[.616,1.531,-4.133],[.641,1.531,-4.141])
    collar(nickel,.018,.019,1.679,.045)
    for(const sign of [-1,1])
      box(nickel,x+.014*sign,1.735,z,.009,.041,.032,2,.004)
    add(new T.CylinderGeometry(.014,.014,.047,16).rotateZ(pi/2).translate(x,1.743,z),iron,2)
    box(iron,x,1.758,z,.018,.044,.024,2)
    // A dark acoustic core behind the wrapping nickel grille.
    const capsule=new RoundedBoxGeometry(.096,.142,.074,3,.029).translate(x,y,z)
    room.add(new T.Mesh(capsule,new T.MeshStandardMaterial({
      ...maps('grille'),roughness:.72,color:0x555859
    })))
    const ribs=(points,r,steps)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(
      points.map(([a,b,c])=>V(x+a,y+b,z+c))),steps,r,6,true),nickel,2)
    for(let i=-4;i<=4;i++){
      const b=i*.011
      ribs([[-.05,b,0],[-.043,b,.028],[-.024,b,.038],[.024,b,.038],[.043,b,.028],
        [.05,b,0],[.043,b,-.028],[.024,b,-.038],[-.024,b,-.038],[-.043,b,-.028]],.00295,32)
    }
    for(let i=-3;i<=3;i++){
      const a=i*.013,h=.073-.013*(i/3)**4,d=.038-.012*(i/3)**4
      for(const sign of [-1,1]){
        const pts=[-1,-.8,-.4,0,.4,.8,1].map(t=>V(x+a,y+sign*(.044+(h-.044)*Math.sqrt(1-t*t)),z+d*t))
        add(new T.TubeGeometry(new T.CatmullRomCurve3(pts),10,.0037,6),nickel,2)
      }
    }
    for(const sign of [-1,1]){
      box(nickel,x,y,z+sign*.04,.008,.094,.004,2)
      box(nickel,x+sign*.049,y,z,.005,.095,.013,2)
    }
    disc(iron,x,y,z+.042,.011,.004)
    disc(nickel,x,y,z+.045,.007,.002)
  }
  if(!only||only==='lamp'){
    const enamel=0x516438
    ball(enamel,.992,1.55,-4.244,.11,.03,.11)
    for(const z of [-4.25,-4.22])pipe(brass,.01,[.99,1.56,z],[1.146,1.97,z],[.69,2.139,z])
    for(const [x,y] of [[.99,1.56],[1.146,1.97],[.69,2.139]])disc(iron,x,y,-4.235,.022,.07)
    add(new T.CylinderGeometry(.048,.139,.151,40,1,true).rotateZ(-.35).translate(.655,2.089,-4.235),enamel,2)
    const bulb=new T.Mesh(new T.SphereGeometry(.041,24,16),new T.MeshBasicMaterial({color:0xfff2bf}))
    bulb.position.set(.639,2.052,-4.235)
    room.add(bulb)
    add(new T.TorusGeometry(.139,.004,8,48).rotateX(pi/2).rotateZ(-.35).translate(.629,2.018,-4.235),brass,2)
  }
  if(!only||only==='roomWiring'){
    // Microphone lead terminates behind the receiver. Lamp cord descends
    // through the gap between desktop and rear wall.
    for(const [x,r,d,c] of [[.396,.026,.014,brass],[.415,.017,.029,black],[.429,.018,.005,nickel],[.44,.01,.019,iron]]){
      add(new T.CylinderGeometry(r,r,d,12).rotateZ(pi/2).translate(x,1.55,-4.5),c,2)
    }
    for(const [x,y,z] of [[.635,1.531,-4.139],[1.06,1.546,-4.265],[1.33,2.03,-4.704]]){
      add(new T.CylinderGeometry(.013,.009,.021,10).translate(x,y,z),iron,2)
    }
    pipe(black,.005,[.635,1.531,-4.139],[.698,1.526,-4.151],[.788,1.526,-4.241],[.58,1.526,-4.453],[.466,1.55,-4.50],[.425,1.55,-4.50])
    pipe(iron,.005,[1.06,1.546,-4.265],[1.098,1.526,-4.46],[1.068,1.528,-4.62],[1.184,1.549,-4.653],[1.253,1.441,-4.683],[1.3,1.61,-4.705],[1.33,2.08,-4.70])
  }
  if(!only||only==='journal'){
    box(0xe4c896,.11,1.53,-4.073,.535,.019,.273,1,.005)
    sheet('log',.11,1.542,-4.073,.535,.274,-pi/2)
  }
  if(!only||only==='journal'||only==='pencil'){
    // A flat of the hexagon rests on the page. All dimensions in metres.
    const axis=V(.176,0,.14).normalize(),start=V(.149,1.566,-4.13)
    const rotation=new T.Quaternion().setFromUnitVectors(V(0,1,0),axis)
    function section(from,to,r1,r2,color,sides=16,k=2){
      const shape=new T.CylinderGeometry(r2,r1,to-from,sides,1,true)
      shape.translate(0,(from+to)/2,0).applyQuaternion(rotation).translate(...start)
      add(shape,color,k)
    }
    section(0,.0055,.00017,.00114,0x29282a)
    section(.0055,.023,.00114,.0044,0xe2af74,12,1)
    section(.023,.199,.005,.005,0x374b26,6,1)
    // Gold grade bands under the ferrule.
    for(const t of [.181,.184,.194])section(t,t+.001,.00508,.00508,0xecc679,6)
    section(.199,.214,.005,.005,0xb38b55)
    for(const t of [.2,.202,.21,.212]){
      section(t,t+.0006,.005,.0054,0xf2cc87)
      section(t+.0006,t+.0012,.0054,.005,0x825c31)
    }
    section(.214,.222,.00492,.00483,0xaf5846,16,4)
    section(.222,.223,.00483,.0042,0xbe6452,16,4)
    section(.223,.2232,.0042,0,0x9d4639,16,4)
  }
  if(!only||only==='mug'){
    const start=fixed.length
    // Closed enamel profile, including the foot, inner wall and turned lip.
    const x=-.38,y=1.52,z=-4.056,cream=0xe7dec6
    const lathe=(profile,tint)=>add(new T.LatheGeometry(
      profile.map(([r,h])=>new T.Vector2(r,h)),48).translate(x,y,z),tint,2)
    lathe([[0,.003],[.039,.003],[.042,0],[.045,0],[.048,.002],[.049,.006],
      [.05,.084],[.051,.091],[.055,.095],[.053,.097],[.048,.092],[.047,.082],
      [.046,.009],[.043,.006],[0,.006]],cream)
    add(new T.TorusGeometry(.054,.0027,8,48).rotateX(pi/2).translate(x,y+.096,z),0x20232b,2)
    lathe([[.0475,.079],[.046,.078],[.044,.0778],[0,.0778]],0x251509)
    // A thin stained band follows the meniscus inside the enamel.
    lathe([[.0471,.0801],[.0469,.0786]],0x63422b)
    // Flatten the swept strap in the handle plane. Both ends meet the
    // outer wall without a return segment through the drinking cavity.
    const path=new T.CatmullRomCurve3([[-.0501,.082],[-.068,.081],[-.082,.071],
      [-.085,.054],[-.075,.035],[-.0494,.024]].map(([u,v])=>V(x+u,y+v,z)))
    const strap=new T.TubeGeometry(path,27,.0036,8)
    const p=strap.attributes.position
    for(let i=0;i<p.count;i++)p.setZ(i,z+2.28*(p.getZ(i)-z))
    strap.computeVertexNormals()
    add(strap,cream,2)
    for(const [a,b] of [[-.052,.082],[-.051,.024]]){
      add(new T.SphereGeometry(1,14,9).scale(.00365,.006,.0094).translate(x+a,y+b,z),cream,2)
    }
    // Turn the installed cup toward the aisle about its foot on the desktop.
    if(!only)for(const g of fixed.slice(start)){
      g.translate(-x,-y,-z).scale(1.2,1.2,1.2).rotateY(.73).translate(x,y,z)
    }
  }
  function toolbox(x){
    const enamel=0x6a7057,edge=0x928670
    // Rolled edges and worn raised ribs protect the sheet metal lid.
    for(const s of [-1,1]){
      box(edge,x+.201*s,2.85,-4.43,.006,.008,.438,2)
      box(edge,x,2.85,-4.43+.22*s,.406,.008,.006,2)
      for(const d of [.104,.179]){
        box(0x7d8267,x,2.854,-4.43+d*s,.342,.008,.019,2,.003)
      }
      for(const d of [-.11,0,.11]){
        box(0x60654c,x+.21*s,2.748,-4.43+d,.005,.076,.019,2)
      }
    }
    box(enamel,x,2.744,-4.43,.418,.116,.463,2,.009)
    box(iron,x,2.694,-4.43,.423,.013,.468,2)
    box(black,x,2.804,-4.43,.42,.009,.465,2)
    box(enamel,x,2.829,-4.43,.425,.046,.47,2,.009)
    box(edge,x,2.812,-4.43,.427,.008,.472,2)
    for(const s of [-1,1]){
      const u=x+.119*s
      box(iron,u,2.854,-4.43,.058,.009,.086,2)
      box(edge,u,2.871,-4.43,.014,.039,.037,2)
      box(iron,u,2.805,-4.665,.062,.071,.007,2)
      pipe(edge,.008,[u-.038,2.805,-4.671],[u+.038,2.805,-4.671])
      for(const z of [-4.46,-4.40])add(new T.CylinderGeometry(.005,.005,.005,8).translate(u,2.86,z),brass,2)
      box(iron,x+.182*s,2.745,-4.196,.024,.094,.007,2)
      for(const y of [2.713,2.78])add(new T.CylinderGeometry(.005,.005,.005,8).rotateX(pi/2).translate(x+.182*s,y,-4.19),nickel,2)
    }
    pipe(iron,.009,[x-.119,2.87,-4.43],[x-.108,2.916,-4.43],[x-.082,2.926,-4.43],
      [x+.082,2.926,-4.43],[x+.108,2.916,-4.43],[x+.119,2.87,-4.43])
    add(new T.CylinderGeometry(.016,.016,.16,16).rotateZ(pi/2).translate(x,2.927,-4.43),dark,2)
    box(iron,x,2.79,-4.193,.067,.079,.012,2)
    box(brass,x,2.785,-4.178,.037,.046,.013,2)
    pipe(nickel,.004,[x-.024,2.782,-4.178],[x-.024,2.823,-4.179],[x+.024,2.823,-4.179],[x+.024,2.782,-4.178])
    pipe(edge,.006,[x-.033,2.777,-4.17],[x+.033,2.777,-4.17])
  }
  if(only==='toolbox')toolbox(0)
  if(!only||only==='lockers'){
    // Two lockers, vent slots, catches, tool boxes.
    for(const x of [1.777,2.288]){
      box(iron,x,1.713,-4.434,.51,1.946,.61,7,.012)
      box(black,x,1.75,-4.12,.496,1.84,.022,7)
      const enamel=x<2?0x737d56:0x69734d
      box(enamel,x,1.75,-4.106,.468,1.81,.021,7,.006)
      box(0x484b36,x,.791,-4.13,.51,.102,.037,7)
      for(const d of [-1,1]){
        box(enamel,x+d*.245,1.754,-4.106,.02,1.86,.049,7)
        for(let i=0;i<5;i++){
          const y=1.75+d*(.62+i*.036)
          box(black,x,y,-4.095,.27,.016,.004,7)
          add(new T.BoxGeometry(.278,.023,.006).rotateX(-.72).translate(x,y+.011,-4.087),enamel,7)
        }
      }
      box(iron,x,2.247,-4.091,.15,.062,.012,2)
      box(nickel,x,2.247,-4.084,.13,.042,.005,2)
      for(let i=0;i<(x<2?1:2);i++)box(iron,x+.014*i,2.247,-4.08,.005,.028,.004,2)
      for(const dy of [-.76,.76]){
        const hinge=x+Math.sign(x-2)*.24
        pipe(iron,.011,[hinge,1.68+dy,-4.087],[hinge,1.78+dy,-4.087])
      }
      const edge=x+.15*Math.sign(2-x)
      box(iron,edge,1.605,-4.091,.077,.29,.014,2,.006)
      disc(nickel,edge,1.497,-4.079,.024,.016)
      box(black,edge,1.497,-4.07,.006,.024,.003,2)
      for(const y of [1.56,1.71])disc(brass,edge,y,-4.08,.021,.018)
      pipe(brass,.012,[edge,1.56,-4.1],[edge,1.58,-4.046],[edge,1.692,-4.046],[edge,1.71,-4.1])
      toolbox(x)
    }
  }
  if(!only||only==='cot'){
    for(const x of [2.615,3.319]){
      pipe(0x958765,.023,[x,.74,-4.126],[x,1.16,-4.125],[x,1.185,-4.095],[x,1.185,-2.14],[x,1.16,-2.108],[x,.74,-2.108])
      for(const z of [-4.11,-2.12])box(iron,x,.762,z,.068,.044,.074,2)
    }
    for(const z of [-4.12,-2.125])pipe(nickel,.019,[2.61,1.14,z],[3.32,1.14,z])
    box(0x888052,2.967,1.181,-3.12,.69,.105,2.04,4,.048)
  }
  if(!only||only==='cot'||only==='cotPillow'){
    // Both halves share the same lifted corners and compressed welt.
    function cushion(u,v,side=1){
      const fill=Math.max(0,(1-u*u)*(1-v*v))**.45
      const hollow=Math.exp(-6*((u-.21)**2+(v+.1)**2))
      const pull=.024*Math.sin(28*u+9*v)*v**6+.024*Math.sin(31*v-6*u)*u**6
      const seam=1.279+.038*(u*v)**2+.008*Math.sin(4*u-3*v)
      return [2.945+u*(.29+.022*v*v)+.02*v,
        side>0?seam+fill*(.137-.049*hollow+.018*u+pull):Math.max(1.233,seam-fill*.082),
        -3.847+v*(.18+.029*u*u)-.027*u]
    }
    for(const side of [1,-1]){
      const pillow=new T.PlaneGeometry(1,1,40,28)
      const points=pillow.attributes.position
      for(let i=0;i<points.count;i++)points.setXYZ(i,...cushion(points.getX(i)*2,-side*points.getY(i)*2,side))
      pillow.computeVertexNormals()
      add(pillow,0xe0d4bc,4)
    }
    for(const s of [-1,1]){
      const edge=fn=>add(new T.TubeGeometry(new T.CatmullRomCurve3(
        Array.from({length:21},(_,i)=>V(...fn(i/10-1)))),26,.0034,6),0xb29973,4)
      edge(t=>cushion(s,t))
      edge(t=>cushion(t,s))
    }
  }
  if(!only||only==='cot'||only==='cotBlanket'){
    // One continuous woven surface. Bend around the rails, then gather
    // loose folds towards the uneven, fringed edge.
    const blanket=new T.PlaneGeometry(1,1,96,60)
    function drape(u,v){
      const x=u*.705,edge=Math.abs(x),drop=Math.max(0,edge-.366)
      const fold=Math.sin(19*v+8*x+1.4*Math.sin(12*x+3*v))+.58*Math.sin(33*v-6*x)
      const bunch=Math.exp(-((x+.18)**2)*57)*(.5+.5*Math.cos(4*v+1.2))
      const fall=drop*(1+.027*fold+.116*Math.sin(v*3.4+2*x))
      const ripple=drop*(.095*Math.sin(10*v+4*x)+.042*Math.sin(19*v-3*x))
      const y=1.236+.006*(1+fold*.61)+.063*bunch+.012*v*v+.016*Math.exp(-70*(x+.07+.046*Math.sin(v*5))**2)
      // Pinch at the near rail, releasing into deeper folds below it.
      const pleat=only?0:Math.exp(-85*(x+.38)**2)*(.5+.5*Math.sin(16*v+2*Math.sin(5*v)))
      const radius=.062-.014*pleat
      const bend=Math.min(drop/radius,pi/2)
      const out=Math.min(edge,.366)+radius*Math.sin(bend)+drop*.114+ripple
      return [2.967+Math.sign(x)*out,
        y+.025*pleat-radius*(1-Math.cos(bend))-Math.max(0,fall-radius*pi/2),
        -2.459+.319*v+.031*Math.sin(x*5+.68*v)+.003*fold]
    }
    const cloth=blanket.attributes.position
    for(let i=0;i<cloth.count;i++)cloth.setXYZ(i,...drape(2*cloth.getX(i),2*cloth.getY(i)))
    blanket.computeVertexNormals()
    add(blanket,0x948271,6)
    for(const side of [-1,1]){
      for(const path of [t=>drape(side,t),t=>drape(t,side)]){
        const line=new T.CatmullRomCurve3(Array.from({length:97},(_,i)=>V(...path(i/48-1))))
        add(new T.TubeGeometry(line,88,.004,5),0x876944,4)
      }
    }
    for(let i=0;i<92;i++){
      const [x,y,z]=drape(-1,2*i/91-1)
      const length=.032+.034*rnd()
      const curl=.009*Math.cos(17*i)
      const path=new T.CatmullRomCurve3([V(x,y,z),V(x-.005,y-length*.52,z+curl*.3),
        V(x-.012*Math.sin(i),y-length,z+curl)])
      add(new T.TubeGeometry(path,4,.0021,4),i%6?0xb7a990:0x765844,4)
    }
  }
  if(!only||only==='cot'){
    for(const z of [-4.126,-2.108]){
      const anchor=z+.34*Math.sign(-3-z)
      pipe(0x897546,.012,[2.615,.81,z],[2.615,1.185,anchor])
      for(const [y,end] of [[.81,z],[1.185,anchor]])
        add(new T.CylinderGeometry(.017,.017,.013,16).rotateZ(pi/2).translate(2.592,y,end),iron,2)
    }
  }
  if(!only||only==='sillVines'){
    const foliage=[]
    // Each heart-shaped blade starts at the end of a separate petiole.
    // Keep four random draws per node so the clearing layout stays stable.
    for(const z of [-4.04,-3.878,-1.85,-2.75,-1.96]){
      const x=3.302+.06*rnd(),length=.47+rnd()*1.08
      // Leave a shorter runner over the middle pane and irregular internodes.
      const span=only?length:length*(z===-2.75 ? .56 : z===-1.96 ? .73 : 1)
      const stem=Array.from({length:15},(_,j)=>{
        const t=(j+(only?0:.32*Math.sin(pi*j/14)*Math.sin(j*1.7+z)))/14
        return [x+.057*Math.sin(j*.53+z),2.932-span*t,z+.092*Math.cos(j*.46+z)]
      })
      pipe(0x53532a,.005,[3.46,2.94,z],...stem)
      for(const [i,[a,b,c]] of stem.entries()){
        const size=(.78+.48*rnd())*(1.12-.43*i/14)*(only?1:.74+.13*Math.cos(i*1.8+z))
        const side=i%2?1:-1,lean=side*(.29+1.01*rnd()),twist=rnd()-.5
        const hue=rnd()
        if(i%3===1&&span<.98||i>4&&hue<.16)continue
        const origin=V(a-.062-.069*twist,b-.026+.047*twist,c+(.061+.036*twist)*side)
        pipe(0x698038,.003,[a,b,c],origin.toArray())
        const leaf=new T.PlaneGeometry(1,1,6,10)
        const {position:p,uv}=leaf.attributes
        const colors=new T.BufferAttribute(new Float32Array(p.count*3),3)
        const tint=new T.Color(hue<.32?0x92ad39:hue<.66?0x4e7622:0x305827)
        for(let k=0;k<p.count;k++){
          const t=uv.getY(k),u=uv.getX(k)*2-1
          const w=.083*Math.sin(pi*(.17+.83*t))**.77*(1.32-.76*t)
          const l=.207*t-.043*Math.sin(pi*Math.abs(u)*.86)*(1-t)**8
          p.setXYZ(k,size*((.039+.04*twist)*t*t+(.023+.017*twist)*Math.abs(u)*w/.08),-l*size,w*u*size)
          colors.setXYZ(k,tint.r,tint.g,tint.b)
          uv.setXY(k,.5+u*w*4.7,.2+.8*t)
        }
        leaf.setAttribute('color',colors)
        leaf.rotateX(-lean).rotateY(twist*1.72).translate(...origin)
        leaf.computeVertexNormals()
        foliage.push(leaf)
      }
    }
    const leaves=new T.Mesh(mergeGeometries(foliage),new T.MeshStandardMaterial({
      ...maps('heart'),vertexColors:true,side:T.DoubleSide
    }))
    leaves.name='Sill foliage'
    room.add(leaves)
  }
  if(!only||only==='fan'){
    // The joist belongs to the building. Keep it out of the portable fan.
    if(!only)box(dark,.2,3.52,-3.58,.12,.1,2.16)
    const drum=(top,bottom,h,y,c)=>add(new T.CylinderGeometry(top,bottom,h,28).translate(0,y,0),c,2)
    pipe(iron,.013,[.2,3.5,fanZ],[.2,3.149,fanZ])
    add(new T.CylinderGeometry(.087,.029,.08,24).translate(.2,3.433,fanZ),iron,2)
    const fan=mount('Fan',[.2,3.147,fanZ],()=>{
      drum(.054,.121,.046,.069,iron)
      drum(.137,.137,.067,.013,0x64503a)
      drum(.146,.146,.012,.046,brass)
      drum(.145,.141,.014,-.023,brass)
      drum(.138,.097,.038,-.049,iron)
      drum(.099,.086,.013,-.073,brass)
      drum(.066,.043,.023,-.087,iron)
      for(let i=0;i<3;i++){
        const a=i*2*pi/3
        const part=(g,x,y,z,c)=>add(g.translate(x,y,z).rotateY(a),c,2)
        part(new T.BoxGeometry(.164,.019,.061),.163,-.009,0,iron)
        const shape=new T.Shape()
        shape.moveTo(.185,-.081)
        shape.lineTo(.705,-.059)
        shape.quadraticCurveTo(.741,-.058,.741,-.026)
        shape.lineTo(.741,.031)
        shape.quadraticCurveTo(.741,.059,.708,.06)
        shape.lineTo(.19,.084)
        shape.quadraticCurveTo(.16,.084,.16,.053)
        shape.lineTo(.16,-.05)
        shape.quadraticCurveTo(.16,-.081,.185,-.081)
        const blade=new T.ExtrudeGeometry(shape,{depth:.006,curveSegments:4,
          bevelSize:.002,bevelThickness:.002,bevelSegments:1})
        part(blade.rotateX(pi/2+.19),0,-.013,0,0xbda577)
        part(new T.BoxGeometry(.084,.014,.066).rotateX(.19),.19,-.028,0,iron)
        for(const z of [-.022,.022]){
          part(new T.CylinderGeometry(.009,.009,.012,8),.21,-.039-.19*z,z,brass)
          part(new T.CylinderGeometry(.01,.011,.016,8),.205,-.009-.19*z,z,brass)
        }
      }
    })
    actions.add('fan',5,t=>fan.rotation.y=6*pi*(t/5-Math.sin(2*pi*t/5)/(2*pi)))
  }
  if(!only){
    actions.add('shutters',5,t=>{open.value=pulse(t);house.userData.open(open.value)})
  }
  if(!only||only==='windowPatch'){
    // Advance past the blanket fringe and the five sill vines.
    if(only)for(let i=0;i<92+5*(2+15*4);i++)rnd()
    // A rooted patch beyond the east sill. Blade normals and ribs follow the
    // same arc. This stays in world space with the rest of the clearing.
    for(let i=0;i<7;i++){
      // Stagger outer shoots across the bed, leaving the sill side clear.
      const fan=[-.11,.47,1.05,.08,0,.92,1.35][i]
      const root=V(4.52+rnd()+fan,.06,-4+rnd()*3.3)
      const reach=V(.52*rnd()+.32*fan-.19,1.45+1.9*rnd(),rnd()-.5)
      const axis=t=>root.clone().addScaledVector(reach,t).add(V(
        .17*Math.sin(i*7)*Math.sin(t*pi),0,.19*Math.cos(i*3)*Math.sin(pi*t)))
      const stem=new T.CatmullRomCurve3([0,.31,.73,1].map(axis))
      add(new T.TubeGeometry(stem,12,.028,8),0x485321,5)
      for(let j=0;j<7;j++){
        const a=2.4*j+i+.31*Math.sin(i*4+j)
        const height=j<5?rnd():.4
        const shade=j<5?rnd():.37
        const spear=j===0&&i%3!==1
        const start=axis(1-j*.139)
        const radial=V(Math.sin(a),0,Math.cos(a))
        const cross=V(Math.cos(a),0,-Math.sin(a))
        const blade=new T.PlaneGeometry(1,1,8,22)
        const p=blade.attributes.position
        for(let k=0;k<p.count;k++){
          const t=p.getY(k)+.5,u=p.getX(k)*2
          const fold=spear?.49+.23*height:.19+.16*Math.sin(a+4*t)
          const width=(spear?.128:.181+.066*height)*Math.sin(pi*t)**.68
          const q=start.clone().addScaledVector(radial,(spear?.08+.43*height:.61+.37*height)*t)
          q.addScaledVector(cross,u*width*(1-fold*.69)+.075*t*t*Math.sin(i+j))
          q.y+=(spear?.62+.64*height:.74+.62*height)*t-(spear?.1+.21*shade:.63+.06*j)*t*t
          q.y+=width*(Math.abs(u)*fold+u*.28*Math.sin(5*t+i)+.038*Math.sin(26*t+a)*u*u)
          p.setXYZ(k,...q)
        }
        blade.computeVertexNormals()
        const g=add(blade,spear?0x9fad45:shade<.48?0x739331:0x396324,5)
        const {color,uv}=g.attributes
        for(let k=0;k<color.count;k++){
          const u=Math.abs(uv.getX(k)-.5)*2,t=uv.getY(k)
          const value=.63+.42*t+.73*Math.exp(-140*u*u)+.035*Math.sin(t*56-u*7)
          color.setXYZ(k,color.getX(k)*value,color.getY(k)*value,color.getZ(k)*value)
        }
      }
    }
  }
  if(!only){
    // Scattered dry leaflets, confined to the light well.
    for(let i=0;i<38;i++){
      const x=1.12+1.41*rnd(),z=-1.24-2.48*rnd()
      add(new T.OctahedronGeometry(1).scale(.018,.004,.046*rnd()+.017).rotateY(6*rnd()).translate(x,.745,z),i%3?0x765221:0xad8041)
    }
  }
  const shell=mergeGeometries(fixed)
  // Reuse vertices along the curved rails and ribs. Finish, normal and
  // UV boundaries remain split for the portable station atlas.
  const detailed=!only||['chair','desk','microphone','mug','transmitter','pencil','journal','cotPillow','cotBlanket','cot'].includes(only)
  const mesh=new T.Mesh(detailed?mergeVertices(shell,1e-6):shell,material)
  mesh.name='Station | Room and furniture'
  room.add(mesh)
  return room
}
