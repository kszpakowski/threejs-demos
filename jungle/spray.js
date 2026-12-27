import {lighting} from './bounceLight.js'
import * as T from 'three'
import { waterfall } from './waterfall.js'

// One point cloud for ballistic droplets and larger drifting mist sprites.
export function addSpray(scene, { center=waterfall.impact.value, scale=1, count=920, opacity=1, dropSize=1, mistAlpha=1, burst=false }={}) {
  const seeds = new Float32Array(count*3)
  let seed = burst?193+Math.floor(Math.abs(1777*center.x+3079*center.y)):193
  for (let i = 0; i < seeds.length; i++) {
    seed = seed * 16807 % 2147483647
    seeds[i] = seed / 2147483647
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.BufferAttribute(seeds, 3))
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    defines:burst?{IMPACT_BURSTS:1}:{},
    uniforms: {skyTint:lighting.skyTint, ...waterfall, impact:{value:center}, strength:{value:opacity}, dropSize:{value:dropSize}, mistAlpha:{value:mistAlpha}, viewportHeight: { value: 1 } },
    vertexShader: /* glsl */ `
      uniform float fallsTime;
      uniform vec2 impact;
      uniform float viewportHeight;
      uniform float strength,dropSize,mistAlpha;
      varying vec2 direction;
      varying float mist;
      varying float opacity;
      void main() {
        mist = step(0.79, position.z);
        float speed = 1.8 + position.y*3.6;
        float life = mix(2.0*speed/9.81, 1.6 + position.y, mist);
        float age = fract(fallsTime/life + position.z*19.0);
        float t = age * life;
        float angle = position.z*156.0;
        float x = 4.5*(position.x - 0.5);
        vec3 p = vec3(impact.x+x, 0.12, impact.y+x*0.3);
        vec2 drift = vec2(cos(angle), sin(angle));
        p.xz += drift * t * mix(1.65 + position.x, 0.56, mist);
        p.y += mix(speed*t - 4.905*t*t, t*0.72, mist);
        #ifdef IMPACT_BURSTS
          // Sample the arrival pulse at birth. Every particle keeps its
          // launch speed through its own flight, including the mist tail.
          float birth=fallsTime-t;
          float front=birth*3.9-1.6*x+impact.y;
          float surge=smoothstep(-.82,1.,sin(front)+.6*sin(birth*6.4+impact.x+2.7*x));
          p.xz+=drift*t*(surge-.4)*1.13;
          p.y+=mix(.42*speed*t*(1.-age),t*.52,mist)*(surge-.45);
          p.x+=mist*t*(.41+.34*sin(birth*2.7+impact.y));
        #endif
        vec4 mv = modelViewMatrix * vec4(p,1.0);
        gl_Position = projectionMatrix * mv;
        // Project the ballistic tangent into the image, including perspective.
        vec3 velocity=mat3(modelViewMatrix)*vec3(drift.x*(1.65+position.x),speed-9.81*t,drift.y*(1.65+position.x));
        vec2 tangent=velocity.xy-velocity.z*mv.xy/mv.z;
        direction=normalize(tangent+vec2(0.,0.0001));
        float hash=fract(position.x*73.9+position.y*91.7);
        float size=mix(dropSize*(0.012+0.044*hash*hash),0.92+age*1.81,mist);
        float pixels=size*length(modelMatrix[0].xyz)*viewportHeight*projectionMatrix[1][1]/max(0.01,-2.0*mv.z);
        gl_PointSize=clamp(pixels,1.,mix(4.5,160.,mist));
        float fade=smoothstep(0.,0.16,age)*(1.-smoothstep(0.61,1.,age));
        opacity=strength*fade*mix((0.42+0.36*hash)*min(pixels,1.),0.083*mistAlpha,mist);
        #ifdef IMPACT_BURSTS
          opacity*=mix(.22,1.65,surge);
          gl_PointSize*=mix(.74,1.17,surge);
        #endif
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 skyTint;
      varying vec2 direction;
      varying float mist;
      varying float opacity;
      void main() {
        vec2 d = gl_PointCoord*2.0 - 1.0;
        vec2 aligned=vec2(dot(d,direction),dot(d,vec2(-direction.y,direction.x)));
        aligned.y*=mix(1.65,1.,mist);
        float coverage=1.-smoothstep(0.,1.,length(aligned));
        gl_FragColor = vec4(skyTint*vec3(0.78, 0.86, 0.89), opacity * coverage);
        #include <colorspace_fragment>
      }
    `,
  })
  const spray = new T.Points(geometry, material)
  // Scale around the emitter so the original fixed-world profile works for small drops.
  spray.scale.setScalar(scale)
  spray.position.set(center.x*(1-scale),0,center.y*(1-scale))
  // Seed positions do not describe the animated world-space bounds.
  geometry.boundingSphere = new T.Sphere(new T.Vector3(center.x,1,center.y), 6)
  const viewport = new T.Vector4()
  spray.onBeforeRender = renderer => {
    material.uniforms.viewportHeight.value = renderer.getCurrentViewport(viewport).w
  }
  spray.renderOrder = 2
  scene.add(spray)
  return spray
}
