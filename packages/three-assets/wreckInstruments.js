import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
export const beaconLocal=[0,-.076,-2.475]

const dials=[
  ['AIRSPEED',20],['ATT',0],['ALT',1],['VSI',5],['TURN',10],['RPM',5],
  ['HDG',45],['CLOCK',1],['OIL',10],['MAN',5],['TEMP',25],['FUEL',10]
]
const tau=Math.PI*2
function face(c,i){
  const [name,increment]=dials[i]
  c.save()
  c.translate(i%4*256+128,Math.floor(i/4)*256+128)
  const tone=c.createRadialGradient(0,0,10,0,0,125)
  tone.addColorStop(0,'#342f28')
  tone.addColorStop(1,'#0e110e')
  c.fillStyle=tone
  c.fillRect(-128,-128,256,256)
  if(i===1){
    c.save()
    c.rotate(-.16)
    c.fillStyle='#436270'
    c.fillRect(-128,-160,256,160)
    c.fillStyle='#644c35'
    c.fillRect(-128,0,256,160)
    c.fillStyle='#efe6c0'
    for(let n=-4;n<=4;n++)c.fillRect(n?-20:-122,n*13,n?40:244,2)
    c.restore()
  }
  const clock=i===7,full=clock||i===6
  const ticks=clock?60:i===2?50:i===9?30:40
  c.textAlign='center'
  c.textBaseline='middle'
  c.font='20px sans-serif'
  for(let n=0;n<=(full?ticks-1:ticks);n++){
    const a=full?n*tau/ticks:(n/ticks-.5)*4.81
    const major=n%5===0
    c.fillStyle=(!full&&n>37)?'#c75b2e':'#dfce9e'
    c.save()
    c.rotate(a)
    c.fillRect(-1.5,-117,major?4:2,major?16:7)
    c.restore()
    if(major&&i!==1)c.fillText(clock&&n===0?'12':String(n*increment/5),83*Math.sin(a),-83*Math.cos(a))
  }
  c.font='bold 21px sans-serif'
  c.fillStyle='#eedeb6'
  if(!full&&i!==1)c.fillText(name,0,49)
  if(i===4){
    c.fillStyle='#ead9ad'
    c.fillRect(-62,-6,124,5)
    c.fillRect(-4,-24,8,41)
    c.fillRect(-22,-25,44,4)
  }
  if(i===6){
    c.font='bold 26px sans-serif'
    for(const [k,text] of [...'NESW'].entries())c.fillText(text,53*Math.sin(k*tau/4),-53*Math.cos(k*tau/4))
  }
  if(i===2){
    c.fillStyle='#0a0c0b'
    c.fillRect(-43,-47,86,24)
    c.fillStyle='#fbefca'
    c.font='20px monospace'
    c.fillText('02840',0,-35)
  }
  c.restore()
}

// Reflect the upper canopy in convex lenses without a transparent sorting pass.
function dialAtlas(plane,labels){
  if(typeof document==='undefined')return
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=1024
  const c=canvas.getContext('2d')
  dials.forEach((_,i)=>face(c,i))
  c.fillStyle='#240f06'
  c.fillRect(0,768,1024,256)
  c.font='95px monospace'
  c.shadowBlur=22
  c.shadowColor='#ff4315'
  c.fillStyle='#fa7343'
  c.fillText('118.1 122.8 126.7',18,924)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  const material=new T.MeshBasicMaterial({map})
  material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 dialEye;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      dialEye=-mvPosition.xyz*mat3(modelViewMatrix);
    `)
    shader.fragmentShader='varying vec3 dialEye;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec2 lens=fract(vMapUv*4.)*2.-1.;
      if(vMapUv.y>.25){
        vec3 ray=reflect(-normalize(dialEye),normalize(vec3(lens*.27,1.)));
        float arc=length(lens+vec2(.31,-.42)+ray.xy*.6);
        float glare=smoothstep(.21,.59,ray.y-.36*ray.x);
        diffuseColor.rgb+=vec3(.12,.14,.12)*smoothstep(.54,.58,arc)*(1.-smoothstep(.58,.63,arc))*glare;
        diffuseColor.rgb+=vec3(.11,.15,.16)*glare*(.38+.55*smoothstep(.51,.55,arc));
        diffuseColor.rgb*=1.-.56*smoothstep(.86,1.,length(lens));
      }
    `)
  }
  const faces=new T.Mesh(mergeGeometries(labels),material)
  faces.userData.backdrop=true
  plane.add(faces)
}

// Shared airframe coordinates keep glazing seated inside the raked surround.
// Order runs from the keel out along the sill and back across the brow.
export function windscreen(s){
  const v=(...p)=>new T.Vector3(...p)
  return [v(0,.391,-3.51),v(.914*s,.337,-3.25),v(.806*s,.865,-2.79),v(0,.935,-3.045)]
}

export function brokenGlass(plane,frontOnly=false){
  const shards=[]
  let seed=381
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647
  function strip(a,b,inward,n){
    const steps=Array.from({length:n+1},(_,i)=>i===0||i===n?i/n:(i+.79*(rnd()-.5))/n)
    const base=i=>a.clone().lerp(b,steps[i])
    let prev=base(0)
    for(let i=1;i<=n;i++){
      const p=base(i)
      const h=rnd()
      const tip=p.clone().addScaledVector(inward,h<.39?.001:.019+h**3*.19)
      if(i%4===0){
        const split=new T.TubeGeometry(new T.LineCurve3(base(i-1),tip),1,.0014,4)
        split.deleteAttribute('uv')
        shards.push(split)
      }
      const g=new T.BufferGeometry().setFromPoints([base(i-1),p,tip,prev])
      g.setIndex([0,1,2,2,3,0])
      g.computeVertexNormals()
      shards.push(g)
      const edge=new T.LineCurve3(prev,tip)
      const bevel=new T.TubeGeometry(edge,1,.0024,4)
      bevel.deleteAttribute('uv')
      shards.push(bevel)
      prev=tip
    }
  }
  // Shallow prisms give broken laminated glass a polished edge.
  // Interpolate in the two surveyed pane quadrilaterals so the retained
  // pieces follow the sill, outer post and angled header.
  const v=(...p)=>new T.Vector3(...p)
  for(const s of [-1,1]){
    const corners=windscreen(s)
    const center=corners[0].clone().lerp(corners[2],.5)
    // Match the recessed channel in wreck.js. Round the glazing inside
    // the seal instead of extending flat corners over the painted trim.
    const [a,b,c,d]=corners.map(q=>q.clone().lerp(center,.093))
    const at=(u,t)=>{
      const x=Math.min(u,1-u)*.8,y=Math.min(t,1-t)*.64
      const inset=Math.max(0,.032-x-y)*.5
      const h=u+Math.sign(.5-u)*inset/.8
      const v=t+Math.sign(.5-t)*inset/.64
      return a.clone().lerp(b,h).lerp(d.clone().lerp(c,h),v)
    }
    const normal=b.clone().sub(a).cross(d.clone().sub(a)).normalize().multiplyScalar(s)
    function seam(start,end,r){
      const g=new T.TubeGeometry(new T.LineCurve3(start,end),1,r,5)
      g.deleteAttribute('uv')
      shards.push(g)
    }
    function pane(points,hub){
      const shape=points.map(([u,t])=>new T.Vector2(u,t))
      const ring=points.map(([u,t])=>at(u,t).addScaledVector(normal,-.0045))
      const face=ring.map(q=>q.clone().addScaledVector(normal,.009))
      const g=new T.BufferGeometry().setFromPoints([...ring,...face])
      const ix=[],n=ring.length
      for(const [u,v,w] of T.ShapeUtils.triangulateShape(shape,[])){
        ix.push(u,v,w,n+w,n+v,n+u)
      }
      for(let i=0;i<n;i++){
        const j=(i+1)%n
        ix.push(i,i+n,j,j,i+n,j+n)
        seam(face[i],face[j],.0023)
      }
      g.setIndex(ix)
      g.computeVertexNormals()
      shards.push(g)
      // Branch across the retained laminate. Stop at the first free edge.
      const center=new T.Vector2(...hub)
      const location=q=>at(q.x,q.y).addScaledVector(normal,.0054)
      for(let k=0;k<11;k++){
        const angle=k*2.4+.12*Math.sin(k)
        const ray=new T.Vector2(Math.cos(angle),Math.sin(angle)*1.44)
        let distance=2
        for(let i=0;i<n;i++){
          const a=shape[i],edge=shape[(i+1)%n].clone().sub(a)
          const gap=a.clone().sub(center),den=ray.cross(edge)
          if(Math.abs(den)<1e-8)continue
          const t=gap.cross(edge)/den,u=gap.cross(ray)/den
          if(t>0&&u>=0&&u<=1)distance=Math.min(distance,t)
        }
        let last=center
        for(let j=1;j<=4;j++){
          const q=center.clone().addScaledVector(ray,distance*j*.25)
          if(j<4)q.x+=.008*Math.sin(j*7+k)
          seam(location(last),location(q),j===1?.0019:.00115)
          if(j===2){
            const branch=q.clone().addScaledVector(ray.clone().rotateAround(new T.Vector2(),.58),Math.min(.051,distance*.25))
            seam(location(q),location(branch),.00086)
          }
          last=q
        }
      }
    }
    // Each side lost different pieces. Leave long bare gaps between
    // the surviving corner panes to vary the outline.
    if(s<0){
      pane([[0,0],[.77,0],[.72,.05],[.58,.11],[.61,.14],[.41,.2],
        [.26,.44],[.21,.38],[.16,.41],[.07,.75],[0,.8]],[.17,.16])
      pane([[.21,1],[1,1],[1,.37],[.94,.45],[.8,.69],[.73,.63],
        [.68,.74],[.52,.83],[.49,.89],[.42,.85]],[.84,.85])
      pane([[.86,0],[1,0],[1,.18],[.96,.14],[.93,.16]],[.96,.053])
    }else{
      pane([[0,1],[.53,1],[.44,.92],[.38,.93],[.27,.83],[.14,.81],
        [.16,.69],[.07,.6],[0,.32]],[.087,.87])
      pane([[.29,0],[1,0],[1,.91],[.91,.73],[.87,.76],[.81,.53],
        [.68,.49],[.74,.35],[.52,.21],[.54,.15],[.4,.16]],[.84,.25])
      pane([[0,0],[.19,0],[.12,.06],[.08,.04],[0,.13]],[.045,.033])
    }
    // Export the rubber support around the two loose panes. In Jungle
    // the fuselage already supplies this exact surround.
    if(frontOnly)for(let i=0;i<4;i++){
      const q=corners[i].clone().lerp(center,.093)
      function step(k){
        const h=corners[k%4]
        return q.clone().lerp(h.clone().lerp(center,.093),.061/corners[i].distanceTo(h))
      }
      const curve=new T.QuadraticBezierCurve3(step(i+3),q,step(i+1))
      const edge=new T.TubeGeometry(curve,5,.008,5)
      edge.deleteAttribute('uv')
      shards.push(edge)
      const next=corners[(i+1)%4].clone().lerp(center,.093)
      seam(step(i+1),next.lerp(q,.061/corners[i].distanceTo(corners[(i+1)%4])),.008)
    }
    if(frontOnly)continue
    for(let j=0;j<6;j++){
      const z=-2.38+.84*j
      strip(v(s*1.325,.11,z),v(s*1.325,.11,z+.6),v(-s*.2,1,0),12)
    }
  }
  const glass=new T.Mesh(mergeGeometries(shards),new T.MeshPhongMaterial({
    color:0x91beb0,specular:0xffffff,shininess:74,transparent:true,opacity:.57,
    side:T.DoubleSide,depthWrite:false,emissive:0x233d36
  }))
  if(frontOnly){
    const g=glass.geometry,p=g.attributes.position
    const uv=new T.BufferAttribute(new Float32Array(p.count*2),2)
    for(let i=0;i<p.count;i++)uv.setXY(i,.5+.45*p.getX(i),p.getY(i))
    g.setAttribute('uv',uv)
  }
  glass.userData.backdrop=true
  plane.add(glass)
}

export function flightInstruments(plane,actions,{box,disc,ring,add},includeGlass=true,part,variant=0){
  const labels=[]
  for(let i=0;i<12;i++){
    if(part==='beacon'||part==='flightGauge'&&i!==variant)continue
    const j=i%6,x=(j<3?j-3.54:j-1.46)*.226,y=i<6?.008:-.232
    const r=i===1||i===7?.108:.101
    disc(0x171613,x,y,-2.567,r+.012,.05)
    ring(0x8e744d,x,y,-2.539,r,.006)
    ring(0x292620,x,y,-2.535,r-.009,.005)
    for(let k=0;k<4;k++){
      const a=k*tau/4+.785
      disc(0xba9d67,x+(r+.004)*Math.sin(a),y+(r+.004)*Math.cos(a),-2.534,.005,.009)
    }
    const label=new T.CircleGeometry(r-.009,40).translate(x,y,-2.536)
    const uv=label.attributes.uv
    for(let n=0;n<uv.count;n++)uv.setXY(n,(i%4+uv.getX(n))/4,(3-Math.floor(i/4)+uv.getY(n))/4)
    labels.push(label)
    const a=i===1?1.57:2.1*Math.sin(i*4.2+1)
    box(0xe5ca84,x+.031*Math.sin(a),y+.031*Math.cos(a),-2.528,.004,.094,.004,0,0,-a)
    if(i===7||i===2)box(0xcfb371,x-.024,y+.014,-2.523,.005,.063,.003,0,0,1.04)
    disc(0xaf8143,x,y,-2.522,.011,.014)
  }
  if(part==='flightGauge'){
    dialAtlas(plane,labels)
    return
  }
  const key=(c,x,y,z,w,h,d,r)=>add(c,new RoundedBoxGeometry(w,h,d,1,r),x,y,z)
  const screw=(x,y)=>{
    add(0xb69e72,new T.CylinderGeometry(.006,.006,.006,10),x,y,-2.484,Math.PI/2)
    box(0x221f18,x,y,-2.4805,.009,.0018,.001,0,0,x*9+y*3)
  }
  key(0x786040,0,-.076,-2.548,.432,.343,.066,.013)
  key(0x211c16,0,-.079,-2.506,.418,.32,.034,.008)
  for(const side of [-1,1]){
    for(const y of [.067,-.219])screw(side*.195,y)
    box(0x8c784e,0,.018+side*.048,-2.485,.38,.006,.011)
    box(0x8c784e,side*.188,.018,-2.485,.006,.096,.011)
  }
  const display=new T.PlaneGeometry(.372,.09).translate(0,.018,-2.487)
  const uv=display.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setY(i,uv.getY(i)*.25)
  labels.push(display)
  for(const side of [-1,1]){
    ring(0x997d51,side*.153,-.086,-2.485,.045,.003)
    for(let j=0;j<20;j++){
      const a=j*tau/20
      box(0x5e4932,side*.153+.041*Math.sin(a),-.086+.041*Math.cos(a),-2.469,.005,.004,.026,0,0,-a)
    }
    box(0xe5ca84,side*.153,-.066,-2.441,.003,.018,.002)
    disc(0x886943,side*.153,-.086,-2.477,.041,.045)
    disc(0x231e14,side*.153,-.086,-2.45,.032,.016)
  }
  key(0x796341,0,-.177,-2.488,.349,.064,.013,.004)
  for(let k=-2;k<=2;k++){
    const x=.066*k
    box(0x100e0b,x,-.177,-2.48,.059,.046,.006)
    key(k===1?0x845d37:0x514433,x,-.177,-2.473,.048,.034,.024,.004)
    box(0xc8ad7b,x,-.17,-2.4605,.016,.002,.001)
  }
  dialAtlas(plane,labels)
  if(includeGlass)brokenGlass(plane)
  // The standalone receiver is visible edge-on. Seat the lamp on its face.
  box(0x362a1c,0,-.076,-2.484,.181,.024,.014)
  const glow=new T.MeshBasicMaterial({color:0xb3340d})
  const lamp=new T.Mesh(new T.BoxGeometry(.172,.012,.007),glow)
  lamp.position.set(...beaconLocal)
  plane.add(lamp)
  actions.add('radio',6,t=>{
    const power=t>0&&t<5.6&&Math.sin(t*11)>.05
    glow.color.setHex(power?0xffbe38:0xb3340d)
    lamp.scale.y=power?1.6:1
  })
}
