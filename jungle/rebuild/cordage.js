import { layers } from './surfaceMaps.js'
import * as T from 'three'
import { applyTexture } from '../procedural.js'

// Sample a six-pitch length of three-ply hemp. Across the image lies the
// length of the rope, up the image lies one revolution of its circumference.
// The two maps share grooves, finer yarn and patches of worn fibers.
function cordMaps(){
  const w=512,h=256,tau=Math.PI*2
  const height=new Float32Array(w*h)
  const normal=new Uint8Array(4*w*h)
  const finish=new Uint8Array(4*w*h)
  const clamp=x=>Math.round(T.MathUtils.clamp(x,0,1)*255)
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const u=i/w*tau,v=j/h*tau,k=j*w+i
    const irregular=0.28*Math.sin(2*u+v)+0.085*Math.cos(9*u-2*v)
    const phase=u*6+v*3+irregular
    const valley=(0.5-0.5*Math.cos(phase))**3
    const yarn=Math.sin(6*phase-14*v+0.94*Math.sin(5*u-3*v))
    const nap=Math.cos(12*phase-27*v+1.6*yarn)
    const lint=Math.sin(51*v+33*u)*Math.sin(84*u-63*v)
    const worn=0.5+0.28*Math.sin(4*u-3*v)+0.22*Math.cos(7*v+u)
    height[k]=-4.3*valley+0.62*yarn+0.21*nap+0.36*lint
    finish[4*k]=clamp(0.79-0.54*valley+0.13*yarn+0.12*nap+0.19*lint+0.11*worn)
    finish[4*k+1]=clamp(0.56+0.26*worn+0.09*valley+0.08*lint)
    finish[4*k+2]=clamp(worn)
    finish[4*k+3]=255
  }
  const at=(x,y)=>height[((y+h)%h)*w+(x+w)%w]
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const a=0.5*(at(x-1,y)-at(x+1,y))
    const b=0.5*(at(x,y-1)-at(x,y+1))
    const scale=127/Math.hypot(a,b,1)
    normal.set([128+a*scale,128+b*scale,128+scale,255],4*(x+y*w))
  }
  const texture=bytes=>{
    const t=new T.DataTexture(bytes,w,h)
    t.wrapS=t.wrapT=T.RepeatWrapping
    t.generateMipmaps=true
    t.minFilter=T.LinearMipmapLinearFilter
    t.magFilter=T.LinearFilter
    t.anisotropy=4
    t.needsUpdate=true
    return t
  }
  return {normalMap:texture(normal),roughnessMap:texture(finish)}
}

// Six ridges per UV repeat. Sample each crown and groove in the
// silhouette, with the smaller yarn kept in the normal and finish maps.
function tube(curve,segments,r){
  if(r>.03)return new T.TubeGeometry(curve,segments,r,8)
  const rings=Math.max(segments,Math.ceil(curve.getLength()*4.5/(2.7*r)))
  return new T.TubeGeometry(curve,rings,r,12)
}
function shape(g){
  const {radius:r}=g.parameters
  if(r>.03)return
  const {position,normal,uv}=g.attributes
  const p=new T.Vector3(),n=new T.Vector3()
  for(let i=0;i<position.count;i++){
    const u=uv.getX(i)*2*Math.PI,v=uv.getY(i)*2*Math.PI
    const phase=u*6+v*3+.28*Math.sin(2*u+v)+.085*Math.cos(9*u-2*v)
    const groove=(.5-.5*Math.cos(phase))**2
    p.fromBufferAttribute(position,i).addScaledVector(n.fromBufferAttribute(normal,i),r*(.028-.115*groove))
    position.setXYZ(i,p.x,p.y,p.z)
  }
}

export const cordProfile={tube,shape}

export function hempMaterial(){
  const material=new T.MeshStandardMaterial({color:0xc2aa89,...cordMaps(),normalScale:new T.Vector2(.86,.86)})
  applyTexture(material,'crossingHemp',`
    vec3 cord=texelRoughness.rgb;
    vec4 yarnTile=texture(hempScan,vec2(meshUV.x,meshUV.y*0.47+meshUV.x*0.43));
    diffuseColor.rgb*=vec3(0.51)+yarnTile.rgb*vec3(1.15,1.82,2.77);
    roughnessFactor+=0.24*(0.5-yarnTile.a);
    float rub=texture(noiseVolume,worldPoint*3.92).r;
    float stain=texture(noiseVolume,worldPoint*0.58).r;
    float fray=smoothstep(0.58,0.87,cord.b*0.38+rub*0.62);
    diffuseColor.rgb*=cord.r*(0.62+0.72*stain+0.29*rub);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.61,0.50,0.34),fray*0.51);
    // Resolve the three plies through broad rounded shoulders. Fade the
    // modulation before a turn becomes narrower than two screen pixels.
    float turn=6.*meshUV.x+3.*meshUV.y;
    float shoulder=cos(6.283185*turn)*(1.-smoothstep(.14,.49,fwidth(turn)));
    diffuseColor.rgb*=vec3(1.17,1.12,1.08)*(.98+(.12+.21*rub)*shoulder);
    diffuseColor.rgb+=vec3(.024,.017,.009)*max(0.,1.-cord.r);
    roughnessFactor=clamp(roughnessFactor+0.11*fray-0.09*(1.0-stain)-.18*cord.r,0.63,0.96);
    // Occlusion within the wraps increases toward the timber.
    float post=length(abs(worldPoint.xz)-vec2(6.,.71));
    diffuseColor.rgb*=mix(.53,1.,smoothstep(.112,.158,post));
  `,'uniform sampler2D hempScan;',{hempScan:{value:layers.hemp}})
  return material
}
