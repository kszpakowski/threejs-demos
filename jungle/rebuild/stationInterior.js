import * as T from 'three'
import {sideOpening} from './stationLayout.js'
import {paper} from './stationPaper.js'
import {roomFinish} from './roomFinish.js'
import {stationInterior as buildRoom} from '@jungle/three-assets/stationInterior'

export function stationInterior(parent,actions,house,draw,climate,moss){
  let opening
  const room=buildRoom(parent,actions,house,draw,{roomFinish:(open,redraw)=>{
    opening=open
    return roomFinish(open,redraw,climate,moss)
  },paper})
  room.add(windowGlow(climate,opening))
  const leaves=room.getObjectByName('Sill foliage').material
  climate.onDaylight((sky,sun)=>{
    leaves.color.copy(sky).multiplyScalar(1.12+1.9*sun)
  })
  return room
}

// A depth-tested veil on the room side of the louvres. Blur the openings
// locally so foreground objects occlude the glow without a full-frame pass.
function windowGlow(climate,opening){
  const bay=sideOpening(1)
  const material=new T.ShaderMaterial({
    uniforms:{sun:climate.beam,moon:climate.moon,opening,span:{value:bay.width}},
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      varying vec2 offset;
      varying float incidence;
      void main(){
        offset=position.xy;
        vec4 eye=modelViewMatrix*vec4(position,1.);
        incidence=dot(normalMatrix*normal,normalize(-eye.xyz));
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      uniform float sun,moon,opening,span;
      varying vec2 offset;
      varying float incidence;
      void main(){
        vec2 d=abs(offset)-vec2(.5*span,.60);
        float falloff=1.-smoothstep(-.19,.16,max(d.x,d.y));
        float gaps=.86-.14*cos(6.283*(offset.y+.60)/.151);
        float center=exp(-2.*dot(offset,offset));
        float gain=falloff*(.42+.58*center)*mix(gaps,1.,opening)*smoothstep(.15,.95,incidence);
        vec3 glow=vec3(1.,.86,.51)*sun*.135+vec3(.39,.63,1.)*moon*.068;
        gl_FragColor=vec4(glow,gain*(.82+.18*opening));
      }`
  })
  const mesh=new T.Mesh(new T.PlaneGeometry(bay.width+.34,1.56),material)
  mesh.name='East window glow'
  mesh.rotation.y=-Math.PI/2
  mesh.position.set(3.29,2.25,bay.center)
  return mesh
}
