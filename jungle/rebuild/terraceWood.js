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
  rocks(0xac7939,9.82,6.41,-14.86,0.55,0.77,0.61,0.32,-0.51,-0.56)
  rocks(0x645844,9.91,6.09,-14.87,0.38,0.37,0.31)
  rocks(0x71624a,9.46,6.12,-15.47,0.29,0.35,0.32)
  const stone=rocks.finish()
  // Soften the squared limestone prototype into a stream-worn cobble.
  const positions=stone.geometry.attributes.position
  const corner=new T.Vector3()
  for(let i=0;i<positions.count;i++){
    corner.fromBufferAttribute(positions,i)
    corner.multiplyScalar(0.58+0.42/corner.length())
    positions.setXYZ(i,corner.x,corner.y,corner.z)
  }
  stone.geometry.computeVertexNormals()
  const weather=stone.material.onBeforeCompile
  stone.material.customProgramCacheKey=()=>'iron-rich-stone'
  stone.material.onBeforeCompile=shader=>{
    weather(shader)
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`
      if(useTextures){
        float stain=texture(noiseVolume,worldPoint*0.52).r;
        float grit=texture(noiseVolume,worldPoint*3.4,-0.5).r;
        float oxide=smoothstep(.36,.54,stain+.52*(grit-.5));
        float splash=smoothstep(5.98,6.45,worldPoint.y+.21*(grit-.5));
        diffuseColor.rgb+=vec3(.25,.105,.017)*oxide*(.19+grit)*splash;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.084,.106,.011)*(.26+grit),
          .76*(1.-smoothstep(.28,.44,stain+.32*(grit-.5))));
        diffuseColor.rgb*=.46+1.23*grit;
        roughnessFactor=mix(.32,.68,splash);
        totalEmissiveRadiance+=diffuseColor.rgb*.095;
      }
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
    t=>0.245*(1-0.68*t)+0.32*Math.exp(-15*t),0x706347,40,104)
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
      const height=support(p.x,p.z)+r*(0.83-0.48*t)-0.14*t**12
      // End fine roots at the edge instead of following a vertical drop.
      if(!primary && height<points[j-1].y-.24){
        p.y=points[j-1].y-.12
        points.push(p)
        break
      }
      const weight=T.MathUtils.smoothstep(t,0,primary?0.34:0.27)
      p.y=T.MathUtils.lerp(start.y,height,weight)
      points.push(p)
    }
    // Bridge small hollows in the bank and ease changes of slope.
    for(let pass=0;pass<(primary?4:1);pass++){
      const heights=points.map(p=>p.y)
      for(let j=1;j<points.length-1;j++){
        points[j].y+=0.24*(heights[j-1]+heights[j+1]-2*heights[j])
      }
    }
    return stem(points,t=>r*(1.02-0.88*t+0.67*Math.exp(-12*t)+(primary?0.17:0)*Math.sin(t*Math.PI)),primary?0xa2937a:0x796549,primary?14:7,steps*2)
  }
  const paths=[
    [[10.19,-16.14],[9.92,-15.91],[9.85,-15.64],[10.01,-15.26],[10.12,-14.86],[10.12,-14.42],[9.93,-14.05],[10.17,-13.21]],
    [[10.04,-16.33],[9.84,-16.13],[9.76,-15.81],[9.82,-15.46],[9.97,-15.04],[10.03,-14.49],[9.77,-13.93]],
    [[10.14,-16.14],[10.11,-15.79],[10.24,-15.41],[10.29,-14.83],[10.41,-13.48]],
    [[10,-16.48],[9.73,-16.46],[9.53,-16.15],[9.28,-15.89],[9.02,-15.84]],
    [[10.06,-16.68],[9.79,-17.07],[9.96,-17.68],[9.56,-18.48]],
    [[10.36,-16.83],[10.73,-17.53],[10.65,-18.22],[11.27,-18.82]],
    [[10.56,-16.56],[10.91,-16.72],[11.56,-16.39],[12.35,-16.48]],
    [[10.53,-16.26],[10.76,-15.88],[11.43,-15.55],[11.7,-14.63]]
  ]
  paths.forEach((path,index)=>{
    const a=trunk.getPointAt(0.094+0.04*random())
    const parent=root(a,path,0.079+random()*0.036)
    // A lateral fork runs over the upstream shoulder of the ironstone.
    if(index===1){
      const fork=root(parent.getPointAt(.36),[
        [9.78,-15.58],[9.69,-15.31],[9.67,-15.06],[9.55,-14.79],[9.47,-14.41]
      ],.068,false)
      root(fork.getPointAt(.55),[[9.71,-14.88],[9.73,-14.63],[9.83,-14.41]],.035,false)
    }
    for(let j=0;j<4;j++){
      const t=0.39+j*0.14,p=parent.getPointAt(t),dir=parent.getTangentAt(t)
      const sign=j%2?1:-1
      const offset=(d,w)=>[p.x+d*dir.x+w*sign*dir.z,p.z+d*dir.z-w*sign*dir.x]
      root(p,[offset(0.19,0.16),offset(0.37,0.19+0.19*random()),offset(0.69,0.47)],0.038-0.006*j,false)
    }
  })

  // Extend the straight chord into both banks beyond the visible contacts.
  const left=v(3.68,6.98,-18.68),right=v(9.6,8.91,-21.85)
  const chord=t=>left.clone().lerp(right,t)
  const log=stem([chord(-0.09),left,chord(0.71).add(v(0,0.05,0.035)),right,chord(1.15)],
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
    material.color.setRGB(2.3,3.8,4.1)
  }
  const compile=material.onBeforeCompile
  material.customProgramCacheKey=()=>'terrace-bark'
  material.onBeforeCompile=(shader,renderer)=>{
    compile(shader,renderer)
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      if(useTextures){
        bool fallen=worldPoint.z < -18.6;
        float colony=texture(noiseVolume,worldPoint*0.86).r;
        float speck=texture(noiseVolume,worldPoint*3.9,-0.4).r;
        float crust=smoothstep(.684,.763,colony+.66*(speck-.5)+(fallen?.066:0.));
        float velvet=smoothstep(.58,.73,texture(noiseVolume,worldPoint*.29).r+.45*(speck-.5));
        diffuseColor.rgb*=fallen?1.64:1.04;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.088,.115,.014)*(.25+speck),.78*velvet);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.45,.44,.38)*(.31+speck),.56*crust);
        roughnessFactor=mix(.26+.36*roughnessFactor+.1*speck,.83,max(crust,velvet));
        totalEmissiveRadiance+=diffuseColor.rgb*.055;
      }
    `)
  }
  const mesh=new T.Mesh(mergeGeometries(parts),material)
  mesh.name='Terrace buttresses and fallen trunk'
  mesh.castShadow=mesh.receiveShadow=true
  group.add(mesh)
}
