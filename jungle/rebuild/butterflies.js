import {applyTexture} from '../procedural.js'
import * as T from 'three'
import {wing,thorax,wingMaterial} from '@jungle/three-assets/butterfly'

export function butterflies(scene){
  // Clear flight pockets beside the ferns, below the deck and above the trail.
  const routes=[
    [-4.56,1.70,-0.93,0.68,0.102,0x24bdf7],
    [-3.84,1.52,-0.55,0.45,0.079,0x6ab5ff],
    [2.29,1.93,1.26,0.68,0.085,0xffb54a],
    [4.67,2.05,2.32,0.48,0.098,0x45c8ff],
    [-5.22,5.63,0.25,0.42,0.078,0xffbc53],
    [5.06,5.68,-0.29,0.39,0.087,0x3eacff]
  ]
  // The left hinge rotates through PI. Its visible dorsal surface uses
  // the other half of the atlas. Keep warm ventral markings untinted.
  const scales=wingMaterial(0xffffff)
  applyTexture(scales,'butterfly','')
  const illuminate=scales.onBeforeCompile
  scales.onBeforeCompile=shader=>{
    illuminate(shader)
    shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      if(gl_InstanceID % 2 == 1){
        float shift=uv.y<.5?.5:-.5;
        vMapUv.y+=shift;
        vNormalMapUv.y+=shift;
        vMetalnessMapUv.y+=shift;
        vRoughnessMapUv.y+=shift;
        vAoMapUv.y+=shift;
      }
    `)
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
      if(vMapUv.y<.5&&diffuseColor.g>.07)diffuseColor.rgb*=vColor.rgb;
    `)
  }
  const wings=new T.InstancedMesh(wing(),scales,routes.length*2)
  const bodies=new T.InstancedMesh(thorax(),new T.MeshStandardMaterial({vertexColors:true}),routes.length)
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
