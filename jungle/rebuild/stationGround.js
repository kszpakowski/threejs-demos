import * as T from 'three'
import {pathY,pathZ} from './layout.js'
import {origin,yaw} from './stationLayout.js'

const smooth=T.MathUtils.smoothstep
const bend=x=>pathZ(x-5.99,1)
export const trailZ=x=>T.MathUtils.lerp(bend(x),14.8+0.32*(x-32),smooth(x,23,31))
const grade=x=>T.MathUtils.lerp(pathY(x-5.99),origin.y,smooth(x,23,28.5))
export function elevation(x,z){
  const side=Math.abs(z-trailZ(x))
  const width=1.14+5.9*smooth(x,23,26.4)
  const margin=Math.min(Math.max(side-width,x-39),Math.hypot(x-27.5,z-19.5)-4.5)
  const rough=Math.sin(x*1.83+z)+0.62*Math.cos(2.7*z-x)+0.34*Math.sin(6*x+4*z)
  const run=x+0.46*T.MathUtils.clamp(z-trailZ(x),-2,2)*smooth(x,23,24.3)*(1-smooth(x,26,28))
  return grade(run)+0.014*rough+smooth(margin,-0.5,2.4)*(0.29+0.26*rough)
    +Math.min(5,Math.max(0,margin-1.3)*0.46)
}

// Lower the old horizon only where the new terrain covers it.
export function underClearing(x,y,z){
  const blend=smooth(x,20.8,22.94)*(1-smooth(Math.abs(z-trailZ(x)),12,15))
  return Math.min(y,T.MathUtils.lerp(y,elevation(x,z)-1.4,blend))
}
export function stationGround(group,{edge,earth}){
  const rows=144
  const geo=new T.PlaneGeometry(1,1,88,rows)
  const {position:p,uv}=geo.attributes
  for(let j=0;j<=rows;j++)for(let i=0;i<89;i++){
    const t=j/rows,u=(i-44)/44
    const a=edge[i],x=a.x+t*24
    const z=trailZ(x)+u*(9.24+7*smooth(t,0,0.44))
    const y=elevation(x,z)+(a.y-elevation(a.x,a.z))*(1-smooth(t,0,0.049))
    const k=j*89+i
    if(!j)p.setXYZ(k,a.x,a.y,a.z)
    else p.setXYZ(k,x,y,z)
    uv.setXY(k,0.5+(z-trailZ(x))/18.48,t)
  }
  const index=geo.index.array
  for(let k=0;k<index.length;k+=3){
    const a=index[k]
    index[k]=index[k+1]
    index[k+1]=a
  }
  geo.computeVertexNormals()
  // Approximate sky occlusion below the raised floor in facade coordinates.
  // Keep the upstream trail material and its contact map unchanged.
  const soil=earth.clone(),compileSoil=earth.onBeforeCompile
  soil.customProgramCacheKey=()=> 'station-soil'
  soil.onBeforeCompile=shader=>{
    compileSoil(shader)
    shader.uniforms.stationOrigin={value:origin}
    shader.uniforms.stationBasis={value:new T.Vector2(Math.cos(yaw),Math.sin(yaw))}
    shader.fragmentShader='uniform vec3 stationOrigin; uniform vec2 stationBasis;\n'+
      shader.fragmentShader.replace('#include <aomap_fragment>',`
        #include <aomap_fragment>
        vec2 delta=(worldPoint-stationOrigin).xz;
        vec2 stationXZ=mat2(stationBasis, -stationBasis.y, stationBasis.x)*delta;
        float edgeDist=max(abs(stationXZ.x)-3.5,abs(stationXZ.y+1.76)-3.24);
        float stairDist=max(abs(stationXZ.x-.24)-1.04,abs(stationXZ.y-1.94)-.5);
        float floorVisibility=smoothstep(-.47,.38,min(edgeDist,stairDist));
        reflectedLight.indirectDiffuse*=mix(.12,1.,floorVisibility);
        reflectedLight.indirectSpecular*=floorVisibility;
      `)
  }
  const mesh=new T.Mesh(geo,soil)
  mesh.name='East trail and station clearing'
  group.add(mesh)
  return mesh
}
