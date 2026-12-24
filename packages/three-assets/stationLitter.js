import * as T from 'three'

// Room-local metres. Keep these out of the loose catalog exports and
// independent of the planting seed. Everything joins the fixed room mesh.
export function stationLitter(add){
  let seed=50137
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  const floor=.74
  const pick=colors=>colors[Math.floor(rand()*colors.length)]
  const litter=[0x865127,0xb67c37,0x897130,0x604124,0x49301a,0x97643a]

  // Crease each leaf along its midrib. Curl the tip, leaving the belly
  // touching the boards. Paper has a torn perimeter and a raised corner.
  function scrap(x,y,z,length,width,yaw,paper=false){
    const g=new T.PlaneGeometry(1,1,4,8)
    const p=g.attributes.position
    const curl=.035+.09*rand(),bend=rand()-.5
    for(let i=0;i<p.count;i++){
      const u=p.getX(i)*2,v=p.getY(i)*2
      const edge=paper?1-.13*rand():Math.pow(Math.max(0,1-v*v),.72)
      const lift=paper ? .005*Math.sin(v*5+u)**2+.13*width*Math.max(0,u+v-1)**2:
        width*.24*Math.abs(u)*edge+length*curl*v*v*(.65+.35*v)
      p.setXYZ(i,width*(u*edge*.5+bend*v*v*.32),lift,length*(v*.5+.024*rand()))
    }
    g.computeVertexNormals()
    add(g.rotateY(yaw).translate(x,y+.001,z),paper?pick([0xc3ac78,0xb99b65,0x96845c]):pick(litter),paper?8:0)
  }
  // Sifted plaster chips and leaf litter gather at the edges, with a
  // thinner trail blown into the aisle. Keep the entrance free.
  for(const [x,z,rx,rz,count] of [
    [-2.27,-3.6,.68,.57,100],[-1.21,-3.52,.62,.34,65],
    [1.32,-3.63,.65,.36,83],[2.43,-2.36,.63,.94,152],
    [2.67,-1.47,.66,.42,82],[.8,-2.58,1.18,.68,38]
  ]){
    for(let i=0;i<count;i++){
      const a=rand()*Math.PI*2,r=rand()**.65
      const px=x+rx*r*Math.cos(a),pz=z+rz*r*Math.sin(a)
      if(Math.hypot(px+2.39,pz+3.78)<.09 || Math.hypot(px-1.48,pz+3.34)<.135)continue
      if(pz< -3.94 || (px>2.55&&Math.abs(pz+2.11)<.06))continue
      if(i%4===0){
        const l=.044+.138*rand()
        scrap(px,floor,pz,l,l*(.24+.3*rand()),rand()*6.28)
      }else{
        const size=.004+.023*rand()**2
        add(new T.DodecahedronGeometry(1).rotateY(a).scale(size,.26*size,.52*size)
          .translate(px,floor+.21*size,pz),pick([0x96856a,0x55422e,0x392c18,0xa39a78]))
      }
    }
  }
  for(const [x,z,l,a] of [[-1.77,-3.64,.18,.68],[-1.18,-3.27,.09,-.34],
    [.65,-3.46,.24,-.25],[.82,-3.28,.19,.91],[1.76,-2.82,.15,1.1],
    [2.17,-2.15,.22,.46],[2.06,-1.87,.11,-.74]]){
    scrap(x,floor,z,l,l*.67,a,true)
  }
  // Two discarded open tins with oxidized rolled rims and dark interiors.
  function tin(x,z,r,h,yaw,upright=false){
    const place=(g,c)=>add(g.rotateZ(upright?0:Math.PI/2).rotateY(yaw).translate(x,floor+(upright?h/2:r+.0028),z),c)
    place(new T.CylinderGeometry(r,r,h,24,1,true),0x823911)
    place(new T.CylinderGeometry(r-.002,r-.002,h,24,1,true),0x362319)
    place(new T.CircleGeometry(r,24).rotateX(Math.PI/2).translate(0,-h/2,0),0x58412b)
    for(const t of [-.5,-.29,-.23,.23,.29,.5]){
      place(new T.TorusGeometry(r,.0028,6,24).rotateX(Math.PI/2).translate(0,t*h,0),0x93724b)
    }
  }
  tin(1.48,-3.34,.067,.17,2.1)
  tin(-2.39,-3.78,.052,.113,.92,true)
  // Paper fragments on the open right end and dry leaves along the desk lip.
  scrap(.89,1.52,-4.032,.139,.102,1.13,true)
  scrap(.766,1.52,-4.012,.079,.036,-.32)
  scrap(-.686,1.52,-4.018,.102,.049,1.15)
  scrap(-.562,1.52,-4.061,.066,.027,.69)
}
