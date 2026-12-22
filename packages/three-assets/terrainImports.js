import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {ImprovedNoise} from 'three/addons/math/ImprovedNoise.js'
import {bankTrail,clearing,riverBend,forestSlope,highlandRidge} from './riverTerrain.js'
import {terraceBank} from './terraceTerrain.js'
import {gorgeBlock,cascadeBoulder,terraceCobble,roundIronStone,travertine} from './riverStone.js'
import {basin,curtain,spills,mainChannel,sideChannel,trickle,channel,outlets,waterGrid,scatterLitter} from './riverWater.js'
import {limestoneGeometry} from './stone.js'
import {detailMaterial} from './detailMaps.js'

// Standalone coordinates match cenoteLayout and the two entry states of
// banks.js. The east stream starts after west timber, litter and roots.
const cenoteDistance=(x,z)=>Math.hypot(x+11,z+27)
function trail(side){
  let seed=side<0?812:1191241349
  return bankTrail(side,()=> (seed=seed*16807%2147483647)/2147483647).terrain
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
function blockUV(g){
  const {position:p,normal:n,uv}=g.attributes
  for(let i=0;i<p.count;i++){
    const x=Math.abs(n.getX(i)),y=Math.abs(n.getY(i)),z=Math.abs(n.getZ(i))
    const u=x>y&&x>z?p.getZ(i):p.getX(i)
    const v=y>=x&&y>z?p.getZ(i):p.getY(i)
    uv.setXY(i,.43*u+.5,.43*v+.5)
  }
  return g
}

// Open-water terms of waterline.poolHeight at t=0. Rock proximity requires
// the rendered shore map, so omit the shore wave and raised meniscus.
function poolHeight(x,z){
  const distance=p=>Math.hypot(x-p.x,z-p.y)
  const hit=Math.min(distance(outlets[0]),distance(outlets[1])+.4)
  const chop=Math.sin(4.7*x+2.9*z)+.6*Math.sin(8.7*z-3.1*x)
  const swell=Math.sin(5.2*z+1.5*x+.47*chop)
  return .006*chop+.005*swell+.053*Math.sin(hit*12+.79*chop+.45*swell)*Math.exp(-.91*hit)
}

function leafDrift(full){
  const blades=[]
  scatterLitter((color,x,y,z,sx,sy,sz,rx,ry)=>{
    const g=new T.SphereGeometry(1,7,3).scale(sx,sy,sz).rotateY(ry).translate(x,y,z)
    blades.push(paint(g,color))
  },full)
  return mergeGeometries(blades)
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
  function add(g,kind,opacity=1){
    const material=detailMaterial(kind,{vertexColors:true,side:T.DoubleSide,transparent:opacity<1,
      opacity,depthWrite:opacity===1,roughness:opacity<1?.39:.89})
    for(const map of [material.map,material.normalMap,material.aoMap])map.wrapT=T.RepeatWrapping
    const mesh=new T.Mesh(g,material)
    mesh.name=id
    local.add(mesh)
  }
  function water(g,sheet=false){
    add(paint(g,sheet?0xb7e6df:0x438e89,(c,i,x,y,z)=>{
      const height=id==='poolSurface'?poolHeight(x,z):.018*Math.sin(13*x+5*z+7*y)
      c.multiplyScalar(1+height*7)
      if(id==='poolSurface')g.attributes.position.setY(i,height)
    }),'silk',sheet?.86:.72)
    if(id==='poolSurface')g.computeVertexNormals()
  }
  switch(id){
    case 'bankTrail':
      return add(paint(trail(side),0x997d60,(c,i)=>{
        if(i<89*8)c.setHex(0x696d61)
      }),'soil')
    case 'clearing': {
      const p=trail(1).attributes.position
      const edge=Array.from({length:89},(_,i)=>new T.Vector3().fromBufferAttribute(p,p.count-89+i))
      return add(paint(clearing(edge),0x997d60),'soil')
    }
    case 'riverBend':return add(paint(project(riverBend(),.21),0x616942),'soil')
    case 'forestSlope':return add(paint(project(forestSlope(side),.21),0x616942),'soil')
    case 'highlandRidge':return add(paint(highlandRidge(cenoteDistance).ridge,0x616942),'soil')
    case 'poolSurface':return water(project(waterGrid(),.25))
    case 'poolLitter':return add(leafDrift(variant),'rubber')
    case 'cascadeSheet':
    case 'cascadeBed': {
      const bed=id==='cascadeBed'
      const g=mergeGeometries([mainChannel,sideChannel,trickle].map((rows,i)=>channel(rows,i,bed)))
      return bed?add(paint(g,0x65675c),'flowstone'):water(g,true)
    }
    case 'gorgeBlock':return add(paint(blockUV(gorgeBlock()),0x75786b),'gravel')
    case 'cascadeBoulder':return add(paint(cascadeBoulder(),0x716e63),'gravel')
    case 'terraceBank':return add(paint(project(terraceBank(cenoteDistance),.35),0x817557),'soil')
    case 'terraceBasin':
      add(paint(project(basin(variant,true),.68),0x938265),'soil')
      return water(project(basin(variant,false),.68))
    case 'terraceSpill': {
      const i=variant?3:0
      return water(curtain(spills[i],i),true)
    }
    case 'travertine':return add(paint(project(travertine(),.55,.7),0xb29974),'flowstone')
    case 'terraceCobble': {
      const g=terraceCobble().scale(.14,.08,.105)
      const {position:p}=g.attributes
      g.setAttribute('uv',new T.BufferAttribute(new Float32Array(p.count*2),2))
      return add(paint(project(g,2.7),0x685840),'gravel')
    }
    case 'ironStone':return add(ironStone(),'rootKarst')
    default:throw Error('Unknown terrain model '+id)
  }
}
