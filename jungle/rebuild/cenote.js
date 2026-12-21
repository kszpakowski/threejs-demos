import {ImprovedNoise} from 'three/addons/math/ImprovedNoise.js'
import {layers} from './surfaceMaps.js'
import {waterAndWildlife} from './cenoteLife.js'
import * as T from 'three'
import {rootBoulders} from './cenoteStone.js'
import {origin} from './cenoteLayout.js'

export function proxy(){
  const group=new T.Group()
  group.position.set(...origin)

  function shape(geo,color,x,y,z){
    const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,side:T.DoubleSide}))
    group.add(m)
    m.position.set(x,y,z)
    return m
  }

  const roof=shape(new T.RingGeometry(1.7,9,40),0x635b51,0,8,0)
  roof.rotation.x=Math.PI/2
  shape(new T.CylinderGeometry(.3,.15,9),0x875531,.3,4,0)
  shape(new T.CylinderGeometry(1.34,1.64,5.8),0xa66236,-6.15,2.9,0)
  shape(new T.PlaneGeometry(26,26),0x196658,0,0,0).rotation.x=-Math.PI/2
  shape(new T.SphereGeometry(1),0xab9987,4.8,-.52,-5.1).scale.set(4.5,1.36,4.7)
  return group
}

const noise=new ImprovedNoise()
const {sin,cos,PI}=Math
const tau=2*PI
const v=(...p)=>new T.Vector3(...p)

function grid(w,h,point,skip=()=>false){
  const pos=[],uv=[],indices=[],colors=[]
  for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
    const [x,y,z,u,s,c=1]=point(i,j)
    pos.push(x,y,z)
    uv.push(u,s)
    colors.push(c,c,c)
    if(i===w||j===h||skip(i,j))continue
    const a=j*(w+1)+i,b=a+w+1
    indices.push(a,b,a+1,b,b+1,a+1)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

function vault(group,edge,rock){
  // The missing sector faces the open end of the old vault.
  const w=256,h=112
  const shell=grid(w,h,(i,j)=>{
    const a=.31+(i-128)*tau/w
    const b=Math.max(0,(j-60)/52)
    let r=8.5-6.85*b**1.25
    let y=-2+j*.117-Math.max(0,j-60)*.055
    const x=r*sin(a),z=r*cos(a)
    const n=noise.noise(x*.45,y*.63,z*.45)+.45*noise.noise(x*1.35,y*2,z*1.35)+.17*noise.noise(x*4,y*4,z*4)
    // Round the portal and break the wall into recessed beds and projecting ledges.
    const portal=Math.max(0,1-Math.abs(i-128)/14)
    y+=portal*Math.max(0,1-Math.abs(j-34)/12)*(1.17*portal-.53)
    // Undercut the east wall above the rising gravel and leave a lip.
    const east=T.MathUtils.smoothstep(sin(a),.77,.98)
    r+=east*(1.07*Math.exp(-((y-1.6)**2)/.94)-.64*Math.exp(-((y-3.1)**2)/.42))
    const ledge=sin(4*y+2*n+sin(7*a)+1.2*sin(3*a))
    r+=.35*ledge*(1-b)
    y+=b*(.14*noise.noise(x*6,y*6,z*6)+.24*sin(9*a)*cos(3*r))
    r+=n*.87+(.5*cos(5*a)+.25*sin(11*a))*(1-b)
    y+=n*(.25+b*.8)+.4*sin(4*a)*b
    // Project the western beds over the calcite crown. Fade back into
    // the original roof well before the skylight and the tunnel seam.
    const west=T.MathUtils.smoothstep(-sin(a),.73,.98)
    const shelf=T.MathUtils.smoothstep(y+.58*n,3.6,6.15)*(1-T.MathUtils.smoothstep(b,.12,.68))
    r-=west*shelf*(1.83+.41*ledge+.76*n)
    return [r*sin(a),y,r*cos(a),i/w*10,j/27,.71+n*.64+.17*ledge]
  },(i,j)=>i>=116&&i<140&&j<34)
  group.add(new T.Mesh(shell,rock))
  const rim=[]
  for(let j=0;j<34;j++)rim.push([116,j])
  for(let i=116;i<=140;i++)rim.push([i,34])
  for(let j=33;j>=0;j--)rim.push([140,j])
  const lip=rim.map(([i,j])=>v().fromBufferAttribute(shell.attributes.position,j*(w+1)+i))
  const last=edge.attributes.position
  const offset=v(...origin)
  // Preserve all 241 displaced vertices at the join and all 93 jamb vertices.
  const tunnel=grid(240,36,(i,j)=>{
    const t=j/36,segment=Math.min(91,Math.floor(i*92/240))
    const left=Math.ceil(segment*240/92),right=Math.ceil((segment+1)*240/92)
    const k=segment+(i-left)/(right-left),l=Math.floor(k)
    const start=lip[l].clone().lerp(lip[Math.min(92,l+1)],k-l)
    const p=v().fromBufferAttribute(last,last.count-241+i).sub(offset)
    start.lerp(p,t)
    start.x-=1.22*sin(t*PI)
    start.y+=sin(t*PI)*(.24+.17*noise.noise(i*.09,t*6,1))
    return [...start.toArray(),i/96,j/26,.48*(1-t)**2+.21]
  })
  const passage=new T.Mesh(tunnel,rock)
  passage.name='Cenote passage'
  group.add(passage)
  return shell.attributes
}

export function cenote(actions,edge,limestone){
  const group=new T.Group(),simple=proxy()
  group.name='Cenote 02'
  group.position.set(...origin)

  const opening=new T.Mesh(new T.CircleGeometry(7,48),new T.MeshBasicMaterial({color:0xcce3d3,side:T.DoubleSide}))
  opening.rotation.x=PI/2
  opening.position.y=10.4
  group.add(opening)
  const sky=new T.PointLight(0xfff4da,49,14,1.8)
  sky.position.set(.3,6.65,-.3)
  const bounce=new T.PointLight(0xadffed,18,13,1.65)
  bounce.position.set(-1,1.7,1)
  const fill=new T.PointLight(0xffdfae,9,5,1.65)
  fill.position.set(-5.41,1.61,3.55)
  const skylight=new T.SpotLight(0xfffce5,182,12,.44,.74,1.68)
  skylight.position.set(-.3,7.63,1.14)
  skylight.target.position.set(.18,0,.03)
  const shoreLight=new T.PointLight(0xfff9e9,49,9,1.7)
  shoreLight.position.set(5.13,3,-.48)
  group.add(sky,bounce,fill,skylight,skylight.target,shoreLight)

  let seed=712
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  function mineral(color,map=layers.gravel,roughness=.77){
    return new T.MeshStandardMaterial({color,map,bumpMap:map,bumpScale:.14,roughness,vertexColors:true,side:T.DoubleSide})
  }
  const rock=mineral(0xeee5ce,limestone)
  const {position:wall,color:tint}=vault(group,edge,rock)
  const neutral=new T.MeshStandardMaterial({color:0x72695e,side:T.DoubleSide})
  for(const part of group.children.filter(m=>m.isMesh&&m!==opening))simple.add(new T.Mesh(part.geometry,neutral))
  const glow=new T.PointLight(0x9fe5d6,2.7,6,1.6)
  glow.position.set(1.46,1.15,10.72)
  group.add(glow)
  for(let i=0;i<wall.count;i++){
    const x=wall.getX(i),y=wall.getY(i),z=wall.getZ(i)
    const moss=T.MathUtils.smoothstep(noise.noise(x*.65,y*1.6,z*.65)+.16*sin(y*3),.06,.58)
    const c=Math.max(.15,tint.getX(i))*T.MathUtils.lerp(.48,1,T.MathUtils.smoothstep(y,0,.7))
    tint.setXYZ(i,c*(1-.55*moss),c*(1-.21*moss),c*(1-.73*moss))
  }
  // Flowstone thickens where water fans onto the floor and at the ceiling.
  const curtain=grid(768,192,(i,j)=>{
    const a=tau*i/768,t=j/192,y=10.6*t-1.42
    const foot=Math.exp(-Math.max(0,y)*.97)
    const phase=a+.022*sin(1.6*y+4*a)+.012*sin(3*y+7*a)
    const runnel=(1-Math.abs(sin(phase*17+.35*sin(11*a)+.12*y)))**2
    const crinkle=noise.noise(11*sin(a),y*.71,11*cos(a))
    const grain=noise.noise(36*sin(a),y*6,36*cos(a))
    const flute=.14*sin(phase*15)+.09*sin(phase*31)-.105*runnel+.1*crinkle
    const crown=T.MathUtils.smoothstep(y+.31*sin(9*a),3.75,6.45)
    const seam=Math.abs(sin(phase*39+.65*crinkle+.24*sin(y*2)))
    const ribs=.071*sin(phase*54+crinkle)+.036*cos(phase*93+.37*y)-.048*runnel-.072*(1-seam)**3
    const r=1.03+(flute+ribs)*(1-.84*crown)+.19*sin(5*a)+.68*foot+
      1.04*crown+.082*grain+.14*crown*crinkle
    const shade=.84+1.98*ribs+flute*1.35+.46*crinkle+.24*grain-.47*runnel
    // Extend the back into the west wall, leaving the near face clear of B.
    const back=T.MathUtils.smoothstep(-sin(a),.04,.98)
    const apron=T.MathUtils.smoothstep(-cos(a),.05,1)
    const recede=T.MathUtils.smoothstep(y+.11*sin(6*a)+.14*crinkle,4.18,7.36)
    const skirt=apron*(2.33+1.47*foot+.4*crinkle)
    const span=1+.56*apron+.16*cos(3*a)
    return [-6.15+sin(a)*r*span-3.65*back-2.8*recede,y,cos(a)*r-.34-skirt,18*i/768,6*t,
      Math.max(.13,shade)*(.56+.44*T.MathUtils.smoothstep(y,0,.32))*(1-.5*crown)]
  })
  const calcite=new T.MeshPhysicalMaterial({
    map:layers.calcite,normalMap:layers['calcite-normal'],
    roughnessMap:layers['calcite-surface'],aoMap:layers['calcite-surface'],
    clearcoat:.93,clearcoatRoughness:.39,
    clearcoatRoughnessMap:layers['calcite-surface'],clearcoatNormalMap:layers['calcite-normal'],
    vertexColors:true,side:T.DoubleSide
  })
  // Use the wet mask for coverage. A finer sample breaks the reflected
  // skylight up into small highlights on the water film between runnels.
  calcite.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <clearcoat_normal_fragment_maps>',`
        #include <clearcoat_normal_fragment_maps>
        vec3 film=texture2D(clearcoatNormalMap,vClearcoatNormalMapUv*2.83).xyz*2.-1.;
        clearcoatNormal=normalize(clearcoatNormal+tbn2*vec3(film.xy*2.35,0.));
      `)
      .replace('#include <lights_physical_fragment>',`
        #include <lights_physical_fragment>
        float deposit=texture2D(roughnessMap,vRoughnessMapUv*3.71).g;
        // Cross the runnels with finer mineral grain to interrupt long glints.
        float grain=texture2D(roughnessMap,vRoughnessMapUv.yx*vec2(1.87,.63)).g;
        float coverage=1.-smoothstep(.2,.36,.33*deposit+.67*grain);
        material.clearcoat*=.04+.96*coverage;
        material.roughness=mix(.76,material.roughness,coverage);
      `)
      .replace('#include <opaque_fragment>',`
        float wet=texture2D(roughnessMap,vRoughnessMapUv).b;
        vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),clearcoatNormal),viewMatrix);
        float sky=pow(max(0.,dot(ray,normalize(vec3(.81,.99,-.12)))),19.);
        float bounce=pow(max(0.,dot(ray,normalize(vec3(.84,-.36,.32)))),32.);
        outgoingLight+=wet*wet*(.14+1.32*coverage)*(vec3(.86,.95,1.)*sky+vec3(.42,.56,.52)*bounce);
        #include <opaque_fragment>
      `)
  }
  group.add(new T.Mesh(curtain,calcite))
  // Sweep the gravel shelf around the southeast wall. Continue the
  // same grade below the water and steepen only beyond the shallows.
  function beach(x,z){
    const south=.71*x-.70*z-3.41-.008*(x+z-1.6)**2
    const east=x-4.78-.068*(z+.28)**2
    const d=Math.max(south,east)+.19*noise.noise(x*.8,1,z*.8)
    const rise=T.MathUtils.smoothstep(z,-1.7,1.9)*T.MathUtils.smoothstep(x,4.95,7.5)
    return .28*d+.68*rise-.19*Math.min(0,d)**2+.065*noise.noise(x*2,0,z*2)
  }
  const shore=mineral(0xe8edeb)
  group.add(new T.Mesh(grid(164,169,(i,j)=>{
    const x=-4.5+i*.085,z=-9+j*.085
    return [x,beach(x,z),z,x/2,z/2,T.MathUtils.smoothstep(beach(x,z),-1.32,.08)]
  }),shore))
  function scatter(geo,count,pose){
    const material=new T.MeshStandardMaterial({map:layers.gravel,roughness:.72})
    const m=new T.InstancedMesh(geo,material,count),o=new T.Object3D()
    for(let i=0;i<count;i++){
      const [x,y,z,w,h,d,c,tilt=0]=pose(i)
      o.position.set(x,y,z)
      o.scale.set(w,h,d)
      o.rotation.set(tilt,rand()*tau,0)
      o.updateMatrix()
      m.setMatrixAt(i,o.matrix)
      m.setColorAt(i,new T.Color(c).multiplyScalar(.55+.86*rand()))
    }
    group.add(m)
    return m
  }
  // Sample across the waterline in coordinates parallel to the shore.
  function bankPoint(){
    if(rand()<.32)return [4+rand()*3.8,rand()*6.4-2.2]
    const along=rand()*12-8,inward=rand()*4.1+2.9+.016*(along-1.1)**2
    return [(inward+along)*.707,(along-inward)*.707]
  }
  scatter(new T.IcosahedronGeometry(1,1),5600,()=>{
    const [x,z]=bankPoint(),r=.009+.056*rand()**3
    return [x,beach(x,z),z,r,r*(.5+.45*rand()),r*1.27,rand()<.36?0x918572:0xfffbef]
  })
  const stone=new T.IcosahedronGeometry(1,3)
  const positions=stone.attributes.position
  for(let i=0;i<positions.count;i++){
    const p=v().fromBufferAttribute(positions,i)
    p.multiplyScalar(1+.26*noise.noise(p.x*3,p.y*3,p.z*3))
    positions.setXYZ(i,p.x,p.y,p.z)
  }
  stone.computeVertexNormals()
  scatter(stone,85,()=>{
    const [x,z]=bankPoint(),r=.043+.27*rand()**4
    return [x,beach(x,z)-.13*r,z,r,r*.75,r*1.36,rand()<.38?0x879353:0xbdb9a2]
  }).material.map=limestone
  // Keep the original roof scatter independent of the beach.
  seed=1073599108
  const rocks=rootBoulders(limestone)
  group.add(rocks)
  // Retain the two former instance samples per rock for downstream families.
  for(let i=0;i<6;i++)rand()
  // Cluster fluted pendants around seepage points on the displaced roof.
  const clusters=Array.from({length:138},()=>[
    63+Math.floor(rand()*45),Math.floor(rand()*256),.07+.32*rand()**2
  ])
  for(let type=0;type<3;type++){
    const fang=grid(14,11,(i,j)=>{
      const a=i*tau/14,t=j/11
      const r=(.025+.65*t**.68+.88*t**4)*(1+.2*sin(5*a+type)+.14*cos(3*a+t*3))
      return [r*sin(a)+.21*sin(t*4+type),t,r*cos(a),i/25,t,1.35-.8*t]
    })
    const batch=scatter(fang,370,i=>{
      const [row,col,scale]=clusters[i%clusters.length]
      const k=(row+Math.floor(6*rand()-3))*257+(col+Math.floor(7*rand())+253)%256
      const p=v().fromBufferAttribute(wall,k)
      const s=scale*(.29+rand()*.77),length=s*(1+rand()**3*4)
      return [p.x,p.y-length,p.z,s,length+.22,s*(.7+rand()),0xe4d7b6,.06*sin(k)]
    })
    batch.material=rock
  }
  // Fold each leaf along its midrib and let the tip droop.
  const leaf=grid(6,2,(i,j)=>{
    const t=i/6,w=sin(t*PI)**.8
    return [t*2,.24*w-.36*t*t-.16*w*Math.abs(j-1),.43*(j-1)*w,t,j/2,.67+.46*t]
  })
  // Use the displaced rim for the buried ends of both roots and branches.
  function rimPoint(a){
    const column=(Math.round((a-.31)*256/tau)+128+256)%256
    const point=v().fromBufferAttribute(wall,106*257+column)
    // Bury the complete cross section beyond the displaced ceiling.
    point.y+=.86
    return point
  }
  const crowns=[]
  const branch=new T.MeshStandardMaterial({map:layers.bark,color:0x867159})
  for(let i=0;i<19;i++){
    const a=i*2.4,r=.15+1.16*rand(),y=8.86+rand()*1.1
    const bend=.34*sin(7*a)
    const limb=new T.CatmullRomCurve3([rimPoint(a),
      v(1.65*sin(a+bend),8.47,1.65*cos(a+bend)),
      v(1.16*sin(a+.41),y-.24,1.16*cos(a+.41)),v(r*sin(a),y,r*cos(a))])
    const twig=new T.TubeGeometry(limb,12,.022+.045*rand(),6)
    const points=twig.attributes.position
    for(let j=0;j<=12;j++){
      const center=limb.getPointAt(j/12)
      for(let k=j*7;k<j*7+7;k++){
        const p=v().fromBufferAttribute(points,k).lerp(center,.97*(j/12)**2)
        points.setXYZ(k,p.x,p.y,p.z)
      }
    }
    group.add(new T.Mesh(twig,branch))
    for(let j=4;j<=10;j++)crowns.push(limb.getPointAt(j/10))
  }
  const leaves=scatter(leaf,1840,i=>{
    const p=crowns[i%crowns.length],s=.026+.095*rand()**2
    return [p.x,p.y,p.z,s,s*(1+.49*sin(i)),s*(.87+.37*cos(i)),i%3?0x47692d:0x769336,rand()*2-1]
  })
  leaves.material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x182b09})
  // Preserve the wall clusters when canopy density changes.
  seed=857271764
  const rosettes=Array.from({length:56},()=>{
    const k=(21+Math.floor(rand()*16))*257+(Math.floor(rand()*154)+185)%256
    return v().fromBufferAttribute(wall,k)
  })
  const foliage=scatter(leaf,1120,i=>{
    const p=rosettes[i%rosettes.length],s=.05+rand()**2*.24
    return [p.x*.99,p.y,p.z*.99,s,s,s,0x71813b,1.78*rand()-.64]
  })
  foliage.material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  // Small ledges along the foot of the wall, clear of the tunnel and beach.
  scatter(stone,140,()=>{
    const a=1.98+rand()*3.84,r=7.95+rand()*.45,s=.16+.72*rand()**3
    return [sin(a)*r,rand()*.64-.21,cos(a)*r,s,s*.66,s*1.3,0x848765]
  }).material.map=limestone
  const litter=scatter(leaf,115,()=>{
    const a=rand()*tau,r=2+5.25*rand(),s=.021+.059*rand()
    return [sin(a)*r,.006,cos(a)*r,s,.009,s*.76,rand()<.4?0xdb8a28:0xbbaf45]
  })
  litter.material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  // Ferns follow the actual rim and stay outside the central light shaft.
  seed=5281
  const fringe=scatter(leaf,560,i=>{
    const k=(110+i%3)*257+Math.floor(i/14)*6
    const s=.035+.116*rand()
    return [wall.getX(k),wall.getY(k),wall.getZ(k),s,s*2,s,i%3?0x51672a:0x788442,rand()-.5]
  })
  fringe.material=leaves.material
  const animate=waterAndWildlife(group,actions,rand,shore,rocks,rimPoint)
  // Register the local mirror and lights on a layer shared with the main
  // camera. The exterior mirrors omit this water to prevent recursive draws.
  const materials=new Set()
  group.traverse(object=>{
    object.layers.set(3)
    const m=object.material
    if(!m||materials.has(m)||!(m.isMeshStandardMaterial||m.isMeshLambertMaterial))return
    materials.add(m)
    const compile=m.onBeforeCompile,key=m.customProgramCacheKey()
    m.customProgramCacheKey=()=>key+':vault'
    m.onBeforeCompile=(shader,renderer)=>{
      compile.call(m,shader,renderer)
      // The vault blocks directional sunlight. The opening and water bounce
      // supply the direct illumination while the common hemisphere is dimmed.
      shader.fragmentShader=shader.fragmentShader
        .replace('#include <lights_fragment_begin>',T.ShaderChunk.lights_fragment_begin
          .replace('getDirectionalLightInfo( directionalLight, directLight );',
            'getDirectionalLightInfo( directionalLight, directLight ); directLight.color=vec3(0.);'))
        .replace('#include <lights_fragment_end>', 'irradiance*=.34;\n#include <lights_fragment_end>')
    }
  })
  return {group,simple,update:animate}
}

// Partition only after registering the original meshes for the depth pass.
// The vault, tunnel, water and bed remain visible through the mouth.
// Lights stay registered and wildlife keeps animating behind the bend.
export function partitionChamber(group){
  const interior=new T.Group()
  interior.name='Chamber details'
  const rock=group.getObjectByName('Cenote passage').material
  for(const child of [...group.children]){
    if(!child.isMesh||child.isReflector||child.material===rock||
       child.geometry.type==='PlaneGeometry'||child.geometry.type==='CircleGeometry')continue
    interior.add(child)
  }
  group.add(interior)
  return interior
}
