import {lighting} from '../bounceLight.js'
import * as T from 'three'

// Slice only rocks at the rest level. Rasterize the distance to the resulting
// polylines, including overhangs where a top-down height map misses the shore.
export function shoreMap(group){
  const n=640,scale=n/20,reach=0.8*scale
  const pixels=new Uint8Array(n*n).fill(255)
  function raster(a,b){
    const x=(a.x+10)*scale-0.5,z=(a.z+9)*scale-0.5
    const u=(b.x-a.x)*scale,v=(b.z-a.z)*scale
    const inv=1/Math.max(1e-8,u*u+v*v)
    const right=Math.min(n-1,x+Math.max(0,u)+reach)
    const bottom=Math.min(n-1,z+Math.max(0,v)+reach)
    const left=Math.max(0,Math.ceil(x+Math.min(0,u)-reach))
    for(let j=Math.max(0,Math.ceil(z+Math.min(0,v)-reach));j<=bottom;j++){
      for(let i=left;i<=right;i++){
        const t=Math.max(0,Math.min(1,((i-x)*u+(j-z)*v)*inv))
        const dist=Math.sqrt((i-x-u*t)**2+(j-z-v*t)**2)
        const k=i+j*n
        if(dist*255<pixels[k]*reach)pixels[k]=Math.round(dist*255/reach)
      }
    }
  }
  group.updateMatrixWorld(true)
  const matrix=new T.Matrix4(),bounds=new T.Box3()
  const corners=[new T.Vector3(),new T.Vector3(),new T.Vector3()]
  const hits=[new T.Vector3(),new T.Vector3()]
  group.traverse(mesh=>{
    if(!mesh.isMesh||mesh.material.customProgramCacheKey()!=='rock')return
    const g=mesh.geometry,p=g.attributes.position
    if(!g.boundingBox)g.computeBoundingBox()
    for(let k=0;k<(mesh.isInstancedMesh?mesh.count:1);k++){
      if(mesh.isInstancedMesh){
        mesh.getMatrixAt(k,matrix)
        matrix.premultiply(mesh.matrixWorld)
      }else matrix.copy(mesh.matrixWorld)
      bounds.copy(g.boundingBox).applyMatrix4(matrix)
      if(bounds.min.y>0||bounds.max.y<0||bounds.min.z>11||bounds.max.z< -9)continue
      for(let i=0;i<(g.index?.count??p.count);i+=3){
        for(let j=0;j<3;j++)corners[j].fromBufferAttribute(p,g.index?g.index.getX(i+j):i+j).applyMatrix4(matrix)
        let count=0
        for(let j=0;j<3;j++){
          const a=corners[j],b=corners[(j+1)%3]
          if((a.y>0)!==(b.y>0))hits[count++].lerpVectors(a,b,a.y/(a.y-b.y))
        }
        if(count===2)raster(hits[0],hits[1])
      }
    }
  })
  const map=new T.DataTexture(pixels,n,n,T.RedFormat)
  map.magFilter=map.minFilter=T.LinearFilter
  map.needsUpdate=true
  return map
}

export const waves=`
  uniform sampler2D shore;
  uniform vec2 impactPoint,sideImpact;
  uniform float waterTime;
  float toRock(vec2 p){
    vec2 uv=(p+vec2(10.,9.))/20.;
    float d=texture2D(shore,uv).r;
    return 0.8*mix(d,1.,smoothstep(0.47,0.5,max(abs(uv.x-0.5),abs(uv.y-0.5))));
  }
  float poolHeight(vec2 p){
    float t=waterTime;
    float d=toRock(p);
    float hit=length(p-impactPoint),side=length(p-sideImpact);
    float chop=sin(4.7*p.x+2.9*p.y-3.5*t)+0.6*sin(8.7*p.y-3.1*p.x-4.8*t);
    // The sheltered inlet receives short, weak reflected wavelets.
    // Vary their phase along shore instead of tracing parallel contours.
    float cove=(1.-smoothstep(-2.8,-.4,p.x))*smoothstep(-8.,-4.,p.y)*(1.-smoothstep(1.,4.,p.y));
    float crossWind=sin(dot(p,vec2(12.4,-7.3))+2.1*t+.74*chop);
    float shoreWave=sin(d*19.-5.6*t+.93*chop+cove*crossWind)*(1.-smoothstep(0.,.66,d));
    shoreWave*=mix(1.,.048+.036*crossWind,cove);
    float crossSwell=sin(5.2*p.y+1.5*p.x-2.6*t+0.47*chop);
    float broken=sin(p.x*7.7+2.6*p.y+.83*chop-1.6*t);
    float waves=sin(hit*12.-8.*t+0.79*chop+0.45*crossSwell+.86*broken)*exp(-0.91*hit);
    waves*=.74+.24*broken;
    waves+=.64*sin(14.*side-8.6*t+.65*crossSwell-.32*chop)*exp(-1.16*side);
    float shelter=smoothstep(2.2,7.,p.y);
    float eddies=sin(dot(p,vec2(8.7,5.2))+.94*crossSwell-2.8*t);
    float breeze=mix(.006*chop+.005*crossSwell,.0022*chop+.0019*eddies,shelter);
    return breeze+mix(.021,.007,shelter)*shoreWave+0.053*waves+mix(.025,.0014,cove)*(1.-.78*shelter)*exp(-d*25.);
  }
`

export {waterGrid} from '@jungle/three-assets/riverWater'

export function displace(material,uniforms){
  const compile=material.onBeforeCompile,key=material.customProgramCacheKey()
  material.customProgramCacheKey=()=>key+':waves'
  material.onBeforeCompile=function(shader,renderer){
    compile.call(this,shader,renderer)
    Object.assign(shader.uniforms,uniforms)
    shader.vertexShader=waves+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      transformed.y+=poolHeight(position.xz);
    `)
  }
}

// Short-lived surface flecks follow the same vertical displacement as the pool.
// Sample close to the zero contour so bubbles gather in the lee of exposed stone.
export function foamParticles(group,uniforms){
  const {data,width}=uniforms.shore.value.image
  const seeds=[]
  let state=81239
  const rand=()=> (state=state*16807%2147483647)/2147483647
  for(let i=0;i<data.length;i++){
    if(data[i]<7||data[i]>46)continue
    const x=(i%width+0.5)*20/width-10,z=(Math.floor(i/width)+0.5)*20/width-9
    if(z< -3 || z>5 || Math.abs(x)>7 || rand()>(x>0?0.082:0.027))continue
    seeds.push(x,rand(),z)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(seeds,3))
  const viewport=new T.Vector4()
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{skyTint:lighting.skyTint,...uniforms,port:{value:viewport}},
    vertexShader:waves+`
      uniform vec4 port;
      varying float strength;
      void main(){
        float phase=position.y;
        float age=fract(waterTime/(1.14+phase)+phase*51.);
        vec2 p=position.xz+age*vec2(-0.15,0.07)+0.045*vec2(sin(phase*70.+age*6.),cos(age*5.));
        vec4 mv=modelViewMatrix*vec4(p.x,poolHeight(p)+0.014,p.y,1.);
        gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp((0.011+phase*0.021)*port.w*projectionMatrix[1][1]/(-2.*mv.z),1.,7.);
        strength=sin(age*3.14159)*mix(0.44,0.84,smoothstep(-1.,2.,p.x));
      }`,
    fragmentShader:`
      uniform vec3 skyTint;
      varying float strength;
      void main(){
        float r=length(gl_PointCoord-0.5);
        gl_FragColor=vec4(skyTint*vec3(0.79,0.92,0.88),strength*(1.-smoothstep(0.19,0.49,r)));
        #include <colorspace_fragment>
      }`
  })
  const bubbles=new T.Points(geo,material)
  bubbles.onBeforeRender=renderer=>renderer.getCurrentViewport(viewport)
  bubbles.renderOrder=3
  group.add(bubbles)
}
