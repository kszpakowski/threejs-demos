import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Two lobes share a hinge at the thorax. Radial ribs and a scalloped border
// remain part of the silhouette when viewed against bright water.
function wing(){
  const points=[],colors=[],faces=[]
  for(const fore of [true,false]){
    const center=fore?-0.62:0.63
    const bands=[0,0.27,0.72,0.79,0.89,1]
    const first=points.length/3
    for(let i=0;i<=32;i++){
      const t=i/32,angle=center+(t-0.5)*(fore?1.49:1.28)
      const span=(fore?1:0.73)*(0.48+0.52*Math.pow(Math.sin(Math.PI*t),0.44))
      for(const [j,r] of bands.entries()){
        const length=r*span*(1+0.019*Math.cos(16*Math.PI*t))
        points.push(length*Math.cos(angle),0.13*r*r+(fore?0.035:-0.035)*r,length*Math.sin(angle))
        const strength=[0.06,0.72,1.12,0.82,0.055,0.017][j]*(i%4?1:0.43)
        const spot=j===4&&i%4===2&&fore?0.47:0
        colors.push(strength+spot,strength+spot,strength+spot)
        if(i&&j){
          const k=first+i*bands.length+j
          faces.push(k-7,k-6,k,k-7,k,k-1)
        }
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(faces)
  g.computeVertexNormals()
  return g
}

function thorax(){
  const body=new T.SphereGeometry(1,8,7).scale(0.064,0.068,0.36)
  const head=new T.SphereGeometry(0.083,7,5).translate(0,0,-0.29)
  const feelers=[-1,1].map(s=>new T.TubeGeometry(new T.QuadraticBezierCurve3(
    new T.Vector3(0,0,-0.31),new T.Vector3(s*0.12,0.21,-0.48),new T.Vector3(s*0.22,0.18,-0.59)),5,0.012,4))
  return mergeGeometries([body,head,...feelers])
}

export function butterflies(scene){
  // Clear flight pockets beside the ferns, below the deck and above the trail.
  const routes=[
    [-4.56,1.70,-0.93,0.68,0.102,0x24bdf7],
    [-3.84,1.14,-0.55,0.45,0.079,0x6ab5ff],
    [1.32,1.63,1.26,0.68,0.085,0xffb54a],
    [4.67,2.05,2.32,0.48,0.098,0x45c8ff],
    [-5.22,5.63,0.25,0.42,0.078,0xffbc53],
    [5.06,5.68,-0.29,0.39,0.087,0x3eacff]
  ]
  const wings=new T.InstancedMesh(wing(),new T.MeshStandardMaterial({
    vertexColors:true,side:T.DoubleSide,roughness:0.42,metalness:0.16
  }),routes.length*2)
  const bodies=new T.InstancedMesh(thorax(),new T.MeshStandardMaterial({color:0x261815}),routes.length)
  for(const mesh of [wings,bodies]){
    mesh.frustumCulled=false
    mesh.userData.mobile=true
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    scene.add(mesh)
  }
  routes.forEach((route,i)=>{
    const tint=new T.Color(route[5])
    wings.setColorAt(i*2,tint)
    wings.setColorAt(i*2+1,tint)
  })
  const frame=new T.Object3D(),hinge=new T.Matrix4(),world=new T.Matrix4()
  function update(seconds){
    routes.forEach(([x,y,z,reach,size],i)=>{
      const t=seconds*(0.78+i*0.042)+i*2.39
      const beat=seconds*(43+i*2.8)+3.6*i+1.6*Math.sin(t*2.4)
      frame.position.set(x+reach*Math.sin(t),y+reach*0.39*Math.sin(t*2.67)+0.018*Math.cos(beat),
        z+0.6*reach*Math.sin(2*t))
      const yaw=Math.atan2(-Math.cos(t),-1.2*Math.cos(2*t))
      frame.rotation.set(0.34*Math.cos(2.67*t),yaw,-0.45*Math.sin(t),'YXZ')
      frame.scale.setScalar(size)
      frame.updateMatrix()
      bodies.setMatrixAt(i,frame.matrix)
      const flap=0.36+0.95*Math.sin(beat)*(0.81+0.19*Math.sin(3*t))
      for(let j=0;j<2;j++){
        hinge.makeRotationZ(j?Math.PI-flap:flap)
        wings.setMatrixAt(2*i+j,world.multiplyMatrices(frame.matrix,hinge))
      }
    })
    wings.instanceMatrix.needsUpdate=bodies.instanceMatrix.needsUpdate=true
  }
  update(0)
  return update
}
