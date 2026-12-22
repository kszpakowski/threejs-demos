import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const {sin,cos,PI}=Math
const byte=x=>Math.round(T.MathUtils.clamp(x,0,255))

function outline(fore){
  // Perimeter landmarks in half-span units, from the leading edge
  // through the apex to the tornus. Both lobes overlap at the discal cell.
  const border=fore?
    [[.014,-.062],[.22,-.218],[.45,-.293],[.72,-.285],[.92,-.227],[.976,-.192],
     [.987,-.137],[.96,-.084],[.908,-.04],[.795,.086],[.66,.217],[.43,.252],[.14,.135]]:
    [[.52,.045],[.69,.145],[.617,.28],[.48,.44],[.335,.584],
     [.211,.631],[.088,.613],[.032,.489],[.023,.24]]
  return new T.CatmullRomCurve3(border.map(([x,z])=>new T.Vector3(x,0,z)))
}

// Each atlas quadrant describes one surface of a forewing or hindwing.
// U follows the border, V follows the veins from the thorax.
export function wingMaterial(color,spots=.47,phase=0){
  const n=512,rgba=new Uint8Array(4*n*n),normal=rgba.slice(),orm=rgba.slice()
  const tint=new T.Color(color).convertLinearToSRGB()
  // Place the eye rings in wing space so the converging veins do not
  // stretch them. Sample the same outline used by the radial mesh.
  const borders=[true,false].map(fore=>outline(fore).getSpacedPoints(248))
  const eyes=[
    [[.84,-.139,.04],[.7,-.064,.057],[.526,-.035,.086]],
    [[.465,.258,.081],[.347,.36,.052],[.258,.438,.046],[.167,.497,.037]]
  ]
  let seed=217
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const u=((i%256)-4)/248,v=((j%256)-4)/248
    const fore=i<256,ventral=j>=256
    const grain=(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296-.5
    const rib=u*(fore?9:8)+.22*sin(v*5+u*7)+.09*sin(phase+u*33)
    const line=Math.exp(-18*Math.abs(sin(PI*rib)))
    const scales=sin(283*v+sin(u*82)+grain*3)*.32+grain
    const edge=(fore?.874+.088*cos(u*6)+.035*sin(15*u):.924+.035*sin(u*7))+.022*cos(53*u)+.049*grain
    const light=(.38+.62*sin(PI*v)+.17*scales)*(1-.42*line)
    let r=255*tint.r*light+43*light,g=255*tint.g*light,b=255*tint.b*light
    if(ventral||v>edge||u<.009||u>.992){
      const band=ventral?cos(29*v+sin(u*13)+2*u):0
      const value=ventral?100+28*band+23*grain:39+18*grain
      r=value+13
      g=value*.61+5
      b=value*.47+10
      if(ventral){
        const stripe=Math.abs(v-.48-.042*sin(16*u))
        if(stripe<.021||Math.abs(v-.89)<.012){r=225;g=183;b=134}
        const point=borders[Number(!fore)][Math.max(0,Math.min(248,(i%256)-4))]
        const x=point.x*v,z=point.z*v+(1-v)*(fore?-.047:.023)
        for(const [cx,cz,radius] of eyes[Number(!fore)]){
          const d=Math.hypot(x-cx,z-cz)/(radius*(.8+.45*spots))
          if(d<1.17){
            ;[r,g,b]=d>1.05?[227,210,171]:d>.85?[42,23,15]:d>.67?[207,143,54]:d>.18?[24,17,26]:[185,221,233]
          }
        }
      }else if(Math.hypot(Math.sin(PI*(rib+.48))*.11,v-.91+.024*sin(u*19))<(.006+spots*.028)*(.81+.39*sin(28*u+phase))){
        r=255;g=231;b=192
      }
    }
    const k=4*(j*n+i),shade=(1-.31*line)*Math.min(1,.27+v*3)
    rgba.set([byte(r*shade),byte(g*shade),byte(b*shade),255],k)
    normal.set([128+grain*35+line*35,128+scales*17,246,255],k)
    orm.set([246-line*40,ventral?194:110+scales*27,ventral?0:42,255],k)
  }
  function map(data){
    const t=new T.DataTexture(data,n,n)
    t.magFilter=T.LinearFilter
    t.minFilter=T.LinearMipmapLinearFilter
    t.generateMipmaps=true
    t.needsUpdate=true
    return t
  }
  const albedo=map(rgba),packed=map(orm)
  albedo.colorSpace=T.SRGBColorSpace
  return new T.MeshStandardMaterial({map:albedo,normalMap:map(normal),aoMap:packed,
    metalnessMap:packed,roughnessMap:packed,metalness:1})
}

export function wing(scallop=1,spots=.47,phase=0){
  const points=[],uv=[],faces=[]
  for(const back of [false,true])for(const fore of [true,false]){
    const curve=outline(fore)
    const bands=[0,.17,.37,.58,.76,.9,1]
    for(let i=0;i<=36;i++){
      const t=i/36,edge=curve.getPointAt(t)
      const ripple=1+.012*scallop*cos(18*PI*t+phase)*Math.min(1,t*3)*(fore&&t<.49?.13:1)
      for(const [j,r] of bands.entries()){
        const x=r*edge.x*ripple
        const z=r*edge.z*ripple+(1-r)*(fore?-.047:.023)
        points.push(x,.053*x*x+(fore?.019:-.019)*r+.009*r*sin(9*t)+(back?-.001:0),z)
        uv.push(((fore?0:256)+4+248*t)/512,((back?256:0)+4+248*r)/512)
        if(i&&j){
          const k=points.length/3-1
          if(back)faces.push(k-8,k-7,k,k-8,k,k-1)
          else faces.push(k-8,k,k-7,k-8,k-1,k)
        }
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(faces)
  g.computeVertexNormals()
  return g
}

export function thorax(){
  const body=new T.SphereGeometry(1,8,7).scale(0.064,0.068,0.36)
  const head=new T.SphereGeometry(0.083,7,5).translate(0,0,-0.29)
  const feelers=[-1,1].map(s=>new T.TubeGeometry(new T.QuadraticBezierCurve3(
    new T.Vector3(0,0,-0.31),new T.Vector3(s*0.035,0.02,-0.68),new T.Vector3(s*0.175,0.11,-0.85)),8,0.008,4))
  const legs=[]
  for(const s of [-1,1])for(let i=0;i<3;i++){
    const z=-0.19+i*0.105
    legs.push(new T.TubeGeometry(new T.CatmullRomCurve3([
      new T.Vector3(0,-0.025,z),new T.Vector3(s*(.071+.018*i),-.078-.013*i,z-.079+.054*i),
      new T.Vector3(s*(.125+.017*i),-.143,z-.063+.083*i),new T.Vector3(s*(.109+.024*i),-.17-.016*i,z-.095+.104*i)
    ]),5,0.008,3))
  }
  const parts=[body,head,...feelers,...legs]
  for(const s of [-1,1]){
    parts.push(new T.SphereGeometry(.038,10,7).scale(.76,1,1).translate(.059*s,.018,-.309))
    parts.push(new T.SphereGeometry(.013,7,5).scale(1,1,2.1).translate(s*.175,.11,-.85))
  }
  for(let i=0;i<7;i++){
    const radius=.066-.005*i
    parts.push(new T.SphereGeometry(1,12,6).scale(radius,radius,.056).translate(0,0,.048+i*.051))
  }
  const g=mergeGeometries(parts)
  const p=g.attributes.position
  const colors=new T.BufferAttribute(new Float32Array(p.count*3),3)
  for(let i=0;i<p.count;i++){
    const z=p.getZ(i),x=Math.abs(p.getX(i))
    const color=new T.Color(z<-.275&&x>.049?0x171217:z>.01?0x6f4a31:0x372421)
    if(i<72)color.multiplyScalar(1.3+.59*sin(i*93))
    if(z>0)color.multiplyScalar(.78+.36*cos(123*z))
    colors.setXYZ(i,color.r,color.g,color.b)
  }
  return g.setAttribute('color',colors).scale(.52,.63,.54)
}

