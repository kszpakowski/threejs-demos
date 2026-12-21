import * as T from 'three'
import { batch } from '../instances.js'
import { heartBlade,cutoutLeaf } from './foliage.js'
import { frondGeometry } from '../ferns.js'
import { rootNetwork,surfaceProbe } from './attachments.js'

export function cavePlants(group,surfaces){
  const hit=surfaceProbe(surfaces)
  const {branch,finish}=rootNetwork(group)
  const leaf=batch(group,heartBlade(),'leaf',true)
  const fern=batch(group,frondGeometry(),'leaf',true)
  let seed=3391
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647
  const tint=()=>new T.Color().setHSL(0.21+0.091*rnd(),0.41+0.21*rnd(),0.147+0.188*rnd())
  const anchors=[]
  // Exclude the central notch and cluster on the side faces and the lip.
  for(let i=0;i<220;i++){
    const left=i%3===0
    const x=left?-6.65+rnd()*0.99:-3.19+rnd()*2.96
    const y=left?1.09+rnd()*3.52:2.04+rnd()*2.68
    if(!left && ((x< -2.24 && y<3.12)||Math.abs(x+1.89)<0.28))continue
    const site=hit(x,y,1,0,0,-1)
    if(!site||site.p.z< -4.1||anchors.some(q=>q.distanceToSquared(site.p)<0.312**2))continue
    const p=site.p
    anchors.push(p)
    const size=(left?0.59:0.39)*(0.64+0.56*rnd())
    for(let j=0;j<8;j++){
      const l=size*(0.62+0.54*rnd())
      const blade=(left?j%3!==0:j%3===0)?fern:leaf
      blade(tint(),p.x,p.y,p.z,l*0.71,l,l,0.25+1.12*rnd(),(j%2?1:-1)*rnd()*1.8,rnd()-0.5)
    }
    if(i%11===0){
      const path=[]
      for(let j=0;j<9;j++){
        const point=p.clone().add(new T.Vector3(0.046*Math.sin(j),-j*size*0.17,0.09+0.02*j))
        path.unshift(point)
        const l=size*(0.53-j*0.037)
        leaf(tint(),point.x,point.y,point.z,l,l,l,0.68,j%2?-1:1,0)
      }
      path.push(p)
      branch(path,0.012)
    }
  }
  // Small pendant clusters grow from the shaded seams, leaving bare ribs.
  for(const [x,y] of [[-6.39,3.2],[-6.11,2.93],[-5.91,2.73],[-6.02,3.54],[-5.7,3.88],[-5.92,2.4],[-5.51,2.09],
    [-3.34,4.18],[-3.08,3.92],[-2.25,2.34],[-1.28,3.72],[-0.74,2.53]]){
    const site=hit(x,y,1,0,0,-1)
    if(!site)continue
    for(let i=0;i<13;i++){
      const l=0.16+rnd()*0.32
      fern(tint(),...site.p.toArray(),l*0.72,l,l,0.71+rnd()*0.84,2.4*i,rnd()-0.5)
    }
  }
  for(const [x,y,length] of [[-5.22,3.54,0.64],[-3.72,3.74,0.4]]){
    const site=hit(x,y,1,0,0,-1)
    if(!site)continue
    for(let i=0;i<3;i++){
      const path=[site.p]
      for(let j=1;j<=9;j++){
        const t=j/9
        const p=site.p.clone().add(new T.Vector3((i-1)*t*0.19+0.036*Math.sin(j),-length*t*(1-0.18*i),0.17*Math.sqrt(t)))
        path.push(p)
        const s=0.16-0.078*t
        leaf(tint(),p.x,p.y,p.z,s,s,s,0.94,j%2?-1:1,0)
      }
      branch(path.reverse(),0.007)
    }
  }
  cutoutLeaf(leaf.finish(),'heart')
  cutoutLeaf(fern.finish(),'fern')
  // The paths are authored on a vertical guide plane at Z = -2 m.
  // Project them onto the rock with a downward slope, then bury tips and large steps.
  function trace(knots,radius,parent){
    const curve=new T.CatmullRomCurve3(knots.map(([x,y])=>new T.Vector3(x,y,0)))
    const samples=[]
    const steps=Math.max(16,Math.ceil(curve.getLength()*13))
    for(let i=0;i<=steps;i++){
      const {x,y}=curve.getPointAt(i/steps)
      const site=hit(x,y+1.4,3,0,-0.28,-1)
      if(!site)continue
      const p=site.p.addScaledVector(site.n,radius*0.69)
      p.z+=0.014*Math.sin(i*1.63)+0.011
      samples.push(p)
    }
    if(!samples.length)return []
    if(parent?.length){
      const end=samples.at(-1)
      const join=parent.reduce((a,b)=>a.distanceTo(end)<b.distanceTo(end)?a:b)
      if(join.distanceTo(end)<0.4)samples.push(join)
    }
    let segment=[]
    function bury(){
      if(segment.length<5)return
      const length=new T.CatmullRomCurve3(segment).getLength()
      if(length<0.31)return
      const neck=Math.min(radius,length*0.058)
      // Continue along the probe direction into both supporting surfaces.
      const sink=new T.Vector3(0,-0.073,-0.26)
      const first=segment[0].clone().add(sink)
      const last=segment.at(-1).clone().add(sink)
      branch([first,...segment,last],neck,true)
    }
    for(const point of samples){
      if(segment.length && Math.abs(point.z-segment.at(-1).z)>0.55){
        bury()
        segment=[]
      }
      segment.push(point)
    }
    bury()
    return samples
  }
  const main=trace([[-1.8,0.16],[-1.52,0.59],[-1.28,0.98],[-0.92,1.22],
    [-0.56,1.31],[-0.27,1.48],[0.12,1.54],[0.63,1.98],[1.24,2.74]],0.066)
  trace([[-1.04,-0.23],[-1.03,0.57],[-0.85,0.96],[-0.58,1.32]],0.028,main)
  trace([[-0.49,0.46],[-0.49,0.85],[-0.15,1.15],[0.24,1.63]],0.019,main)
  trace([[-1.7,0.63],[-1.29,1.11],[-1.12,1.12],[-0.81,1.21]],0.019,main)
  const vertical=trace([[-0.73,1.27],[-0.68,1.61],[-0.72,2.34],
    [-0.49,2.84],[-0.47,3.41],[-0.13,3.91]],0.054,main)
  trace([[-0.71,2.16],[-0.19,2.58],[0.19,2.74],[0.58,3.59]],0.023,vertical)
  trace([[-0.32,1.04],[-0.51,1.37],[-0.66,1.64],[-0.71,2.03]],0.016,vertical)
  finish()
}
