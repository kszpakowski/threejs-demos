import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Station approach, metres. Each riser samples the trail eleven times.
// Jungle batches the posts with the forest. The catalogue bakes them into
// a single mesh and uses a constant grade in place of the irregular bank.
export const postGeometry=()=>new T.CylinderGeometry(1,1.08,1,11,3)

export function trailSteps({trailZ,elevation,post,count=4}){
  const posts=[],risers=[]
  for(let i=0;i<count;i++){
    const x=24.18+i*0.53,z=trailZ(x)
    const points=[]
    for(let j=-5;j<=5;j++){
      const px=x-j*.177,pz=z+j*.133
      points.push(new T.Vector3(px,elevation(px,pz)+.007-0.084*(j/5)**6,pz))
    }
    risers.push(new T.TubeGeometry(new T.CatmullRomCurve3(points),16,.083,10))
    if(i%3===0||i===count-1){
      const px=x-.87,pz=z+.76,py=elevation(px,pz)
      post(0x736044,px,py+.49,pz,.099,1.23,.099)
      posts.push(new T.Vector3(px,py+.93,pz))
    }
  }
  const lines=[]
  for(const post of posts){
    const wrap=Array.from({length:57},(_,j)=>{
      const a=j*Math.PI/8
      return post.clone().add(new T.Vector3(.123*Math.cos(a),.052-j*.003,.123*Math.sin(a)))
    })
    lines.push(new T.TubeGeometry(new T.CatmullRomCurve3(wrap),72,.024,7))
  }
  for(let i=1;i<posts.length;i++){
    const a=posts[i-1],b=posts[i],mid=a.clone().lerp(b,0.5)
    mid.y-=0.13
    lines.push(new T.TubeGeometry(new T.CatmullRomCurve3([a,mid,b]),18,0.024,8))
  }
  return {timber:mergeGeometries(risers),cord:mergeGeometries(lines)}
}

export function stepsModel(parent,{count=4}={}){
  const posts=[]
  function post(color,x,y,z,sx,sy,sz){
    const geometry=postGeometry().scale(sx,sy,sz).translate(x,y,z)
    paint(geometry,color)
    posts.push(geometry)
  }
  function paint(geometry,color){
    const tint=new T.Color(color)
    const rgb=new Float32Array(geometry.attributes.position.count*3)
    for(let i=0;i<rgb.length;i+=3)tint.toArray(rgb,i)
    return geometry.setAttribute('color',new T.BufferAttribute(rgb,3))
  }
  const {timber,cord}=trailSteps({
    count,post,
    trailZ:x=>(x-24.18)*.9,
    elevation:(x,z)=>.16*(x-24.18+z*.177/.133)
  })
  function add(geometry,finish){
    const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true}))
    mesh.userData.finish=finish
    parent.add(mesh)
  }
  add(mergeGeometries([paint(timber,0x71503a),...posts]),'wood')
  add(paint(cord,0x9c8359),'hemp')
}
