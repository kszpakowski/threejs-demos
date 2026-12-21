import {ridge,frontPitch} from './stationLayout.js'
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// 04-stacja-a/b/c. Fixed fixtures in house metres, origin at facade grade.
// Close lens ~1 m from the 1 x 2.2 m door. Mast top and buried conduit inferred.
// Four surface batches, including paint with a separate damp threshold at the sill.
function enamel(door){
  const w=512,h=door?1024:512
  let seed=139
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  const table=Float32Array.from({length:65536},rand)
  function noise(x,y){
    const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j
    const a=i&255,b=(i+1)&255,c=(j&255)*256,d=((j+1)&255)*256
    return ((1-u)*table[a+c]+u*table[b+c])*(1-v)+((1-u)*table[a+d]+u*table[b+d])*v-.5
  }
  const pixels=new Uint8Array(w*h*4),relief=new Uint8Array(w*h)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=x+y*w,grain=rand()-.5
    const broad=noise(x/64,y/98),streak=noise(x/6,y/39)
    const field=broad*.25+streak*.24+noise(x/14,y/13)*.45+noise(x/5,y/5)*.51+noise(x/2,y/2)*.38+grain*.27
    const damp=door ? .39*Math.exp(-y/154)+.18*Math.exp(-Math.min(x,w-x)/10)-.095*y/h:0
    const wear=field+damp
    const threshold=door ? .318:.227
    let tint=1+broad*.25+streak*.14+grain*.15+field*.18-damp*.95
    let color=door?[228,161,39]:[224,218,191]
    if(wear>threshold-.045)color=[88,61,40]
    if(wear>threshold)color=door?[166,153,129]:[171,99,53]
    if(wear>threshold+.15)color=[79,57,45]
    for(let k=0;k<3;k++)pixels[4*i+k]=Math.min(255,color[k]*tint)
    pixels[4*i+3]=255
    relief[i]=(wear>threshold-.04?61:160)+grain*35+field*26
  }
  function texture(bytes,format){
    const map=new T.DataTexture(bytes,w,h,format)
    map.generateMipmaps=true
    map.wrapS=map.wrapT=T.RepeatWrapping
    map.magFilter=T.LinearFilter
    map.minFilter=T.LinearMipmapLinearFilter
    map.anisotropy=4
    map.needsUpdate=true
    return map
  }
  const map=texture(pixels,T.RGBAFormat)
  map.colorSpace=T.SRGBColorSpace
  return {map,bumpMap:texture(relief,T.RedFormat),bumpScale:.0018}
}

export function stationProps(group){
  let seed=8735
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  const V=(...xyz)=>new T.Vector3(...xyz)
  const batches=[[],[],[],[]]
  const iron=0x875338,steel=0xbcb7a3,black=0x211c16,white=0xe6e4cc
  function add(g,color,m=0){
    if(g.index)g=g.toNonIndexed()
    const {position:p,normal:n,uv}=g.attributes,c=new T.Color(color)
    const colors=new T.BufferAttribute(new Float32Array(p.count*3),3)
    const offset=rand()
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
      if(m===0)uv.setXY(i,(Math.abs(n.getX(i))>.7?z:x)*1.62+offset,(Math.abs(n.getY(i))>.7?z:y)*1.62)
      if(m===1)uv.setXY(i,x+.26,(y-.75)/2.16)
      const ao=m===0?.73+.27*Math.min(1,Math.abs(y-.72)*4):1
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
  box(.24,1.82,-.036,1.02,2.2,.06,black,0,2)
  box(.24,1.83,.019,.976,2.14,.055,0xffffff,.005,1)
  for(const x of [-.29,.77])box(x,1.82,.043,.074,2.2,.116,0xaba889,.005)
  for(const y of [.739,2.945])box(.24,y,.043,1.136,.045,.116,0xaba889,.005)
  for(const y of [1.01,1.84,2.68]){
    box(-.236,y,.061,.041,.134,.033,iron,.002)
    rod([-.249,y-.074,.079],[-.249,y+.074,.079],.013,iron)
    for(const dy of [-.06,0,.06])rod([-.249,y+dy-.006,.079],[-.249,y+dy+.006,.079],.0145,black)
  }
  for(const y of [1.79,2.05]){
    const r=y===1.79?.055:.035
    rod([.668,y,.045],[.668,y,.065],r,0x463d2f,2,24)
    rod([.668,y,.064],[.668,y,.073],r*.85,steel,3,24)
  }
  box(.668,2.05,.074,.006,.028,.004,black,0,2)
  rod([.668,1.79,.073],[.668,1.79,.12],.022,steel,3,16)
  add(new T.SphereGeometry(.044,24,16).scale(1,1,.85).translate(.668,1.79,.135),steel,3)

  // Loops are pinched into a folded strap under the header.
  rod([1.13,2.34,.1],[1.13,3.44,.1],.017,black,2)
  box(1.13,2.28,.071,.061,.17,.1,iron,.006)
  wire([[1.13,2.25,.1],[1.13,2.35,.2],[1.13,2.45,.205],[1.13,2.45,.09]],.023,iron,0)
  for(let j=0;j<12;j++){
    const points=[]
    for(let i=0;i<=40;i++){
      const t=i*Math.PI/20
      points.push([1.13+(.185+rand()*.009+j*.007)*Math.sin(t)+.027*Math.sin(j+2*t),
        2.398-(.319+j*j*.00225)*(1-Math.cos(t))+.018*Math.sin(j),
        .096+j*.008+.018*Math.sin(2*t+j)])
    }
    wire(points,.009,j%3?0x231f19:0x39332c)
  }
  wire([[1.16,2.37,.14],[1.4,1.95,.16],[1.39,.84,.13],[1.57,.733,.18],[2.23,.733,.12]],.009)

  // Riveted steamer trunk with lid break, rolled seams and drop handles.
  const cx=-2.03
  box(cx,1.03,.473,1.35,.61,.72,0xa69b85,.018)
  box(cx,1.34,.473,1.334,.012,.7,black)
  box(cx,1.415,.473,1.35,.139,.72,0x9e9b87,.016)
  for(const y of [.75,1.305,1.453]){
    box(cx,y,.473,1.363,.06,.732,0x966d49,.009)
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
    for(let j=0;j<7;j++)rod([x,1.453,.19+j*.095],[x+side*.035,1.453,.19+j*.095],.009,steel)
  }
  for(const side of [-1,0,1]){
    const pos=(u,y,v)=>side?[cx+side*(.675+v),y,.473+u]:[cx+u,y,.833+v]
    box(...pos(0,1.194,.01),side?.031:.208,.088,side?.208:.031,iron,.008)
    wire([pos(-.073,1.21,.021),pos(-.079,1.11,.044),pos(0,1.105,.045),pos(.079,1.11,.044),pos(.073,1.21,.021)],.012,iron,0)
  }

  // Dish points up and out to the right. Lathe axis is local Y.
  const axis=V(.51,.62,.6).normalize()
  const q=new T.Quaternion().setFromUnitVectors(V(0,1,0),axis),base=V(-2.95,4.35,.76)
  const dish=(x,y,z)=>V(x,y,z).applyQuaternion(q).add(base)
  const profile=Array.from({length:15},(_,i)=>new T.Vector2(i*.059,.00116*i*i))
  const bowl=new T.LatheGeometry(profile,52)
  add(bowl.applyQuaternion(q).translate(...base),0xffffff)
  add(new T.TorusGeometry(.826,.016,8,56).rotateX(Math.PI/2).applyQuaternion(q).translate(...dish(0,.227,0)),white)
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6
    const p=(r,h)=>[...dish(Math.cos(a)*r,h,Math.sin(a)*r)]
    wire([p(0,-.01),p(.37,.036),p(.82,.215)],.012,iron,0,9)
    if(i%3===0)rod(p(.77,.19),p(0,.78),.018,iron)
  }
  rod([...base],[...dish(0,-.16,0)],.124,iron)
  rod([...dish(0,.697,0)],[...dish(0,.893,0)],.063,steel)
  for(const z of [.43,1.09]){
    const y=ridge-frontPitch*(z+2.5)
    box(-2.95,y+.019,z,1.01,.073,.102,iron)
    for(const x of [-3.35,-2.55])rod([x,y+.03,z],[...dish(0,-.1,0)],.026,iron)
  }
  wire([[...base],[-3.29,4.03,.96],[-3.36,3.54,1.46],[-3.36,3.49,1.71],[-3.36,3.17,1.6],[-3.34,2,1.49],[-3.3,.74,1.53],[-3.2,-.08,1.75]])

  // Open lattice with telescoping bays and a bolted footplate.
  box(5,.295,.65,1.06,.72,1.06,0x959183,.031)
  box(5,.673,.65,.87,.036,.87,iron)
  const corner=(i,y)=>{
    const d=.317-.014*y
    return [5+(i%4<2?d:-d),y,.65+(i%4===0||i%4===3?d:-d)]
  }
  for(let i=0;i<4;i++){
    rod(corner(i,.69),corner(i,10.29),.041,white)
    for(let s of [-1,1]){
      const [x,,z]=corner(i,.69)
      rod([x+s*.068,.68,z],[x+s*.068,.754,z],.021,iron,0,6)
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
  for(let i=-1;i<=1;i++){
    const x=5+i*.078
    rod([x,1.265,1.121],[x,1.35,1.121],.033,iron)
    wire([[x,1.28,1.121],[x,.95,1.18],[x-.12,.787+i*.046,1.22],[4.49,.73+i*.046,1.214],[4.37,.59,1.23+i*.047],[4.28,-.16,1.22+i*.047]],.022)
  }
  wire([[4.29,-.15,1.22],[3.86,-.18,-2.37],[3.584,.32,-2.5],[3.584,3.6,-2.5],[3.574,3.774,-2.5],[3.47,3.8,-2.5]],.031,steel,0,85)
  for(let i=0;i<9;i++)box(3.55,.83+i*.353,-2.5,.108,.022,.091,iron)

  // Folded, windblown leaves, with the low ends resting on the planks.
  for(let i=0;i<221;i++){
    const lid=i<24
    const x=lid?cx+rand()*1.14:rand()*6.6-3.3,z=lid?.223+rand()*.5:.102+rand()*1.3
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
  const surfaces=[enamel(false),enamel(true),{roughness:.65},{metalness:.28,roughness:.32}]
  batches.forEach((parts,i)=>{
    const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,...surfaces[i]})
    const mesh=new T.Mesh(mergeGeometries(parts),material)
    mesh.name=['Station fixtures','Ochre enamel','Cable and seals','Door fittings'][i]
    mesh.castShadow=mesh.receiveShadow=true
    group.add(mesh)
  })
}
