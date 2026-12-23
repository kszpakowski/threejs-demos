import {detailMaterial} from '@jungle/three-assets/detailMaps'
import {pebble} from '@jungle/three-assets/stone'
import {fish as makeFish,bat as makeBat,flap} from '@jungle/three-assets/wildlife'
import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {cenoteRoots} from '@jungle/three-assets/cenoteRoots'
import {poolSheet,poolBed,poolExtension,shelfHeight} from '@jungle/three-assets/chamberGeometry'
import {layers} from './surfaceMaps.js'
import {anchors,origin} from './cenoteLayout.js'
const {sin,cos,PI}=Math
const v=(...p)=>new T.Vector3(...p)
function water(group,daylight){
  const sheet=poolSheet()
  const surface=new Reflector(sheet,{textureWidth:640,textureHeight:640,multisample:0})
  surface.rotation.x=-PI/2
  surface.camera.layers.set(3)
  const m=surface.material
  m.transparent=true
  m.depthWrite=false
  const u=m.uniforms
  u.caveSky=daylight
  u.center={value:v(...origin)}
  u.clock={value:0}
  u.wave={value:-1}
  u.mirror={value:true}
  u.rippleMap={value:layers.gravel}
  m.vertexShader='varying vec2 point;\n'+m.vertexShader.replace('vUv =','point=vec2(position.x,-position.y); vUv =')
  m.fragmentShader=`
    varying vec2 point;
    varying vec4 vUv;
    uniform sampler2D tDiffuse,rippleMap;
    uniform float clock,wave;
    uniform bool mirror;
    uniform vec3 center,caveSky;
    void main(){
      vec2 q=point;
      if(q.x+center.x> -1.)discard;
      float tunnel=smoothstep(8.,18.,q.y);
      float t=clock;
      vec2 swell=texture2D(rippleMap,q*.057+t*vec2(.004,.006)).rg;
      vec2 chop=texture2D(rippleMap,q.yx*.114+t*vec2(.009,-.005)).gr;
      vec2 ripple=vec2(sin(q.y*13.+t*1.9+sin(q.x*4.)+chop.r*7.),
        cos(q.x*8.+q.y*17.-t*1.4+swell.g*6.))+3.*(swell-chop);
      // A slow train spreads from the submerged root island. Keep the
      // interactive ripple independent so it can cross the smaller rings.
      vec2 radial=q-vec2(-.37,.52);
      float radius=length(radial);
      float train=sin(21.*radius-2.67*t+2.35*chop.r);
      ripple+=radial/max(.08,radius)*train*exp(-.48*radius)*1.21;
      float d=distance(q,vec2(2.1,-.7))-wave*1.75;
      float crest=wave>0.?exp(-d*d*3.-wave*.65)*sin(21.*d):0.;
      vec2 uv=vUv.xy/vUv.w+ripple*vec2(.003,.008)+crest*.055;
      vec3 reflection=mirror?texture2D(tDiffuse,uv).rgb:caveSky*mix(vec3(.07,.12,.1),vec3(.008,.025,.02),smoothstep(7.,12.,q.y));
      float fresnel=pow(1.-clamp(cameraPosition.y/length(cameraPosition-center-vec3(q.x,0.,q.y)),0.,1.),4.);
      // Preserve the grazing reflection in the passage. Under the opening
      // let the illuminated floor show through the broken reflection.
      float windowLight=exp(-.068*dot(q,q));
      float f=mix(.50+.45*fresnel-.16*windowLight,.21+.71*fresnel,tunnel);
      // Near the island shallow suspended particles catch the light before
      // the reflected rays reach the darker limestone underneath.
      vec2 shaft=q-vec2(-.78,.64);
      float scatter=exp(-.52*dot(shaft,shaft))*(.62+.38*smoothstep(-1.,1.,ripple.y));
      float gleam=smoothstep(.35,1.1,dot(swell+chop,vec2(.59)))*smoothstep(.85,1.9,ripple.y);
      reflection*=.89+.15*chop.r;
      reflection+=caveSky*gleam*vec3(.5,.62,.56);
      vec3 tint=mix(caveSky*(vec3(.006,.041,.032)+windowLight*vec3(.004,.085,.081)),reflection,f)+caveSky*max(crest,0.)*.35;
      tint+=caveSky*scatter*vec3(.045,.31,.215);
      float shelf=smoothstep(2.4,8.2,length(q)+1.8*(swell.r-.5))*(1.-tunnel);
      tint=mix(tint,caveSky*vec3(.035,.18,.124),.22*shelf*(1.-fresnel));
      float edge=smoothstep(16.,19.4,q.y);
      tint=mix(tint,caveSky*vec3(.002,.006,.005)+min(reflection,vec3(.08))*.26,tunnel);
      gl_FragColor=vec4(tint*(1.-edge*.93),mix(.27+.73*f-.12*shelf*(1.-fresnel),1.,smoothstep(7.,10.,q.y)));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
  const draw=surface.onBeforeRender
  // The local mirror excludes exterior foliage. Supply the shaded bank
  // color for rays through the mouth instead of reflecting an empty sky.
  const bank=new T.Color(0x32473a)
  surface.onBeforeRender=function(renderer,scene,...args){
    if(!u.mirror.value)return
    const background=scene.background
    scene.background=bank
    try{draw.call(this,renderer,scene,...args)}finally{scene.background=background}
  }
  group.add(surface)
  return u
}
const local=id=>v(...anchors[id]).sub(v(...origin))
function mesh(parent,geo,color){
  const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,side:T.DoubleSide}))
  parent.add(m)
  return m
}

function vines(group,actions,rand,rocks,rimPoint){
  const bark=new T.MeshStandardMaterial({color:0xffce98,map:layers.bark,bumpMap:layers.bark,bumpScale:.028,roughness:1,vertexColors:true})
  const swing={value:0}
  bark.onBeforeCompile=shader=>{
    shader.uniforms.swing=swing
    shader.vertexShader='uniform float swing;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      transformed.x+=swing*sin(clamp((position.y-.81)/6.35,0.,1.)*3.14159);
    `)
  }
  const roots=new T.Mesh(cenoteRoots(rand,rocks,rimPoint),bark)
  roots.userData.headClearance=.49
  group.add(roots)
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
  const stone=new T.Mesh(pebble(),detailMaterial('gravel'))
  group.add(stone)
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
  const prototypes=[makeFish(group,0xffae38),makeFish(group,0x236357)]
  const fish=Array.from({length:14},(_,i)=>{
    if(i<2)return prototypes[i]
    const copy=prototypes[i%3?1:0].clone()
    group.add(copy)
    return copy
  })
  // Materials and bodies are immutable. Each flyer needs its own wing buffers.
  const first=makeBat(group)
  const bats=Array.from({length:9},(_,i)=>{
    if(!i)return first
    const copy=first.clone()
    for(const wing of copy.children)wing.geometry=wing.geometry.clone()
    group.add(copy)
    return copy
  })
  actions.add('bats',5,t=>bats.forEach((m,i)=>{
    const s=(t-i*.12)/3.9,a=6*s+i*.55
    const r=sin(PI*s)*4
    m.visible=s>0&&s<1
    m.position.set(.6+r*cos(a),8.3-5.1*sin(PI*s),-.6+r*sin(a))
    m.rotation.order='YXZ'
    m.rotation.y=-a
    if(m.visible)flap(m,.94*sin(42*t+i))
    else flap(m,0)
  }))
  const center=local('shoal')
  return time=>fish.forEach((m,i)=>{
    const a=time*.53+i*2.4,r=.51+.05*i+alarm*(1.9+.08*i)
    m.position.set(center.x+r*cos(a),-.32-.065*(i%6),center.z+r*.46*sin(a)+alarm*.86)
    m.rotation.y=Math.atan2(-.56*cos(a),-sin(a))+alarm*1.35
    m.children[0].rotation.y=.24*sin(13*time+i)
  })
}

export function waterAndWildlife(group,actions,rand,shore,rocks,rimPoint,daylight,beam={value:1}){
  const u=water(group,daylight)
  // The same caustics cross the floor and individual submerged cobbles.
  const floor=new T.MeshStandardMaterial({color:0x507765,map:layers.gravel,roughness:.82})
  shore.onBeforeCompile=floor.onBeforeCompile=shader=>{
    shader.uniforms.seconds=u.clock
    shader.uniforms.caveSky=daylight
    shader.uniforms.caveBeam=beam
    shader.vertexShader='varying vec3 bedPoint;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      #ifdef USE_INSTANCING
        bedPoint=(instanceMatrix*vec4(transformed,1.)).xyz;
      #else
        bedPoint=position;
      #endif
    `)
    shader.fragmentShader='varying vec3 bedPoint; uniform float caveBeam; uniform vec3 caveSky; uniform float seconds;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 dry=outgoingLight;
      vec2 p=bedPoint.xz;
      float t=seconds*.48;
      vec2 q=9.*p+1.5*sin(4.*p.yx+t)+.67*cos(9.*p+t)+.47*sin(p.yx*18.-t);
      q+=bedPoint.y*vec2(.9,1.7);
      float cell=texture2D(map,p*.18+vec2(.007,-.009)*t).r;
      float lines=pow(1.-abs(.49*sin(q.x+t+cell)+.51*sin(q.y-t+1.4*cell)),16.);
      lines*=.66+.85*cell;
      // Offset the footprint toward the beach and scatter light across
      // the shallows. All receivers share the same moving wave field.
      vec2 offset=(p-vec2(.35,.38))*vec2(.39,.42);
      float pool=exp(-1.48*dot(offset,offset))*(.89+.31*sin(p.x*3.+sin(p.y*4.)));
      float fleck=texture2D(map,p*.31).g;
      outgoingLight*=.45+pool*3.;
      outgoingLight+=caveSky*vec3(.035,.46,.39)*pool*(.13+fleck*3.);
      outgoingLight+=caveSky*caveBeam*vec3(2.48,3.36,1.37)*lines*(.009+pool)*(.34+fleck*4.);
      outgoingLight=mix(outgoingLight,dry,smoothstep(-.19,0.,bedPoint.y));
      #include <opaque_fragment>
    `)
  }
  const bed=new T.Mesh(poolBed(),floor)
  const stones=new T.InstancedMesh(pebble(1,true),floor,1800)
  const pose=new T.Object3D()
  for(let i=0;i<stones.count;i++){
    const a=rand()*2*PI,r=7.6*Math.sqrt(rand()),s=.036+.29*rand()**4
    const x=r*cos(a),z=r*sin(a)
    pose.position.set(x,shelfHeight(x,z)+.005,z)
    pose.scale.set(s,s*(.27+.54*rand()),s*1.42)
    pose.rotation.set(.16*rand(),rand()*PI,.2*rand())
    pose.updateMatrix()
    stones.setMatrixAt(i,pose.matrix)
    stones.setColorAt(i,new T.Color(0xdde8ca).multiplyScalar(.25+1.64*rand()))
  }
  const bedExtension=poolExtension(new T.MeshStandardMaterial({color:0x183630,side:T.DoubleSide}))
  group.add(bedExtension)
  bedExtension.material.map=layers.gravel
  group.add(bed,stones)
  vines(group,actions,rand,rocks,rimPoint)
  toss(group,actions,u)
  const swim=wildlife(group,actions)

  return (time,mirror,near)=>{
    u.clock.value=time
    u.mirror.value=mirror&&near
    swim(time)
  }
}
