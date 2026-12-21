import { addSpray } from '../spray.js'
import { textureRock } from '../rockTexture.js'
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { applyTexture } from '../procedural.js'

export const waterTime={value:0}

// Each section gives the center of the water surface and the wetted width in metres.
// The foot, lip and head of a step have independent tangents.
export const mainChannel=[
  [6.45,5.63,-9.6,1.3],[6.02,4.52,-8,1.45],[5.9,3.54,-7,0.87],
  [5.4,2.52,-6.2,1.05],[5.28,2.38,-5.7,0.99],[4.98,2.21,-5.1,0.82],
  [4.67,1.76,-4.43,0.78],[4.39,1.59,-3.96,1.08],[4.17,1.56,-3.38,1.54],
  [3.43,1.52,-2.49,1.07],[3.15,1.38,-2.13,1.05],[2.98,0.83,-1.78,1.12],
  [2.81,0.82,-1.44,1.17],[2.65,0.61,-1.1,1.12],[2.44,0.59,-0.28,1.17],[2.21,0.44,0.17,1.09],
  [2.09,-0.11,0.83,1.36]
]
export const sideChannel=[
  [4.57,1.42,-3.42,0.26],[4.54,1.57,-3.07,0.45],[4.49,1.48,-2.67,0.54],[4.48,1.31,-2.4,0.48],
  [4.34,1.06,-1.95,0.66],[4.08,1.02,-1.37,0.87],[3.86,0.87,-0.86,0.91],
  [3.66,0.49,-0.31,0.52],[3.63,0.44,0.16,0.34],[3.62,-0.08,0.9,0.47]
]
export const trickle=[
  [4.16,1.04,-1.68,0.38],[4.57,0.94,-0.94,0.26],[4.63,0.43,-0.37,0.11],
  [4.61,0.29,0.35,0.23],[4.44,-0.06,0.97,0.17]
]
export const outlets=[mainChannel,sideChannel].map(path=>{
  const [x,,z]=path.at(-1)
  return new T.Vector2(x,z)
})

export function channel(rows,index,bed){
  const curve=new T.CatmullRomCurve3(rows.map(([x,y,z])=>new T.Vector3(x,y,z)))
  const w=new T.CatmullRomCurve3(rows.map(([,,,width],i)=>new T.Vector3(width,i,0)))
  const g=new T.PlaneGeometry(1,1,bed?26:44,rows.length*13)
  const {position,uv}=g.attributes
  for(let i=0;i<position.count;i++){
    const t=1-uv.getY(i), u=uv.getX(i)-0.5
    const p=curve.getPoint(t)
    const width=w.getPoint(t).x
    const across=2*Math.abs(u)
    const a=u*(width+(bed?(index===0?0.42:0.19):0))
    const z=p.z
    p.x+=a+0.026*Math.sin(13*a+5*z)
    p.z+=a*0.19
    p.y+=0.026*Math.cos(17*a+z*2)+0.012*Math.sin(37*a-z*3)
    // Displace perpendicular to the flow so steep runs retain their relief.
    const tangent=curve.getTangent(t)
    const normal=tangent.clone().cross(new T.Vector3(1,0,0.19)).normalize()
    const bank=across**3
    // The branch starts beneath the parent surface, follows its tangent and
    // rises at the outer edge instead of running diagonally over the pool.
    const blend=index===1?T.MathUtils.smoothstep(z,-3.39,-2.75):1
    const scale=Math.min(1,width)*blend
    const twist=Math.sin(3.7*z+index)+0.4*Math.cos(8.9*z+u)
    if(bed){
      p.x+=bank*(0.14*twist+0.043*Math.sin(z*16+u*5))
      const fracture=0.075*Math.sin(13*a+4*z)*Math.cos(6*z-11*a)
      const lip=0.12*Math.sin(3.2*z+6*a)
      p.addScaledVector(normal,-0.13+fracture+bank*(lip-0.44*across**6))
      p.y-=0.24*bank
    }else{
      const lane=u+0.035*twist
      const ribs=Math.sin(19*lane+0.8*Math.sin(2.6*z))
      const ridge=0.037*ribs+0.019*Math.sin(47*lane+3*z)
      p.addScaledVector(normal,scale*(0.041+ridge-0.17*bank))
      p.x+=scale*bank*0.063*twist
    }
    position.setXYZ(i,...p.toArray())
    uv.setXY(i,u+0.5,z+index*17)
  }
  g.computeVertexNormals()
  return g
}

export function cascade(group){
  const rockMaterial=new T.MeshStandardMaterial({color:0x45473c,side:T.DoubleSide})
  textureRock(rockMaterial)
  const channels=[mainChannel,sideChannel,trickle]
  const bed=new T.Mesh(mergeGeometries(channels.map((r,i)=>channel(r,i,true))),rockMaterial)
  group.add(bed)
  const water=new T.MeshStandardMaterial({side:T.DoubleSide,transparent:true,depthWrite:false})
  water.forceSinglePass=true
  applyTexture(water,'cascade-filaments',`
    float u=meshUV.x;
    float v=meshUV.y;
    // Long filaments converge beyond each lip. Air entrainment peaks at contacts.
    float side=step(8.0,v);
    float travel=v-waterTime*mix(1.46,1.08,side);
    vec3 current=worldPoint+waterTime*vec3(0.39,0.52,-0.97);
    float broad=texture(noiseVolume,worldPoint*0.215).r;
    float turbulence=texture(noiseVolume,current*0.65).r;
    float bank=u+0.096*(broad-0.5)+0.029*(turbulence-0.5)+0.019*sin(v*4.3+u*7.0);
    float bands=texture(noiseVolume,vec3(bank*0.49,0.12*travel,0.15)).r;
    float silk=texture(noiseVolume,vec3(bank*1.72,0.26*travel,0.5)).r;
    float threads=texture(noiseVolume,vec3(bank*5.2,0.5*travel,0.87)).r;
    float edge=abs(u-0.5)*2.0;
    float density=0.36*bands+0.29*silk+0.21*threads+0.14*turbulence;
    // Match the tributaries to the parent flow without a straight cut at the first row.
    float joinFade=mix(1.,smoothstep(0.,0.59,v-(v>25.?32.32:13.58)),side);
    float boil=min(abs(worldPoint.z+1.67),abs(worldPoint.z+3.89));
    boil=min(boil,abs(worldPoint.z+1.05));
    float bubbles=1.0-smoothstep(0.01,0.34,min(worldPoint.y,boil)+0.32*(turbulence-0.5));
    float shelf=smoothstep(0.78,0.97,abs(inverseTransformDirection(normal,viewMatrix).y));
    float froth=texture(noiseVolume,current*1.6).r;
    float mist=texture(noiseVolume,current*4.35).r;
    float foam=bubbles*smoothstep(0.21,0.71,0.63*froth+0.37*mist);
    float softCore=1.0-smoothstep(0.13,0.82,edge+0.54*(broad-0.5));
    float aeration=0.25*foam-0.13*edge-0.087*side;
    float white=smoothstep(0.285,0.7,density+0.065*softCore-0.036*shelf+aeration);
    float rim=1.0-smoothstep(0.61,1.0,edge+0.48*(silk-0.5)+0.18*(mist-0.5));
    // Two rock ribs divide the upper sheet before the water reunites
    // on the shelf. Keep the gaps anchored to the bed as the foam moves.
    float upper=(1.-smoothstep(-6.48,-4.58,v))*smoothstep(-9.1,-7.3,v);
    float rib1=abs(bank-0.39-0.054*sin(v*1.9));
    float rib2=abs(bank-0.63+0.034*sin(v*3.1));
    float split=upper*(1.-smoothstep(0.012,0.079,min(rib1,rib2)));
    float filament=texture(noiseVolume,vec3(bank*9.3,travel*0.85,0.4+0.12*silk)).r;
    float lace=smoothstep(0.52,0.76,filament+0.41*(threads-0.5));
    float churn=texture(noiseVolume,vec3(bank*1.72,travel*0.86,0.61+0.29*turbulence)).r;
    float broken=smoothstep(0.26,0.65,churn+0.32*(mist-0.5));
    white=clamp(white*(0.48+0.45*broken+0.23*filament)+0.21*lace+0.15*foam,0.,1.)*(1.-0.73*split);
    // Flow-aligned microfacets break up highlights between the white streaks.
    vec3 n=normalize(cross(dFdx(-vViewPosition),dFdy(-vViewPosition)));
    normal=normalize(mix(normal,n,0.35)+mat3(viewMatrix)*vec3(threads-0.5,filament-0.5,mist-0.5)*0.46);
    float fresnel=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
    
    diffuseColor.a=joinFade*rim*(0.13+0.78*white+0.05*foam+0.12*fresnel)*(1.-0.79*split);
    diffuseColor.rgb=mix(vec3(0.18,0.22,0.24),vec3(0.59,0.65,0.71),white);
    totalEmissiveRadiance=diffuseColor.rgb*(0.068+0.06*white+0.07*foam+0.12*fresnel+0.08*lace);
    roughnessFactor=0.23+0.4*white;
  `,'uniform float waterTime;',{waterTime})
  // Small travelling ridges lift the sheet between the anchored banks.
  const compile=water.onBeforeCompile
  water.onBeforeCompile=shader=>{
    compile(shader)
    shader.vertexShader='uniform float waterTime;\n'+shader.vertexShader.replace(
      '#include <displacementmap_vertex>',`
        float crest=uv.y*8.0+sin(uv.x*9.0);
        float rate=mix(11.68,8.64,step(8.0,uv.y));
        float phase=crest-rate*waterTime;
        float folds=sin(phase)+0.43*sin(phase*1.83+uv.x*26.);
        transformed+=normal*0.016*sin(uv.x*3.14159)*folds*smoothstep(-9.40,-8.8,uv.y);
        #include <displacementmap_vertex>
      `)
  }
  const sheet=new T.Mesh(mergeGeometries(channels.map((r,i)=>channel(r,i,false))),water)
  sheet.userData.water=true
  sheet.renderOrder=2
  group.add(sheet)
  // Small-scale emitters sit just above the actual foot of each break.
  for(const i of [7,11,13]){
    const [x,y,z,width]=mainChannel[i]
    const spray=addSpray(group,{center:new T.Vector2(x,z),scale:width*0.185,count:210,opacity:0.79,dropSize:1.27,mistAlpha:0.53})
    spray.position.y+=y+0.025
    spray.material.uniforms.fallsTime={get value(){return waterTime.value+0.27*i}}
    spray.renderOrder=3
  }
  outlets.forEach((center,i)=>{
    const spray=addSpray(group,{center,scale:i?0.176:0.315,count:i?320:740,opacity:0.73,dropSize:0.91,mistAlpha:0.47})
    spray.material.uniforms.fallsTime=waterTime
    spray.renderOrder=3
  })
}
