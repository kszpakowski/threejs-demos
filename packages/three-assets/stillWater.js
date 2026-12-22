import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {escarpment,ferns} from './waterBanks.js'
import {basinLip} from './riverStone.js'
import {outlets,spills,mainChannel,sideChannel,channel,curtain} from './riverWater.js'
import {detailMaterial} from './detailMaps.js'
import {noise,poolMaterial} from './poolMaps.js'

const {smoothstep:s,lerp:mix,clamp}=T.MathUtils
const {cos,sin,PI}=Math
const contacts=rows=>rows.map(([x,,z,w])=>[x,z,.21+w*.43])
// Each footprint includes a cross-section of the rock beneath the shallows.
// The river crop follows the visible reach, excluding the hidden far plane.
const profiles={
  poolSurface:[0,3.8,7.1,7.9,0,1.08,outlets.map((p,i)=>[p.x,p.y,i?.56:.84])],
  cenotePool:[0,0,11.3,11.6,0,1.24,[]],
  lower:[7,-12.97,3.58,3.4,6,.64,contacts(spills.slice(0,3))],
  upper:[7,-18.14,3.58,2.52,6.72,.69,contacts(spills.slice(3))],
  ravineSpill:[7.44,-39.55,3.22,2.93,-4.25,.78,[[6.74,-39.45,.59],[7.44,-39.45,.85],[8.08,-39.45,.46]]]
}

function paint(g,fn){
  const {position:p,uv}=g.attributes
  const colors=new T.BufferAttribute(new Float32Array(p.count*3),3)
  for(let i=0;i<p.count;i++){
    const c=fn(p,uv,i)
    colors.setXYZ(i,c.r,c.g,c.b)
  }
  g.computeVertexNormals()
  return g.setAttribute('color',colors)
}

// Flatten the bedding planes and split their edges along oblique joints.
// Project gravel and moss in metres rather than stretching one tile per stone.
function rock(x,y,z,w,h,d,angle,level,seed,detail){
  const g=new T.SphereGeometry(1,detail?11:5,detail?7:3)
  const {position:p}=g.attributes
  for(let i=0;i<p.count;i++){
    const a=p.getX(i),b=p.getY(i),c=p.getZ(i)
    const n=noise(a*2.7+seed,c*2.3+b)
    const power=t=>Math.sign(t)*Math.abs(t)**.73
    const radius=1+.33*n+.06*sin(15*b+seed+a*3)-.14*Math.exp(-15*Math.abs(a+.24*c+.08*n))
    p.setXYZ(i,w*(power(a)*radius+.14*b),h*(power(b)+.21*n+.16*a),d*power(c)*radius)
  }
  g.rotateY(angle).translate(x,y,z)
  const base=new T.Color(0x96846a).multiplyScalar(.69+.32*cos(seed))
  const moss=new T.Color(0x586629),wet=new T.Color(0x253d35)
  return paint(g,(pos,uv,i)=>{
    const a=pos.getX(i),b=pos.getY(i),c=pos.getZ(i)
    uv.setXY(i,.78*(a+.59*b),.78*(c-.77*b))
    const grain=noise(a*4+b,c*4-seed)
    const dry=s(b-level+.045*grain,-.06,.15)
    const lichen=s(grain+.62*(b-y)/h+.25*sin(seed),.17,.73)
    return base.clone().lerp(moss,lichen).lerp(wet,(1-dry)*.77)
      .multiplyScalar(clamp(.65+.43*(b-y)/h+.29*grain,.16,1.27))
  })
}

export function buildPool(local,id){
  const [cx,cz,rx,rz,level,depth,sources]=profiles[id]
  const cave=id==='cenotePool',river=id==='poolSurface',fall=id==='ravineSpill'
  const scale=rx/4,span=Math.max(rx,rz)*(cave?3.7:2.55)
  let seed=547
  const random=()=> (seed=seed*16807%2147483647)/2147483647
  function contour(a){
    const u=cos(a),v=sin(a)
    const r=1+.15*noise(3*u,3*v)+.074*noise(9*u,9*v)+.04*sin(7*a)
    const throat=cave?Math.max(0,v)**22:0
    const shape=t=>Math.sign(t)*Math.abs(t)**(cave||fall?.89:.68)
    let x=rx*r*shape(u)+throat*3,z=rz*r*shape(v)+throat*7.7
    if(id==='lower'&&v>0)x*=1-.59*v**4
    if(id==='lower'&&v<0)z=Math.max(z,-2.67+.1*sin(4*x))
    if(river&&v<0)z*=.77
    if(river){
      x+=1.76*sin(3*v)+.73*v
      z+=1.55*u*(.4+.6*s(v,-.32,.32))
    }
    if(fall)z+=.55*u
    if(cave)x*=1+.14*sin(3*a)
    if(id==='lower')x*=1-.14*sin(3*a)
    return [x,z]
  }
  const floor=new T.RingGeometry(0,1,96,23).rotateX(-PI/2)
  const water=floor.clone()
  for(const g of [floor,water]){
    const bed=g===floor
    paint(g,(p,uv,i)=>{
      const r=Math.floor(i/97)/23,a=-2*PI*(i%97%96)/96
      const [dx,dz]=contour(a)
      const x=cx+dx*r,z=cz+dz*r
      const n=noise(x/scale,z/scale),grain=noise(x*4/scale,z*4/scale)
      const shelf=s(r+.096*n,.48,.96)
      const shade=clamp(.24+shelf*.6+.34*n+.11*grain,0,1)
      let y=level
      const c=new T.Color()
      if(bed){
        const scour=depth*(1-.79*shelf+.18*n+.09*grain)
        y-=scour*(1-r**16)
        uv.setXY(i,x*.51/scale,z*.51/scale)
        c.setHex(cave?0x062b28:0x09312f).lerp(new T.Color(0x9b8b68),shade**1.6)
        c.multiplyScalar(.8+.34*grain+.36*cos(x/scale+1.6*n))
        if(cave){
          const shaft=Math.exp(-.068*((x+.78)**2+(z-.64)**2))
          c.lerp(new T.Color(0x12837b),.41*shaft).multiplyScalar(.37+1.81*shaft)
        }
      }else{
        let lift=.014*n+.012*grain,white=0
        for(const [u,v,w] of sources){
          const d=Math.hypot(x-u,z-v)/w
          lift+=.059*Math.cos(9*d+n*2)*Math.exp(-1.28*d)
          white+=Math.exp(-1.36*d*d)*(.87+.36*grain)
        }
        y+=lift*(1-r**8)
        uv.setXY(i,(x-cx)/span+.5,(z-cz)/span+.5)
        c.setHex(cave?0x104641:0x0b4142).lerp(new T.Color(0x59958b),shade)
        if(cave)c.multiplyScalar(.34+.68*Math.exp(-.031*(x*x+z*z)))
        c.lerp(new T.Color(0xf6fffc),Math.min(1,white))
      }
      p.setXYZ(i,x,y,z)
      return c
    })
  }
  function add(name,g,m){
    const mesh=new T.Mesh(g,m)
    mesh.name=name
    local.add(mesh)
  }
  const stone=detailMaterial('riverbed',{side:T.DoubleSide,vertexColors:true,roughness:.87})
  for(const t of [stone.map,stone.normalMap,stone.roughnessMap])t.wrapT=T.RepeatWrapping
  add('Submerged shelf',floor,stone)
  add('Ripples',water,poolMaterial({cx,cz,span,scale,sources,id}))
  const stones=[],sites=[]
  function anchor(g,amount){
    const p=g.attributes.position
    let best=0
    for(let i=1;i<p.count;i++)if(p.getY(i)>p.getY(best))best=i
    sites.push([p.getX(best),p.getY(best)-amount*.12,p.getZ(best),amount,random()*7])
  }
  // The rock skirt returns below the shelf. Alternating shelves emerge
  // on the windward bank, leaving an open shingle beach on the other side.
  const skirt=new T.PlaneGeometry(1,1,96,17)
  stones.push(paint(skirt,(p,uv,i)=>{
    const a=-(i%97%96)*PI/48,row=Math.floor(i/97)
    const t=Math.min(1,row/10),under=Math.max(0,(row-10)/7)
    const [dx,dz]=contour(a)
    const n=noise(dx/scale,dz/scale),grain=noise(8*a,13*t)
    const low=clamp(.42-.54*sin(a)+.21*cos(4*a)+.24*n,.04,1)
    const shoulder=s(cos(3.1*a+sin(a))+.51*n-.66*sin(a),-.46,.69)
    const h=low*(cave?1.51:river?.44:.44)*(.09+shoulder)
    const eroded=.103*n+.055*grain+.039*sin(17*a)
    const footing=.036+.045*sin(6*a)+.074*noise(3*dx,2*dz)
    const r=(1-.021*sin(t*PI*2)+(.07+.14*shoulder)*s(t,.05,.56)
      +(footing-.088)*s(t,.72,1)+eroded*sin(PI*t))*(1-under)
    const x=cx+dx*r,z=cz+dz*r
    const up=h*sin(Math.min(1,t*1.72)*PI)*(1+.43*grain+.39*n)
    const wall=level+scale*(up-.16*s(t,.46,.74)+.17*grain*sin(PI*t))
      -depth*(.72+.21*noise(dx,dz))*s(t,.68,1)
    const bottom=level-depth*(1.46+.085*noise(x,z))
    const y=mix(wall,bottom,s(under,0,.68))
    p.setXYZ(i,x,y,z)
    uv.setXY(i,.76*(x+.47*y),.76*(z-.83*y))
    const c=new T.Color(0x95836c).lerp(new T.Color(0x5c6927),s(n+grain,-.27,.53))
    return c.multiplyScalar(.37+1.12*up+.24*grain+.18*n)
  }))
  // Low splintered fragments bridge the transition into the bed.
  for(let i=0;i<115;i++){
    const a=2*PI*random(),[dx,dz]=contour(a),r=.89+.23*random()
    const size=scale*(.038+.28*random()**2)
    const x=cx+dx*r,z=cz+dz*r
    if(z<cz&&Math.abs(x-cx)<rx*.69)continue
    stones.push(rock(x,level-.028*scale,z,size*1.36,size*(.21+.53*random()),size*.78,-a+.28*random(),level,i,false))
  }
  for(let i=0;i<64;i++){
    const a=i*2.39996,[dx,dz]=contour(a)
    const radius=.91+.105*random()
    const bank=s(.63*cos(3*a+.9)-.65*sin(a)+.36*sin(7*a-1)+.57*random(),.13,.91)
    const size=(.083+.49*random()**2)*scale
    const x=cx+dx*radius,z=cz+dz*radius
    const h=size*(.28+bank*(cave?1.38:.57))
    if(!river&&!cave&&z<cz-1.72&&Math.abs(x-cx)<2.57)continue
    const boulder=rock(x,level-.07*scale,z,size*1.42,h,size*.73,-a+random(),level,i,size>.32*scale)
    stones.push(boulder)
    if(bank>.54&&h>.24*scale&&sites.length<10)anchor(boulder,size*1.47)
  }
  for(let i=0;i<127;i++){
    const a=2*PI*random(),[dx,dz]=contour(a)
    const r=.33+.63*Math.sqrt(random()),size=(.035+.31*random()**3)*scale
    const x=cx+dx*r,z=cz+dz*r
    const row=Math.round(r*23),col=Math.round(96-a*48/PI)
    const y=floor.attributes.position.getY(row*97+col)
    stones.push(rock(x,y,z,size,size*.71,size*.89,a,level,i,false))
  }
  // Graded gravel and small bedding fragments sit on the same irregular
  // bank profile as the larger ledges. Concentrate fines at low points.
  const ledge=skirt.attributes.position
  for(let i=0;i<248;i++){
    const j=Math.floor(random()*96),row=1+Math.floor(random()*5)
    const k=j+row*97
    const radius=scale*(.026+.137*random()**3)
    const x=ledge.getX(k),y=ledge.getY(k),z=ledge.getZ(k)
    if(z<cz-1.6&&!river&&!cave&&Math.abs(x-cx)<2.8)continue
    const chip=rock(x,y-.07*radius,z,radius*1.41,.63*radius,radius*.92,random()*PI,level,i,false)
    stones.push(chip)
    if(radius>.116*scale&&i%3===0&&y>level+.06*scale)anchor(chip,radius*2.7)
  }
  // Expose fractured lower bedding on the section faces. Anchor each
  // piece along the vertical return, below the waterline and above the base.
  for(let i=0;i<99;i++){
    const j=i*37%96,k=j+(7+i%4)*97
    const x=ledge.getX(k),z=ledge.getZ(k),y=ledge.getY(k)
    const radius=scale*(.128+.28*noise(x+4,z+1)**2+.13*(1+sin(7.43*i)))
    const piece=rock(x,y,z,radius*1.17,radius*(.42+.2*sin(i)),radius*.77,i*.83,level,i,false)
    stones.push(piece)
  }
  if(river){
    // Weathered faces span the exposed cut, with roots following the crest.
    for(let i=0;i<96;i++){
      const k=i+97*(3+i%4)
      const x=ledge.getX(k),z=ledge.getZ(k),y=ledge.getY(k)
      if(z<cz-3&&Math.abs(x)<4)continue
      const w=.41+.28*sin(7*i)+.23*cos(i*4)**2
      const slab=rock(x,y-.18,z,w*1.35,.35+w*.33,w,-i*.17,level,i,true)
      stones.push(slab)
      if(i%7===1&&y>.09)anchor(slab,1.1*w)
    }
  }
  if(fall){
    stones.push(escarpment(cx,-41.99,-5.1,10.45,3.63,1.77,paint))
    for(let i=0;i<23;i++){
      const sign=i%2?1:-1,t=i/23
      const slab=rock(cx+sign*(.88+.33*random()),5.02-.94*t,-42.98+2.94*t,
        .42,.38+.39*random(),.69,.2,level,i,true)
      stones.push(slab)
      if(i%4===0)anchor(slab,.78)
    }
    for(let i=0;i<13;i++){
      const slab=rock(cx+(i%2?1:-1)*(1.24+random()),-3.85+8.32*random(),-41.13,
        .61+.52*random(),.57+1.39*random()**2,1.05,.32*sin(i),level,i,true)
      stones.push(slab)
      anchor(slab,.84+.76*random())
    }
    // A fractured buttress sits behind the stream, rising from the pool
    // and carrying the projecting lip on the windward side.
    for(const [x,y,z,w,h,d] of [[6.64,.52,-40.17,.73,.68,.94],[6.2,-2.36,-40.93,1.02,2.4,1.12],[8.93,1.12,-40.74,1.11,2.82,.94],
      [7.23,3.55,-41.35,1.16,1.27,1.23],[7.35,-3.99,-40.55,.91,.85,.58]]){
      const buttress=rock(x,y,z,w,h,d,.13,level,x,true)
      stones.push(buttress)
      anchor(buttress,.86)
    }
    // Projecting spurs break up the shadowed wall behind the spray.
    for(let i=0;i<17;i++){
      const y=-4+i*.49,x=7.44+(.71+.4*cos(2*i))*(i%3?1:-1)
      const slab=rock(x,y,-40.38,.68,.44+.29*cos(i),.84+.13*sin(i),i*.71,level,i,true)
      stones.push(slab)
      if(i%3===0)anchor(slab,.78)
    }
    for(let i=0;i<14;i++){
      const sign=i%2?1:-1,x=cx+sign*(1.29+.87*random())
      const z=-40.43+.28*cos(i),length=1.6+5.23*random()
      const path=new T.CatmullRomCurve3([
        new T.Vector3(x,4.52,z-1.6),new T.Vector3(x-.18,4.3,z-.37),
        new T.Vector3(x+.14,3.32,z+.09),new T.Vector3(x+.18,4.13-length,z+.29)])
      const vine=new T.TubeGeometry(path,15,.013+.029*random(),4,false)
      stones.push(paint(vine,(p,uv,j)=>new T.Color(0x485621).multiplyScalar(.69+.26*cos(j))))

    }
  }
  if(cave){
    // A fallen fig bridges the rear shelf and the partly submerged islet.
    for(let i=0;i<13;i++){
      const t=i*.47,r=i===0?.28:.035+.074*cos(7*t)**2
      const path=new T.CatmullRomCurve3([
        new T.Vector3(-3.1+.36*cos(t),1.55,-8.32),
        new T.Vector3(-2.87+.28*cos(t),1.23+.46*sin(t),-6.57),
        new T.Vector3(-2.28+.28*cos(t),.67+.26*sin(t),-4.11),
        new T.Vector3(-1.6+.34*sin(t),.47+.31*cos(t),-1.42),
        new T.Vector3(-.69+.75*cos(t),.51+.27*sin(t),.41),
        new T.Vector3(-.51+1.57*cos(t),-.54,1.1+sin(t))])
      stones.push(paint(new T.TubeGeometry(path,23,r,5,false),
        (p,uv,j)=>new T.Color(0x584029).multiplyScalar(.77+.27*cos(j*.87))))
    }
    // Roots descend from the projecting lip. Their feet run
    // over the rock shelf into the pool rather than ending at the surface.
    const island=[[-.62,.68,1.18],[.91,-.22,.93],[-1.21,-.85,.81]]
    for(const [x,z,r] of island){
      stones.push(rock(x,-.48,z,r,r*1.17,r*.93,x,level,r,true))
    }
    for(let i=0;i<19;i++){
      const x=-8.2+i*.69,z=-8.07+.5*sin(2*x)
      const curve=new T.CatmullRomCurve3([
        new T.Vector3(x,3.8,z-.62),new T.Vector3(x+.19,3.02,z+.47),
        new T.Vector3(x+.36,1.49,z+.57),new T.Vector3(x+.31,.39,z+.76),
        new T.Vector3(x+.66,-.45,z+.98)])
      const root=new T.TubeGeometry(curve,13,.018+.071*random(),5,false)
      stones.push(paint(root,(p,uv,j)=>new T.Color(0x5b4124).multiplyScalar(.6+.31*sin(j))))
    }
    // A recess at the back catches the cool reflected light under the vault.
    stones.push(escarpment(-2,-10.4,-1.83,6.82,8.8,2.77,paint))
    // Fine, near-vertical aerial roots beside the heavier calcite teeth.
    for(let i=0;i<21;i++){
      const x=-7.63+11.7*random(),z=-7.52+.71*cos(x)
      const end=-.31+2.9*random()**3
      const root=new T.TubeGeometry(new T.CatmullRomCurve3([
        new T.Vector3(x,4.17,z-1.7),new T.Vector3(x+.27,3.7,z-.26),
        new T.Vector3(x+.12,2.79,z+.19),new T.Vector3(x+.017,1.37+.56*end,z+.28),
        new T.Vector3(x+.14,end,z+.31)]),14,.025+.016*sin(i),4,false)
      stones.push(paint(root,(p,uv,j)=>new T.Color(0x664a24).multiplyScalar(.72+.21*sin(j))))
    }
    // Calcite curtains beneath the recess. The thin aprons share the
    // ledge above and taper at different heights over the dark water.
    for(let i=0;i<27;i++){
      const x=-8.36+12.6*random(),r=.16+.72*random()**3
      const length=1.27+random()*3.04
      const drip=new T.CylinderGeometry(r,.08*r,length,7,5)
      stones.push(paint(drip,(p,uv,j)=>{
        const t=uv.getY(j)
        const z=-8.16+.68*sin(x*.93)
        p.setXYZ(j,x+p.getX(j)+.14*sin(2*t+i),4.13-(1-t)*length,z+p.getZ(j))
        return new T.Color(0x9e8866).multiplyScalar(.31+.48*t+.15*sin(j))
      }))
    }
    for(let i=0;i<18;i++){
      const slab=rock(-9+i*.8,1.25+1.16*sin(i*1.51),-9+random(),1.54,.59,1.68,i,level,i,true)
      stones.push(slab)
      if(i%3===0)anchor(slab,1.37)
    }
  }
  if(river||id==='lower'||id==='upper'){
    const feeds=[]
    if(river){
      const rockLine=[[-.28,-2.16,1.08],[1.21,-1.26,.81],[2.99,-.48,.61],[4.32,-1.19,.88],[5.41,-2.38,1.45]]
      for(const [x,z,r] of rockLine){
        const slab=rock(x,.17,z,r,.79*r,r*1.17,.23,level,4*x,true)
        stones.push(slab)
        if(r>.76)anchor(slab,r)
      }
      for(const [i,path] of [mainChannel,sideChannel].entries()){
        feeds.push(channel(path.slice(-5),i,false,true))
        const g=channel(path.slice(-5),i,true,true)
        stones.push(paint(g,(p,uv,j)=>new T.Color(0x584e39).multiplyScalar(.52+.3*sin(j))))
      }
      stones.push(escarpment(3.35,-3.37,-1.03,2.25,2.91,1.56,paint))
    }else{
      const high=id==='upper'
      const lip=basinLip(high)
      stones.push(paint(lip,(p,uv,i)=>{
        const bank=uv.getX(i)
        const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
        uv.setXY(i,x*.76,(z-.83*y)*.76)
        return new T.Color(0xa48659).lerp(new T.Color(0x41491c),.76*bank).multiplyScalar(.74+.41*noise(x*3,z-y))
      }))
      if(!high){
        // Keep the water feeding the three notches visible beyond the lip.
        const reach=new T.PlaneGeometry(1,1,42,12)
        const slab=reach.clone()
        for(const piece of [reach,slab]){
          paint(piece,(p,uv,i)=>{
            const a=uv.getX(i)-.5,t=uv.getY(i)
            const x=7+a*(5.79-.81*t+.14*sin(t*9)),z=-15.58-t*(2.14+.26*sin(x*3))
            const edge=Math.max(s(Math.abs(a),.33,.5),s(t,.83,1))
            const plane=6.72+.017*noise(4*x,4*z)
            if(piece===slab)p.setXYZ(i,x,plane-.44+.62*edge,z)
            else p.setXYZ(i,7+(x-7)*.941,plane,-15.58+(z+15.58)*.941)
            uv.setXY(i,x*.41,z*.41)
            return new T.Color(piece===slab?0x7d734c:0x307870)
          })
        }
        stones.push(slab)
        // Return the shelf around the full upstream and side edges.
        // The bottom footprint flares into the lower bank and seals the
        // unsupported overhang from the reverse and low viewpoints.
        const border=[]
        for(let i=12;i>=0;i--)border.push(i*43)
        for(let i=1;i<=42;i++)border.push(i)
        for(let i=1;i<=12;i++)border.push(i*43+42)
        const edgeWall=new T.PlaneGeometry(1,1,border.length-1,8)
        stones.push(paint(edgeWall,(p,uv,i)=>{
          const j=i%border.length,t=Math.floor(i/border.length)/8
          const v=border[j],top=slab.attributes.position
          const x=top.getX(v),z=top.getZ(v)
          const b=noise(x*4+t,z*2+t*9)
          const r=(.11+.19*b+.09*sin(t*19))*Math.sin(PI*t)+.18*t
          const y=mix(top.getY(v),5.41+.11*b,t)
          p.setXYZ(i,x+(x-7)*r,y,z+(z+15.2)*r)
          uv.setXY(i,j*.086,t)
          return new T.Color(0x807355).multiplyScalar(.39+.61*(1-t)+.37*b)
        }))
        for(let j=0;j<border.length;j+=4){
          const k=border[j],p=slab.attributes.position
          const size=.32+.4*random()
          const outcrop=rock(p.getX(k),6.08,p.getZ(k),size,.71+.17*random(),size,.17*j,level,j,true)
          stones.push(outcrop)
          if(j%12===0)anchor(outcrop,size)
        }
        const upstream=detailMaterial('water',{vertexColors:true,transparent:true,opacity:.66,depthWrite:false,roughness:.27,side:T.DoubleSide})
        for(const t of [upstream.map,upstream.normalMap,upstream.roughnessMap])t.wrapT=T.RepeatWrapping
        add('Upper shallows',reach,upstream)
      }
      const first=high?3:0
      for(let j=first;j<(high?5:3);j++)feeds.push(curtain(spills[j],j,true))
      for(let i=0;i<12;i++){
        const side=i%2?1:-1
        const slab=rock(7+side*(2.9+.43*random()),level+.11,-(high?20.72:15.74)+.86*random(),
          .68,.34+.43*random(),.73,i,level,i,true)
        stones.push(slab)
        if(i%3===0)anchor(slab,.69)
      }
    }
    const flow=mergeGeometries(feeds)
    paint(flow,(p,uv,i)=>{
      const u=uv.getX(i)
      uv.setXY(i,river?u+.5:u,(p.getZ(i)-p.getY(i))*.41)
      return new T.Color(0xcfe8e7).multiplyScalar(.86+.26*noise(11*u,p.getY(i)))
    })
    const film=detailMaterial('whitewater',{side:T.DoubleSide,vertexColors:true,transparent:true,roughness:.48,depthWrite:false})
    for(const t of [film.map,film.normalMap,film.roughnessMap])t.wrapT=T.RepeatWrapping
    add('Incoming water',flow,film)
    local.children.at(-1).renderOrder=1
  }
  add('Wet limestone',mergeGeometries(stones),stone)
  ferns(local,sites)
}
