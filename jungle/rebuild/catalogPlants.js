import {palmWind} from './wind.js'
import {createModel} from '@jungle/three-assets'
import {applyTexture} from '../procedural.js'

// Build alternating swollen collars and recessed leaf scars on the planted
// shaft. Palm UVs run from root to crown in ~1.26 m repeats. The merged
// sheath and root geometry lies outside the middle of the stem.
function palmScars(part,height,bend){
  const g=part.geometry,{position:p,uv}=g.attributes
  const repeats=Math.max(1,Math.round(height/1.26))
  const rings=Math.round(height*5)
  let changed=false
  for(let i=0;i<p.count;i++){
    const t=uv.getY(i)/repeats
    if(t<.12||t>.94||Math.abs(p.getY(i)-height*t)>.019)continue
    const x=p.getX(i)-bend*t*t,z=p.getZ(i)
    const r=Math.hypot(x,z)
    if(r<.12||r>.27)continue
    const row=Math.round(t*rings*3)
    const level=Math.round((row-2)/3)
    const angle=Math.atan2(x,z)
    const edge=(row+1)%3
    const arc=.033*Math.sin(angle+level*1.17)+.012*Math.cos(3*angle-level)
      +.009*Math.sin(level*8.1)
    const dy=(edge===0?.031:edge===2?-.011:0)+arc*.82
    const dr=(edge===0?-.005:edge===1?-.003:0)+.002*Math.cos(8*angle+level)
    p.setXYZ(i,p.getX(i)+dr*x/r,p.getY(i)+dy,z+dr*z/r)
    changed=true
  }
  if(!changed)return
  g.computeVertexNormals()
  g.computeBoundingSphere()
  applyTexture(part.material,'palm-scars',`
    float t=meshUV.y/${repeats.toFixed(1)};
    float mask=smoothstep(.12,.2,t)*(1.-smoothstep(.88,.94,t));
    float ring=t*${rings.toFixed(1)}+.33333;
    float weather=texture(noiseVolume,worldPoint*vec3(.94,.56,.94)).r;
    float cycle=fract(ring+.037*sin(37.7*meshUV.x+ring)+.15*(weather-.5));
    float fibres=texture(noiseVolume,worldPoint*vec3(8.7,.74,8.7)).r;
    float pit=texture(noiseVolume,worldPoint*4.2).r;
    float notch=smoothstep(.015,.09,cycle)*(1.-smoothstep(.17,.48,cycle));
    float lip=smoothstep(.67,.96,cycle);
    float split=smoothstep(.69,.78,fibres+.18*(pit-.5));
    float remnant=smoothstep(.23,.72,weather+.31*(pit-.5));
    float exposure=.72+.52*pit+.19*weather-.58*notch*remnant-.38*split+.24*lip*remnant;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.235,.191,.144),.44*mask);
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*exposure*vec3(1.13,1.04,.91),mask);
    float damp=(1.-smoothstep(.19,.41,t+.12*(weather-.5)))*mask;
    diffuseColor.rgb*=mix(vec3(1.),vec3(.55,.70,.48),damp);
    float relief=mask*(.0016*fibres-.001*split-.0015*notch*remnant);
    vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition);
    vec3 u=cross(b,normal),v=cross(normal,a);
    float det=dot(a,u);
    normal=normalize(normal-sign(det)*(u*dFdx(relief)+v*dFdy(relief))/max(abs(det),.000001));
  `)
  part.material.customProgramCacheKey=()=> 'palm-scars-'+rings
}

// Fixed specimen seeds, independent of planting order and forest density.
const specimens=[
  ['east-litter',7.23,.32,0,'litter',{seed:371,radius:.35,count:19}],
  ['east-runners',6.56,.54,1.74,'groundRoot',{seed:137,length:1.04,arch:.065,forks:5}],
  ['east-cushion',6.79,.61,0,'moss',{seed:617,radius:.19,pads:7}],
  ['east-bloom',6.18,1.30,1.38,'heliconia',{seed:217,length:0.55,count:7,blooms:5}],
  ['east-fronds',6.19,-1.12,0.67,'fern',{seed:5561,length:0.62,count:15,fiddleheads:4}],
  ['west-rosette',-6.10,1.28,1.2,'nest',{seed:912,length:0.55,count:17,ripple:1.35}],
  ['west-bloom',-6.12,-1.35,-1.91,'heliconia',{seed:361,length:0.60,arch:0.33,flowers:8,blooms:3}]
]

export function catalogPlants(detail,trails){
  for(const [name,x,z,yaw,id,options] of specimens){
    const trail=trails.get(Math.sign(x))
    const plant=createModel(id,options)
    plant.name=name
    plant.position.copy(trail.ground(x,z))
    if(id==='groundRoot'||id==='moss'||id==='litter'){
      // Drape the contact surface over the same bank samples used by the trail.
      for(const {geometry} of plant.children){
        const p=geometry.attributes.position
        for(let i=0;i<p.count;i++){
          const dx=Math.cos(yaw)*p.getX(i)+Math.sin(yaw)*p.getZ(i)
          const dz=Math.cos(yaw)*p.getZ(i)-Math.sin(yaw)*p.getX(i)
          const dy=trail.ground(x+dx,z+dz).y-plant.position.y
          p.setY(i,p.getY(i)+dy)
        }
        geometry.computeVertexNormals()
        geometry.computeBoundingSphere()
      }
      plant.position.y-=id==='litter'?.001:.006
    }else plant.position.y-=.015
    plant.rotation.y=yaw
    trail.stamp(x,z,0.16,0.15,yaw,0.76)
    // Keep baked PBR inputs and use Jungle's world coordinates and bounce.
    for(const {material} of plant.children){
      if(material.alphaTest)applyTexture(material,'catalog-blade','')
    }
    detail.add(plant)
  }
}

// Subdivide only the elevated green pinnae above the landing. The
// three original spans form a cubic control polygon for each edge.
// Keep the original root pair and the indexed rachis intact.
function archLeaflets(g,seed){
  const {position:p,uv,color}=g.attributes
  const xyz=Array.from(p.array),coords=Array.from(uv.array),rgb=Array.from(color.array)
  const indices=[],steps=9
  for(let f=0;f<g.index.count;){
    const i=g.index.getX(f)
    // A pinna begins at v=0 and ends at v=1 after three strips.
    // The dry leaves use five, and the rachis spans the full frond.
    if(uv.getY(i)!==0||uv.getY(i+6)!==1||p.getY(i)<7.3){
      for(let j=0;j<6;j++)indices.push(g.index.getX(f++))
      continue
    }
    const phase=i*1.713+seed
    const stretch=.16+.096*Math.sin(phase)
    const length=Math.hypot(p.getX(i+6)-p.getX(i),p.getY(i+6)-p.getY(i),p.getZ(i+6)-p.getZ(i))
    const lift=length*(.11+.056*Math.cos(phase))
    const sweep=.088*Math.sin(phase*1.34)
    let prev=i
    for(let row=1;row<=steps;row++){
      const t=row/steps,h=1-t,arc=4*t*h
      const next=row%3?xyz.length/3:i+2*row/3
      for(let side=0;side<2;side++){
        const j=i+side
        const bezier=k=>{
          const a=3*j+k,d=p.array
          return h**3*d[a]+3*h*h*t*d[a+6]+3*h*t*t*d[a+12]+t**3*d[a+18]
        }
        const x=bezier(0)-p.getX(j),z=bezier(2)-p.getZ(j)
        const scale=1+stretch*t
        const pos=[
          p.getX(j)+x*scale-z*sweep*arc,
          p.getY(j)+(bezier(1)-p.getY(j))*scale+lift*arc,
          p.getZ(j)+z*scale+x*sweep*arc
        ]
        for(let k=0;k<3;k++){
          xyz[3*(next+side)+k]=pos[k]
          rgb[3*(next+side)+k]=color.array[3*j+k]
        }
        coords[2*(next+side)]=side
        coords[2*(next+side)+1]=t
      }
      indices.push(prev,next,prev+1,prev+1,next,next+1)
      prev=next
    }
    f+=18
  }
  g.setIndex(indices)
  g.setAttribute('position',new p.constructor(new Float32Array(xyz),3))
  g.setAttribute('uv',new uv.constructor(new Float32Array(coords),2))
  g.setAttribute('color',new color.constructor(new Float32Array(rgb),3))
  g.deleteAttribute('normal')
  g.computeVertexNormals()
  g.computeBoundingSphere()
}

// Retain the original rooting points and independent seeds. No visible
// specimen depends on draw order or consumes the forest's random stream.
export function catalogPalm(group,x,y,z,height,length,count,bend,seed){
  const palm=createModel('palm',{seed,height,length,count,bend,coconuts:0,
    fibres:0.54,spread:1.04,dry:0.86,color:'#56762f'})
  palm.name='Palm '+seed
  palm.position.set(x,y,z)
  for(const part of palm.children){
    // Curve the buried foot away from the crown on the sloping rock.
    if(seed===181){
      const p=part.geometry.attributes.position
      for(let j=0;j<p.count;j++){
        const f=Math.max(0,1-p.getY(j)/3.2)
        // The boulder cuts the shaft 2.9 m above the buried anchor.
        // Widen the exposed foot around its bent axis, fading into the
        // undisturbed stem above the contact.
        const h=p.getY(j),x=p.getX(j)-bend*(h/height)**2,z=p.getZ(j)
        const flare=.36*Math.exp(-(((h-2.83)/.39)**2))*(1+.17*Math.sin(7*Math.atan2(x,z)))
        p.setX(j,p.getX(j)+flare*x)
        p.setZ(j,z*(1+flare)+.44*f*f)
      }
      part.geometry.computeVertexNormals()
    }
    if(!part.material.alphaTest){
      if(seed>=181&&seed<=183)palmScars(part,height,bend)
      continue
    }
    if(seed===181)archLeaflets(part.geometry,seed)
    applyTexture(part.material,'catalog-palm','')
    palmWind(part,bend)
  }
  group.add(palm)
}
