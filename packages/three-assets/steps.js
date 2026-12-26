import {detailMaterial} from './detailMaps.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Station approach, metres. Each riser follows the cross slope between its two shoulders.
// Jungle batches the posts with the forest. The catalogue bakes them into
// a single mesh and uses a constant grade in place of the irregular bank.
export const postGeometry=()=>new T.CylinderGeometry(1,1.08,1,11,3)

export function trailSteps({trailZ,elevation,post,count=4,log}){
  const posts=[],risers=[],beds=[]
  for(let i=0;i<count;i++){
    const x=24.18+i*0.53,z=trailZ(x)
    // Square split sleepers span the bank. Sample both shoulders and
    // retain only the grade across the tread, without bending the log.
    const span=Math.hypot(.885,.665),turn=Math.atan2(.665,.885)
    const bed=elevation(x,z)
    const slope=(elevation(x+.885,z-.665)-elevation(x-.885,z+.665))/(2*span)
    if(log)log(x,bed,z,turn,span,slope,i)
    else{
      const sleeper=new T.BoxGeometry(2*span,.194,.154,16,2,2)
      const p=sleeper.attributes.position
      for(let k=0;k<p.count;k++){
        const u=p.getX(k),h=p.getY(k),d=p.getZ(k)
        const edge=Math.abs(h)>.09&&Math.abs(d)>.07?.89:1
        p.setXYZ(k,u,h*edge+slope*u+.008*Math.sin(7*u+i),d*edge+.009*Math.sin(3*u+i))
      }
      sleeper.computeVertexNormals()
      risers.push(sleeper.rotateY(turn).translate(x,bed,z))
    }
    const depth=Math.hypot(.53,trailZ(x+.53)-z)
    const soil=new T.BoxGeometry(span*2-.034,.281,depth,16,1,7)
    const q=soil.attributes.position
    for(let k=0;k<q.count;k++){
      const u=q.getX(k),d=q.getZ(k)+depth/2
      const lift=.025*Math.sin(2.4*d)+.009*Math.sin(19*u+13*d)+.006*Math.cos(23*d-7*u)
      const side=Math.abs(u/span)**8
      const chip=Math.sin(13*u+29*d+i*5)+.46*Math.cos(45*d+7*i)
      const shoulder=.034*side*chip
      const edge=side*(.053+.021*chip)
      q.setXYZ(k,u+shoulder,q.getY(k)-.081+slope*u+lift-edge,d+.05+.013*chip)
    }
    soil.computeVertexNormals()
    beds.push(soil.rotateY(turn).translate(x,bed,z))
    for(const side of [-1,1]){
      const u=side*(span-.147)
      risers.push(new T.CylinderGeometry(.036,.042,.32,9)
        .translate(x+u*Math.cos(turn)-.059,bed-.082+u*slope,z-u*Math.sin(turn)-.079))
    }
    if(i%3===0||i===count-1){
      const px=x-.845,pz=z+.63,py=elevation(px,pz)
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
    lines.push(new T.TubeGeometry(new T.CatmullRomCurve3([a.clone().add(new T.Vector3(-.085,0,.074)),mid,b.clone().add(new T.Vector3(-.085,0,.074))]),18,0.024,8))
  }
  return {beds:mergeGeometries(beds),timber:mergeGeometries(risers),cord:mergeGeometries(lines)}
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
  const {timber,cord,beds}=trailSteps({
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
  // Offset each bed in the tile to avoid identical gravel patches.
  const {position,uv}=beds.attributes
  for(let i=0;i<position.count;i++){
    const step=Math.floor(i*count/position.count)
    const u=uv.getX(i),v=uv.getY(i)
    uv.setXY(i,step%2?1-u:u,.38*v+.56*((step*.618)%1))
  }
  parent.add(new T.Mesh(paint(beds,0xae916a),detailMaterial('soil',{vertexColors:true})))
  add(paint(cord,0x9c8359),'hemp')
}
