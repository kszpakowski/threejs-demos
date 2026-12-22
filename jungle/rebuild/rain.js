import {lighting} from '../bounceLight.js'
import * as T from 'three'
import {origin,yaw,ridge,frontPitch,rearPitch} from './stationLayout.js'

// Tile a seeded volume around the eye. Wrap only outside the visible radius
// so translating or turning the camera never drags the drops along with it.
export function rainfall(){
  const count=18000
  const positions=new Float32Array(count*6)
  const speeds=new Float32Array(count*2)
  let seed=814
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(let i=0;i<count;i++){
    const p=[random()*36,random()*36,random()*36]
    positions.set(p,i*6)
    positions.set(p,i*6+3)
    const speed=6+random()*3
    speeds.set([-speed,speed],i*2)
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.BufferAttribute(positions,3))
  geometry.setAttribute('speed',new T.BufferAttribute(speeds,1))
  const station=new T.Matrix4().makeRotationY(yaw).setPosition(origin).invert()
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{skyTint:lighting.skyTint,seconds:{value:0},station:{value:station}},
    vertexShader:`
      attribute float speed;
      uniform float seconds;
      uniform mat4 station;
      varying float opacity;
      void main(){
        vec3 velocity=vec3(.67,-abs(speed),.19);
        vec3 delta=mod(position+velocity*seconds-cameraPosition+18.,36.)-18.;
        vec3 p=cameraPosition+delta;
        float d=length(delta);
        float fade=smoothstep(.55,2.,d)*(1.-smoothstep(8.,17.,d));
        vec3 house=(station*vec4(p,1.)).xyz;
        float run=house.z+2.5;
        float roof=${ridge}-abs(run)*(run>0.?${frontPitch}:${rearPitch});
        if(abs(house.x)<3.9 && run> -2.94 && run<4.13 && house.y<roof) fade=0.;
        // The cave is sheltered except for the shaft over the roots.
        if(p.x<0. && p.z< -3.4 && p.y<8.5)
          fade*=1.-smoothstep(.85,1.35,length(p.xz-vec2(-11.,-27.)));
        opacity=fade*(speed>0.?.42:.035)*min(1.,5./max(d,.1));
        p+=velocity*sign(speed)*.012;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      uniform vec3 skyTint;
      varying float opacity;
      void main(){
        gl_FragColor=vec4(skyTint*vec3(.64,.81,.94),opacity);
        #include <colorspace_fragment>
      }`
  })
  const drops=new T.LineSegments(geometry,material)
  drops.frustumCulled=false
  return drops
}
