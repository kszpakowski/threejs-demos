import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { textureSurface } from '../surfaces.js'
import { woodMaps } from './surfaceMaps.js'
import { limestone } from './limestone.js'
import { terraceGround } from './terraceBanks.js'

// 01-tarasy-a/b/c. Static, world-space, two draws. The 48 cm bole rises
// from the right bank, ~1.5 m from the nearest lens. Its upper forks are
// inferred inside the canopy. The fallen trunk spans just over six metres.
export function terraceWood(group){
  let seed=8736
  const random=()=> (seed=seed*16807%2147483647)/2147483647
  const rocks=limestone(group,17)
  rocks(0xa87a3d,9.82,6.34,-15.36,0.57,0.69,0.56,0.24,-0.43,-0.31)
  rocks(0x645844,9.91,6.09,-14.87,0.38,0.37,0.31)
  rocks(0x71624a,9.46,6.12,-15.47,0.29,0.35,0.32)
  const stone=rocks.finish()
  const weather=stone.material.onBeforeCompile
  stone.material.customProgramCacheKey=()=>'iron-rich-stone'
  stone.material.onBeforeCompile=shader=>{
    weather(shader)
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`
      float ochre=texture(noiseVolume,worldPoint*1.22).r;
      diffuseColor.rgb+=vec3(.092,.04,.008)*smoothstep(.31,.67,ochre);
      totalEmissiveRadiance+=diffuseColor.rgb*.061;
      #include <emissivemap_fragment>
    `)
  }
  stone.name='Terrace root stones'
  const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0))
  function support(x,z){
    ray.ray.origin.set(x,10,z)
    const hit=ray.intersectObject(stone,false)[0]
    return Math.max(terraceGround(x,z),hit?.point.y??5.8)
  }

  const parts=[]
  function stem(points,radius,tint,sides,rows){
    const curve=new T.CatmullRomCurve3(points)
    const geo=new T.TubeGeometry(curve,rows,1,sides,false)
    const {position,normal,uv}=geo.attributes
    const colors=new T.BufferAttribute(new Float32Array(position.count*3),3)
    const length=curve.getLength(),phase=random()*6.28
    const wraps=Math.max(1,Math.round(radius(0)*6))
    const color=new T.Color(tint)
    for(let i=0;i<=rows;i++){
      const t=i/rows,center=curve.getPointAt(t)
      for(let j=0;j<=sides;j++){
        const k=i*(sides+1)+j,a=2*Math.PI*j/sides+phase
        const ridge=Math.sin(5*a+3*t)+0.62*Math.cos(3*a-5*t)+0.38*Math.sin(9*a+8*t)
        const r=radius(t)*(1+0.067*ridge+0.032*Math.sin(19*t+a))
        const p=new T.Vector3().fromBufferAttribute(normal,k).multiplyScalar(r).add(center)
        position.setXYZ(k,p.x,p.y,p.z)
        uv.setXY(k,j/sides*wraps,t*length*0.86+phase)
        const light=0.93+0.12*ridge
        colors.setXYZ(k,color.r*light,color.g*light,color.b*light)
      }
    }
    geo.setAttribute('color',colors)
    geo.computeVertexNormals()
    const n=new T.Vector3(),m=new T.Vector3()
    for(let i=0;i<=rows;i++){
      const k=i*(sides+1)
      n.fromBufferAttribute(normal,k).add(m.fromBufferAttribute(normal,k+sides)).normalize()
      normal.setXYZ(k,n.x,n.y,n.z)
      normal.setXYZ(k+sides,n.x,n.y,n.z)
    }
    parts.push(geo)
    return curve
  }

  const v=(...args)=>new T.Vector3(...args)
  const y=terraceGround(10.3,-16.5)
  const trunk=stem([v(10.3,y-0.42,-16.5),v(10.3,y+1,-16.5),v(10.05,10.6,-16.64),
    v(10.36,13,-16.3),v(10.06,15,-16.2),v(10.72,18.3,-16.8)],
    t=>0.235*(1-0.68*t)+0.24*Math.exp(-20*t),0x6a573c,32,84)
  for(let i=0;i<5;i++){
    const p=trunk.getPointAt(0.44+i*0.105),a=2.4*i
    const offset=(d,h)=>p.clone().add(v(d*Math.cos(a),h,d*Math.sin(a)))
    stem([p,offset(0.55,0.55),offset(1.47,1.08),offset(2.4,2.4)],t=>0.115*(1-t)+0.005,0x574b36,10,16)
  }

  // Branches inherit a point on the parent's centerline. Bury each tip
  // while letting the central ridge stand just proud of the support.
  function root(start,path,r,primary=true){
    const guide=new T.CatmullRomCurve3([start,...path.map(([x,z])=>v(x,start.y,z))])
    const steps=Math.ceil(guide.getLength()*11)+4
    const points=[start]
    for(let j=1;j<=steps;j++){
      const t=j/steps,p=guide.getPointAt(t)
      const height=support(p.x,p.z)+r*(0.6-0.38*t)-0.14*t**12
      const weight=T.MathUtils.smoothstep(t,0,primary?0.34:0.22)
      p.y=T.MathUtils.lerp(start.y,height,weight)
      points.push(p)
    }
    return stem(points,t=>r*(1.02-0.88*t+0.49*Math.exp(-12*t)),primary?0xa68b61:0x796549,primary?14:7,steps*2)
  }
  const paths=[
    [[10.19,-16.14],[9.84,-15.82],[9.51,-15.51],[9.46,-15.14],[9.83,-14.92],[9.96,-14.05],[10.17,-13.21]],
    [[10.04,-16.33],[9.78,-16],[9.62,-15.6],[9.88,-15.25],[9.99,-14.82],[9.54,-14.05]],
    [[10.14,-16.14],[10.23,-15.79],[10.52,-15.41],[10.39,-14.83],[10.41,-13.48]],
    [[10,-16.48],[9.73,-16.46],[9.53,-16.15],[9.28,-15.89],[9.02,-15.84]],
    [[10.06,-16.68],[9.79,-17.07],[9.96,-17.68],[9.56,-18.48]],
    [[10.36,-16.83],[10.73,-17.53],[10.65,-18.22],[11.27,-18.82]],
    [[10.56,-16.56],[10.91,-16.72],[11.56,-16.39],[12.35,-16.48]],
    [[10.53,-16.26],[10.76,-15.88],[11.43,-15.55],[11.7,-14.63]]
  ]
  paths.forEach(path=>{
    const a=trunk.getPointAt(0.098+0.037*random())
    const parent=root(a,path,0.126+random()*0.045)
    for(let j=0;j<4;j++){
      const t=0.39+j*0.14,p=parent.getPointAt(t),dir=parent.getTangentAt(t)
      const sign=j%2?1:-1
      const offset=(d,w)=>[p.x+d*dir.x+w*sign*dir.z,p.z+d*dir.z-w*sign*dir.x]
      root(p,[offset(0.19,0.16),offset(0.37,0.19+0.19*random()),offset(0.69,0.47)],0.038-0.006*j,false)
    }
  })

  // Extend the straight chord into both banks beyond the visible contacts.
  const left=v(4,7,-19.4),right=v(9.6,8.65,-21.85)
  const chord=t=>left.clone().lerp(right,t)
  const log=stem([chord(-0.09),left,chord(0.71).add(v(0,0.28,0.035)),right,chord(1.15)],
    t=>0.116-0.047*t,0xb7af98,18,62)
  for(const t of [0.26,0.57,0.78]){
    const p=log.getPointAt(t)
    stem([p,p.clone().add(v(0.085,0.11,0.04)),p.clone().add(v(0.17,0.16,0.07))],
      s=>0.041-0.0409*s,0x948568,8,6)
  }
  const material=new T.MeshStandardMaterial({vertexColors:true})
  textureSurface(material,'bark')
  const maps=woodMaps('bark')
  if(maps.map){
    Object.assign(material,maps)
    material.color.setRGB(6.6,8.2,9.3)
  }
  const compile=material.onBeforeCompile
  material.customProgramCacheKey=()=>'terrace-bark'
  material.onBeforeCompile=(shader,renderer)=>{
    compile(shader,renderer)
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      if(useTextures){
        float colony=texture(noiseVolume,worldPoint*0.39).r;
        float speck=texture(noiseVolume,worldPoint*2.6).r;
        float crust=smoothstep(0.67,0.74,colony+0.42*(speck-0.5));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.51,0.53,0.44)*(0.48+speck),0.83*crust);
      }
    `)
  }
  const mesh=new T.Mesh(mergeGeometries(parts),material)
  mesh.name='Terrace buttresses and fallen trunk'
  mesh.castShadow=mesh.receiveShadow=true
  group.add(mesh)
}
