import {solarState} from './solarState.js'
import * as T from 'three'
import {wing,thorax} from '@jungle/three-assets/butterfly'
import {bladeGeometry} from '@jungle/three-assets/fronds'
import {palmFrond} from '@jungle/three-assets/botany'
import morphoURL from './assets/loading-morpho.webp'
import leafURL from './assets/loading-monstera.webp'

async function texture(url){
  const response=await fetch(url)
  if(!response.ok)throw Error('Loading texture unavailable')
  const map=new T.Texture(await createImageBitmap(await response.blob()))
  map.colorSpace=T.SRGBColorSpace
  map.needsUpdate=true
  return map
}

const scene=new T.Scene()
const camera=new T.PerspectiveCamera(42,1,.1,120)
camera.position.z=8
const sun=new T.DirectionalLight(0xffecc0,2.4)
const sky=new T.HemisphereLight(0xfffadc,0x68abcc,1.8)
scene.add(sun,sky)
const butterfly=new T.Group()
scene.add(butterfly)
const leaves=[]
let renderer,view,frame,departure,last=-Infinity

// A single transparent pass for defocused canopy light and nearby pollen.
function pollen(){
  const geometry=new T.BufferGeometry()
  const positions=[]
  for(let i=0;i<150;i++){
    positions.push(2*Math.sin(i*798.1),2*Math.cos(i*315.8),i<60?-1:1)
  }
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{skyTint:{value:new T.Color()},time:{value:0},height:{value:0},opacity:{value:1}},
    vertexShader:`
      uniform float time,height;
      varying float nearLight;
      void main(){
        nearLight=step(0.,position.z);
        vec2 p=position.xy*.55;
        float seed=float(gl_VertexID);
        p+=.045*vec2(sin(time*.4+seed),cos(time*.6+seed));
        gl_Position=vec4(p,-position.z*.999,1.);
        gl_PointSize=height*mix(.12,.018,nearLight)*(.7+.4*cos(seed));
      }`,
    fragmentShader:`
      uniform vec3 skyTint;
      uniform float opacity;
      varying float nearLight;
      void main(){
        float r=length(gl_PointCoord-.5)*2.;
        float glow=mix(.13*(1.-smoothstep(.45,1.,r)),exp(-r*5.),nearLight);
        gl_FragColor=vec4(skyTint*vec3(1.,.85,.45),glow*opacity);
      }`
  })
  const dust=new T.Points(geometry,material)
  dust.frustumCulled=false
  scene.add(dust)
  return material.uniforms
}
const light=pollen()

function populate(scales,blade){
  const wings=wing()
  const blue=new T.MeshPhongMaterial({map:scales,specular:0x0c4887,shininess:16})
  for(const side of [-1,1]){
    const mesh=new T.Mesh(wings,blue)
    mesh.scale.x=side
    butterfly.add(mesh)
  }
  butterfly.add(new T.Mesh(thorax(),new T.MeshLambertMaterial({vertexColors:true})))
  const palm=palmFrond()
  const leaf=bladeGeometry('monstera',1,.15,.65,42)
  leaf.computeVertexNormals()
  // Anchor the stems outside the frame. Coordinates are fractions of the
  // visible plane at each depth, while the actual meshes scale uniformly.
  function plant(geometry,x,y,z,angle,size,color){
    const material=new T.MeshPhongMaterial({
      color,transparent:true,side:T.DoubleSide,specular:0x274831,shininess:18,
      ...(geometry===leaf?{map:blade,alphaTest:.5}:{})
    })
    const mesh=new T.Mesh(geometry,material)
    scene.add(mesh)
    leaves.push({mesh,x,y,z,angle,size})
  }
  for(const side of [-1,1]){
    plant(palm,side*.54,.43,-9,side*2.15,.62,0x366b48)
    plant(palm,side*.55,-.39,-8,side*.76,.65,0x286146)
    plant(leaf,side*.53,.52,-.5,side*(side>0?2.54:2.17),.61,0x529c50)
    plant(leaf,side*.54,-.22,.45,side*(side>0 ? .51 : .23),.63,0x31895c)
    plant(leaf,side*.43,-.54,1,side*.98,.62,0x236e48)
  }
}

function render(time){
  const {width,height,still}=view
  const t=still?0:time/1000
  const span=2*Math.tan(camera.fov*Math.PI/360)
  const size=Math.min(1,camera.aspect)
  light.time.value=t
  light.height.value=renderer.domElement.height
  // Keep the hover phase continuous at takeoff. The turn comes first,
  // then the camera perspective foreshortens the wings as the body recedes.
  const u=departure?T.MathUtils.clamp((time-departure.start)/departure.duration,0,1):0
  const turn=T.MathUtils.smoothstep(u,0,.54)
  const beat=Math.sin(t*5+.6*Math.sin(3*t)+34*u*u)
  light.opacity.value=1-T.MathUtils.smoothstep(u,.08,.56)
  butterfly.position.set(.13*size*Math.sin(t*1.3),1+.07*Math.sin(2*t),0)
  butterfly.rotation.set(1.13+.09*Math.sin(t),-.13,.31+.12*Math.cos(t*.9),'ZXY')
  butterfly.scale.setScalar(Math.min(1.55,2.05*width/height))
  if(u>0){
    const arc=Math.PI*u
    butterfly.position.x+=size*turn*(-1.65*Math.sin(2*arc)+3.6*Math.sin(arc))
    butterfly.position.y+=turn*(.75*Math.cos(2*arc)+.55*Math.sin(4*arc)-1.5*u)
    butterfly.position.z=-14*u*u-52*u**5
    butterfly.rotation.x+=turn*(-.79+.18*Math.cos(4*arc))
    butterfly.rotation.y-=turn*.37*Math.sin(2*arc)
    butterfly.rotation.z+=turn*(-.32+.46*Math.cos(2*arc))
  }
  const flap=.36+(.5+.39*turn)*beat
  butterfly.children[0].rotation.z=-flap
  butterfly.children[1].rotation.z=flap
  for(const {mesh,x,y,z,angle,size:scale} of leaves){
    mesh.material.opacity=light.opacity.value
    mesh.visible=mesh.material.opacity>0
    const h=(8-z)*span
    mesh.position.set(x*h*camera.aspect,y*h,z)
    mesh.rotation.set(-1.28,.25*Math.sin(z+t*.6),angle+.035*Math.sin(t+angle),'ZXY')
    mesh.scale.setScalar(scale*h*Math.min(1.3,camera.aspect**.72))
  }
  renderer.render(scene,camera)
}

function animate(time){
  if(view.still)return
  if(time-last>=(departure?15:1000/24)){
    render(time)
    last=time
  }
  frame=requestAnimationFrame(animate)
}

function resize(){
  const {width,height}=view
  const ratio=Math.min(1.5,Math.sqrt(1000000/(width*height)))
  renderer.setSize(width*ratio,height*ratio,false)
  camera.aspect=width/height
  camera.updateProjectionMatrix()
  render(performance.now())
}

async function start(canvas){
  const maps=await Promise.all([texture(morphoURL),texture(leafURL)])
  populate(...maps)
  renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
  resize()
  self.postMessage(renderer.info.render)
  if(!view.still)frame=requestAnimationFrame(animate)
}

self.onmessage=({data})=>{
  if(data.depart){
    departure={start:data.depart-performance.timeOrigin,duration:data.duration}
    return
  }
  view=data
  const now=new Date(),tint=light.skyTint.value
  solarState(now.getHours()+now.getMinutes()/60,Number(view.rain),sun.position,tint)
  sun.color.setHex(0xffecc0).multiply(tint)
  sky.color.setHex(0xfffadc).multiply(tint)
  sky.groundColor.setHex(0x68abcc).multiply(tint)
  if(data.canvas){
    start(data.canvas).catch(()=>self.postMessage(null))
  }else if(renderer){
    cancelAnimationFrame(frame)
    resize()
    if(!view.still)frame=requestAnimationFrame(animate)
  }
}
