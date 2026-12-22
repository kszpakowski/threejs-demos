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
  const v=(...p)=>new T.Vector3(...p)
  for(const s of [-1,1]){
    const [a,b,c,d]=windscreen(s)
    strip(a,b,d.clone().sub(a).normalize(),14)
    strip(b,c,a.clone().sub(b).normalize(),10)
    strip(d,c,a.clone().sub(d).normalize(),9)
    if(frontOnly)continue
    for(let j=0;j<6;j++){
      const z=-2.38+.84*j
      strip(v(s*1.325,.11,z),v(s*1.325,.11,z+.6),v(-s*.2,1,0),12)
    }
  }
  const glass=new T.Mesh(mergeGeometries(shards),new T.MeshPhongMaterial({
    color:0x91beb0,specular:0xffffff,shininess:54,transparent:true,opacity:.39,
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

export function flightInstruments(plane,actions,{box,disc,ring},includeGlass=true,part,variant=0){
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
  box(0x786040,0,-.076,-2.548,.432,.343,.066)
  box(0x211c16,0,-.079,-2.506,.418,.32,.034)
  const display=new T.PlaneGeometry(.372,.09).translate(0,.018,-2.487)
  const uv=display.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setY(i,uv.getY(i)*.25)
  labels.push(display)
  for(const side of [-1,1]){
    disc(0x886943,side*.153,-.086,-2.477,.041,.045)
    disc(0x231e14,side*.153,-.086,-2.45,.032,.016)
  }
  for(let k=-2;k<=2;k++)box(0x705238,.066*k,-.177,-2.48,.051,.035,.041)
  dialAtlas(plane,labels)
  if(includeGlass)brokenGlass(plane)
  // The standalone receiver is visible edge-on. Seat the lamp on its face.
  if(part==='beacon')box(0x362a1c,0,-.076,-2.484,.181,.024,.014)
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
