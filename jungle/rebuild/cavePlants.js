import {traceCaveVines} from '@jungle/three-assets/trailGeometry'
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
  finish()
  const roots=rootNetwork(group)
  traceCaveVines(hit,roots.branch)
  roots.finish(true)
}
