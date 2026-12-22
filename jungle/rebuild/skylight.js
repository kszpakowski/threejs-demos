import * as T from 'three'

// Trace nine upward rays per voxel once. Store sky visibility in the unused
// alpha channel of the irradiance grid. Leaves admit more sky than solid rock.
export function bakeSkylight(data,opacity,w,h,d){
  const directions=[[0,0]]
  for(let i=0;i<8;i++){
    const angle=i*Math.PI/4
    const radius=i%2?0.57:1.04
    directions.push([Math.cos(angle)*radius,Math.sin(angle)*radius])
  }
  for(let z=0;z<d;z++)for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    let sum=0
    for(const [dx,dz] of directions){
      let visible=1
      for(let j=1;y+j<h && visible>0.04;j++){
        const a=x+Math.round(j*dx), b=z+Math.round(j*dz)
        if(a<0||a>=w||b<0||b>=d)break
        visible*=1-opacity[a+w*(y+j+h*b)]
      }
      sum+=visible
    }
    data[4*(x+w*(y+h*z))+3]=Math.round(255*sum/directions.length)
  }
}

// The direction matches the key light. Filtering world-space noise on a
// canopy plane avoids screen-space swimming as the observer moves.
export function forestLight(material,sun){
  const compile=material.onBeforeCompile
  const key=material.customProgramCacheKey()
  const crossing=/^crossing(Wood|Hemp)(:|$)/.test(key)
  const direction=sun.userData.direction??new T.Vector3().subVectors(sun.position,sun.target.position).normalize()
  material.customProgramCacheKey=()=>key+':forestSky'
  material.onBeforeCompile=function(shader,renderer){
    compile.call(this,shader,renderer)
    shader.uniforms.forestSun={value:direction}
    shader.fragmentShader='uniform vec3 forestSun;\n'+shader.fragmentShader.replace('#include <aomap_fragment>',`
      vec3 forestSite=cameraPosition-vViewPosition*mat3(viewMatrix);
      vec3 forestNormal=inverseTransformDirection(normal,viewMatrix);
      vec3 skyCell=(forestSite+0.68*forestNormal+vec3(18.,1.,21.))/vec3(64.,32.,56.);
      float skyView=texture(bounceMap,skyCell).a;
      // Preserve lift on the exposed upper crowns and a dim floor in recesses.
      // Diffuse sky wraps farther into shade when the direct beam fades.
      float openSky=mix(mix(.61,.39,sunVisibility),1.10,skyView);
      float crown=smoothstep(7.5,15.0,forestSite.y);
      float forestFloor=smoothstep(5.1,10.6,abs(forestSite.x))*(1.-smoothstep(5.4,10.6,forestSite.y));
      float shade=forestFloor*(1.-skyView);
      reflectedLight.indirectDiffuse*=mix(openSky,1.24,crown)*mix(vec3(1.),vec3(0.65,0.80,0.94),shade);
      vec2 uvGap=forestSite.xz+forestSun.xz*(15.0-forestSite.y)/forestSun.y;
      float cluster=texture(noiseVolume,vec3(uvGap*0.058,0.44)).r;
      float leaves=texture(noiseVolume,vec3(uvGap*0.29,0.73)).r;
      float aperture=exp(-pow(abs(uvGap.x+5.9-0.42*(uvGap.y-4.0))/1.28,2.0));
      float opening=smoothstep(0.47,0.61,0.53*cluster+0.47*leaves+0.21*aperture);
      float watershed=smoothstep(8.7,13.,-forestSite.z)*smoothstep(1.,4.,forestSite.x);
      reflectedLight.indirectDiffuse*=1.+watershed*1.34;
      float dapple=mix(0.14,1.19,opening);
      float direct=mix(dapple,0.82,crown)*(1.-0.34*shade);
      ${crossing?`
      // The narrow deck and cables admit lateral skylight from the river
      // beyond the upward bake. Keep the strongest canopy gaps below clipping.
      reflectedLight.indirectDiffuse*=1.08+0.38*(1.-skyView);
      direct*=1.-0.21*smoothstep(0.55,1.19,direct);
      `:''}
      reflectedLight.directDiffuse*=direct;
      reflectedLight.directSpecular*=direct;
      #include <aomap_fragment>
    `)
  }
}
