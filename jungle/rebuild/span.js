import { frondGeometry } from '../ferns.js'
import { cutoutLeaf } from './foliage.js'
import { suspension,suspend } from './suspension.js'
import { hanger,postHitch } from './lashings.js'
import { hempMaterial } from './cordage.js'
import { woodMaps } from './surfaceMaps.js'
import { applyTexture } from '../procedural.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { batch } from '../instances.js'
import { deck } from './layout.js'


// Cut both outside corners of each terminal plank in plan view. The post
// radius at deck height is about 124 mm before its irregular bark.
function endBoard({width,half,x,offset},angle){
  const direction=Math.sign(x),shape=new T.Shape()
  const edge=6-Math.abs(x)-width*0.5*Math.cos(angle)
  const radius=0.134
  shape.moveTo(-direction*width/2,-half)
  for(const side of [-1,1]){
    const limit=Math.asin((half+side*offset-0.71)/radius)
    const start=-Math.acos(edge/radius)
    for(let i=0;i<=24;i++){
      const a=T.MathUtils.lerp(start,limit,side>0?i/24:1-i/24)
      const v=direction*(6-Math.abs(x)-radius*Math.cos(a))/Math.cos(angle)
      shape.lineTo(v,side*(0.71+radius*Math.sin(a))-offset)
    }
  }
  shape.lineTo(-direction*width/2,half)
  const g=new T.ExtrudeGeometry(shape,{depth:0.079,bevelSegments:2,bevelSize:0.002,bevelThickness:0.002})
  g.translate(0,0,-0.0395).rotateX(Math.PI/2)
  // Extrusion rotates local y into z. Depth runs from top to bottom.
  g.parameters.width=width
  return g
}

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
    diffuseColor.rgb*=1.0-0.68*gap;
    diffuseColor.rgb*=mix(0.63,1.0,cavity);
    diffuseColor.rgb*=mix(vec3(1.0),vec3(1.06,0.94,0.76),postMask);
    float cut=postMask*smoothstep(0.833,0.838,piece.y);
    vec2 endPoint=piece.xz+vec2(0.009,0.015)*(stain-0.34);
    float rings=sin(365.*length(endPoint)+1.2*grit);
    float checkLine=abs(endPoint.x+0.39*endPoint.y+0.006*(grit-0.5));
    float crack=(1.-smoothstep(0.001,0.003+fwidth(checkLine),checkLine))*smoothstep(-0.02,0.048,endPoint.y);
    diffuseColor.rgb+=vec3(0.12,0.1,0.067)*cut*grit;
    diffuseColor.rgb*=1.+cut*(0.14*rings-0.79*crack);
    float edgeMoss=fringe*(1.-postMask)*smoothstep(0.53,0.76,stain*0.76+grit*0.24);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.059,0.083,0.019)*(0.47+grit),0.73*edgeMoss);
    roughnessFactor=clamp(roughnessFactor+0.16*grit-0.12*wear-0.15*mossBase,0.32,0.98);
  `, 'varying vec4 piece;')
  const compileWood=timber.onBeforeCompile
  timber.onBeforeCompile=shader=>{
    compileWood(shader)
    shader.vertexShader='attribute vec4 timberPoint; varying vec4 piece;\n'+
      shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npiece=timberPoint;')
  }
  const parts=[]
  function wood(g,x,y,z,angle,seed,post=false) {
    const {position:p,uv}=g.attributes
    const colors=[], local=[]
    for(let i=0;i<p.count;i++){
      const u=p.getZ(i),v=p.getX(i),h=p.getY(i)
      local.push(post?v:0.092*v/(g.parameters.width*0.5),h,u,post?1:0)
      if(post){
        const bark=1+0.025*Math.sin(Math.atan2(v,u)*7+seed)+0.014*Math.cos(u*121)
        p.setXYZ(i,v*bark,h+0.055*v*Math.sin(seed*8),u*bark)
      } else if(g instanceof T.ExtrudeGeometry){
        // Keep the cuts vertical through the pitched deck.
        const height=h+camber(seed,u)
        p.setXYZ(i,v+height*Math.tan(angle),height,u)
      } else {
        const chip=Math.max(0,Math.abs(u)-0.58)*Math.max(0,Math.sin(seed*39+v*27+u))*0.115
        const notch=0.003*Math.sin(9*u+seed*81)-Math.sign(v)*chip
        p.setXYZ(i,v+notch,h+camber(seed,u),u+v*0.17*Math.sin(seed*37))
      }
      if(post && Math.abs(g.attributes.normal.getY(i))>0.9) uv.setXY(i,u*1.35+seed,v*1.35+seed)
      else if(post) uv.setXY(i,h*0.68,uv.getX(i)*0.46+seed)
      else {
        const run=0.52+0.19*Math.sin(seed*23)
        uv.setXY(i,u*run*Math.sign(Math.cos(seed*13))+seed,v*0.79+h*0.6+seed*3.1+0.017*u*Math.sin(seed*39))
      }
      const damp=post?T.MathUtils.smoothstep(h,-0.65,0.2):1-T.MathUtils.smoothstep(Math.abs(u),0.51,0.78)
      const scuff=post?0:0.19*T.MathUtils.smoothstep(Math.abs(v),0.081,0.096)
      const tone=(1.17+scuff+0.38*Math.sin(seed*48))*(0.92+0.24*damp)
      const moss=post?T.MathUtils.smoothstep(-h,0.15,0.5):0
      const warm=post?0:0.13*Math.sin(seed*24)
      colors.push(tone*(1+warm-0.63*moss),tone*(1.04-0.44*moss),tone*(1.03-warm-0.76*moss))
    }
    g.setAttribute('plankX',new T.BufferAttribute(new Float32Array(p.count).fill(x),1))
    g.setAttribute('timberPoint',new T.Float32BufferAttribute(local,4))
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    parts.push(g.rotateZ(angle).translate(x,y,z))
  }
  let seed=381
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647
  const washers=batch(scene,new T.TorusGeometry(0.021,0.005,5,10),null)
  const bolts=batch(scene,new T.CylinderGeometry(0.018,0.021,0.016,8),null)
  function camber(seed,z){
    return 0.005*Math.sin(4*z+seed*49)+0.008*z*Math.sin(seed*32)
  }
  // Vary the seams in pairs. A wider board consumes space from its neighbor.
  const seam=i=>i*0.2-6+(i===0||i===60?0:0.026*Math.sin(i*2.85)+0.012*Math.sin(3.9*i))
  const boards=[]
  for(let i=0;i<60;i++){
    const x=(seam(i)+seam(i+1))/2
    const width=seam(i+1)-seam(i)-0.014-0.009*rnd()
    const y=deck(x)+0.015*(rnd()-0.5)
    const grain=rnd()*19.3
    const offset=0.023*Math.sin(i*4.52)
    boards.push({x,y,width,offset,grain,half:0.76+0.046*Math.cos(i)})
    const end=i===0||i===59,angle=Math.atan(1.1*x/36)
    const plank=end?endBoard(boards[i],angle):new RoundedBoxGeometry(width,0.083,2*boards[i].half,2,0.007)
    wood(plank,x,y-0.041,offset,angle,grain)
    for(const side of [-1,1]){
      const bx=x+0.055*(rnd()-0.5),bz=side*((end?0.49:0.551)+0.05*rnd())
      const by=y+(bx-x)*Math.tan(angle)+camber(grain,bz-offset)
      bolts(0x423325,bx,by,bz,1,1,1,0,0,angle)
      washers(i%3?0x80563b:0x735a48,bx,by+0.005,bz,1,1,1,Math.PI/2,0,angle)
    }
  }
  function mount(batch,anchors){
    const mesh=batch.finish()
    mesh.geometry.setAttribute('plankX',new T.InstancedBufferAttribute(new Float32Array(anchors),1))
    suspend(mesh,model,'fitting')
    return mesh
  }
  // The plants share the motion of the seam that supports them.
  const sprouts=batch(scene,frondGeometry(),null,true),seats=[]
  for(const i of [7,18]){
    const b=boards[i]
    for(let j=0;j<9;j++){
      const s=(i===7?0.46:0.31)*(0.74+0.31*Math.sin(j*13.9))
      sprouts(j%3?0x51672a:0x758333,b.x+b.width*0.47,b.y-0.014,b.offset-0.72,
        s*0.72,s,s,0.56+j*0.124,Math.PI+0.95*Math.sin(4*j),j*0.16-0.6)
      seats.push(b.x)
    }
  }
  cutoutLeaf(mount(sprouts,seats),'fern')
  const fasteners=boards.flatMap(b=>[b.x,b.x])
  mount(bolts,fasteners)
  mount(washers,fasteners)
  const leafAnchors=[]
  const litter=new T.PlaneGeometry(1,1,2,2).rotateX(-Math.PI/2)
  const lp=litter.attributes.position
  for(let i=0;i<lp.count;i++){
    const x=lp.getX(i),z=lp.getZ(i)
    lp.setXYZ(i,x,0.12*Math.abs(z)+x*x*0.49,z*(1-1.74*Math.abs(x)))
  }
  litter.computeVertexNormals()
  const leaves=batch(scene,litter,null,true)
  for(let i=0;i<217;i++){
    const board=Math.floor(rnd()*60)
    const plank=boards[board]
    leafAnchors.push(plank.x)
    const shift=(rnd()-0.5)*plank.width*0.75
    const x=plank.x+shift,z=(i%2?1:-1)*(0.45+(Math.abs(plank.x)>5.81?0.08:0.25)*rnd())
    const length=0.028+0.07*rnd()
    leaves([0x9a682e,0xd79953,0x71431e,0x766329][i%4],x,plank.y+camber(plank.grain,z-plank.offset)+shift*x*1.1/36+0.006,z,
      length,length,length*0.46,0,rnd()*6,0.03*x)
  }
  mount(leaves,leafAnchors)
  const cables=hempMaterial()
  const ropeParts=[]
  function rope(points,r,segments,loose=0,board=null){
    const first=ropeParts.length
    const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
    const g=new T.TubeGeometry(curve,segments,r,8)
    const uv=g.attributes.uv, length=curve.getLength()
    const phase=rnd()
    for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*length/(r*16.2)+phase)
    ropeParts.push(g)
    if(loose===32||loose===5){
      const tip=curve.getPointAt(1)
      const direction=g.tangents[segments]
      for(let j=0;j<9;j++){
        const strand=g.normals[segments].clone().applyAxisAngle(direction,2.4*j)
        const start=tip.clone().addScaledVector(strand,r*0.58).addScaledVector(direction,-r*0.7)
        const bend=tip.clone().addScaledVector(strand,r*0.86)
        const end=bend.clone().addScaledVector(direction,r*(0.48+1.6*Math.sin(j+phase)**2))
        end.addScaledVector(strand,r*(0.18+0.47*Math.cos(3*j)))
        end.y-=r*0.29
        ropeParts.push(new T.TubeGeometry(new T.CatmullRomCurve3([start,bend,end]),4,r*0.154,4))
      }
    }
    // Keep individual flyaway fibers sparse and attached to the rope surface.
    for(let i=0;i<loose;i++){
      const t=0.02+0.96*rnd(),index=Math.round(t*segments)
      const normal=g.normals[index].clone().applyAxisAngle(g.tangents[index],6.283*rnd())
      const reach=r*(1.2+1.9*rnd())
      const root=curve.getPointAt(t).addScaledVector(normal,r*0.91)
      const mid=root.clone().addScaledVector(normal,r*0.46).addScaledVector(g.tangents[index],reach*0.44)
      const tip=mid.clone().addScaledVector(g.tangents[index],reach*0.56)
      tip.y-=reach*0.32
      ropeParts.push(new T.TubeGeometry(new T.CatmullRomCurve3([root,mid,tip]),3,0.00072+0.0006*rnd(),3))
    }
    // Hold the lower wrap in the board's frame and blend back into the rails.
    for(let i=first;i<ropeParts.length;i++){
      const part=ropeParts[i],p=part.attributes.position
      const anchors=new Float32Array(p.count)
      for(let j=0;j<p.count;j++){
        const x=p.getX(j)
        anchors[j]=board?T.MathUtils.lerp(board.x,x,T.MathUtils.smoothstep(p.getY(j)-board.y,0.07,0.37)):x
      }
      part.setAttribute('plankX',new T.BufferAttribute(anchors,1))
    }
  }
  for(const side of [-1,1]){
    for(const x of [-6,6]){
      const z=side*0.71, dir=Math.sign(x)
      wood(new T.CylinderGeometry(0.112,0.128,1.68,22).toNonIndexed(),x,5.55,z,0,side*x,true)
      // Helical lashings wind continuously around each post and lead into a knot.
      for(const h of [0.46,0.98]){
        rope(postHitch(x,side,h,rnd),h>0.5?0.019:0.014,h>0.5?108:72,32)
      }
      rope([[x+dir*0.058,6.14,z+side*0.147],[x+dir*0.27,5.99,z+side*0.13],[x+dir*1.19,5.13,z+side*0.54]],0.014,18,14)
    }
    for(const h of [-0.128,0.46,0.98]){
      const points=Array.from({length:121},(_,i)=>{
        const x=i*0.1-6
        const end=T.MathUtils.smoothstep(Math.abs(x),5.41,6)
        const slack=(0.009+0.006*Math.sin(x*5+side))*Math.sin(Math.PI*i/6)**2
        const reach=0.71+end*(h>0.5?0.139:0.134)
        return [x,deck(x)+h-(h>0?slack:0),side*(h<0?0.57:reach)]
      })
      rope(points,h<0?0.048:h<0.7?0.012:0.019,120,h>0?52:0)
    }
    for(let i=-9;i<=9;i++){
      const b=boards[30+3*i]
      const x=b.x+0.016*(rnd()-0.5)
      const u=side*b.half
      const end=b.half+side*(b.offset+(x-b.x)*0.17*Math.sin(b.grain*37))
      const top=b.y+camber(b.grain,u)+(x-b.x)*1.1*b.x/36
      rope(hanger(x,side,rnd,{end,top}),0.0105,120,5,b)
    }
  }
  const planks=new T.Mesh(mergeGeometries(parts),timber)
  const lines=new T.Mesh(mergeGeometries(ropeParts),cables)
  suspend(planks,model,'plank')
  suspend(lines,model,'rope')
  scene.add(planks,lines)
  return model
}

// A partial orb between the fixed post and its backstay.
function silk(scene){
  const lines=[],beads=batch(scene,new T.SphereGeometry(1,6,4),null)
  const hub=new T.Vector3(6.277,5.75,0.854)
  const ends=[[6.09,6,0.774],[6.27,5.99,0.84],[6.403,5.866,0.899],
    [6.572,5.708,0.975],[6.7,5.588,1.032],[6.097,5.44,0.77],[6.099,5.72,0.761]]
    .map(v=>new T.Vector3(...v))
  const edge=(a,b)=>lines.push(a,b)
  for(const end of ends)edge(hub,end)
  for(let j=1;j<=9;j++){
    const ring=ends.map((e,i)=>hub.clone().lerp(e,(j+0.13*Math.sin(i+j))/10))
    ring.forEach((a,i)=>{
      if(i===4&&j>4)return
      const b=ring[(i+1)%ring.length],m=a.clone().lerp(b,0.5).lerp(hub,0.063)
      m.y-=j*0.0007
      edge(a,m)
      edge(m,b)
      if((j+3*i)%4===0)beads(0xd9e8dc,m.x,m.y-0.002,m.z,0.0021,0.003,0.0021)
    })
  }
  const thread=new T.LineBasicMaterial({color:0xd9dfd6,transparent:true,opacity:0.115,depthWrite:false})
  scene.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(lines),thread))
  beads.finish().material.emissive.setHex(0x768585)
}
