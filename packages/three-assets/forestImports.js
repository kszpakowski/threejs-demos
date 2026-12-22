import {cordate,rosetteCore} from './canopyLeaves.js'
import {woodAxis,woodTint} from './woodAxis.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {frondGeometry,broadBlade} from './botany.js'
import {profile} from './leaves.js'
import {detailMaterial} from './detailMaps.js'
import {maps} from './maps.js'
import {sprigs} from './sprigs.js'
import {trunkGeometry} from './trunkGeometry.js'
import {bankShelf,trailChip,litterBlade,timberGeometry} from './riverTerrain.js'
import {bushBlades,trunkClimber,canopyLeaders,canopyLayers,crownPlacement,axis,shapes,limbGeometry,branchPlan,fork,sprayGeometry,crownShoot} from './forestGeometry.js'
import {appendRoot,appendVine,rosetteNest,strapLeaf,barkRosette,buttressFan,landingRoot,trailStick,
  traceRockRoots,traceCaveVines,rockRosette} from './trailGeometry.js'
import {variation} from './variation.js'

// Carry the scene's mask into base-color alpha, including the original
// four-quadrant crown atlas. Bake leaf tissue into the portable PBR channels.
const foliagePixels=new Map()
function bakeFoliage(kind){
  const crown=kind==='sprigs'
  const tissue=crown?null:profile(kind)
  const {width,height,data}=tissue?.mask.image??{width:512,height:512,data:sprigs}
  const rgba=crown?data:new Uint8Array(data.length)
  const packed=new Uint8Array(data.length)
  const normals=crown?new Uint8Array(data.length):tissue.normal.image.data
  for(let i=0;i<data.length;i+=4){
    if(crown){
      const dx=i%2048&&i%2048<2044?data[i-3]-data[i+5]:0
      const dy=i>=2048&&i<data.length-2048?data[i-2047]-data[i+2049]:0
      const s=127/Math.hypot(dx,dy,450)
      normals.set([128+s*dx,128+s*dy,128+s*450,255],i)
      packed.set([245,194-data[i+1]*.2,0,255],i)
    }else{
      const light=Math.min(255,136+.46*data[i+3]+.25*data[i+2])
      rgba.set([light,light,light,data[i+1]],i)
      packed.set([216+.15*data[i+3],152+.19*data[i+2],0,255],i)
    }
  }
  return {rgba,packed,normals,width,height}
}

export function foliage(kind){
  if(!foliagePixels.has(kind))foliagePixels.set(kind,bakeFoliage(kind))
  const {rgba,packed,normals,width,height}=foliagePixels.get(kind)
  function texture(pixels){
    const t=new T.DataTexture(pixels,width,height)
    t.generateMipmaps=true
    t.minFilter=T.LinearMipmapLinearFilter
    t.magFilter=T.LinearFilter
    t.needsUpdate=true
    return t
  }
  const map=texture(rgba),orm=texture(packed)
  map.colorSpace=T.SRGBColorSpace
  return {map,normalMap:texture(normals),roughnessMap:orm,aoMap:orm,metalnessMap:orm,
    alphaTest:kind==='sprigs' ? .35 : kind==='fern' ? .39 : .45}
}

// Bake each instanced transform in exactly the YXZ order used by Jungle.
// Only merge compatible surfaces. Preserve the buried ends and stem sockets.
export function buildForestImport(local,id,{seed=42,variant=0,scale=1}){
  const batches=new Map()
  function place(kind,geometry,tint,x=0,y=0,z=0,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0){
    const g=geometry.scale(sx,sy,sz).applyQuaternion(
      new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ'))).translate(x,y,z)
    const rgb=new Float32Array(g.attributes.position.count*3),color=new T.Color(tint)
    for(let i=0;i<rgb.length;i+=3)color.toArray(rgb,i)
    g.setAttribute('color',new T.BufferAttribute(rgb,3))
    if(!batches.has(kind))batches.set(kind,[])
    batches.get(kind).push(g)
  }
  const batch=(kind,build)=>(tint,...args)=>place(kind,build(),tint,...args)
  const leaf=batch('broad',broadBlade),fern=batch('fern',frondGeometry)
  const heart=batch('heart',cordate)
  const origin=new T.Vector3()
  let state=1+Math.floor(variation(seed,0)*2147483645)
  const rnd=()=> (state=state*16807%2147483647)/2147483647
  const color=()=>new T.Color().setHSL(.178+.13*rnd(),.34+.39*rnd(),.042+.13*rnd())
  const tubes=[]
  const branch=(...args)=>appendVine(tubes,...args)
  const root=(...args)=>appendRoot(tubes,...args)
  const ground=(x,z)=>new T.Vector3(x,0,z)
  const stamp=()=>{}
  const limbs=[false,true].map(primary=>batch('bark',()=>limbGeometry(primary)))
  if(id==='timberRiser'){
    const r=.78+.37*rnd(),length=1.18+.6*rnd()
    place('timber',timberGeometry(),0xb49675,0,.018,0,r,length,r,Math.PI/2,0,.098*(rnd()-.5))
  }else if(id==='trailGravel'){
    // Fit a small patch of the bank scatter to level ground.
    const sites=[]
    const palette=[0x867869,0xb49675,0x64584d,0x766457,0x9b9180,0x52483e]
    for(let i=0;i<480&&sites.length<164;i++){
      const r=i<42?.007+rnd()**2*.034:.002+rnd()**3*.011
      const x=.61*rnd(),z=.32*rnd()
      if(sites.some(q=>Math.hypot(x-q.x,z-q.z)<r+q.r))continue
      sites.push({x,z,r})
      const type=r<.006?3:i%3
      place('gravel',trailChip(type),palette[i%6],x,.34*r,z,r,.52*r,.91*r,0,i)
    }
  }else if(id==='bankLedge'){
    const r=.11+.27*rnd()
    const angle=seed%165
    for(const [x,y,z,w,h,d,turn] of [[0,0,0,1.42,.72,1,0],[-.65,-.44,.5,.92,.52,.76,.35],
      [.64,-.39,.47,1.03,.47,.86,-.34],[1.33,-.46,-.45,.64,.65,.63,.24]]){
      const u=x*Math.cos(angle)+z*Math.sin(angle),v=z*Math.cos(angle)-x*Math.sin(angle)
      place('riverbed',bankShelf(x===0?4:2).toNonIndexed(),0x968875,r*u,r*y-.061,r*v,r*w,r*h,r*d,.13,angle+turn,.19)
    }
  }else if(id==='dryLeaf'){
    const r=.031+.059*rnd()
    const tint=new T.Color().setHSL(.055+rnd()*.06,.21+rnd()*.33,.055+.234*rnd())
    const g=litterBlade()
    place('litter',g,tint,0,.004,0,r,r,r*(.31+.29*rnd()),rnd()*.17)
  }else if(id==='trailStick')trailStick(1,ground,stamp,root)
  else if(id==='landingRoot')landingRoot(1,(x,z)=>ground(x-6.56,z+1.97),stamp,root)
  else if(id==='buttressFan'){
    const r=.22+.1*rnd()
    // Show the trunk collar supplied by the host tree in the forest.
    tubes.push(woodAxis(new T.LineCurve3(origin,new T.Vector3(.05,2.1,0)),r,.71,2,24,16))
    buttressFan(0,0,r,1,1,h=>new T.Vector3(0,h,0),ground,()=>-4,stamp,root)
  }else if(id==='rockRoots'||id==='caveVines'){
    // Use a stepped rock profile for roots and the vertical guide plane for vines.
    const hit=(x,y,z,dx,dy,dz)=>({
      p:new T.Vector3(x,y,z).addScaledVector(new T.Vector3(dx,dy,dz),(-2-z+(id==='rockRoots'?.61*Math.tanh((y-1.92+.19*x)*2)+.32*Math.sin(x*2.7+y*.48):0))/dz),
      n:new T.Vector3(0,0,1)
    })
    const trace=id==='rockRoots'?traceRockRoots:traceCaveVines
    trace(hit,branch,id==='caveVines')
  }else if(id==='rockFern'||id==='heartRosette'){
    const broad=id==='heartRosette'
    rockRosette(fern,heart,rnd,broad?1:0,.69*(.56+.69*rnd()),origin,broad,10,batch('heart',rosetteCore))
  }else if(id==='barkRosette'){
    place('bark',rosetteNest(),0xad8041)
    barkRosette(6.28*rnd(),origin,0,batch('strap',strapLeaf),batch('heart',rosetteCore))
  }
  else if(id==='crownSpray'){
    const {leaves,wood}=crownShoot(variant)
    batches.set('shoot',[leaves])
    place('bark',wood,0x897148)
  }
  else if(id==='branchFork'){
    const sockets=[]
    limbs.grown=g=>batches.set('bark',[g])
    fork(limbs,(_,x,y,z)=>sockets.push([x,y,z]),0x665339,color,origin,0,.83,2.4,.28)
    local.userData.spraySockets=sockets.filter((_,i)=>i%2===0)
  }else if(id==='forestBush'){
    bushBlades(leaf,fern,color,rnd,0,0,0,1.1,10,batch('bark',()=>new T.CylinderGeometry(.61,1,1,7)))
  }else{
    if(!['groveTrunk','climber','canopyTree'].includes(id))throw Error('Unknown forest asset '+id)
    const h=9.8,r=.28,lean=.41*(rnd()-.5),shape=seed%shapes.length
    const x=-h*.5*Math.sin(lean),y=h*.5-.35,w=r*.68
    const attach=t=>{
      const [dx,dz]=axis(shape,t)
      return new T.Vector3(w*dx,(h+.7)*(t-.5),w*dz)
        .applyEuler(new T.Euler(0,0,lean,'YXZ')).add(new T.Vector3(x,y,0))
    }
    const saved=state
    const bark=new T.Color().setHSL(.063+rnd()*.076,.24+rnd()*.28,.027+rnd()*.088)
    if(id==='climber')trunkClimber(attach,r,0,leaf,branch)
    else{
      const g=trunkGeometry(shape,axis,true,true),uv=g.attributes.uv
      for(let i=0;i<uv.count;i++)uv.setY(i,uv.getY(i)*(h+.7)*.82)
      place('bark',g,bark.clone().lerp(new T.Color(.11,.11,.11),.56),x,y,0,w,h+.7,w,0,0,lean)
      const plan=branchPlan(h,rnd)
      local.userData.branchSockets=plan.map(({t})=>attach(t).toArray())
      if(id==='canopyTree'){
        const shoots=crownPlacement([0,1,2,3].map(i=>batch('sprigs',()=>sprayGeometry(i))))
        for(const {t,a,tilt,length} of plan)fork(limbs,shoots,bark,color,attach(t),a,tilt,length,r)
        canopyLeaders(attach,h,r,limbs,shoots,bark)
        state=saved
        canopyLayers(shoots,color,rnd,0,0,0,h,lean)
      }
    }
  }
  if(['landingRoot','trailStick','buttressFan','caveVines','rockRoots'].includes(id))batches.set('bark',tubes.map(g=>woodTint(g,0x876144)))
  else for(const g of tubes)place('bark',g,0x665339)
  for(const [kind,parts] of batches){
    const opts={side:T.DoubleSide,vertexColors:true}
    const surface=kind==='timber'||kind==='bark'||kind==='strap'||kind==='shoot'||kind==='litter'?maps(kind):kind==='gravel'||kind==='riverbed'?null:foliage(kind)
    const m=surface?new T.MeshStandardMaterial({...opts,...surface}):detailMaterial(kind,opts)
    if(kind==='litter')m.alphaTest=.4
    const g=mergeGeometries(parts)
    if(id==='bankLedge'){
      for(const tex of [m.map,m.normalMap,m.aoMap])tex.wrapT=T.RepeatWrapping
      const {normal,position,color}=g.attributes
      // Project each face onto its broadest plane without blending UVs
      // between the shelf and the vertical joint along its lip.
      const a=new T.Vector3(),b=new T.Vector3(),edge=new T.Vector3()
      for(let i=0;i<position.count;i+=3){
        a.fromBufferAttribute(position,i)
        b.fromBufferAttribute(position,i+1).sub(a)
        edge.fromBufferAttribute(position,i+2).sub(a).cross(b)
        const axis=edge.toArray().map(Math.abs)
        const skip=axis.indexOf(Math.max(...axis))
        for(let j=i;j<i+3;j++){
          g.attributes.uv.setXY(j,3.8*position.getComponent(j,(skip+1)%3),3.8*position.getComponent(j,(skip+2)%3))
        }
      }
      const moss=new T.Color(0x758831),rock=new T.Color(0xb3a38b)
      for(let i=0;i<position.count;i++){
        const y=position.getY(i),ny=normal.getY(i)
        const patch=Math.sin(21*position.getX(i)+Math.sin(11*position.getZ(i)))
        const c=rock.clone().lerp(moss,T.MathUtils.smoothstep(ny+.42*patch,.55,1.21))
        c.multiplyScalar(.48+.47*T.MathUtils.smoothstep(y,-.16,.06)+.16*ny)
        color.setXYZ(i,c.r,c.g,c.b)
      }
    }
    if(id==='timberRiser'||id==='bankLedge'){
      g.computeBoundingBox()
      local.userData.burialDepth=-g.boundingBox.min.y*scale
    }
    local.add(new T.Mesh(g,m))
  }
}
