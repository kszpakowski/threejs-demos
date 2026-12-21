import { layers } from './surfaceMaps.js'
import * as T from 'three'

// Cache the three leaf profiles. The green channel is coverage for the
// standard material, shadow pass and AO pass. R/B/A carry veins, tissue
// thickness and chlorophyll variation, including the space outside the cutout.
const profiles=new Map()
function profile(kind){
  if(profiles.has(kind))return profiles.get(kind)
  const fern=kind==='fern',heart=kind==='heart'
  const w=256,h=512
  const tissue=new Uint8Array(w*h*4),normals=new Uint8Array(w*h*4)
  const height=new Float32Array(w*h)
  const clamp=T.MathUtils.clamp
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const t=(j+0.5)/h,u=(i+0.5)*2/w-1,x=Math.abs(u),side=Math.sign(u)
    const p=j*w+i
    const rachis=(fern?0.035:0.018)*(1-0.58*t)/Math.max(0.23,Math.sin(t*Math.PI)**0.65)
    const center=Math.exp(-(x*x)/(rachis*rachis))
    const offset=fern?0.046*x+0.034*x*x:0.088*x+0.034*x*x
    const phase=(t-offset)*(fern?14:heart?7:10)+side*0.17+0.044*Math.sin(33*t+side)
    const row=Math.round(phase)
    const delta=phase-row
    const limit=0.943+0.042*Math.sin(row*13.4+side)+0.014*Math.sin(t*253+side)
    const spread=(0.42+0.053*Math.sin(row*9.5+side))*Math.sqrt(Math.max(0,1-(x/limit)**2))
    const half=spread*(1-0.34*x)+0.028*Math.sin(x*63+row)
    const cut=0.72+0.19*Math.sin(13.71*row+side)
    const inside=fern?row>1&&Math.abs(delta)<half:
      Math.abs(delta)>(x-cut)*(heart?0.12:0.31)
    const hole=(row+side)%7===0&&((x-0.64)/0.046)**2+((delta+0.14)/0.076)**2<1
    const covered=x<rachis||x<limit&&inside&&!hole
    const ridge=Math.exp(-delta*delta*330)*(1-0.7*x)
    const ribs=0.5+0.5*Math.cos(52*x-11*Math.abs(delta)+3*t)
    const fine=Math.sin(232*x+28*delta)*Math.sin(117*t-13*x)
    const vein=Math.min(1,center+0.64*ridge+0.15*ribs**4)
    const edge=fern?clamp(Math.abs(delta)/Math.max(half,0.12),0,1):x
    const cells=Math.sin(17*x+63*t)*Math.sin(28*x-21*t)
    height[p]=2.05*center+1.12*ridge+0.22*ribs+0.13*fine-1.6*edge*edge+0.42*cells
    tissue[4*p]=Math.round(255*vein)
    // Give narrow leaflet margins a fractional coverage ramp before
    // building mip levels. Keep the central stem and insect holes crisp.
    const fade=fern&&x>=rachis?clamp((half-Math.abs(delta))*24,0,1):1
    tissue[4*p+1]=covered?Math.round(255*fade):0
    tissue[4*p+2]=clamp(104+132*vein-56*edge+31*cells,0,255)
    tissue[4*p+3]=clamp(132+23*cells+12*fine+33*ribs-48*edge,0,255)
  }
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const p=j*w+i
    const dx=height[p-(i>0?1:0)]-height[p+(i<w-1?1:0)]
    const dy=height[p-(j>0?w:0)]-height[p+(j<h-1?w:0)]
    const scale=127/Math.hypot(dx,dy,2)
    normals[4*p]=Math.round(128+dx*scale)
    normals[4*p+1]=Math.round(128+dy*scale)
    normals[4*p+2]=Math.round(128+2*scale)
    normals[4*p+3]=255
  }
  function map(pixels){
    const texture=new T.DataTexture(pixels,w,h)
    texture.generateMipmaps=true
    texture.magFilter=T.LinearFilter
    texture.minFilter=T.LinearMipmapLinearFilter
    texture.anisotropy=4
    texture.needsUpdate=true
    return texture
  }
  const result={mask:map(tissue),normal:map(normals)}
  profiles.set(kind,result)
  return result
}

// Assign the same silhouette to color, shadow and AO before registration.
export function cutoutLeaf(mesh,kind){
  mesh.geometry.userData.profile=kind
  const m=mesh.material
  m.alphaMap=profile(kind).mask
  m.alphaTest=kind==='fern'?0.39:0.45
  m.alphaToCoverage=true
}

// Use a smooth, cupped heart blade for the short vines around the cave.
export function heartBlade(){
  const g=new T.PlaneGeometry(1,1,6,9)
  const {position,uv}=g.attributes
  for(let i=0;i<position.count;i++){
    const t=uv.getY(i),u=uv.getX(i)*2-1
    const x=u*Math.sin(t*Math.PI)**0.74*(0.47-0.31*t)
    position.setXYZ(i,x,0.25*t-0.39*t*t+Math.abs(x)*0.28+0.045*x*Math.sin(19*t),
      t-Math.abs(x)*(0.86-t))
  }
  g.computeVertexNormals()
  return g
}

// Fern and broad-blade cards taper in geometry. Palm pinnae are already
// modeled separately, so only their optical properties need a texture.
export function leafMaterial(mesh){
  const m=mesh.material
  const fern=mesh.geometry.parameters?.widthSegments===2
  const kind=mesh.geometry.userData.profile??(fern?'fern':'broad')
  const {mask,normal}=profile(kind)
  if(m.alphaMap)cutoutLeaf(mesh,kind)
  m.normalMap=normal
  m.normalScale.setScalar(fern?0.66:0.51)
  const compile=m.onBeforeCompile,key=m.customProgramCacheKey()
  m.customProgramCacheKey=()=>key+':tissue'
  m.onBeforeCompile=function(shader,renderer){
    // Reserve the surface slot before invoking the existing wind and bounce
    // hooks. This avoids stacking the generic leaf relief on the normal map.
    shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>','/* leaf surface */')
    compile.call(this,shader,renderer)
    shader.uniforms.bladeScan={value:layers.blade}
    shader.uniforms.leafTissue={value:mask}
    shader.fragmentShader='uniform sampler2D leafTissue,bladeScan;\n'+shader.fragmentShader
      .replace('/* leaf surface */',`
        vec4 tissue=texture2D(leafTissue,meshUV);
        if(useTextures){
          #include <normal_fragment_maps>
          vec4 bladeTile=texture(bladeScan,meshUV);
          diffuseColor.rgb*=vec3(0.67)+bladeTile.rgb*vec3(4.1,2.3,1.55);
          float wax=texture(noiseVolume,worldPoint*0.56).r;
          float stain=texture(noiseVolume,worldPoint*1.72).r;
          float damage=smoothstep(0.63,0.84,stain+0.22*(0.5-tissue.a));
          float edge=1.0-smoothstep(0.1,0.44,tissue.b);
          diffuseColor.rgb*=mix(vec3(0.57,0.85,0.94),vec3(1.11,1.08,0.72),wax);
          diffuseColor.rgb*=0.35+0.39*meshUV.y+0.69*tissue.a+0.22*stain;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.096,0.052,0.012),damage*0.62);
          diffuseColor.rgb+=vec3(0.045,0.055,0.011)*tissue.r+vec3(0.012,0.009,0.002)*edge;
          roughnessFactor=clamp(0.34+0.27*(0.5-bladeTile.a)+0.19*tissue.b+0.13*wax+0.18*damage,0.32,0.88);
          totalEmissiveRadiance=diffuseColor.rgb*(0.015+0.032*meshUV.y);
        }
      `)
      // Reuse the shadowed directional light and existing scatter switch.
      .replace(/float thickness = [^;]*;/,'float thickness = mix(1.66,0.23,tissue.b);')
  }
}
