import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {textureSurface} from '../surfaces.js'
import {batch} from '../instances.js'
import {applyTexture} from '../procedural.js'
import {palmFrond} from './botany.js'
import {pathZ} from './layout.js'

// Seat raised, fluted buttresses on the terrain, tracing smaller forks
// from the parent root into the litter. All roots share one bark draw.
export function trailDetails(scene,trails,hosts,fern,leaf){
  const roots=[]
  function root(path,radius,stamp,seed){
    const curve=new T.CatmullRomCurve3(path)
    const tube=new T.TubeGeometry(curve,24,radius,9)
    const {position:p}=tube.attributes
    for(let j=0;j<=24;j++){
      const t=j/24,center=curve.getPointAt(t)
      const w=radius*(1-0.93*t)*(1+0.09*Math.sin(t*21+seed))
      stamp(center.x,center.z,w*1.94,w*1.94,0,0.78)
      for(let i=0;i<=9;i++){
        const k=j*10+i
        const n=new T.Vector3().fromBufferAttribute(p,k).sub(center).normalize()
        n.multiplyScalar(w*(1+0.11*Math.cos(i*2*Math.PI/3+6*t)))
        n.y*=1+0.69*(1-t)
        p.setXYZ(k,center.x+n.x,center.y+n.y,center.z+n.z)
      }
    }
    tube.computeVertexNormals()
    roots.push(tube)
  }
  const selected=[]
  for(const host of hosts.sort((a,b)=>b.r-a.r)){
    const {x,z,attach,r,h,offset}=host
    const side=Math.sign(x),bank=Math.sign(offset)
    const {ground,stamp}=trails.get(side)
    if(selected.some(q=>Math.hypot(q.x-x,q.z-z)<1.36))continue
    selected.push(host)
    const base=ground(x,z)
    const trunk=t=>attach((base.y-attach(0).y+t)/(h+0.7))
    for(let i=0;i<6;i++){
      const a=i*1.06+x+Math.sin(z+i)*0.28
      const reach=0.93+2.7*r+0.54*Math.cos(i*5+x)
      const sink=0.5+0.5*Math.sin(i*8.15+z*2.7)
      const path=[trunk(0.28+1.1*r)]
      for(let j=0;j<=15;j++){
        const t=j/15
        const xx=x+reach*Math.sin(a)*t+0.15*Math.sin(t*6)*t
        const zz=z+reach*Math.cos(a)*t+0.088*Math.sin(10*t+a)*t
        const center=pathZ(Math.abs(xx)-6,side)
        const q=ground(xx,center+bank*Math.max(0.77,bank*(zz-center)))
        q.y+=(0.15+0.95*r)*(1-t)**5+0.042*Math.sin(9*t+i)-0.125*t**7-0.27*sink*t**2
        path.push(q)
      }
      root(path,0.073+0.37*r,stamp,i)
      if(i%2===0){
        const twig=[path[6]]
        for(let j=1;j<=7;j++){
          const q=path[6+j]
          const tip=ground(q.x+j*0.063*Math.cos(a),q.z-j*0.063*Math.sin(a))
          tip.y+=0.028-0.107*(j/7)**3-0.058*sink
          twig.push(tip)
        }
        root(twig,0.061,stamp,i+3)
      }
    }
    host.trunk=trunk
  }
  // One partially buried root runs alongside the post at each landing.
  for(const [side,{ground,stamp}] of trails){
    const path=[]
    for(let i=0;i<=16;i++){
      const t=i/16
      const p=ground(side*(6.56-0.43*t+0.12*Math.sin(6*t)),-1.97+1.39*t)
      p.y+=0.046+0.055*Math.sin(4.3*t)-0.17*(1-t)**8
      path.push(p)
    }
    root(path,0.186,stamp,side)
  }
  understory(scene,selected,fern,leaf)
  const dead=[]
  for(const [side,{ground,stamp}] of trails){
    const g=palmFrond(),p=g.attributes.position
    for(let i=0;i<p.count;i++){
      const t=p.getZ(i),w=p.getX(i)
      const q=ground(side*(6.37+1.46*t+w*0.25),side*(0.91+0.29*t-w*1.7))
      const curl=p.getY(i)-(0.87*t-1.16*t*t)
      p.setXYZ(i,q.x,q.y+0.042+0.19*curl+0.024*Math.sin(t*9),q.z)
    }
    g.computeVertexNormals()
    dead.push(g)
    const stick=[]
    for(let j=0;j<=10;j++){
      const q=ground(side*(7.21+j*0.108),-side*(0.67+0.055*j+0.05*Math.sin(j)))
      q.y+=0.026
      stick.push(q)
    }
    root(stick,0.038,stamp,2)
    root([stick[4],stick[5].clone().add(new T.Vector3(0,0.053,side*0.14)),ground(side*8,-side*0.74)],0.019,stamp,1)
  }
  const dry=new T.MeshStandardMaterial({color:0x9b713f,side:T.DoubleSide})
  applyTexture(dry,'dryFan',`
    diffuseColor.rgb*=0.38+texture(noiseVolume,worldPoint*1.57).r;
  `)
  scene.add(new T.Mesh(mergeGeometries(dead),dry))
  const material=new T.MeshStandardMaterial({color:0x665339})
  textureSurface(material,'bark')
  scene.add(new T.Mesh(mergeGeometries(roots),material))
}

// Tiers of thin fruiting bodies and small epiphytes share trunk coordinates.
function understory(scene,hosts,fern,leaf){
  const fan=new T.SphereGeometry(1,21,10,Math.PI*0.03,Math.PI*0.94)
  const p=fan.attributes.position
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i)
    p.setY(i,0.17*p.getY(i)-0.12*z+0.04*Math.sin(x*9))
  }
  fan.computeVertexNormals()
  const cap=batch(scene,fan,null,true)
  hosts.forEach(({x,z,r,trunk,offset},i)=>{
    const yaw=Math.atan2(-Math.sign(x),-Math.sign(offset)*0.68)
    if(i%3!==1){
      const o=trunk(1.46+0.76*Math.sin(x))
      for(let j=0;j<10;j++){
        const s=0.25+0.19*Math.sin(7*j+x)**2
        const blade=j%3?leaf:fern
        blade(j%2?0x597c2d:0x405e21,o.x,o.y,o.z,s,s,s,-0.83+0.16*j,yaw+1.45*Math.sin(j*4),0)
      }
    }
    if(i%2)return
    for(let j=0;j<5;j++){
      const o=trunk(0.82+0.38*Math.cos(z)+j*0.073)
      const a=yaw+0.71*Math.sin(j*9+x)
      const s=0.061+0.067*Math.cos(j+z)**2
      cap(0xb27b43,o.x+r*0.44*Math.sin(a),o.y,o.z+r*0.44*Math.cos(a),s,s,s*1.29,0.11*Math.sin(j),a,0.14*Math.cos(j))
    }
  })
  applyTexture(cap.finish().material,'shelf',`
    float radius=length(localPoint.xz)+0.04*texture(noiseVolume,worldPoint*6.).r;
    diffuseColor.rgb*=0.82+0.19*sin(radius*37.);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.75,0.58,0.34),smoothstep(0.94,1.,radius));
  `)
}
