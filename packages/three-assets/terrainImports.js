import {mineralUV} from './caveSections.js'
import {landSection} from './landSections.js'
import {foliage} from './forestImports.js'
import {maps} from './maps.js'
import {ferns} from './waterBanks.js'
import {buildPool} from './stillWater.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {ImprovedNoise} from 'three/addons/math/ImprovedNoise.js'
import {bankTrail,clearing,riverBend,forestSlope,highlandRidge} from './riverTerrain.js'
import {terraceBank} from './terraceTerrain.js'
import {gorgeBlock,cascadeBoulder,terraceCobble,roundIronStone,travertine} from './riverStone.js'
import {cascadeBanks,spillFoam,curtain,spills,mainChannel,sideChannel,trickle,channel,leafDrift} from './riverWater.js'
import {limestoneGeometry} from './stone.js'
import {detailMaterial} from './detailMaps.js'

// Standalone coordinates match cenoteLayout and the two entry states of
// banks.js. The east stream starts after west timber, litter and roots.
const cenoteDistance=(x,z)=>Math.hypot(x+11,z+27)
function trail(side){
  let seed=side<0?812:1191241349
  return bankTrail(side,()=> (seed=seed*16807%2147483647)/2147483647)
}

function paint(g,tint,shade){
  const {position:p}=g.attributes
  const colors=new T.BufferAttribute(new Float32Array(p.count*3),3)
  const base=new T.Color(tint),c=new T.Color()
  for(let i=0;i<p.count;i++){
    c.copy(base)
    shade?.(c,i,p.getX(i),p.getY(i),p.getZ(i))
    colors.setXYZ(i,c.r,c.g,c.b)
  }
  return g.setAttribute('color',colors)
}

// Basin and travertine UVs carry simulation masks in Jungle. Project the
// static surfaces in metres, including the drop over the lip.
function project(g,scale,fall=0){
  const {position:p,uv}=g.attributes
  for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)*scale,(p.getZ(i)-fall*p.getY(i))*scale)
  return g
}

// The original spherical UVs pinch at the poles. Project each flat
// triangle onto its widest plane using the same grain scale on all axes.
function weatheredStone(g,scale,pebble){
  const {position:p}=g.attributes
  g.setAttribute('uv',new T.BufferAttribute(new Float32Array(p.count*2),2))
  const strata=new ImprovedNoise()
  const chalk=new T.Color(0xdacdb6),ochre=new T.Color(0x98603f)
  paint(g,pebble?0x99978c:0x827967,(c,i,x,y,z)=>{
    const a=x*scale,b=y*scale,d=z*scale
    const fold=strata.noise(a*2,b*2,d*2)
    const seam=b+.31*a-.16*d+.14*fold
    const vein=Math.exp(-Math.abs(seam-.09)*43)
    c.lerp(ochre,.54*T.MathUtils.smoothstep(fold,.04,.5))
    c.lerp(chalk,vein*.78)
    const up=g.attributes.normal.getY(i)
    if(!pebble)c.lerp(new T.Color(0x657032),T.MathUtils.smoothstep(up+fold,.32,1.29))
    c.multiplyScalar(.81+.21*up+.27*fold+.16*strata.noise(a*13,b*11,d*13))
  })
  const stone=mineralUV(g)
  const uv=stone.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*scale,uv.getY(i)*scale)
  return stone
}

function ironStone(){
  const g=roundIronStone(limestoneGeometry(17,false,true))
  const noise=new ImprovedNoise()
  const oxide=new T.Color().setRGB(.25,.105,.017)
  const moss=new T.Color().setRGB(.084,.106,.011)
  const {smoothstep}=T.MathUtils
  // Evaluate the splash band at the largest root stone's world position.
  g.scale(.55,.77,.61).applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(.32,-.51,-.56,'YXZ')))
  const original=g.attributes.color
  return paint(g,0xac7939,(c,i,x,y,z)=>{
    x+=9.82
    y+=6.48
    z-=14.86
    const n=f=>.5+.5*noise.noise(x*f,y*f,z*f)
    const stain=n(.52),grit=n(3.4)
    const splash=smoothstep(y+.21*(grit-.5),5.98,6.45)
    c.multiplyScalar(original.getX(i))
    c.add(oxide.clone().multiplyScalar(smoothstep(stain+.52*(grit-.5),.36,.54)*(.19+grit)*splash))
    c.lerp(moss.clone().multiplyScalar(.26+grit),.76*(1-smoothstep(stain+.32*(grit-.5),.28,.44)))
    c.multiplyScalar(.46+1.23*grit)
  })
}

export function buildTerrainImport(local,id,{variant=0}){
  const side=variant?1:-1
  const materials=new Map()
  function add(g,kind,opacity=1){
    const key=kind+opacity
    if(materials.has(key)){
      const mesh=new T.Mesh(g,materials.get(key))
      mesh.name=id
      local.add(mesh)
      return
    }
    const options={vertexColors:true,side:T.DoubleSide,transparent:opacity<1,
      opacity,depthWrite:opacity===1,roughness:opacity<1?.39:.89}
    const atlas=kind==='sprigs'?foliage(kind):kind==='bark'?maps(kind):null
    const material=atlas?new T.MeshStandardMaterial({...options,...atlas}):detailMaterial(kind,options)
    for(const map of [material.map,material.normalMap,material.aoMap])map.wrapT=T.RepeatWrapping
    materials.set(key,material)
    const mesh=new T.Mesh(g,material)
    mesh.name=id
    local.add(mesh)
  }
  function water(g){
    add(paint(g,0xb7e6df,(c,i,x,y,z)=>{
      const u=g.attributes.uv.getX(i)
      const run=u+.057*Math.sin(2.4*z)+.031*Math.cos(8*y+u*5)
      const streak=Math.sin(run*28+Math.sin(z*3+12*u))+.48*Math.cos(113*run+y*9)
      const froth=T.MathUtils.smoothstep(streak+.41*Math.sin(13*z+7*y),-.41,1.34)
      c.setHex(0x488b8a).lerp(new T.Color(0xf3fffb),froth*.86+.1)
      c.multiplyScalar(.91+.14*Math.cos(71*u+5*z+12*y))
    }),'whitewater',.93)
    // The exported snapshot carries the same three impact sites as the
    // animated emitters. Stagger ballistic droplets above each shelf.
    const drops=[]
    for(const row of [7,11,13]){
      const [x,y,z,width]=mainChannel[row]
      for(let j=0;j<88;j++){
        const a=j*2.399+row,t=(j*.618)%1
        const reach=width*(.08+.31*t)*(.61+.39*Math.cos(11*a))
        const size=.009+.018*Math.sin(j*13)**2
        const drop=new T.OctahedronGeometry(size).scale(1,1.75,1)
        drop.translate(x+Math.sin(a)*reach,y+.06+t*(1-t)*(.56+.36*Math.sin(a*7)),z+reach*Math.cos(a)+.11*t)
        drops.push(drop)
      }
    }
    add(paint(mergeGeometries(drops),0xe2f6f7),'whitewater',.78)
  }
  switch(id){
    case 'bankTrail':
    case 'riverBend':
    case 'forestSlope':
    case 'highlandRidge': {
      const source=id==='bankTrail'?trail(side):id==='riverBend'?riverBend():
        id==='forestSlope'?forestSlope(side):highlandRidge(cenoteDistance).ridge
      ferns(local,landSection(id,side,source,add,paint))
      return
    }
    case 'clearing': {
      const p=trail(1).terrain.attributes.position
      const edge=Array.from({length:89},(_,i)=>new T.Vector3().fromBufferAttribute(p,p.count-89+i))
      return landSection(id,1,clearing(edge),add,paint)
    }
    case 'poolSurface':return buildPool(local,id)
    case 'poolLitter':return add(leafDrift(variant),'drift')
    case 'cascadeSheet':
    case 'cascadeBed': {
      const bed=id==='cascadeBed'
      const g=bed?cascadeBanks():mergeGeometries([mainChannel,sideChannel,trickle].map((rows,i)=>channel(rows,i,false)))
      return bed?add(paint(g,0x65675c),'flowstone'):water(g)
    }
    case 'gorgeBlock':return add(weatheredStone(gorgeBlock(),1,false),'riverbed')
    case 'cascadeBoulder':return add(paint(cascadeBoulder(),0x716e63),'gravel')
    case 'terraceBank':return landSection(id,1,terraceBank(cenoteDistance),add,paint)
    case 'terraceBasin':return buildPool(local,variant?'upper':'lower')
    case 'terraceSpill': {
      const i=variant?3:0
      const g=curtain(spills[i],i)
      const uv=g.attributes.uv
      add(paint(spillFoam(spills[i]),0xd5eef2),'whitewater',.93)
      return add(paint(g,0xe5faff,(c,k,x,y,z)=>{
        const u=uv.getX(k),t=uv.getY(k)-4*i
        c.lerp(new T.Color(0x5ba9ac),.58*(1-T.MathUtils.smoothstep(t,.12,1.1)))
        c.multiplyScalar(.91+.19*Math.sin(37*u+2*t)+.09*Math.sin(81*u-t))
      }),'whitewater',.87)
    }
    case 'travertine':return add(paint(project(travertine(),.55,.7),0xb29974,(c,i,x,y,z)=>{
      const streak=Math.cos(5.2*x+.83*Math.sin(z*5)+.57*Math.cos(4*x-2*y))
      const layer=y+.076*streak+.09*Math.sin(3*x+z)
      const band=.5+.5*Math.sin(27*layer+.89*Math.cos(layer*19+x))
      const wet=.5+.5*Math.cos(x*3.2+z+.42*Math.sin(7*x+y))
      const calcite=T.MathUtils.smoothstep(band+.25*streak,.61,1.19)
      c.lerp(new T.Color(0x59604b),.86*wet)
        .lerp(new T.Color(0xe4d6ab),.55*calcite)
        .multiplyScalar(1.09+.26*band+.16*Math.sin(6*x-z))
    }),'flowstone')
    case 'terraceCobble': {
      const g=terraceCobble(15).scale(.14,.08,.105)
      return add(weatheredStone(g,6,true),'riverbed')
    }
    case 'ironStone':return add(ironStone(),'rootKarst')
    default:throw Error('Unknown terrain model '+id)
  }
}
