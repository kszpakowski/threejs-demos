import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {layers} from './surfaceMaps.js'
import {anchors,origin} from './cenoteLayout.js'
const {sin,cos,PI}=Math
const v=(...p)=>new T.Vector3(...p)
function water(group){
  const surface=new Reflector(new T.PlaneGeometry(26,26),{textureWidth:640,textureHeight:640,multisample:0})
  surface.rotation.x=-PI/2
  const m=surface.material
  m.transparent=true
  m.depthWrite=false
  const u=m.uniforms
  u.center={value:v(...origin)}
  u.clock={value:0}
  u.wave={value:-1}
  u.mirror={value:true}
  m.vertexShader='varying vec2 point;\n'+m.vertexShader.replace('vUv =','point=vec2(position.x,-position.y); vUv =')
  m.fragmentShader=`
    varying vec2 point;
    varying vec4 vUv;
    uniform sampler2D tDiffuse;
    uniform float clock,wave;
    uniform bool mirror;
    uniform vec3 center;
    void main(){
      vec2 q=point;
      float t=clock;
      vec2 ripple=vec2(sin(q.y*13.+t*1.9+sin(q.x*4.))+sin(q.x*22.+q.y*29.-t),
        cos(q.x*11.+q.y*17.-t*1.4)+sin(q.y*38.+t*2.+cos(q.x*9.)));
      float d=distance(q,vec2(2.1,-.7))-wave*1.75;
      float crest=wave>0.?exp(-d*d*3.-wave*.65)*sin(21.*d):0.;
      vec2 uv=vUv.xy/vUv.w+ripple*vec2(.002,.005)+crest*.055;
      vec3 reflection=mirror?texture2D(tDiffuse,uv).rgb:vec3(.07,.12,.1);
      float fresnel=pow(1.-clamp(cameraPosition.y/length(cameraPosition-center-vec3(q.x,0.,q.y)),0.,1.),4.);
      float f=.12+.7*fresnel;
      gl_FragColor=vec4(mix(vec3(.009,.103,.08),reflection,f)+max(crest,0.)*.35,.34+.61*f);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
  const draw=surface.onBeforeRender
  surface.onBeforeRender=function(...args){if(u.mirror.value)draw.apply(this,args)}
  group.add(surface)
  return u
}
const local=id=>v(...anchors[id]).sub(v(...origin))
function mesh(parent,geo,color){
  const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,side:T.DoubleSide}))
  parent.add(m)
  return m
}

function vines(group,actions,rand){
  const bark=new T.MeshStandardMaterial({color:0xffce98,map:layers.bark,bumpMap:layers.bark,bumpScale:.044,roughness:.56,vertexColors:true})
  const swing={value:0}
  bark.onBeforeCompile=shader=>{
    shader.uniforms.swing=swing
    shader.vertexShader='uniform float swing;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      transformed.x+=swing*sin(clamp((position.y-.65)/7.35,0.,1.)*3.14159);
    `)
  }
  const paths=[]
  function root(points,radius,loose){
    const curve=new T.CatmullRomCurve3(points)
    const tube=new T.TubeGeometry(curve,64,radius,8,false)
    const {position,uv}=tube.attributes
    const colors=[],hue=.59+rand()*.83
    for(let j=0;j<=64;j++){
      const t=j/64,p=curve.getPointAt(t)
      const width=(1+.14*sin(t*34)+.56*(1-t)**5)*(loose?1-t**3:1+.64*t**9)
      for(let i=0;i<=8;i++){
        const k=j*9+i
        const q=v().fromBufferAttribute(position,k).sub(p)
        q.multiplyScalar(width*(1+.11*sin(i*PI*.75+t*6))).add(p)
        position.setXYZ(k,q.x,q.y,q.z)
        const c=hue*(.88+.12*cos(i*PI*.75+t*6))
        colors.push(c,c,c)
        uv.setXY(k,i*.045,t*4)
      }
    }
    tube.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    paths.push(tube)
  }
  // Several families share a supporting limb. Fine tips hang free, heavier
  // roots splay near the waterline and follow the shoulders of the boulders.
  const ends=[[-.48,.61,.04],[.67,.43,.44],[.27,.53,-.56]]
  for(let i=0;i<34;i++){
    const a=[.62,2.4,4.92,5.48,3.8][i%5]+rand()*.44
    const x=sin(a),z=cos(a),base=v(...ends[i%3])
    const dx=rand()-.5,dz=rand()-.5
    const loose=i>=20
    const anchor=v(1.95*x,8.35,1.95*z)
    const path=[anchor,v(1.33*x,7.88,1.33*z),v(.96*x+.15,6.45,.95*z),
      v(.49*x+dx+.14,4.3,.52*z+dz*.66)]
    if(loose){
      path.push(v(.51*x+dx+.2,.44+rand()*2.9,.51*z+dz*.68))
    }else{
      path.push(v(.16+dx*.53,1.25+rand()*.52,dz*.59),
        v(base.x*.78+dx*.42,base.y+.05,base.z*.8+dz*.48),
        v(base.x+dx*.97,base.y*.57,base.z+dz*.93),
        v(base.x+dx*1.14,.05,base.z+dz*1.14))
    }
    root(path,loose?.009+rand()*.012:.017+.057*rand()**2,loose)
  }
  group.add(new T.Mesh(mergeGeometries(paths),bark))
  const drops=Array.from({length:42},()=>mesh(group,new T.SphereGeometry(.024,6,4),0xbffff7))
  actions.add('roots',4,t=>{
    swing.value=.49*sin(8*t)*Math.exp(-t)*Math.min(1,4-t)
    drops.forEach((m,i)=>{
      const s=t-.12-i*.042
      m.position.set(.2+sin(i)*.83,2+i%4-4.905*s*s,cos(i)*.75)
      m.scale.y=1+Math.max(0,s)*3
      m.visible=s>0&&m.position.y>0
    })
  })
}

function toss(group,actions,u){
  const stone=mesh(group,new T.IcosahedronGeometry(.125,1),0x926142)
  const start=local('pebble'),end=v(2.1,0,-.7)
  const spray=Array.from({length:33},()=>mesh(group,new T.SphereGeometry(.027,5,4),0xd2fff9))
  actions.add('pebble',6,t=>{
    const f=t/.99,s=t-.99
    stone.position.lerpVectors(start,end,f)
    stone.position.y+=4.905*.99*.99*f*(1-f)
    stone.visible=t<1.24||t>5.5
    if(t>5.5)stone.position.copy(start)
    stone.scale.setScalar(t>5.5?(t-5.5)*2:1)
    u.wave.value=s
    spray.forEach((m,i)=>{
      const r=s*(.4+i%7*.25)
      m.position.set(end.x+r*sin(i*2.4),s*(2+i%8*.32-4.905*s),end.z+r*cos(i*2.4))
      m.visible=m.position.y>0
    })
  })
}

function wildlife(group,actions){
  let alarm=0
  actions.add('shoal',5,t=>{alarm=(1-Math.exp(-7*t))*(1-T.MathUtils.smoothstep(t,2,5))})
  const fish=Array.from({length:14},(_,i)=>{
    const body=mesh(group,new T.SphereGeometry(1,10,7),i%3?0x236357:0xffae38)
    body.scale.set(.18,.059,.047)
    const tail=mesh(body,new T.ConeGeometry(1,1,3),0x336d54)
    tail.rotation.z=-PI/2
    tail.position.x=-1
    tail.scale.set(1,.8,.42)
    return body
  })
  const bats=Array.from({length:9},()=>{
    const body=mesh(group,new T.IcosahedronGeometry(.08,1),0x221b18)
    const wing=new T.Shape()
    wing.moveTo(0,.05)
    wing.lineTo(.18,.17)
    wing.lineTo(.4,.13)
    wing.quadraticCurveTo(.26,.08,.24,-.05)
    wing.quadraticCurveTo(.13,.01,0,-.09)
    for(const side of [-1,1]){
      const m=mesh(body,new T.ShapeGeometry(wing),0x36211c)
      m.scale.x=side
    }
    return body
  })
  actions.add('bats',5,t=>bats.forEach((m,i)=>{
    const s=(t-i*.12)/3.9,a=6*s+i*.55
    const r=sin(PI*s)*4
    m.visible=s>0&&s<1
    m.position.set(.6+r*cos(a),8.3-5.1*sin(PI*s),-.6+r*sin(a))
    m.rotation.y=-a
    m.children.forEach(wing=>{wing.rotation.z=wing.scale.x*.94*sin(42*t+i)})
  }))
  const center=local('shoal')
  return time=>fish.forEach((m,i)=>{
    const a=time*.53+i*2.4,r=.51+.05*i+alarm*(1.9+.08*i)
    m.position.set(center.x+r*cos(a),-.32-.065*(i%6),center.z+r*.56*sin(a))
    m.rotation.y=Math.atan2(-.56*cos(a),-sin(a))+alarm*1.35
    m.children[0].rotation.y=.24*sin(13*time+i)
  })
}

export function waterAndWildlife(group,actions,rand){
  const u=water(group)
  const bed=mesh(group,new T.CircleGeometry(12,64),0x288e79)
  bed.material.map=layers.gravel
  // A moving caustic pattern confined to the pool of light below the opening.
  bed.material.onBeforeCompile=shader=>{
    shader.uniforms.seconds=u.clock
    shader.fragmentShader='uniform float seconds;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 p=(vMapUv-.5)*24.;
      float t=seconds*.6;
      vec2 q=6.*p+sin(3.*p.yx+t)+.46*cos(7.*p+t);
      float lines=pow(1.-abs(.5*sin(q.x+t)+.5*sin(q.y-t)),9.);
      float pool=exp(-.31*dot(p+vec2(.65,1.),p+vec2(.65,1.)));
      outgoingLight=outgoingLight*.55+vec3(.08,.51,.43)*pool*(.68+lines*1.5);
      #include <opaque_fragment>
    `)
  }
  bed.rotation.x=-PI/2
  bed.position.y=-1.24
  vines(group,actions,rand)
  toss(group,actions,u)
  const swim=wildlife(group,actions)

  return (time,mirror)=>{
    u.clock.value=time
    u.mirror.value=mirror
    swim(time)
  }
}
