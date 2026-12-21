import {seamZ} from './passage.js'
import { carveVault } from './vaultRelief.js'
import { cavePlants } from './cavePlants.js'
import { limestone,shallows } from './limestone.js'
import * as T from 'three'
import { ImprovedNoise } from 'three/addons/math/ImprovedNoise.js'
import { textureRock } from '../rockTexture.js'

// Surveyed in frame 01. The first fold is visible, the bend beyond it is inferred.
const lip=[
  [-6.25,-1.1,-2.14],[-5.94,0.27,-2.16],[-5.68,0.86,-2.61],
  [-5.64,1.36,-2.87],[-5.19,1.86,-3.04],[-4.92,2.42,-3.12],
  [-4.6,2.31,-3.34],[-4.39,2.18,-3.42],[-4.16,2.66,-3.62],
  [-3.88,2.77,-3.8],[-3.64,2.91,-4.05],[-3.21,2.79,-3.95],
  [-2.96,2.63,-3.98],[-2.58,2.25,-3.75],[-2.32,2.05,-3.53],
  [-1.89,2.14,-3.66],[-1.53,1.85,-3.44],[-1.29,1.42,-3.12],
  [-1.14,0.97,-3.14],[-1.53,0.44,-3.1],[-1.13,-1.1,-2.84]
]
// Radial width, vertical scale, depth, lateral offset, vertical offset.
const sections=[
  [2.67,2.66,-3,0,0],[2.12,2.08,-0.34,0,0],[1.56,1.61,0.42,0,0],
  [1.22,1.26,0.29,0,0],[1,1,0,0,0],[1.04,1.08,-0.75,0,0],
  [0.90,0.89,-1.42,-0.24,-0.1],[0.86,0.8,-1.9,-0.37,-0.18],
  [0.96,0.93,-2.91,-0.45,-0.04],[0.94,0.87,-3.8,-0.6,-0.24],
  [0.88,0.74,-5.22,-0.96,-0.26],[1,0.86,-6.8,-1.35,0],
  [0.91,0.77,-9,-2.08,-0.22],[0.66,0.56,-11,-3.1,-0.28],
  [0.51,0.36,-13,-4.1,-1.48]
]
const interpolate=(rows,t)=>{
  const i=Math.min(Math.floor(t),rows.length-2)
  return rows[i].map((v,k)=>T.MathUtils.lerp(v,rows[i+1][k],t-i))
}

// Planting rays hit the same displaced triangles as the renderer. Split the
// index grid into temporary tiles to reject distant parts of the vault with
// a single box test. Only the continuous shell is submitted to the GPU.
function plantingTiles(shell,material){
  const {widthSegments:w,heightSegments:h}=shell.parameters
  const p=shell.attributes.position,tiles=[],point=new T.Vector3()
  for(let y=0;y<h;y+=14)for(let x=0;x<w;x+=20){
    const geometry=new T.BufferGeometry()
    const bounds=new T.Box3()
    const indices=[]
    for(let j=y;j<Math.min(y+14,h);j++)for(let i=x;i<Math.min(x+20,w);i++){
      const offset=6*(j*w+i)
      for(let k=0;k<6;k++){
        const index=shell.index.getX(offset+k)
        indices.push(index)
        bounds.expandByPoint(point.fromBufferAttribute(p,index))
      }
    }
    geometry.setAttribute('position',p)
    geometry.setIndex(indices)
    geometry.boundingBox=bounds
    geometry.boundingSphere=bounds.getBoundingSphere(new T.Sphere())
    tiles.push(new T.Mesh(geometry,material))
  }
  return tiles
}

export function cave(group,banks){
  const noise=new ImprovedNoise()
  const across=240,depth=112
  const shell=new T.PlaneGeometry(1,1,across,depth)
  const pos=shell.attributes.position
  const minerals=new T.Float32BufferAttribute(new Float32Array(pos.count*3),3)
  for(let row=0;row<=depth;row++){
    const j=row*84/depth
    const [w,h,d,shift,lift]=interpolate(sections,j/6)
    for(let i=0;i<=across;i++){
      const u=i*20/across
      const [x,y,z]=interpolate(lip,u)
      const groove=noise.noise(u*2.7,j*0.042,2.68)
      const fracture=noise.noise(u*1.12,j*0.22,1.27)
      const grain=noise.noise(i*0.41,j*0.39,0.43)
      const flute=Math.pow(Math.abs(Math.cos(u*4.18+0.29*fracture)),6)
      const shoulder=T.MathUtils.smoothstep(u,1,4)*(1-T.MathUtils.smoothstep(u,7,9))
      const entrance=Math.exp(-((j-21)**2)/130)
      const right=T.MathUtils.smoothstep(u,10,14)*(1-T.MathUtils.smoothstep(u,16,19))
      // Runnels widen at the rim. Fresh deposits brighten the raised stone.
      const channel=noise.noise(u*5.7+0.71*fracture,j*0.091,1.32)
      const relief=(flute+0.63*channel)*(shoulder+0.68*right)*entrance
      const crust=Math.max(0,0.63*groove+0.63*channel+0.32*flute)
      const band=T.MathUtils.smoothstep(u,2,5)*(1-T.MathUtils.smoothstep(u,15,18))
      const frost=band*entrance*(0.09+0.94*crust)
      const mineral=0.82+frost+0.37*grain+0.21*fracture
      const k=row*(across+1)+i
      minerals.setXYZ(k,mineral*1.03,mineral,mineral*(0.82+0.33*frost))
      const ridge=0.21*groove+0.14*fracture+0.065*grain
      // Raise the notch and narrow the upper shoulders of the opening.
      const peak=0.43*Math.exp(-((u-9.7)**2)/5.8)*Math.exp(-((j-23)**2)/96)
      const side=(x+3.56)*w
      const flicker=0.29*noise.noise(u*0.51,j*0.087,0.61)
      pos.setXYZ(k,
        -3.56+side+shift+ridge*Math.sign(side)*0.43+flicker,
        y*h+lift+peak+ridge+flicker-0.135*relief-0.16*Math.max(0,groove),
        z+d+fracture*0.41+ridge+flicker+0.26*relief)
    }
  }
  shell.setAttribute('color',minerals)
  shell.computeVertexNormals()
  carveVault(shell)
  // Preserve the surveyed mouth and first bend. Open the last four metres
  // above the flooded floor, ending on a vertical cross-section at the join.
  for(let row=88;row<=depth;row++){
    const t=(row-88)/(depth-88)
    for(let i=0;i<=across;i++){
      const k=row*(across+1)+i,a=Math.PI*i/across
      const r=1.68+.12*Math.sin(a*11+row*.34)+.18*noise.noise(i*.08,t*3,2)
      const mix=T.MathUtils.smoothstep(t,0,.62)
      const center=-4.91-3.84*t
      const arch=Math.sin(a)*r*1.54-.68
      const base=(88*(across+1)+i)
      const height=pos.getY(base)
      const width=pos.getX(base)+4.91
      const startZ=pos.getZ(base)
      pos.setXYZ(k,center+T.MathUtils.lerp(width,-r*Math.cos(a),mix),
        T.MathUtils.lerp(height,arch,mix),T.MathUtils.lerp(startZ,seamZ,t))
    }
  }
  shell.computeVertexNormals()
  const material=new T.MeshStandardMaterial({color:0x948f80,side:T.DoubleSide,vertexColors:true})
  textureRock(material)
  const vault=new T.Mesh(shell,material)
  vault.name='Folded limestone vault'
  group.add(vault)
  const ledge=limestone(group,12)
  const inset=limestone(group,27)
  const drips=limestone(group,71,true)
  const plates=[
    [-4.85,2.77,-4.75,0.87,0.85,0.59,0.86],
    [-3.61,3.21,-5.51,0.97,0.52,0.66,-0.23],
    [-2.65,2.43,-5.66,1.18,0.55,0.71,-0.61],
    [-2.06,1.55,-6.14,0.86,0.65,0.92,-0.42],
    [-1.65,1.26,-4.76,0.96,0.75,0.96,-0.33],
    [-2.1,0.38,-5.84,0.51,0.73,0.82,0.57],
    [-0.86,1.01,-3.66,0.69,0.62,0.79,0.69],
    [-1.21,0.19,-3.24,0.76,0.36,0.49,0.25],
    [-0.58,0.22,-2.36,0.78,0.6,0.79,0.45],
    [-1.64,0.07,-3.73,0.68,0.22,0.58,0.12],
    [-6.38,0.23,-1.89,0.53,0.73,0.84,-0.36],
    [-6.68,0.28,-0.61,0.54,0.94,0.95,0.27],
    [-6.73,0.95,-1.29,0.6,1.27,0.99,-0.49],
    [-5.44,-0.05,-3.61,0.59,0.12,0.42,0.13],
    [-4.08,-0.036,-4.77,0.74,0.088,0.4,0.04],
    [-2.23,-0.054,-3.05,0.64,0.084,0.43,0.02],
    [-2.09,1.62,-4.42,0.74,0.32,0.58,-0.71],
    [-1.71,1.03,-4.38,0.76,0.43,0.63,-0.12],
    [-2.63,2.14,-4.35,0.72,0.32,0.5,-0.68],
    [-3.04,2.64,-4.38,0.71,0.17,0.57,-0.91]
  ]
  plates.forEach(([x,y,z,w,h,d,angle],i)=>{
    const add=i%2?ledge:inset
    add(i<7?0x605e4b:0x736947,x,y,z,w,h,d,0,i*0.47,angle)
  })
  // A second, recessed sill catches the remaining light inside the mouth.
  ledge(0x8c8672,-2.86,0.15,-5.43,0.85,0.22,0.62,0.02,-0.24,0.11)
  inset(0x797662,-4.78,0.12,-5.78,0.56,0.31,0.72,0.17,0.41,-0.16)
  // The buttress steps up from the inlet. Its top surfaces support roots.
  for(const [x,y,z,w,h,d,angle] of [
    [-1.76,0.07,-3.15,0.57,0.17,0.68,0.14],
    [-1.32,0.37,-2.61,0.49,0.44,0.72,0.36],
    [-0.88,0.72,-2.01,0.49,0.72,0.74,0.51],
    [-0.43,1.05,-1.69,0.55,0.71,0.59,0.65],
    [-0.21,1.36,-1.84,0.62,0.63,0.54,0.29]
  ])ledge(0x697044,x,y,z,w,h,d,0,0.27,angle)
  shallows.forEach(([x,z,w,d,lipHeight],i)=>{
    const h=0.11+lipHeight*0.69
    const add=i%2?ledge:inset
    add(i%3?0x897247:0x73684e,x,lipHeight-h,z,w,h,d,0,0.31*Math.sin(i),0.033*Math.cos(i))
  })
  // Erosion follows the cracks in the roof, with irregular groups and bare gaps.
  for(const [u,length,count] of [[4.7,0.32,4],[6.79,0.47,6],[9.1,0.21,3],[13.46,0.34,4],[15.2,0.44,6]]){
    for(let i=0;i<count;i++){
      const along=u+0.12*(i-count/2)
      const [x,y,z]=interpolate(lip,along)
      const h=1.38*length*(0.62+0.34*Math.sin(i*12.1+u*7))
      const w=0.075+0.094*(0.5+0.5*Math.sin(i*2.41+u))
      drips(0x736f5e,x,y+0.1,z+0.24,w,h,w*1.32,0.03,i,0.21*Math.sin(i))
    }
  }
  for(const [x,y,z,h,angle] of [
    [-5.26,2.44,-2.91,0.51,-0.29],[-4.92,2.66,-3.04,0.43,-0.22],
    [-4.56,2.52,-3.1,0.55,-0.16],[-2.81,2.55,-3.72,0.49,0.55],
    [-2.46,2.29,-3.43,0.57,0.29],[-1.93,2.26,-3.29,0.52,0.2]
  ])drips(0x807d6d,x,y,z,0.18,h,0.26,0.08,0.3,angle)
  cavePlants(group,[...banks,...plantingTiles(shell,material),ledge.finish(),inset.finish(),drips.finish()])
}

// Keep the attenuation in world space so the mirror and oblique views agree.
// In the passage even an upward-facing surface sees very little sky.
export function shelter(material,water=false){
  const compile=material.onBeforeCompile
  const key=material.customProgramCacheKey()
  material.customProgramCacheKey=()=>key+(water?':inlet':':sheltered')
  material.onBeforeCompile=function(shader,renderer){
    compile.call(this,shader,renderer)
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 site=cameraPosition-vViewPosition*mat3(viewMatrix);
      float recess=-site.z-0.46*site.y;
      float shelterWidth=1.0-smoothstep(-1.65,0.25,site.x);
      float beneath=shelterWidth*(1.0-smoothstep(3.1,5.4,site.y));
      float distanceIn=max(0.0,recess-2.47);
      ${water?'distanceIn=log(1.0+exp(recess-2.12));':''}
      float exposure=mix(1.0,0.0007+exp(-distanceIn*(0.84+0.38*smoothstep(1.0,3.8,distanceIn))),beneath);
      outgoingLight*=min(exposure,1.0);
      float caveGlow=beneath*smoothstep(4.,10.,recess)*smoothstep(-14.35,-12.1,site.z);
      outgoingLight+=caveGlow*diffuseColor.rgb*vec3(.16,.24,.21);
      ${water?'outgoingLight+=vec3(.001,.002,.0016)*caveGlow;':''}
      outgoingLight*=mix(vec3(1.0),vec3(1.05,0.99,0.73),beneath*smoothstep(0.0,3.8,recess));
      #include <opaque_fragment>
    `).replace('#include <fog_fragment>',`
      vec3 shaded=gl_FragColor.rgb;
      #include <fog_fragment>
      gl_FragColor.rgb=mix(shaded,gl_FragColor.rgb,min(exposure,1.0));
    `)
  }
}
