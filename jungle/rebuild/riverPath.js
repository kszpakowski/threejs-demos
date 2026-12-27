import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {batch} from '../instances.js'
import {rootNetwork} from './attachments.js'
import {relief,pathY,pathZ} from '@jungle/three-assets/riverTerrain'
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
// Reserve headroom on the rising, curved station approach.
const stationBoxes=Array.from({length:43},(_,i)=>{
  const d=3+i*.25,center=new T.Vector3(5.99+d,pathY(d)+1.4,pathZ(d,1))
  return new T.Box3().setFromCenterAndSize(center,new T.Vector3(.29,2.24,1.56))
})
const worldBounds=new T.Box3(),face=new T.Triangle()
export function blocksTrail(g,matrix,foliage=false){
  if(!g.boundingBox)g.computeBoundingBox()
  worldBounds.copy(g.boundingBox).applyMatrix4(matrix)
  // Keep the low trees used for the crouch passage intact.
  const east=foliage&&worldBounds.max.x>=8.8&&worldBounds.min.x<=19.65
  if(!east&&(worldBounds.min.x> -4||worldBounds.max.x< -29))return false
  const p=g.attributes.position
  return (east?stationBoxes:walkBoxes).some(box=>{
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
  return bank
}

// Follow the two triangles of each tread cell, including the eroded shoulder.
// Keep this scatter independent of the trail and hillside population seeds.
function dressBend(scene,position,cols,fallen,chips,fronds,logs,earth,curled){
  const roots=rootNetwork(scene)
  let seed=43823
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647
  const vertex=i=>new T.Vector3().fromBufferAttribute(position,i)
  function sample(row,u){
    const col=cols/2+u/.14,i=Math.floor(col),j=Math.floor(row)
    const x=col-i,y=row-j,k=j*(cols+1)+i
    const a=vertex(k+1),b=vertex(k+cols+1)
    if(x+y<=1)return vertex(k).multiplyScalar(1-x-y).addScaledVector(a,x).addScaledVector(b,y)
    return vertex(k+cols+2).multiplyScalar(x+y-1).addScaledVector(a,1-y).addScaledVector(b,1-x)
  }
  switchbackVerge(sample,fallen,chips,fronds,roots)
  // Windrows at the shoulder and in the hollows below individual logs.
  // Keep the scatter local to this bend, independent of downstream seeds.
  for(let i=0;i<460;i++){
    const row=2+59*((i*.618034)%1),edge=i%2?1:-1
    const u=edge*(.55+.81*((i*.414214)%1))
    for(let k=0;k<4;k++){
      const a=i*3.48+k*2.39,t=row+.43*Math.cos(a),v=u+.096*Math.sin(7*a)
      const p=sample(t,v),s=.026+.06*Math.sin(1.7*a)**2
      const n=sample(t,v+.01).sub(p).cross(sample(t+.02,v).sub(p)).normalize()
      if(n.y<0)n.negate()
      n.applyAxisAngle(new T.Vector3(0,1,0),-a)
      curled([0x503824,0x765030,0x46382a,0x524729][k],p.x,p.y-.003,p.z,
        s,s*.69,s*.4,Math.atan2(n.z,n.y),a,-Math.asin(n.x)+.18*Math.cos(2*a))
    }
  }
  for(let i=0;i<32;i++){
    const row=148+rnd()*50,side=i%2?1:-1
    const p=sample(row,side*(1.04+.28*rnd()))
    for(let k=0;k<5;k++){
      const l=.16+.44*rnd()
      fronds(k%2?0x698633:0x365325,p.x,p.y-.036,p.z,l*1.25,l,l,.7-.23*k,i+k*2.4,.15)
    }
    const path=[]
    for(let n=0;n<=9;n++){
      const q=sample(row+n*(i%3?.53:-.61),side*(1.27-.067*n+.042*Math.sin(i+.57*n)))
      q.y+=n===0||n===9?-.09:.008*Math.sin(n+i)-.012-.06*smoothstep(n,5,9)
      path.push(q)
    }
    roots.root(path,.016+.027*rnd(),i)
  }
  // The lower bole positions are measured at the forest-facing bark,
  // accounting for lean. Fan roots over the actual triangulated verge.
  for(const [x,y,z] of [[-12.61,2.65,12.37],[-12.36,2.57,12.37],[-11.87,2.4,12.42],[-10.69,2.04,12.95]]){
    const row=169+(x+11.86)*5.94
    for(let i=0;i<3;i++){
      const phase=7*x+2.4*i
      const origin=new T.Vector3(x+.034*(i-1),y+.035*Math.cos(phase),z+.026)
      const path=[new T.Vector3(x,y+.27+.062*Math.sin(phase),z+.09),
        new T.Vector3(x+.016*(i-1),y+.13,z+.058),origin]
      const extent=.74+.16*Math.cos(phase)
      for(let j=1;j<=14;j++){
        const t=j/14
        const reach=(i-1)*t*(3.6+1.6*Math.sin(x*11))+.22*Math.sin(phase+5*t)*t
        const q=sample(row+reach,lerp(z-11.34,extent,t)+.019*Math.sin(phase+7*t))
        q.y+=.009*Math.sin(phase+j*.72)-.014-.105*smoothstep(t,.63,1)
        path.push(q.lerp(origin,(1-t)**(5.2+.91*i)))
      }
      roots.root(path,.091+.021*Math.sin(phase),phase)
      const split=[path[8]]
      for(let k=7;k<=14;k++){
        const t=(k-6)/8
        const q=sample(row+(i-1)*2.1+t*2.7*Math.sin(phase),extent+.14-.29*t)
        q.y-=.076*t*t
        // Keep the first tangent aligned with the parent before diverging.
        split.push(q.lerp(path[k+2],(1-t)**2))
      }
      roots.root(split,.029,phase+1)
    }
  }
  roots.finish(true)
  const ochres=[0xffce81,0xd78d5a,0xe6bc72,0xaa7744,0x948151]
  for(let i=0;i<380;i++){
    const row=140+58*rnd(),u=(i%2?1:-1)*1.23*Math.sqrt(rnd())
    for(let k=0;k<5;k++){
      const j=row+1.6*rnd(),v=u+.22*(rnd()-.5),p=sample(j,v)
      const r=(.016+.061*rnd()**2)*(.53+.56*Math.abs(v))
      const yaw=i+2.4*k+rnd()
      if(k<2){
        const along=sample(j+.08,v).sub(p),across=sample(j,v+.014).sub(p)
        const normal=across.cross(along).normalize().applyAxisAngle(new T.Vector3(0,1,0),-yaw)
        const pitch=Math.atan2(normal.z,normal.y),roll=-Math.asin(normal.x)
        fallen(ochres[(i+k)%5],p.x,p.y+.003,p.z,r*1.15,r*.66,r*.58,pitch,yaw,roll)
      }else chips[(i+k)%4](i%3?0x88694b:0xc2a57a,p.x,p.y,p.z,r*.61,r*.31,r*.48,0,yaw)
    }
  }
  // Fine fragments lodge against the verge and feather out across the landing.
  let debris=183
  const grit=()=> (debris=debris*16807%2147483647)/2147483647
  for(let i=0;i<190;i++){
    const row=155+42*grit(),side=(i%2?1:-1)*(1.17-.9*grit()**2)
    for(let k=0;k<7;k++){
      const q=sample(row+grit()*1.7,side+.17*(grit()-.5))
      const r=.009+.037*grit()**2
      chips[k%4]([0x533926,0x645040,0x987754][i%3],q.x,q.y-.002,q.z,r,r*.44,r*.67,grit(),i+k)
    }
  }
  // Short irregular deposits accumulate on the downhill side of each
  // riser. Follow the bent timber centreline and tie both edges below
  // the existing soil. Use its texture coordinates across the join.
  const sections=64,bands=5
  const sill=new T.PlaneGeometry(1,1,sections,bands)
  const triangles=sill.index.array
  for(let i=0;i<triangles.length;i+=3){
    const a=triangles[i]
    triangles[i]=triangles[i+1]
    triangles[i+1]=a
  }
  const aprons=[]
  for(const {row,r,length,skew} of logs){
    const g=sill.clone()
    const {position:p,uv}=g.attributes
    for(let i=0;i<=sections;i++){
      const t=i/sections-.5,u=length*t
      const axis=r*.48*(.018*Math.cos(8*t)+.006*Math.sin(24*t))-u*Math.sin(skew)
      const patch=.5+.3*Math.sin(23*t+row)+.2*Math.sin(47*t+3*row)
      const shoulder=smoothstep(Math.abs(t),.27,.5)
      const lip=axis+.045*r+.01*Math.sin(i+row)
      for(let k=0;k<=bands;k++){
        const f=k/bands,at=k*(sections+1)+i
        const j=row+(lip+(f-.4)*(.12+.086*patch))/.17
        const q=sample(j,u)
        const height=Math.min(.066,.029+.033*patch+.012*shoulder)*Math.sin(f*Math.PI)
        q.y+=height-.012+.009*(rnd()-.5)
        p.setXYZ(at,...q)
        uv.setXY(at,.5+u/18.48,j/216)
        if(k===3&&rnd()<.63){
          const size=.008+.021*rnd()**2+.009*shoulder
          chips[1](i%3?0xb29065:0x735337,q.x,q.y,q.z,size,size*.84,size,.28,i+row)
        }
      }
    }
    // Seat clusters in the new sediment without perturbing the trail seed.
    let gravelSeed=8749+row*193
    const randomGrain=()=> (gravelSeed=gravelSeed*16807%2147483647)/2147483647
    for(let i=2;i<sections;i++){
      const clump=Math.sin(.38*i+row)+.48*Math.sin(1.71*i)
      if(clump<.15||randomGrain()<.37)continue
      const count=1+Math.floor(4*randomGrain())
      for(let j=0;j<count;j++){
        // Barycentric placement on the same triangles that receive shadows.
        const rowIndex=1+Math.floor(randomGrain()*3)
        const face=6*(rowIndex*sections+i)+3*Math.floor(randomGrain()*2)
        const a=new T.Vector3().fromBufferAttribute(p,triangles[face])
        const b=new T.Vector3().fromBufferAttribute(p,triangles[face+1])
        const c=new T.Vector3().fromBufferAttribute(p,triangles[face+2])
        const u=Math.sqrt(randomGrain()),v=randomGrain()
        a.multiplyScalar(1-u).addScaledVector(b,u*(1-v)).addScaledVector(c,u*v)
        const size=.006+.015*clump*randomGrain()
        chips[(i+j)%4](j?0x725335:0x9a7951,a.x,a.y-.22*size,a.z,
          size,.71*size,.84*size,.4,j+row+i)
      }
    }
    g.computeVertexNormals()
    aprons.push(g)
  }
  // Sorted gravel at the wash line, bedded on the actual trail triangles.
  for(let i=0;i<240;i++){
    const u=2.04*rnd()-1.02,q=sample(199.8+3.9*rnd(),u)
    if(q.y<-.07||q.y>.15)continue
    const r=.014+.042*rnd()**2
    chips[i%4](i%3?0x625441:0x96836a,q.x,q.y,q.z,r,.79*r,.78*r,.25,i)
  }
  if(aprons.length){
    const deposits=new T.Mesh(mergeGeometries(aprons),earth)
    deposits.name='West riser soil'
    scene.add(deposits)
  }
}

// Accumulated duff follows the actual triangles, especially at the inside
// of the hairpin where the strip narrows. Keep a separate scatter seed.
function switchbackVerge(sample,fallen,chips,fronds,roots){
  let seed=737
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647
  const up=new T.Vector3(0,1,0)
  const tones=[0x865331,0xc3894b,0x806339,0x644432,0xa48e54]
  // Debris trapped beside the timber, with a few half-buried twigs.
  for(let row=21;row<=60;row+=3){
    if(row%29<=2)continue
    for(const side of [-1,1]){
      const near=side*(.42+.3*rnd())
      for(let j=0;j<12;j++){
        const s=.044+.055*rnd(),u=near+.35*(rnd()-.5)
        const p=sample(row-.78-.5*rnd(),u)
        fallen(tones[j%5],p.x,p.y+.004,p.z,s,s*.71,s*.5,.11*rnd(),j*2.4+row,.15*rnd())
      }
      const path=[]
      for(let j=0;j<6;j++){
        const p=sample(row+.9+.13*j,near+side*(.07*j+.039*Math.sin(j+row)))
        p.y+=j===0||j===5?-.016:.008
        path.push(p)
      }
      roots.root(path,.016,row+side)
    }
  }
  // Debris in the hollows just below each lip. Sample the same tread
  // triangles for the center and the blade pitch, even across a slope.
  for(let row=21;row<=60;row+=3){
    if(row%29<=2)continue
    for(let i=0;i<3;i++){
      const center=.63*Math.sin(row*1.72+i*2.39)
      for(let j=0;j<7;j++){
        const u=center+.19*Math.sin(4*j+i+row)
        const t=row+.61+.36*Math.sin(7*j+row)**2
        const p=sample(t,u),yaw=row+j*2.4+i
        const n=sample(t,u+.01).sub(p).cross(sample(t+.02,u).sub(p)).normalize()
        if(n.y<0)n.negate()
        n.applyAxisAngle(up,-yaw)
        const size=.039+.043*Math.cos(3.1*row+4*j)**2
        const pigment=[0x674228,0x806344,0x55482c,0x473527,0x72583e][(j+row+i)%5]
        fallen(pigment,p.x,p.y+.002,p.z,size,size*.46,size*.39,
          Math.atan2(n.z,n.y),yaw,-Math.asin(n.x))
      }
    }
  }
  for(let i=0;i<370;i++){
    const side=i%2?1:-1,row=2+57*rnd(),u=side*(.14+1.18*Math.sqrt(rnd()))
    for(let k=0;k<6;k++){
      const j=row+1.56*rnd(),v=u+.29*rnd()-.145,p=sample(j,v)
      const yaw=6.28*rnd(),r=.019+.066*rnd()**2
      if(k<3){
        const normal=sample(j,v+.012).sub(p).cross(sample(j+.07,v).sub(p)).normalize()
        if(normal.y<0)normal.negate()
        normal.applyAxisAngle(up,-yaw)
        fallen(tones[(i+k)%5],p.x,p.y+.002,p.z,r,r*.52,r*.5,
          Math.atan2(normal.z,normal.y),yaw,-Math.asin(normal.x))
      }else chips[(k+i)%4](i%2?0x655241:0x9b7856,p.x,p.y-.003,p.z,r*.6,r*.36,r*.47,0,yaw)
    }
    if(i%5)continue
    const p=sample(row,side*(.99+.46*rnd()))
    for(let k=0;k<7;k++){
      const l=.16+.34*rnd()
      fronds(k%2?0x628139:0x3e5b24,p.x,p.y-.021,p.z,l*1.23,l,l,.65-.16*k,i+2.4*k,rnd()-.5)
    }
  }
}

export function riverPath(scene,{earth,edge},steps,lowerSteps,ledges,fronds,chips,fallen,curled){
  const hill=bankSlope(scene,earth,ledges,fronds)
  let seed=3814
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647
  // Rounded stones sunk into the shared edge of the two trail meshes.
  // Leave the central walking strip between their inner faces.
  const stone=new T.SphereGeometry(1,48,28)
  const vertices=stone.attributes.position
  for(let i=0;i<vertices.count;i++){
    const x=vertices.getX(i),y=vertices.getY(i),z=vertices.getZ(i)
    const crust=.058*Math.sin(6*x+z)*Math.cos(5*z+2*y)+.018*Math.cos(21*x-7*y)*Math.sin(14*z)
    vertices.setXYZ(i,x*(1+crust),y*(1+crust)+.089*x-.035*z,z*(1+crust))
  }
  stone.computeVertexNormals()
  const boulders=batch(scene,stone,'rock')
  const logs=[]
  const rows=72,cols=32
  const geo=new T.PlaneGeometry(1,1,cols,rows*3)
  const {position,uv}=geo.attributes
  for(let j=0;j<=rows*3;j++){
    const t=j/(rows*3),p=descent.getPointAt(t),dir=descent.getTangentAt(t)
    const side=new T.Vector3(-dir.z,0,dir.x).normalize()
    const tread=smoothstep(t,.04,.16)*(1-smoothstep(t,.86,.98))
    const flight=smoothstep(Math.abs(j-183),3,6)
    const lower=smoothstep(t,.62,.74)
    const rise=[.009*lower,-.045+.023*lower,.045][j%3]*tread*flight
    for(let i=0;i<=cols;i++){
      const k=j*(cols+1)+i,u=(i-cols/2)*.14
      const shoulder=smoothstep(Math.abs(u),.69,1.42)
      const skirt=smoothstep(Math.abs(u),1.25,2.24)
      const q=p.clone().addScaledVector(side,u)
      q.y+=rise*(1-shoulder)+.014*(rnd()-.5)+shoulder*(.15+.12*Math.sin(5*u+38*t)+.06*rnd())
      // Packed soil rolls over the log ends at staggered distances.
      const toe=smoothstep(Math.abs(u),.42+.11*Math.sin(j+u),.91)
      q.y+=lower*flight*tread*toe*(.034+.022*Math.cos(2.4*j+4*u))
      // Sink the outer rings into the hillside. Keep the first seam exact.
      if(skirt)q.y=lerp(q.y,hillside(q.x,q.z).height-.25,skirt)
      const col=44+u/.21,left=Math.floor(col)
      q.lerp(edge[left].clone().lerp(edge[left+1],col-left),1-smoothstep(t,0,.048))
      position.setXYZ(k,...q)
      uv.setXY(k,.5+u/18.48,t)
      if(!shoulder||skirt||rnd()>.105||p.y<.08)continue
      const r=.15+.32*rnd()
      if(rnd()<.42){
        if(t>.71)q.addScaledVector(side,Math.sign(u)*Math.max(0,.82+1.55*r-Math.abs(u)))
        // The seam bends twice in the first three rows. Keep only the
        // outer bed on the north side and bury the smaller south stone.
        if(j===0)boulders(0x51513c,q.x,q.y-.056,q.z+.175,.38,.32,.34,.06,1.75,.09)
        else if(j===1&&q.z< -7)boulders(0x565940,q.x,q.y-.054,q.z-.28,.59,.59,.53,.04,.46,.12)
        else if(!(j===2&&q.z< -7))ledges(0x575647,q.x,q.y-.14,q.z,r*1.3,r*.8,r,.15,j,.19)
      }
      else for(let h=0;h<6;h++){
        const l=.34+.59*rnd()
        fronds(h%2?0x466327:0x385427,q.x,q.y-.035,q.z,l,l,l,.53-h*.14,j+h*2.4,.15)
      }
    }
    if(j%3===0&&tread>.35&&j%29>2){
      // Keep all three draws even on the open landing so the upper trail stays stable.
      const turn=1-smoothstep(t,.19,.32)
      const bend=smoothstep(t,.62,.74),r=.69*turn+.84+.35*rnd()+(.65+.13*Math.cos(j*2.7))*bend
      const length=1.45+.32*rnd()+.28*bend+.21*turn
      const yaw=Math.atan2(side.x,side.z)+(.09+.07*bend)*(rnd()-.5)
      if(flight&&t>.68)logs.push({row:j,r,length,skew:yaw-Math.atan2(side.x,side.z)})
      if(flight)(t>.68||turn>0?lowerSteps:steps)(0xa38869,p.x,p.y+.012-(.019+.008*Math.sin(1.71*j))*bend+(t>.68?.011:0),p.z,r,length,r,Math.PI/2,yaw)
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
  dressBend(scene,position,cols,fallen,chips,fronds,logs,earth,curled)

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
  const pair=boulders.finish()
  pair.material.defines.TRAIL_BOULDERS=1
  pair.name="Switchback shoulder stones"
  return [hill,trail]
}
