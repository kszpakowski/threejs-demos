import * as T from 'three'

// Airfoil stations in airframe metres. The port outer panel has buckled
// upwards and the broken starboard edge exposes spars and thin rib webs.
const v=(...p)=>new T.Vector3(...p)
export const motor={span:2.47,y:-.45,front:-2.73,back:-1.55,radius:.48,hub:-3.08}
export function wingPoint(side,x,t,face=1){
  const u=Math.max(0,x-1.08)
  const lift=side>0?.108*u+.147*Math.max(0,x-2.82):.096*u+.067*Math.max(0,x-4.1)
  const taper=side<0?.117*Math.max(0,x-3):0
  const chord=2.63-.162*u-taper
  const z=-1.98+.071*u+.53*taper+t*chord
  const thickness=(.184-.012*u-.066*taper)*Math.sqrt(Math.max(0,1-(2*t-1)**2))*(1.34-.82*t)
  return v(side*x,-.855+lift+face*thickness+.054*Math.sin(t*Math.PI),z)
}

export function wing(side,{add,sheet,pipe,box,disc,ring,metal,skin,random,engineOnly=false,propellerOnly=false}){
  const dark=0x302a1f,alloy=0x82725b,paint=0xbcb89f
  if(!engineOnly){
    const end=side>0?5.12:7.68
    const point=(x,t,h)=>{
      const p=wingPoint(side,x,t,h)
      // Terminate each web between the skin (1.34 m) and the lining
      // (1.31 m), following the round belly rather than crossing the aisle.
      p.x=side*Math.max(x,Math.sqrt(Math.max(0,1.323**2-p.y**2)))
      return p
    }
    const N=32
    const tear=Array.from({length:N+1},(_,j)=>side>0?
      .12*Math.sin(j*.55)+.15*random()-.34*(j>19&&j<24?1:0):-.67*(1-Math.sqrt(1-(2*j/N-1)**2)))
    const edge=(j,h)=>{
      const x=end+tear[j]*(side<0||h===1?1:.72)
      const p=point(x,j/N,h)
      if(side<0)p.y=point(x,j/N,.22*h).y
      if(side>0)p.y+=.12*Math.sin(j*.81)*tear[j]-.04*random()
      return p
    }
    const ends=[-1,1].map(h=>tear.map((_,j)=>edge(j,h)))
    for(const [k,h] of [-1,1].entries()){
      skin()
      const rows=18
      const verts=[],indices=[]
      for(let i=0;i<=rows;i++){
        const x=1.02+(end-.78-1.02)*i/(rows-1)
        for(let j=0;j<=N;j++){
          const p=i===rows?ends[k][j]:point(x,j/N,h)
          verts.push(p)
          if(i*j===0)continue
          const n=i*(N+1)+j
          if(side>0&&i===rows&&h>0&&(j===6||j===22||j===23))continue
          indices.push(n-N-2,n-N-1,n,n,n-1,n-N-2)
        }
      }
      const g=new T.BufferGeometry().setFromPoints(verts)
      g.setIndex(indices)
      g.computeVertexNormals()
      add(h>0?paint:0x666653,g)
    }
    metal()
    for(let i=0;i<N;i++){
      const [bottom,top]=ends
      if(side<0)sheet(alloy,bottom[i],bottom[i+1],top[i+1],top[i])
      else{
        if(i%5===1)sheet(dark,point(end-.67,i/N,-1),bottom[i],top[i],point(end-.67,i/N,1))
        if(i%7===0)pipe(alloy,.012,point(end-.6,i/N,-.6),bottom[i],bottom[i].clone().add(v(.08,-.14,.02)))
        if(i%4===0){
          const p=top[i].clone().add(v(.07,-.12,.01))
          sheet(alloy,top[i],top[i+1],p.clone().add(v(0,.05,.024)),p)
        }
      }
    }
    for(const t of [.18,.47,.77,.94]){
      const rail=Array.from({length:18},(_,i)=>point(.96+(end-1.78)*i/17,t,1.015))
      if(side<0){
        const j=Math.round(t*N)
        rail.push(ends[1][j])
      }
      pipe(t===.77?dark:alloy,t===.77?.009:.0035,...rail)
      if(side>0&&t<.8)pipe(alloy,.024,point(end-.76,t,0),point(end-.3,t,0),point(end+.09,t,0))
    }
    for(let x=1.28;x<end-.8;x+=.57){
      pipe(0x857a63,.003,...Array.from({length:13},(_,i)=>point(x,i/12,1.015)))
      for(let j=1;j<22;j++)add(alloy,new T.OctahedronGeometry(.009),...point(x+.022,j/22,1.016).toArray())
    }

  }
  // Tapered nacelle and separate, slightly battered cowling petals.
  const x=side*motor.span,{y,front,hub}=motor
  const radial=(a,r,z)=>v(x+r*Math.sin(a),y+r*Math.cos(a),z)
  const profile=[[-.42,.09],[-.9,.26],[-1.45,.36],[-1.77,.435],[-1.94,.476],[-2.52,.484],[front,.441]]
  const tau=Math.PI*2
  if(!propellerOnly){
    skin()
    for(let i=0;i<36;i++){
      const a=i*tau/36,b=(i+1)*tau/36
      for(let j=1;j<profile.length;j++){
        const [z0,r0]=profile[j-1],[z1,r1]=profile[j]
        const tint=j<4?0x75684e:[0x94361e,0x9f3921,0x853725,0xa24023][Math.floor(i/3)%4]
        sheet(tint,radial(a,r0,z0),radial(b,r0,z0),radial(b,r1,z1),radial(a,r1,z1))
      }
      if(i%2===0){
        const lift=.48+random()*.048
        sheet(0x943523,radial(a,lift,-1.69),radial(b+.14,lift,-1.69),radial(b+.14,.478,-1.96),radial(a,.478,-1.96))
      }
      if(i%4===0)pipe(alloy,.009,radial(a,.49,-1.94),radial(a,.495,-2.47),radial(a,.45,front))
      for(const z of [-1.97,-2.47])add(alloy,new T.IcosahedronGeometry(.012),...radial(a,.49,z).toArray())
    }
    metal()
    for(const [z,r] of [[-1.95,.484],[-2.49,.487],[front,.44]])ring(alloy,x,y,z,r,.016)
    disc(0x110e0b,x,y,front+.06,.444,.05)
    for(let i=0;i<9;i++){
      const a=i*tau/9
      box(dark,...radial(a,.29,front),.139,.28,.15,0,0,-a)
      for(let j=0;j<7;j++)box(alloy,...radial(a,.197+.034*j,front),.156,.009,.166,0,0,-a)
      for(const d of [-.085,.085])pipe(0x9e927a,.01,radial(a+d,.39,front-.081),radial(a+d,.14,front-.139))
    }
  }else metal()
  disc(alloy,x,y,front-.16,.118,.34)
  for(const z of [front-.12,hub+.06,hub])disc(dark,x,y,z,.139,.043)
  for(let i=0;i<(side>0?2:3);i++){
    // The impact folded one blade forward and tore off the third at its root.
    const a=side>0?(i===0?-.33:3.79):.35+i*tau/3
    const blade=(r,w,z)=>radial(a,r,hub+z).add(v(w*Math.cos(a),-w*Math.sin(a),w*.85))
    const stations=[[.055,.046,0],[.22,.082,0],[.56,.124,-.026],[.87,.107,-.11],[1.09,.064,-.18],[1.125,.037,-.19]]
    for(let j=1;j<stations.length;j++){
      const [r,w,d]=stations[j-1],[r2,w2,d2]=stations[j]
      const corners=(r,w,d)=>[blade(r,w,d),blade(r,0,d-.031),blade(r,-w,d),blade(r,0,d+.02)]
      const lo=corners(r,w,d),hi=corners(r2,w2,d2)
      for(let k=0;k<4;k++)sheet(j===5?0x9c6e2d:0x232520,lo[k],lo[(k+1)%4],hi[(k+1)%4],hi[k])
    }
  }
  disc(alloy,x,y,hub-.043,.106,.06)
  disc(0x925332,x,y,hub-.09,.06,.049)
  for(let k=0;k<8;k++)disc(0xb19361,...radial(k*tau/8,.084,hub-.084).toArray(),.012,.025)
}
