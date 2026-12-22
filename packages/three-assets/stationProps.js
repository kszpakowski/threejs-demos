import {detailMaterial} from './detailMaps.js'
import {ridge,frontPitch,dishBase} from './stationDimensions.js'
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// Station views 04A–C. Fixed fixtures in house metres, origin at facade grade.
// Close lens ~1 m from the 1 x 2.2 m door. Mast top and buried conduit inferred.
// Separate damp threshold at the sill. One extra batch shares the 04C
// trunk (1.35 x .76 x .72 m) and the 04B footing in stacked atlas tiles.
export function stationProps(group,actions,rattle,materials,only,loops=12){
  let seed=8735
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  const V=(...xyz)=>new T.Vector3(...xyz)
  const fixed=[[],[],[],[],[]]
  const antenna=[[],[],[],[],[]]
  let batches=fixed
  const iron=0x79543e,steel=0xbcb7a3,black=0x211c16,white=0xe6e4cc
  function add(g,color,m=0){
    if(g.index)g=g.toNonIndexed()
    const {position:p,normal:n,uv}=g.attributes,c=new T.Color(color)
    const colors=new T.BufferAttribute(new Float32Array(p.count*3),3)
    const offset=rand()
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
      if(m===0)uv.setXY(i,(Math.abs(n.getX(i))>.7?z:x)*1.62+offset,(Math.abs(n.getY(i))>.7?z:y)*1.62)
      if(m===1)uv.setXY(i,Math.abs(n.getX(i))>.7?.09+z:x+.26,(y-.75)/2.16)
      if(m===4){
        const plinth=x>0,side=Math.abs(n.getX(i))>.7,top=Math.abs(n.getY(i))>.7
        const u=side?(z-(plinth?.65:.473))/(plinth?1.06:.72):(x-(plinth?5:cx))/(plinth?1.06:1.35)
        const v=top?(z-(plinth?.65:.473))/(plinth?1.06:.72)+.5:plinth?(y+.065)/.72:(y-.725)/.76
        uv.setXY(i,.5+.98*u,(Number(plinth)+.01+.98*v)/2)
      }
      // The veranda roof shades the top edge of the enamel.
      const ao=m===1?1-.69*T.MathUtils.smoothstep(y,1.05,3.05):m===4?(x>0?.52+.7*y:.7+.36*(y-.72)):m===0?.73+.27*Math.min(1,Math.abs(y-.72)*4):1
      colors.setXYZ(i,c.r*ao,c.g*ao,c.b*ao)
    }
    batches[m].push(g.setAttribute('color',colors))
  }
  function box(x,y,z,w,h,d,c,r=0,m=0){
    const g=r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d)
    add(g.translate(x,y,z),c,m)
  }
  function rod(a,b,r,c,m=0,sides=8){
    const start=V(...a),dir=V(...b).sub(start),mid=start.clone().addScaledVector(dir,.5)
    const g=new T.CylinderGeometry(r,r,dir.length(),sides)
    add(g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),dir.normalize())).translate(...mid),c,m)
  }
  function wire(points,r=.012,c=black,m=2,steps=32){
    const path=new T.CatmullRomCurve3(points.map(p=>V(...p)))
    add(new T.TubeGeometry(path,steps,r,7,false),c,m)
  }
  const leaf=[[],[],[],[],[]]
  const cx=-1.72
  if(!only||only==='door'){
    batches=leaf
    box(.24,1.83,.019,.976,2.14,.055,0xffffff,.005,1)
    batches=fixed
    for(const x of [-.29,.77])box(x,1.82,.043,.074,2.2,.116,0xaba889,.005)
    for(const y of [.739,2.945])box(.24,y,.043,1.136,.045,.116,0xaba889,.005)
    for(const y of [1.01,1.84,2.68]){
      box(-.236,y,.061,.041,.134,.033,iron,.002)
      rod([-.249,y-.074,.079],[-.249,y+.074,.079],.013,iron)
      for(const dy of [-.06,0,.06])rod([-.249,y+dy-.006,.079],[-.249,y+dy+.006,.079],.0145,black)
    }
    batches=leaf
    for(const y of [1.79,2.05]){
      const r=y===1.79?.055:.035
      rod([.668,y,.045],[.668,y,.065],r,0x463d2f,2,24)
      rod([.668,y,.064],[.668,y,.073],r*.85,steel,3,24)
    }
    box(.668,2.05,.074,.006,.028,.004,black,0,2)
    rod([.668,1.79,.073],[.668,1.79,.12],.022,steel,3,16)
    add(new T.SphereGeometry(.044,24,16).scale(1,1,.85).translate(.668,1.79,.135),steel,3)

    rod([.668,1.79,-.009],[.668,1.79,-.024],.055,iron,2,24)
    rod([.668,1.79,-.024],[.668,1.79,-.085],.022,steel,3,16)
    add(new T.SphereGeometry(.044,24,16).translate(.668,1.79,-.094),steel,3)
    batches=fixed
  }
  if(!only||only==='coil'){
    // One cable wound around the hook. Stack four turns in depth,
    // reversing each layer to keep the crossover inside the binding.
    const before=seed
    if(!only)rod([1.22,2.34,.1],[1.22,3.44,.1],.017,black,2)
    box(1.22,2.345,.077,.074,.19,.09,iron,.006)
    wire([[1.22,2.32,.1],[1.22,2.317,.225],[1.22,2.457,.216],[1.22,2.46,.092]],.017,iron,0)
    const points=[]
    for(let i=0;i<=loops*28;i++){
      const t=i/28,a=t*2*Math.PI
      const layer=Math.floor(t/4),row=t%4
      const depth=layer%2?4-row:row
      const r=.181+.018*layer+.006*Math.cos(t*2.5)
      points.push(V(1.22+r*Math.sin(a)+.008*Math.sin(1.7*a),
        2.116+(r+.025)*Math.cos(a)+.006*Math.sin(3*t),.116+depth*.021+.006*Math.sin(2.4*a)))
    }
    points.unshift(V(1.025,1.666,.174),V(1.049,1.86,.19),V(.994,2.11,.146),V(1.062,2.26,.119))
    points.push(V(1.384,2.29,.21),V(1.478,2.086,.204),V(1.436,1.79,.215),V(1.455,1.625,.187))
    const cable=new T.TubeGeometry(new T.CatmullRomCurve3(points),loops*47+42,.009,7)
    const tint=new T.Color(0x343331)
    const colors=new T.BufferAttribute(new Float32Array(cable.attributes.position.count*3),3)
    for(let k=0;k<colors.count;k++)colors.setXYZ(k,tint.r,tint.g,tint.b)
    cable.setAttribute('color',colors)
    const bundle=new T.Mesh(cable,detailMaterial('rubber',{vertexColors:true}))
    bundle.name='Hanging cable'
    group.add(bundle)
    for(let i=0;i<3;i++)wire([[1.2+i*.018,2.29,.09],[1.2+i*.018,2.292,.218],
      [1.2+i*.018,2.423,.213],[1.2+i*.018,2.42,.09]],.011,0x806340,0,14)
    for(const point of [points[0],points.at(-1)]){
      rod(point.toArray(),[point.x,point.y-.055,point.z],.015,black)
      rod([point.x,point.y-.049,point.z],[point.x,point.y-.066,point.z],.012,steel)
      for(let j=0;j<4;j++)add(new T.TorusGeometry(.015,.0021,5,12)
        .rotateX(Math.PI/2).translate(point.x,point.y-.006-j*.007,point.z),0x554732,0)
    }
    // Preserve the station's independent downstream wear sequence.
    seed=before
    for(let i=0;i<3+42*loops+(only?0:1);i++)rand()
  }
  if(!only||only==='chest'){
    // Riveted steamer trunk with lid break, rolled seams and drop handles.
    box(cx,1.03,.473,1.35,.61,.72,0xffffff,.018,4)
    box(cx,1.34,.473,1.334,.012,.7,black)
    box(cx,1.415,.473,1.35,.139,.72,0xffffff,.016,4)
    for(const y of [.75,1.305,1.453]){
      box(cx,y,.473,1.363,.06,.732,0x856d55,.009)
      for(let i=-6;i<=6;i++)rod([cx+i*.105,y,.838],[cx+i*.105,y,.846],.009,steel)
    }
    for(const side of [-1,1]){
      const x=cx+side*.653
      for(const z of [.14,.805]){
        box(x,1.11,z,.067,.78,.081,iron,.011)
        for(const y of [.77,1.302,1.448])box(x,y,z,.112,.094,.1,iron,.017)
      }
      const latch=cx+side*.431
      box(latch,1.32,.851,.075,.195,.026,iron,.011)
      rod([latch-.045,1.36,.872],[latch+.045,1.36,.872],.015,steel)
      box(latch,1.289,.876,.041,.09,.024,0x99552e,.006)
      wire([[latch-.03,1.36,.876],[latch-.028,1.25,.899],[latch+.028,1.25,.899],[latch+.03,1.36,.876]],.007,steel,0,12)
      for(let i=-5;i<=5;i++)rod([x,.764,.473+i*.055],[x+side*.035,.764,.473+i*.055],.008,steel)
      for(let j=0;j<7;j++)rod([x,1.453,.19+j*.095],[x+side*.035,1.453,.19+j*.095],.009,steel)
    }
    for(const side of [-1,0,1]){
      const pos=(u,y,v)=>side?[cx+side*(.675+v),y,.473+u]:[cx+u,y,.833+v]
      box(...pos(0,1.194,.01),side?.031:.208,.088,side?.208:.031,iron,.008)
      wire([pos(-.073,1.21,.021),pos(-.079,1.11,.044),pos(0,1.105,.045),pos(.079,1.11,.044),pos(.073,1.21,.021)],.012,iron,0)
    }

  }
  // Dish points up and out to the right. Lathe axis is local Y.
  const axis=V(.44,.55,.72).normalize()
  const q=new T.Quaternion().setFromUnitVectors(V(0,1,0),axis),base=V(...dishBase)
  if(!only||only==='dish'){
    batches=antenna
    const dish=(x,y,z)=>V(x,y,z).applyQuaternion(q).add(base)
    const profile=Array.from({length:15},(_,i)=>new T.Vector2(i*.059,.00116*i*i))
    const bowl=new T.LatheGeometry(profile,52)
    add(bowl.applyQuaternion(q).translate(...base),0xffffff)
    add(new T.TorusGeometry(.826,.016,8,56).rotateX(Math.PI/2).applyQuaternion(q).translate(...dish(0,.227,0)),white)
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6
      const p=(r,h)=>[...dish(Math.cos(a)*r,h,Math.sin(a)*r)]
      wire([p(0,-.022),p(.37,.027),p(.82,.205)],.012,iron,0,9)
      if(i%3===0)rod(p(.77,.19),p(0,.78),.018,iron)
    }
    batches=fixed
    rod([...base],[...dish(0,-.16,0)],.124,iron)
    batches=antenna
    rod([...dish(0,.697,0)],[...dish(0,.893,0)],.063,steel)
    batches=fixed
    for(const z of [.43,1.09]){
      const y=ridge-frontPitch*(z+2.5)
      box(-2.95,y+.019,z,1.01,.073,.102,iron)
      for(const x of [-3.35,-2.55])rod([x,y+.03,z],[...dish(0,-.1,0)],.026,iron)
    }
  }
  if(!only||only==='dishLead'){
    const saved=seed
    const points=[[...base],[-3.13,4.19,.83],[-3.27,4.01,1.02],
      [-3.34,3.75,1.47],[-3.36,3.56,1.73],[-3.38,3.39,1.74],
      [-3.4,3.27,1.56],[-3.4,3.12,1.433],[-3.4,2.95,1.423],
      [-3.41,2.1,1.43],[-3.4,1.1,1.423],[-3.4,.91,1.43],
      [-3.4,.77,1.53],[-3.4,.61,1.59],[-3.4,-.08,1.59]]
    wire(points,.014,black,2,112)
    const collar=(from,to,r,c,n=12)=>rod(from,to,r,c,2,n)
    const jack=t=>base.clone().lerp(V(...points[1]),t).toArray()
    collar(jack(.24),jack(.69),.039,steel,6)
    collar(jack(.63),jack(.94),.028,black)
    for(const t of [.38,.5,.75,.83])collar(jack(t),jack(t+.033),.041,iron)
    for(const y of [1.1,2.03,2.95]){
      box(-3.4,y,1.403,.106,.042,.022,iron)
      box(-3.4,y,1.446,.089,.027,.014,steel)
      for(const x of [-3.436,-3.364])collar([x,y,1.406],[x,y,1.46],.009,iron,6)
    }
    const sleeve=(lo,hi,r,c)=>collar([-3.4,lo,1.59],[-3.4,hi,1.59],r,c)
    sleeve(-.082,.41,.035,iron)
    sleeve(.39,.46,.046,steel)
    sleeve(.45,.525,.026,black)
    for(let j=0;j<4;j++)sleeve(.45+.019*j,.46+.019*j,.031,iron)
    // Keep later fixtures on their original material offsets.
    seed=saved
    for(let j=0;j<3;j++)rand()
  }
  if(!only||only==='mast'){
    // Open lattice with telescoping bays and a bolted footplate.
    box(5,.295,.65,1.06,.72,1.06,0xffffff,.031,4)
    box(5,.673,.65,.87,.036,.87,iron)
    const corner=(i,y)=>{
      const d=.317-.014*y
      return [5+(i%4<2?d:-d),y,.65+(i%4===0||i%4===3?d:-d)]
    }
    for(let i=0;i<4;i++){
      rod(corner(i,.69),corner(i,10.29),.041,white)
      for(let s of [-1,1]){
        const [x,,z]=corner(i,.69)
        const bx=x+s*.068
        rod([bx,.687,z],[bx,.7,z],.035,steel,0,12)
        rod([bx,.7,z],[bx,.728,z],.025,iron,0,6)
        rod([bx,.728,z],[bx,.758,z],.014,steel)
      }
      for(let j=0;j<10;j++){
        const y=.69+j*.96
        rod(corner(i,y),corner(i+1,y),.027,steel,0,5)
        rod(corner(i,y),corner(i+1,y+.96),.015,white,0,5)
        rod(corner(i+1,y),corner(i,y+.96),.015,iron,0,5)
        box(...corner(i,y+.96),.087,.082,.087,iron)
      }
    }
    for(const y of [5.5,7.44,9.33]){
      rod([4.1,y,.65],[5.9,y,.65],.021,steel)
      for(const x of [4.23,5.77])rod([x,y-.26,.65],[x,y+.26,.65],.012,white)
    }
    box(5,1.63,1.081,.486,.588,.24,0xbcbba7,.008)
    box(5,1.63,1.209,.451,.542,.028,white,.005)
    box(4.843,1.63,1.231,.026,.097,.022,iron)
    box(5,1.93,1.09,.523,.022,.286,steel)
  }
  if(!only||only==='mast'||only==='mastConduit'){
    for(let i=-1;i<=1;i++){
      const x=5+i*.068
      rod([x,1.265,1.121],[x,1.35,1.121],.033,iron)
      wire(conduit(i),.022,black,2,64)
    }
    // Saddle bolted to the top of the plinth around the three conduits.
    for(const z of [1.074,1.158]){
      box(4.62,.76,z,.043,.21,.019,steel)
      box(4.62,.665,z,.086,.02,.042,iron)
    }
    box(4.62,.87,1.116,.043,.02,.103,steel)
  }
  if(!only){
    wire([[4.29,-.15,1.22],[3.86,-.18,-2.37],[3.584,.32,-2.5],[3.584,3.6,-2.5],[3.574,3.774,-2.5],[3.47,3.8,-2.5]],.031,steel,0,85)
    for(let i=0;i<9;i++)box(3.55,.83+i*.353,-2.5,.108,.022,.091,iron)

    // Folded, windblown leaves, with the low ends resting on the planks.
    for(let i=0;i<221;i++){
      const lid=i<24
      const x=lid?cx+(rand()-.5)*1.14:rand()*6.6-3.3,z=lid?.223+rand()*.5:.102+rand()*1.3
      if(!lid&&Math.abs(x-cx)<.74&&z<.92)continue
      const y=lid?1.485:.72
      const size=.034+rand()**2*.154
      const g=new T.PlaneGeometry(size,size*.38,4,2)
      const p=g.attributes.position
      for(let k=0;k<p.count;k++){
        const t=p.getX(k)/size,v=p.getY(k)/size
        p.setXYZ(k,t*size,v*size*(1.015-3.99*t*t),size*(.32*t*t+.36*Math.abs(v)+rand()*.032))
      }
      g.computeVertexNormals()
      add(g.rotateX(-Math.PI/2).rotateY(rand()*6.28).translate(x,y,z),[0x542e13,0x845322,0xa37e28,0x483824,0xdd9b17][Math.floor(rand()*5)])
    }
  }
  function mount(partsBySurface,pivot){
    const joint=new T.Group()
    joint.position.copy(pivot)
    group.add(joint)
    partsBySurface.forEach((parts,i)=>{
      if(!parts.length)return
      const geometry=mergeGeometries(parts).translate(-pivot.x,-pivot.y,-pivot.z)
      const mesh=new T.Mesh(geometry,materials[i])
      mesh.castShadow=mesh.receiveShadow=true
      joint.add(mesh)
    })
    return joint
  }
  const rotor=mount(antenna,base)
  const ease=T.MathUtils.smoothstep
  actions?.add('dish',7,t=>{
    const scan=.59*ease(t,0,1.9)+.41*ease(t,2.4,3.8)-ease(t,4.6,7)
    const catchUp=ease(t,1.82,1.94)-ease(t,1.94,2.18)
    rotor.rotation.set(-.19*(ease(t,3.2,4.3)-ease(t,4.6,6.6)),-1.26*scan+.04*catchUp,0,'YXZ')
  })
  const door=mount(leaf,V(-.249,0,.079))
  let manual=0
  actions?.add('door',5,t=>{
    const impact=Math.max(0,t-3.85)
    const shake=Math.exp(-4*impact)*Math.sin(31*impact)*(1-ease(t,4.6,5))
    const swing=ease(t,0,2.25)*(1-ease(t,3.15,3.85)**2)
    manual=-.98*swing-.064*Math.abs(shake)
    door.rotation.y=manual
    rattle?.(shake)
  })
  fixed.forEach((parts,i)=>{
    if(!parts.length)return
    const material=materials[i]
    const mesh=new T.Mesh(mergeGeometries(parts),material)
    mesh.name=['Station fixtures','Ochre enamel','Cable and seals','Door fittings','Trunk and plinth'][i]
    mesh.castShadow=mesh.receiveShadow=true
    group.add(mesh)
  })
  return p=>{
    const distance=Math.hypot(p.x-.24,Math.max(0,p.z))
    const swing=1-T.MathUtils.smoothstep(distance,1.25,2.26)
    door.rotation.y=Math.min(manual,-1.62*swing)
  }
}

// Concentric bends preserve the order of the three 44 mm conduits.
// The outer line in the first bend becomes the inside line at the lip.
export function conduit(i){
  const d=i*.068
  const points=[[5+d,1.28,1.121]]
  for(let j=0;j<=8;j++){
    const a=j*Math.PI/16,r=.25+d
    points.push([4.75+r*Math.cos(a),1.03-r*Math.sin(a),1.121])
  }
  for(let j=0;j<=8;j++){
    const a=j*Math.PI/16,r=.22-d
    points.push([4.54-r*Math.sin(a),.56+r*Math.cos(a),1.121])
  }
  points.push([4.32+d,-.16,1.121])
  return points
}
