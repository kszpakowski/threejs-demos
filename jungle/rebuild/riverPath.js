import {relief} from '@jungle/three-assets/riverTerrain'
import * as T from 'three'
import {ascent,descent,descentMargin,westMargin,riverWalk} from './riverRoute.js'

const {smoothstep,lerp}=T.MathUtils

// Cut the trail into overlapping background hills before the light bake.
export function gradeHill(geometry){
  const p=geometry.attributes.position
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i)
    if(x> -1||z< -11||z>16)continue
    const {distance,y}=westMargin(x,z)
    const cut=y-.45+Math.max(0,distance-1.3)*.65
    if(distance<3.6&&p.getY(i)>cut)p.setY(i,lerp(cut,p.getY(i),smoothstep(distance,2,3.6)))
  }
  geometry.computeVertexNormals()
}

// Only prune wood that actually enters the walking corridor. A single
// transformed bounding box can span a lean, a buttress and the entire crown.
const walkBoxes=riverWalk.west.map(p=>new T.Box3(
  new T.Vector3(p.x-.82,p.y-.05,p.z-.82),new T.Vector3(p.x+.82,p.y+2.25,p.z+.82)))
const worldBounds=new T.Box3(),face=new T.Triangle()
export function blocksTrail(g,matrix){
  if(!g.boundingBox)g.computeBoundingBox()
  worldBounds.copy(g.boundingBox).applyMatrix4(matrix)
  if(worldBounds.min.x> -4||worldBounds.max.x< -29)return false
  const p=g.attributes.position
  return walkBoxes.some(box=>{
    if(!box.intersectsBox(worldBounds))return false
    for(let i=0;i<(g.index??p).count;i+=3){
      if(g.index)face.setFromAttributeAndIndices(p,g.index.getX(i),g.index.getX(i+1),g.index.getX(i+2))
      else face.setFromAttributeAndIndices(p,i,i+1,i+2)
      for(const v of [face.a,face.b,face.c])v.applyMatrix4(matrix)
      if(box.intersectsTriangle(face))return true
    }
    return false
  })
}

// Preserve the population seed while excluding overhanging sprays and
// branches from the ground-to-head envelope along the west switchback.
export function clearTrail(mesh){
  // The host and its limbs were checked together at planting time.
  if(mesh.userData.trailChecked)return
  const matrix=new T.Matrix4(),bounds=new T.Box3()
  const geometry=mesh.geometry
  geometry.computeBoundingBox()
  let count=0
  for(let i=0;i<mesh.count;i++){
    mesh.getMatrixAt(i,matrix)
    bounds.copy(geometry.boundingBox).applyMatrix4(matrix)
    const {min,max}=bounds
    if(min.x< -4&&max.x> -29&&min.z<14&&max.z> -9&&min.y<13&&max.y>0){
      if(riverWalk.west.some(p=>p.x>min.x-1.03&&p.x<max.x+1.03&&
        p.z>min.z-1.03&&p.z<max.z+1.03&&p.y+2.25>min.y&&p.y<max.y))continue
    }
    if(i!==count){
      mesh.setMatrixAt(count,matrix)
      if(mesh.instanceColor)mesh.instanceColor.copyAt(count,mesh.instanceColor,i)
    }
    count++
  }
  mesh.count=count
}

// A single heightfield under both shoulders. Blend nearby samples, since
// the closest segment changes abruptly across the inside of a tight bend.
const slope=descent.getSpacedPoints(90)
function hillside(x,z){
  const {distance:d,y}=descentMargin(x,z)
  let sum=0,weight=0
  for(const p of slope){
    const r2=(p.x-x)**2+(p.z-z)**2
    const w=1/(.4+r2)**3
    sum+=w*p.y
    weight+=w
  }
  const noise=relief(.41*x,.41*z)
  const shoulder=smoothstep(d,.6,1.55)
  const base=lerp(y,sum/weight,smoothstep(d,1.1,3.8))
  const inside=smoothstep(x,-26,-23)*(1-smoothstep(z,2,6))
  const width=6.9+3.4*inside+1.3*noise+1.5*Math.sin(.28*x+.17*z)
  const fall=smoothstep(d,1.45+1.25*inside,width)
  const end=smoothstep(x,-21,-16)*(1-smoothstep(z,-3,4))
  const h=base-.32+shoulder*(.41+.34*noise+.08*Math.sin(4*x+z))
  const grade=lerp(h,-2,Math.max(fall,end))
  // Feather the new soil under the existing bridge approach.
  const path=westMargin(x,z)
  return {height:Math.min(grade,path.y-.2+Math.max(0,path.distance-.8)),distance:d}
}

function bankSlope(scene,earth,ledges,fronds){
  const geo=new T.PlaneGeometry(42,44,210,220)
  geo.rotateX(-Math.PI/2).translate(-19,0,2)
  const {position,uv}=geo.attributes
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),z=position.getZ(i)
    const {height,distance}=hillside(x,z)
    position.setY(i,height)
    uv.setX(i,.5+distance/18.48)
    if(distance<1.6||height<.1||Math.sin(i*37.81)<.9994)continue
    const r=.31+.23*Math.cos(i*.83)
    ledges(0x585445,x,height-.36*r,z,r*1.7,r,r,.12,i,.25)
    for(let j=0;j<7;j++){
      const l=.53+.36*Math.sin(i+j)
      fronds(j%2?0x486925:0x344c26,x,height,z,l,l,l,.54-.13*j,i+j*2.4,.15)
    }
  }
  geo.computeVertexNormals()
  const bank=new T.Mesh(geo,earth)
  bank.name='West hillside'
  scene.add(bank)
}

export function riverPath(scene,{earth,edge},steps,ledges,fronds,chips,fallen){
  bankSlope(scene,earth,ledges,fronds)
  let seed=3814
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647
  const rows=72,cols=32
  const geo=new T.PlaneGeometry(1,1,cols,rows*3)
  const {position,uv}=geo.attributes
  for(let j=0;j<=rows*3;j++){
    const t=j/(rows*3),p=descent.getPointAt(t),dir=descent.getTangentAt(t)
    const side=new T.Vector3(-dir.z,0,dir.x).normalize()
    const tread=smoothstep(t,.04,.16)*(1-smoothstep(t,.86,.98))
    const rise=[0,-.045,.045][j%3]*tread
    for(let i=0;i<=cols;i++){
      const k=j*(cols+1)+i,u=(i-cols/2)*.14
      const shoulder=smoothstep(Math.abs(u),.69,1.42)
      const skirt=smoothstep(Math.abs(u),1.25,2.24)
      const q=p.clone().addScaledVector(side,u)
      q.y+=rise*(1-shoulder)+.014*(rnd()-.5)+shoulder*(.15+.12*Math.sin(5*u+38*t)+.06*rnd())
      // Sink the outer rings into the hillside. Keep the first seam exact.
      if(skirt)q.y=lerp(q.y,hillside(q.x,q.z).height-.25,skirt)
      const col=44+u/.21,left=Math.floor(col)
      q.lerp(edge[left].clone().lerp(edge[left+1],col-left),1-smoothstep(t,0,.048))
      position.setXYZ(k,...q)
      uv.setXY(k,.5+u/18.48,t)
      if(!shoulder||skirt||rnd()>.105||p.y<.08)continue
      const r=.15+.32*rnd()
      if(rnd()<.42)ledges(0x575647,q.x,q.y-.14,q.z,r*1.3,r*.8,r,.15,j,.19)
      else for(let h=0;h<6;h++){
        const l=.34+.59*rnd()
        fronds(h%2?0x466327:0x385427,q.x,q.y-.035,q.z,l,l,l,.53-h*.14,j+h*2.4,.15)
      }
    }
    if(j%3===0&&tread>.35&&j%29>2){
      const r=.84+.35*rnd()
      steps(0xa38869,p.x,p.y+.012,p.z,r,1.45+.32*rnd(),r,Math.PI/2,Math.atan2(side.x,side.z)+.09*(rnd()-.5))
    }
    if(j<12||p.y<0)continue
    for(let n=0;n<6;n++){
      const u=(rnd()<.5?-1:1)*(.93*Math.sqrt(rnd()))
      const q=p.clone().addScaledVector(side,u)
      const r=.023+.062*rnd()
      q.y+=rise+.014+smoothstep(Math.abs(u),.69,1.42)*.14
      if(n%2)fallen(n===1?0x926634:0x614426,q.x,q.y,q.z,r,.008,r*.45,.09,j*n)
      else chips[1](0x80715b,q.x,q.y,q.z,r,r*.75,r,0,j*n)
    }
  }
  const indices=geo.index.array
  for(let i=0;i<indices.length;i+=3){
    const a=indices[i]
    indices[i]=indices[i+1]
    indices[i+1]=a
  }
  geo.computeVertexNormals()
  const trail=new T.Mesh(geo,earth)
  trail.name='West descent'
  scene.add(trail)

  // Back the exposed bank end with outcrops on the inside of the turn.
  for(let i=0;i<14;i++){
    const x=-23.75+.124*i,z=-2.95+.38*i
    const {height}=hillside(x,z)
    const r=.32+.14*Math.cos(i*3.4)
    ledges(0x515643,x,height-.17,z,r,r,.49,.25,i,.14)
    for(let j=0;j<6;j++){
      const l=.47+.24*Math.cos(i+j)
      fronds(0x415726,x,height,z,l,l,l,.6-.18*j,i+2.4*j,.12)
    }
  }
  for(let i=0;i<7;i++){
    const z=-3.9+i*1.25
    ledges(0x57534a,-22.1+.22*i,6.16-.19*i,z,1.23,4.5+.62*Math.sin(2*i),1.48,.08,.23*i,.09)
  }

  // The cut at the foot of the stairs exposes the near side of the bend.
  // Overlap low shelves with the sloping bank and break up the waterline.
  for(const [x,y,z,r] of [
    [-5.62,.11,11.67,.88],[-4.73,.19,11.23,.82],[-4.12,.64,11.66,1.14],
    [-3.88,.12,10.48,.63],[-3.14,.36,10.67,1.06],[-2.64,.04,9.94,.56],
    [-2.09,.21,10.21,.82],[-1.28,.15,10.62,.71],[-.68,.04,10.94,.38]
  ]){
    const recede=smoothstep(x,-5.7,-2.85)*(3.1+.25*Math.sin(x*1.38))
    const edgeZ=z+recede
    ledges(0x5d5a50,x,y,edgeZ,r*1.14,r*.83,r,.18,x,.11)
    for(let i=0;i<6;i++){
      const l=r*(.4+.22*Math.cos(i))
      fronds(0x426026,x,y+.48*r,edgeZ+.28*r,l,l,l,.6-.18*i,i*2.4,.1)
    }
  }

  // Interlocked limestone ledges rise along the dry side of the cascade.
  for(let j=2;j<=31;j++){
    const t=j/33,p=ascent.getPointAt(t),dir=ascent.getTangentAt(t)
    // Keep an overlapping core along the walking line. Alternate buried
    // wedges and wider outcrops instead of exposing every course equally.
    const rib=Math.sin(j*2.39+.74*Math.cos(j*.88))
    const h=.38+.25*rnd()+.18*Math.max(0,rib)
    const w=.67+.16*rnd()+.15*rib
    const depth=.52+.09*rnd()+.17*Math.cos(j*1.72)
    const turn=Math.atan2(dir.x,dir.z)+.69*(rnd()-.5)
    const roll=.39*(rnd()-.5)+.19*rib
    ledges(j%3?0x676851:0x484739,p.x-.09+.084*rib,p.y-.81*h,p.z,
      w,h,depth,.23*Math.sin(2.64*j),turn,roll)
  }
}
