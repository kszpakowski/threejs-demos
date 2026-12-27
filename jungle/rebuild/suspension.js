import * as T from 'three'
import {applyTexture} from '../procedural.js'

// Small displacements from the gravity-loaded equilibrium authored in deck().
// Every 60 cm a pair of bearers supports a cross section. The last two
// coordinates describe lateral travel of the deck and the lighter handrail.
const step=1/120
export function suspension(){
  const state=new Float32Array(21*4)
  const velocity=new Float64Array(state.length)
  const acceleration=new Float64Array(state.length)
  let time=0,steps=0,walk=-100
  function integrate(t){
    const progress=(t-walk)/8.6
    const gait=2*Math.PI*progress*18
    const foot=progress*20
    const load=progress>=0&&progress<1 ? 9.81*76/17*(1-0.18*Math.cos(gait)):0
    for(let i=1;i<20;i++){
      const k=4*i
      const phase=t*1.13-0.21*(i-10)
      const wind=Math.sin(phase)+0.4*Math.sin(1.97*t-0.34*(i-10))
      const weight=load*Math.max(0,1-Math.abs(foot-i))
      const lean=0.11*Math.sin(gait*0.5)
      const coupling=state[k+3]-state[k+2]
      const twist=state[k+1]-state[k]
      for(let j=0;j<4;j++){
        const a=k+j
        // Discrete tension and velocity diffusion suppress short waves.
        const lap=state[a-4]+state[a+4]-2*state[a]
        const drag=velocity[a-4]+velocity[a+4]-2*velocity[a]
        const stiffness=j<2?1650:j===2?610:385
        let force=stiffness*lap+6*drag-(j===3?2.1:1.55)*velocity[a]
        if(j<2){
          const sign=j===0?-1:1
          force+=0.19*wind-sign*33*twist-weight*(1+sign*lean)
        }else if(j===2)force+=0.36*wind+7*coupling+0.07*weight*Math.sin(gait*0.5)
        else force+=0.94*wind-34*coupling
        acceleration[a]=force
      }
    }
    for(let i=4;i<80;i++){
      velocity[i]+=step*acceleration[i]
      state[i]+=step*velocity[i]
    }
  }
  return {
    state,
    cross(){walk=time},
    reset(){state.fill(0);velocity.fill(0);steps=time=0;walk=-100},
    update(seconds,maxSteps=Infinity){
      time=seconds
      const target=Math.floor(seconds/step)
      // Interactive stalls skip stale forces while preserving the scene clock.
      // Explicit study seeks retain the complete fixed-step trajectory.
      steps=Math.max(steps,target-maxSteps)
      while(steps<target)integrate(++steps*step)
    }
  }
}

// The same displacement must reach shadow, occlusion and mirror passes.
// Each plank and its fasteners sample one station and its local tangent.
export function suspend(mesh,model,kind){
  const instanced=mesh.isInstancedMesh
  if(instanced){
    if(mesh.userData.bridgeHardware){
      applyTexture(mesh.material,'bridgeOxide',`
        float patina=texture(noiseVolume,worldPoint*6.4).r;
        float pock=texture(noiseVolume,worldPoint*31.).r;
        float exposed=smoothstep(.55,.79,patina+.41*(pock-.5));
        diffuseColor.rgb*=.57+.88*pock;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.155,.132)*(.52+.86*pock),exposed);
        metalnessFactor=mix(.14,.68,exposed);
        roughnessFactor=mix(.86,.43,exposed)+.14*(pock-.5);
      `)
    }else applyTexture(mesh.material,'bridgeAccent','')
  }
  const bind=m=>{
    const compile=m.onBeforeCompile,key=m.customProgramCacheKey()
    m.customProgramCacheKey=()=>key+':bridge-'+kind
    m.onBeforeCompile=function(shader,renderer){
      compile.call(this,shader,renderer)
      shader.uniforms.station={value:model.state}
      shader.vertexShader=`
        uniform vec4 station[21];
        attribute float plankX;
      `+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vec3 site=${instanced?'(instanceMatrix*vec4(position,1.)).xyz':'position'};
        float anchor=plankX;
        float u=clamp((anchor+6.)/0.6,0.,20.);
        int i=min(19,int(u));
        vec4 travel=mix(station[i],station[i+1],u-float(i));
        vec4 gradient=(station[i+1]-station[i])/0.6;
        float rise=site.y-(4.65+0.55*anchor*anchor/36.);
        float roll=(travel.y-travel.x)/1.14;
        float pitch=0.5*(gradient.x+gradient.y);
        float rail=clamp(rise/0.98,0.,1.);
        vec3 shift=vec3(-pitch*rise*(1.-rail),
          0.5*(travel.x+travel.y)+site.z*roll+pitch*(site.x-anchor),
          mix(travel.z,travel.w,rail)-rise*roll);
        shift*=1.-smoothstep(5.58,5.81,abs(anchor));
        ${instanced?`mat3 axes=mat3(instanceMatrix);
        transformed+=(shift*axes)/vec3(dot(axes[0],axes[0]),dot(axes[1],axes[1]),dot(axes[2],axes[2]));`:'transformed+=shift;'}
      `)
    }
  }
  bind(mesh.material)
  mesh.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
  bind(mesh.customDepthMaterial)
}
