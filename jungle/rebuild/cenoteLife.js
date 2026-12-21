import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {rootCollar} from './cenoteStone.js'
import {waterJoin} from './passage.js'
import {layers} from './surfaceMaps.js'
import {anchors,bedLevel,origin,rootStones} from './cenoteLayout.js'
const {sin,cos,PI}=Math
const v=(...p)=>new T.Vector3(...p)
function water(group){
  const reach=waterJoin-origin[2]
  const sheet=new T.PlaneGeometry(26,reach+13).translate(0,-(reach-13)/2,0)
  const surface=new Reflector(sheet,{textureWidth:640,textureHeight:640,multisample:0})
  surface.rotation.x=-PI/2
  surface.camera.layers.set(3)
  const m=surface.material
  m.transparent=true
  m.depthWrite=false
  const u=m.uniforms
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
    uniform vec3 center;
    void main(){
      vec2 q=point;
      if(q.x+center.x> -1.)discard;
      float tunnel=smoothstep(8.,18.,q.y);
      float t=clock;
      vec2 swell=texture2D(rippleMap,q*.057+t*vec2(.004,.006)).rg;
      vec2 chop=texture2D(rippleMap,q.yx*.114+t*vec2(.009,-.005)).gr;
      vec2 ripple=vec2(sin(q.y*13.+t*1.9+sin(q.x*4.)+chop.r*7.),
        cos(q.x*8.+q.y*17.-t*1.4+swell.g*6.))+3.*(swell-chop);
      float d=distance(q,vec2(2.1,-.7))-wave*1.75;
      float crest=wave>0.?exp(-d*d*3.-wave*.65)*sin(21.*d):0.;
      vec2 uv=vUv.xy/vUv.w+ripple*vec2(.003,.008)+crest*.055;
      vec3 reflection=mirror?texture2D(tDiffuse,uv).rgb:mix(vec3(.07,.12,.1),vec3(.008,.025,.02),smoothstep(7.,12.,q.y));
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
      reflection+=gleam*vec3(.5,.62,.56);
      vec3 tint=mix(vec3(.006,.041,.032)+windowLight*vec3(.004,.085,.081),reflection,f)+max(crest,0.)*.35;
      tint+=scatter*vec3(.045,.31,.215);
      float edge=smoothstep(16.,19.4,q.y);
      tint=mix(tint,vec3(.002,.006,.005)+min(reflection,vec3(.08))*.26,tunnel);
      gl_FragColor=vec4(tint*(1.-edge*.93),mix(.27+.73*f,1.,smoothstep(7.,10.,q.y)));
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
  const bark=new T.MeshStandardMaterial({color:0xffce98,map:layers.bark,bumpMap:layers.bark,bumpScale:.044,roughness:.56,vertexColors:true})
  const swing={value:0}
  bark.onBeforeCompile=shader=>{
    shader.uniforms.swing=swing
    shader.vertexShader='uniform float swing;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      transformed.x+=swing*sin(clamp((position.y-.81)/6.35,0.,1.)*3.14159);
    `)
  }
  const paths=[]
  function root(points,radius,loose){
    const curve=new T.CatmullRomCurve3(points)
    // Concentrate rings along the curved contact where the root turns.
    const steps=points.length>10?144:64
    const tube=new T.TubeGeometry(curve,steps,radius,8,false)
    const {position,uv}=tube.attributes
    const colors=[],hue=.59+rand()*.83
    for(let j=0;j<=steps;j++){
      const t=j/steps,p=curve.getPointAt(t)
      const width=(1+.14*sin(t*34)+.56*(1-t)**5)*(loose?1-t**3:1-.88*t**8)
      for(let i=0;i<=8;i++){
        const k=j*9+i
        const q=v().fromBufferAttribute(position,k).sub(p)
        q.multiplyScalar(width*(1+.11*sin(i*PI*.75+t*6))).add(p)
        position.setXYZ(k,q.x,q.y,q.z)
        const c=hue*(.88+.12*cos(i*PI*.75+t*6))*(1-.59*T.MathUtils.smoothstep(p.y,5.6,7.8))
        colors.push(c,c,c)
        uv.setXY(k,i*.045,t*4)
      }
    }
    tube.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    paths.push(tube)
  }
  // Several families share a supporting limb. Fine tips hang free, heavier
  // roots splay near the waterline and follow the shoulders of the boulders.
  for(let i=0;i<34;i++){
    const a=[.62,2.4,4.92,5.48,3.8][i%5]+rand()*.44
    const x=sin(a),z=cos(a)
    const dx=rand()-.5,dz=rand()-.5
    const loose=i>=20
    const anchor=rimPoint(a)
    const path=[anchor,v(1.63*x+.26*dz,8.48+.38*dx,1.67*z+.25*dx),
      v(.98*x+.41*dz,7.85+.5*dx,1.08*z+.36*dx),v(.68*x+.15,6.45,.71*z),
      v(.49*x+dx+.14,4.3,.52*z+dz*.66)]
    if(loose){
      path.push(v(1.09*x+dx+.18,.025+rand()**3*2.7,1.18*z+dz*.68))
    }else{
      const collar=rootCollar(rocks,i%rootStones.length,i*.382+.055*dx)
      const shoulder=collar[0].clone().multiplyScalar(.77)
      shoulder.y=collar[0].y+.22
      path.push(v(.16+dx*.53,1.25+rand()*.52,dz*.59),shoulder,...collar)
    }
    root(path,loose?.009+rand()*.012:.017+.057*rand()**2,loose)
  }
  // A central bundle continues between the three stones. Side roots fork
  // from these same curves and taper freely outside the heavier strands.
  for(let i=0;i<7;i++){
    const a=2.4*i,x=sin(a),z=cos(a)
    const spine=[rimPoint(a),v(1.77*x,8.56,1.77*z),v(1.12*x+.2*z,8.08,1.12*z),
      v(.52*x,5.9,.68*z),v(.26+.36*z,3.8,.41*x),
      v(-.12+.31*x,1.9,.24*z),v(.27*x,.74,.24*z),
      v(-.08+.16*z,.39,.23*x),v(-.19+.23*z,-.34,.34*x)]
    root(spine,.024+.021*(1+x),false)
    root([spine[2],v(1.21*x,6.1,1.32*z),v(1.32*x+.12*z,4.7,1.26*z),
      v(1.29*x,2.1+1.6*z,1.27*z),v(1.32*x,.34+.34*z,1.3*z)],.014,true)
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
    m.position.set(center.x+r*cos(a),-.32-.065*(i%6),center.z+r*.46*sin(a)+alarm*.86)
    m.rotation.y=Math.atan2(-.56*cos(a),-sin(a))+alarm*1.35
    m.children[0].rotation.y=.24*sin(13*time+i)
  })
}

export function waterAndWildlife(group,actions,rand,shore,rocks,rimPoint){
  const u=water(group)
  // The same caustics cross the floor and individual submerged cobbles.
  const floor=new T.MeshStandardMaterial({color:0x507765,map:layers.gravel,roughness:.82})
  shore.onBeforeCompile=floor.onBeforeCompile=shader=>{
    shader.uniforms.seconds=u.clock
    shader.vertexShader='varying vec3 bedPoint;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      #ifdef USE_INSTANCING
        bedPoint=(instanceMatrix*vec4(transformed,1.)).xyz;
      #else
        bedPoint=position;
      #endif
    `)
    shader.fragmentShader='varying vec3 bedPoint; uniform float seconds;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 dry=outgoingLight;
      vec2 p=bedPoint.xz;
      float t=seconds*.48;
      vec2 q=9.*p+1.5*sin(4.*p.yx+t)+.67*cos(9.*p+t)+.47*sin(p.yx*18.-t);
      q+=bedPoint.y*vec2(.9,1.7);
      float lines=pow(1.-abs(.49*sin(q.x+t)+.51*sin(q.y-t)),12.);
      // Offset the footprint toward the beach and scatter light across
      // the shallows. All receivers share the same moving wave field.
      vec2 offset=(p-vec2(.35,.38))*vec2(.39,.42);
      float pool=exp(-1.48*dot(offset,offset))*(.89+.31*sin(p.x*3.+sin(p.y*4.)));
      float fleck=texture2D(map,p*.31).g;
      outgoingLight*=.45+pool*3.;
      outgoingLight+=vec3(.035,.46,.39)*pool*(.13+fleck*3.);
      outgoingLight+=vec3(2.48,3.36,1.37)*lines*(.009+pool)*(.34+fleck*4.);
      outgoingLight=mix(outgoingLight,dry,smoothstep(-.19,0.,bedPoint.y));
      #include <opaque_fragment>
    `)
  }
  const bed=new T.Mesh(new T.CircleGeometry(12,64),floor)
  const uv=bed.geometry.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*8,uv.getY(i)*8)
  bed.geometry.rotateX(-PI/2).translate(0,bedLevel,0)
  const stones=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),floor,1800)
  const pose=new T.Object3D()
  for(let i=0;i<stones.count;i++){
    const a=rand()*2*PI,r=7.6*Math.sqrt(rand()),s=.036+.29*rand()**4
    pose.position.set(r*cos(a),bedLevel+.01,r*sin(a))
    pose.scale.set(s,s*(.27+.54*rand()),s*1.42)
    pose.rotation.set(.16*rand(),rand()*PI,.2*rand())
    pose.updateMatrix()
    stones.setMatrixAt(i,pose.matrix)
    stones.setColorAt(i,new T.Color(0xdde8ca).multiplyScalar(.25+1.64*rand()))
  }
  const bedExtension=mesh(group,new T.PlaneGeometry(13,11),0x183630)
  bedExtension.position.set(3,-1.27,14.4)
  bedExtension.rotation.x=-PI/2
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
