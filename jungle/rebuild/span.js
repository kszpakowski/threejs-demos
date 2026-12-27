import {maps} from '@jungle/three-assets/maps'
import {litterBlade} from '@jungle/three-assets/riverTerrain'
import {webLayout,dewRadii,dewColor} from '@jungle/three-assets/web'
import { cutoutLeaf } from './foliage.js'
import { suspension,suspend } from './suspension.js'
import { cordProfile,hempMaterial } from './cordage.js'
import { woodMaps } from './surfaceMaps.js'
import { applyTexture } from '../procedural.js'
import * as T from 'three'
import { batch } from '../instances.js'
import {crossing as buildBridge} from '@jungle/three-assets/bridge'

export function crossing(scene) {
  const model=suspension()
  silk(scene)
  const timber=new T.MeshStandardMaterial({...woodMaps('wood'),roughness:1,vertexColors:true})
  // Evaluate wear in the original piece's frame even after merging the draw.
  applyTexture(timber,'crossingWood',`
    float stain=texture(noiseVolume,worldPoint*0.84).r;
    float grit=texture(noiseVolume,worldPoint*4.18).r;
    float edge=smoothstep(0.066,0.096,abs(piece.x)+0.026*(grit-0.5));
    float fringe=smoothstep(0.46,0.74,abs(piece.z)+0.16*(stain-0.5));
    float postMask=piece.w;
    float mossBase=mix(fringe,1.0-smoothstep(-0.49,0.69,piece.y),postMask);
    float growth=smoothstep(0.74,0.97,0.42*mossBase+0.68*stain+0.39*(grit-0.41));
    float wear=(1.0-postMask)*edge*smoothstep(0.23,0.69,stain+0.32*grit);
    diffuseColor.rgb*=mix(1.11,0.65,postMask)*(0.72+0.58*stain-0.24*mossBase);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.47,0.37,0.25),0.29*wear);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.072,0.095,0.033)*(0.25+grit),growth*0.85);
    float lichen=smoothstep(0.68,0.79,grit+0.13*(stain-0.5));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.36,0.38,0.29),lichen*postMask*0.57);
    float crust=stain+0.45*(grit-0.5);
    float colony=postMask*step(5.5,worldPoint.x)*step(0.45,worldPoint.z);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.32,0.36,0.23),colony*smoothstep(0.63,0.73,crust)*0.48);
    float dampEnd=fringe*(1.-postMask)*smoothstep(0.57,0.7,texture(noiseVolume,worldPoint*0.23).r);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.088,0.129,0.03)*(0.48+grit),dampEnd*smoothstep(0.34,0.61,crust));
    // The thin bevel catches light above a darker recessed seam.
    float split=abs(piece.x)+0.011*(grit-0.5)+0.009*(stain-0.5);
    float gap=smoothstep(0.074,0.091,split)*(1.0-postMask);
    float cavity=texelRoughness.r;
    diffuseColor.rgb*=.79-.32*gap;
    diffuseColor.rgb*=mix(0.63,1.0,cavity);
    diffuseColor.rgb*=mix(vec3(1.0),vec3(1.06,0.94,0.76),postMask);
    // The standing turns descend by one rope diameter per revolution.
    // Approximate contact on the post behind each helix using its local phase.
    if(postMask>.5){
      vec2 radial=abs(worldPoint.xz)-vec2(6.,.71);
      float azimuth=atan(radial.x,radial.y);
      float turn=fract(azimuth/6.283185);
      float h=worldPoint.y-.018*sin(azimuth);
      float wrap=min(abs(h-5.66+.028*turn),
        min(abs(h-6.18+.038*turn),abs(h-6.142+.038*turn)));
      diffuseColor.rgb*=mix(.45,1.,smoothstep(.009,.036,wrap));
    }
    float cut=postMask*smoothstep(0.833,0.838,piece.y);
    vec2 endPoint=piece.xz+vec2(0.009,0.015)*(stain-0.34);
    float rings=sin(365.*length(endPoint)+1.2*grit);
    float checkLine=abs(endPoint.x+0.39*endPoint.y+0.006*(grit-0.5));
    float crack=(1.-smoothstep(0.001,0.003+fwidth(checkLine),checkLine))*smoothstep(-0.02,0.048,endPoint.y);
    diffuseColor.rgb+=vec3(0.12,0.1,0.067)*cut*grit;
    diffuseColor.rgb*=1.+cut*(0.14*rings-0.79*crack);
    float edgeMoss=fringe*(1.-postMask)*smoothstep(0.53,0.76,stain*0.76+grit*0.24);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.059,0.083,0.019)*(0.47+grit),0.73*edgeMoss);
    // On the crosscut, growth arcs lie in the board's width-height
    // plane. Use the undisturbed piece frame so the end stays registered.
    vec3 face=normalize(cross(dFdx(piece.xyz),dFdy(piece.xyz)));
    float endMask=(1.-postMask)*smoothstep(.53,.71,abs(piece.z))*smoothstep(.44,.94,abs(face.z));
    float heart=length(piece.xy+vec2(.048*sin(plateSeed*87.),-.093-.044*cos(plateSeed*23.))+.006*(grit-.5));
    float arc=sin(heart*(885.+145.*sin(plateSeed*31.))+stain*3.+grit*1.7)*(1.-smoothstep(.0012,.0038,fwidth(heart)));
    vec3 endTone=vec3(.126,.082,.046)*(.58+.62*stain+.16*arc+.54*grit);
    diffuseColor.rgb=mix(diffuseColor.rgb,endTone*(.54+.46*cavity),.92*endMask);
    // Fit rust and recessed shadows to both surveyed washer centres.
    vec2 delta=piece.z<0.?fastenerOffset.xy:fastenerOffset.zw;
    float radius=length(delta);
    float stainWidth=radius+.013*(grit-.5)+.008*(stain-.5);
    float rust=(1.-postMask)*(1.-smoothstep(.019,.043,stainWidth))*smoothstep(.016,.039,piece.y);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.105,.038,.013)*(.35+grit),rust*.73);
    diffuseColor.rgb*=1.-.72*rust*(1.-smoothstep(.021,.028,radius));
    float wet=(1.-postMask)*smoothstep(.41,.69,stain+.15*(grit-.5)+.1*fringe);
    diffuseColor.rgb*=mix(vec3(1.14,1.06,1.),vec3(.59,.55,.49),wet);
    roughnessFactor=clamp(roughnessFactor+0.16*grit-0.12*wear-0.15*mossBase-.34*wet,0.26,0.98);
  `, 'varying vec4 piece,fastenerOffset; varying float plateSeed;')
  const compileWood=timber.onBeforeCompile
  timber.onBeforeCompile=shader=>{
    compileWood(shader)
    shader.vertexShader='attribute vec4 timberPoint,plateOffset; varying vec4 piece,fastenerOffset; varying float plateSeed;\n'+
      shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npiece=timberPoint; fastenerOffset=plateOffset; plateSeed=plankX;')
  }
  // The scene uses the curved trail blade in the suspension's litter
  // batch. Keep the seeded plank pivots, including in the depth pass.
  let litter,heads,washers
  function attach(mesh,state,kind){
    if(kind==='plank'){
      seatDeckParts(litter,heads,washers,mesh.geometry)
      registerFittings(heads,mesh.geometry)
    }
    if(mesh.geometry.type==='PlaneGeometry'&&mesh.geometry.parameters.widthSegments===2&&
       mesh.geometry.parameters.heightSegments===2&&kind==='fitting'){
      litter=mesh
      Object.assign(mesh.material,maps('litter'),{alphaTest:.4,roughness:.87})
      for(let i=0;i<mesh.count;i++){
        const color=new T.Color()
        mesh.getColorAt(i,color)
        mesh.setColorAt(i,color.multiplyScalar(1.35+.59*Math.sin(i*3.71)))
      }
      const anchors=mesh.geometry.attributes.plankX
      const blade=litterBlade(true).scale(.5,.53,.5)
      blade.setAttribute('plankX',anchors)
      mesh.geometry.dispose()
      mesh.geometry=blade
      const matrix=new T.Matrix4()
      for(let i=0;i<mesh.count;i++){
        mesh.getMatrixAt(i,matrix)
        const e=matrix.elements
        const eddy=.5+.5*Math.sin(3.1*anchors.getX(i)+Math.sign(e[14]))
        const reach=i%3===0?.14+.85*eddy:i%5===0?.68:1
        e[14]*=reach
        e[13]-=.004
        const size=1.03+.49*eddy
        matrix.scale(new T.Vector3(size,1.08+.91*eddy,size))
        mesh.setMatrixAt(i,matrix)
      }
    }
    if(mesh.geometry.type==='TorusGeometry'||mesh.geometry.type==='CylinderGeometry'){
      const washer=mesh.geometry.type==='TorusGeometry'
      if(washer){
        washers=mesh
        const original=mesh.geometry
        // Flat bearing face, rolled outer bevel and a hole below the head.
        const section=[[.009,0],[.025,0],[.026,.0007],[.026,.0016],[.025,.0025],[.009,.0025],[.009,0]]
        mesh.geometry=new T.LatheGeometry(section.map(([x,y])=>new T.Vector2(x,y)),18)
        mesh.geometry.setAttribute('plankX',original.attributes.plankX)
        original.dispose()
      }else{
        heads=mesh
        const original=mesh.geometry
        // A six-sided head seats inside the existing 21 mm washer.
        const section=[[0,-.007],[.019,-.007],[.019,.003],[.016,.003],[.016,.006],[.014,.007],[0,.007]]
        const profile=section.map(([x,y])=>new T.Vector2(x,y))
        mesh.geometry=new T.LatheGeometry(profile,6).toNonIndexed()
        mesh.geometry.computeVertexNormals()
        mesh.geometry.setAttribute('plankX',original.attributes.plankX)
        original.dispose()
      }
      // Each washer and head share the same weather history.
      const color=new T.Color(),matrix=new T.Matrix4()
      for(let i=0;i<mesh.count;i++){
        const wear=.5+.5*Math.sin(i*42.83+Math.sin(i*3.1))
        mesh.getColorAt(i,color)
        color.lerp(new T.Color(washer?0x533d2c:0x583d2b),wear*.62)
        mesh.setColorAt(i,color.multiplyScalar(.26+.44*wear))
        mesh.getMatrixAt(i,matrix)
        const width=.86+.16*wear
        matrix.scale(new T.Vector3(width,1,width))
        mesh.setMatrixAt(i,matrix)
      }
      mesh.userData.bridgeHardware=true
      mesh.material.metalness=.44
      mesh.material.roughness=.79
    }
    suspend(mesh,state,kind)
  }
  return buildBridge(scene,{model,suspend:attach,batch,cutoutLeaf,timber,cordProfile,cables:hempMaterial()})
}

// Relative positions stay constant when the board rolls or pitches.
function registerFittings(heads,geometry){
  const pair=new Map(),matrix=new T.Matrix4()
  for(let i=0;i<heads.count;i++){
    const anchor=heads.geometry.attributes.plankX.getX(i)
    if(!pair.has(anchor))pair.set(anchor,[])
    heads.getMatrixAt(i,matrix)
    pair.get(anchor).push(matrix.elements[12],matrix.elements[14])
  }
  const {plankX,position}=geometry.attributes
  const offsets=new Float32Array(4*position.count)
  for(let i=0;i<position.count;i++){
    const bolts=pair.get(plankX.getX(i))
    if(!bolts)continue
    for(let j=0;j<4;j++)offsets[i*4+j]=(j%2?position.getZ(i):position.getX(i))-bolts[j]
  }
  geometry.setAttribute('plateOffset',new T.BufferAttribute(offsets,4))
}

// Fit the lowest point of each curled blade to its actual cambered
// board after scattering. Both use the same suspension anchor in motion.
function seatDeckParts(litter,heads,washers,timber){
  const boards=new Map(),{position,plankX,timberPoint}=timber.attributes
  for(let i=0;i<position.count;i+=3){
    if(timberPoint.getW(i))continue
    const tri=new T.Triangle().setFromAttributeAndIndices(position,i,i+1,i+2)
    if(tri.getNormal(new T.Vector3()).y<.45)continue
    const x=plankX.getX(i)
    if(!boards.has(x))boards.set(x,[])
    boards.get(x).push(tri)
  }
  const matrix=new T.Matrix4(),ray=new T.Ray(new T.Vector3(),new T.Vector3(0,-1,0)),hit=new T.Vector3()
  // Fit both pieces to the same triangle and local slope. The bottom
  // of the head enters the wood, the shoulder bears on the washer.
  const up=new T.Vector3(0,1,0),normal=new T.Vector3(),scale=new T.Vector3()
  const rotation=new T.Quaternion(),yaw=new T.Quaternion()
  for(let i=0;i<washers.count;i++){
    washers.getMatrixAt(i,matrix)
    scale.setFromMatrixScale(matrix)
    ray.origin.setFromMatrixPosition(matrix)
    ray.origin.y+=.1
    const faces=boards.get(washers.geometry.attributes.plankX.getX(i))
    const support=faces.find(({a,b,c})=>ray.intersectTriangle(a,b,c,false,hit))
    if(!support)throw Error('Missing deck support at washer '+i)
    support.getNormal(normal)
    rotation.setFromUnitVectors(up,normal).multiply(yaw.setFromAxisAngle(up,i*2.39))
    matrix.compose(hit,rotation,scale)
    washers.setMatrixAt(i,matrix)
    heads.setMatrixAt(i,matrix)
  }
  const blade=litter.geometry.attributes
  const fitting=new T.Matrix4(),bounds=new T.Box3()
  litter.geometry.computeBoundingBox()
  for(let i=0;i<litter.count;i++){
    const board=boards.get(blade.plankX.getX(i))
    litter.getMatrixAt(i,matrix)
    // Keep the entire swept blade clear of the washer, including the
    // curled edges. Shift along the board, then fit to the new camber.
    bounds.copy(litter.geometry.boundingBox).applyMatrix4(matrix)
    for(let k=0;k<washers.count;k++){
      if(washers.geometry.attributes.plankX.getX(k)!==blade.plankX.getX(i))continue
      washers.getMatrixAt(k,fitting)
      const x=fitting.elements[12],z=fitting.elements[14]
      if(x<bounds.min.x-.032||x>bounds.max.x+.032||z<bounds.min.z-.032||z>bounds.max.z+.032)continue
      const inward=z>0?z-.034-bounds.max.z:z+.034-bounds.min.z
      const outward=z>0?z+.034-bounds.min.z:z-.034-bounds.max.z
      const fits=Math.max(Math.abs(bounds.min.z+outward),Math.abs(bounds.max.z+outward))<.665
      matrix.elements[14]+=fits&&Math.abs(outward)<Math.abs(inward)?outward:inward
    }
    let gap=Infinity
    for(let j=0;j<blade.position.count;j++){
      ray.origin.fromBufferAttribute(blade.position,j).applyMatrix4(matrix)
      ray.origin.y+=.1
      for(const {a,b,c} of board){
        if(ray.intersectTriangle(a,b,c,false,hit))gap=Math.min(gap,ray.origin.y-.1-hit.y)
      }
    }
    if(Number.isFinite(gap))matrix.elements[13]+=.00025-gap
    litter.setMatrixAt(i,matrix)
  }
}

function silk(scene){
  const {lines,drops}=webLayout()
  const beads=batch(scene,new T.SphereGeometry(1,6,4),null)
  for(const {point:p,scale} of drops)beads(dewColor,p.x,p.y-.0015*scale,p.z,...dewRadii.map(r=>r*scale))
  const thread=new T.LineBasicMaterial({color:0xd9dfd6,transparent:true,opacity:0.19,depthWrite:false})
  scene.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(lines),thread))
  beads.finish().material.emissive.setHex(0x768585)
}
