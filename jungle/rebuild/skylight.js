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
  const crossing=key.startsWith('crossingWood')
  const rope=key.startsWith('crossingHemp')
  const leaf=/^(leaf|canopy|fern|catalog-palm|catalog-blade)(:|$)/.test(key)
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
      direct*=1.-0.43*smoothstep(0.55,1.19,direct);
      `:''}
      // Light reflected from the open gorge reaches the shaded bank from
      // the side. Project moving gaps along the same sun vector as the crowns.
      {
        vec2 gorge=forestSite.xz-vec2(0.,2.);
        float clearing=(1.-smoothstep(.72,1.22,length(gorge/vec2(15.,14.))))
          *smoothstep(.1,3.8,forestSite.y)*(1.-smoothstep(14.,21.,forestSite.y));
        float east=smoothstep(-1.6,4.2,forestSite.x);
        float shafts=smoothstep(.45,.60,.49*cluster+.51*leaves);
        float bankLight=smoothstep(5.,11.,forestSite.z);
        float portal=smoothstep(-.4,2.,forestSite.x)*(1.-smoothstep(8.,14.,forestSite.x));
        float exposed=smoothstep(-.28,.32,forestNormal.y);
        float receiver=(.16+.84*max(0.,dot(forestNormal,forestSun)))*exposed;
        // The fall lies below the canopy break and behind the stair lip.
        float recess=(1.-smoothstep(3.,5.4,forestSite.y))*smoothstep(1.,4.,-forestSite.z);
        receiver*=1.-.86*recess;
        float sunshine=clearing*sunVisibility;
        // Break up light over the exposed eastern steps and the far ridge.
        float windowLight=(portal+bankLight)*smoothstep(.45,.64,.32*cluster+.68*leaves);
        reflectedLight.indirectDiffuse+=sunshine*diffuseColor.rgb*
          (vec3(1.,.88,.65)*receiver*windowLight*1.48);
        vec3 gorgeSpill=vec3(1.,.79,.49)*receiver*shafts*(.16+.94*east);
        reflectedLight.indirectDiffuse+=sunshine*diffuseColor.rgb*
          (gorgeSpill+vec3(.075,.085,.066)*(.55+skyView));
        // Project openings in the crown across the upper switchback.
        float turn=(1.-smoothstep(.59,1.,length((forestSite.xz-vec2(-26.,-5.))/vec2(8.,10.))))
          *smoothstep(4.,7.,forestSite.y)*(1.-smoothstep(14.,21.,forestSite.y));
        if(turn>0.){
          vec2 sunward=forestSite.xz+forestSun.xz*(17.-forestSite.y)/max(.24,forestSun.y);
          float broad=texture(noiseVolume,vec3(sunward*.41,.37)).r;
          float fine=texture(noiseVolume,vec3(sunward*1.52+.22*leaves,.73)).r;
          float dapples=smoothstep(.525,.66,.47*broad+.31*fine+.22*leaves);
          // The outer wall is under the western crowns. Leave the sun
          // window on the inside of the bend and the descending treads.
          float shade=max(smoothstep(26.55,28.75,-forestSite.x),smoothstep(6.4,8.75,-forestSite.z));
          float descent=smoothstep(-5.4,-2.8,forestSite.z)*(1.-smoothstep(-2.,1.,forestSite.z));
          dapples+=.72*descent*smoothstep(.48,.63,.36*broad+.47*fine+.17*leaves);
          reflectedLight.indirectDiffuse+=sunVisibility*turn*(1.-.86*shade)*diffuseColor.rgb*
            (vec3(.18,.19,.15)*(.72+.42*exposed)+vec3(2.45,1.94,1.27)*receiver*dapples);
        }
        // The middle flight has a narrow break in the overstory.
        float flightGap=1.-smoothstep(.42,1.,length((forestSite.xz-vec2(-24.9,1.9))/vec2(4.5,6.4)));
        if(flightGap>0.){
          vec2 ray=forestSite.xz+forestSun.xz*(14.-forestSite.y)/max(.24,forestSun.y);
          float shaft=texture(noiseVolume,vec3(.58*ray,.68)).r;
          float sun=smoothstep(.46,.69,.52*shaft+.48*leaves);
          reflectedLight.indirectDiffuse+=sunVisibility*flightGap*diffuseColor.rgb*
            (vec3(.23,.24,.18)*(.5+exposed)+vec3(2.4,1.93,1.38)*receiver*sun);
        }
        // Filtered light and sky reflected back from the station trail opening.
        float trail=smoothstep(8.,12.,forestSite.x)*(1.-smoothstep(17.,20.,forestSite.x))
          *(1.-smoothstep(2.,5.,abs(forestSite.z-.095*pow(max(forestSite.x-8.,0.),1.55))))
          *smoothstep(4.,6.,forestSite.y)*(1.-smoothstep(11.,15.,forestSite.y));
        if(trail>0.){
          vec2 gaps=forestSite.xz+forestSun.xz*(13.-forestSite.y)/max(.2,forestSun.y);
          float detail=texture(noiseVolume,vec3(gaps*1.13,.37)).r;
          float sunPatch=smoothstep(.54,.71,.42*leaves+.31*cluster+.27*detail);
          reflectedLight.indirectDiffuse+=trail*sunVisibility*diffuseColor.rgb*
            (vec3(.19,.21,.17)*(.84+.54*exposed)+vec3(1.38,1.18,.88)*receiver*sunPatch);
        }
        // Sun through small canopy gaps along the lower west trail. Share
        // the light across soil, roots and the tops of the timber risers.
        float bend=smoothstep(-17.,-13.,forestSite.x)*(1.-smoothstep(-7.,-4.,forestSite.x))
          *smoothstep(6.7,10.,forestSite.z)*(1.-smoothstep(13.,16.,forestSite.z))
          *(1.-smoothstep(3.,6.,forestSite.y));
        if(bend>0.){
          vec2 lightUV=forestSite.xz+forestSun.xz*(6.-forestSite.y)/max(.21,forestSun.y);
          vec2 twisted=mat2(.8,.6,-.6,.8)*lightUV+.14*vec2(cluster,leaves);
          float fingers=texture(noiseVolume,vec3(twisted*.59,.27)).r;
          float lace=texture(noiseVolume,vec3((lightUV+.08*fingers)*1.47,.52)).r;
          float sunFleck=smoothstep(.541,.69,.38*leaves+.44*fingers+.18*lace);
          float incidence=max(0.,dot(forestNormal,forestSun));
          vec3 warm=vec3(2.36,1.76,1.06)*sunFleck*incidence;
          reflectedLight.indirectDiffuse+=diffuseColor.rgb*bend*sunVisibility*
            (warm+vec3(.113,.097,.072)*(.54+exposed));
        }
        // Open sky beyond the pool lights the upper canopy and the
        // water-facing sides of trunks. Leave the undercut bank shaded.
        float south=smoothstep(4.,10.,forestSite.z)*(1.-smoothstep(16.,27.,forestSite.z));
        float treeline=south*smoothstep(.7,4.4,forestSite.y)*(1.-smoothstep(9.,17.,abs(forestSite.x)));
        float towardWater=.22+.78*max(0.,-forestNormal.z);
        float canopyBreak=texture(noiseVolume,forestSite*vec3(.15,.093,.13)).r;
        float diffuseGap=smoothstep(.28,.78,.28*cluster+.72*canopyBreak);
        reflectedLight.indirectDiffuse+=diffuseColor.rgb*sunVisibility*treeline*
          vec3(.89,1.05,.94)*towardWater*(.31+1.54*diffuseGap);
        ${leaf?`
        // Backlit leaf margins and tilted blades receive light even where
        // overlapping cutout cards obscure a direct shadow sample.
        float backBank=clearing*(1.-smoothstep(-2.,1.,forestSite.z));
        reflectedLight.indirectDiffuse*=mix(vec3(1.),vec3(.67,.89,1.13),backBank*(1.-.6*shafts));
        // Shade overlapping lower blades with the canopy gap and
        // projected sky visibility, retaining the rim on exposed tips.
        float northWall=backBank*(1.-smoothstep(2.,5.,abs(forestSite.x)));
        float leafShade=northWall*(1.-smoothstep(.14,.83,.57*skyView+.43*shafts));
        reflectedLight.indirectDiffuse*=mix(vec3(1.),vec3(.46,.72,.95),leafShade);
        vec3 poolRay=reflect(normalize(forestSite-cameraPosition),forestNormal);
        float sheen=pow(max(0.,dot(poolRay,normalize(vec3(.33,.86,-.38)))),14.);
        reflectedLight.indirectSpecular+=bend*sunVisibility*vec3(.18,.21,.16)*sheen;
        float transmission=abs(dot(forestNormal,forestSun));
        float gloss=pow(max(0.,dot(forestNormal,normalize(forestSun+normalize(cameraPosition-forestSite)))),16.);
        if(scatterEnabled)reflectedLight.indirectDiffuse+=sunshine*diffuseColor.rgb*
          vec3(.85,1.13,.78)*(.06+1.22*shafts)*(.28+transmission)*(1.-.48*leafShade);
        float rimLight=smoothstep(8.,11.,forestSite.y)*(.33+.9*shafts);
        reflectedLight.indirectDiffuse+=sunshine*diffuseColor.rgb*rimLight*vec3(.76,.94,.33);
        reflectedLight.indirectSpecular+=sunshine*vec3(.27,.29,.26)*gloss*(.07+shafts);
        `:''}
      }
      ${key.startsWith('crownShoot')?`
      // Soft sky reflection along waxed blades facing the open ravine.
      float bankLeaf=smoothstep(1.8,3.3,-forestSite.z)*(1.-smoothstep(4.,8.,abs(forestSite.x)));
      vec3 eyeRay=normalize(forestSite-cameraPosition);
      vec3 reflectedSky=reflect(eyeRay,forestNormal);
      float window=pow(max(0.,dot(reflectedSky,normalize(vec3(.24,.83,.5)))),7.);
      float glint=pow(max(0.,dot(reflectedSky,normalize(vec3(-.29,.72,.63)))),32.);
      float grazing=pow(clamp(1.-abs(dot(eyeRay,forestNormal)),0.,1.),3.);
      reflectedLight.indirectSpecular+=sunVisibility*bankLeaf*vec3(.076,.112,.129)*
        (.21+.79*skyView)*(.27*grazing+1.24*window+2.42*glint);
      reflectedLight.indirectDiffuse*=mix(vec3(1.),vec3(.69,.93,1.28),bankLeaf);
      `:''}
      ${rope?`
      // Wrapped hemp receives little sky underneath, especially at night.
      float wrapSky=smoothstep(-.76,.92,forestNormal.y);
      reflectedLight.indirectDiffuse*=mix(.58,1.27,wrapSky)*mix(.74,1.,sunVisibility);
      reflectedLight.indirectSpecular*=.56;
      direct*=.76;
      `:''}
      ${key.startsWith('step-wood')?`
      float landing=1.-smoothstep(15.,22.,abs(forestSite.x));
      float night=1.-smoothstep(.25,.68,skyTint.r);
      float tread=landing*smoothstep(.02,.81,forestNormal.y);
      reflectedLight.indirectDiffuse*=1.+tread*(.48+night*2.15);
      reflectedLight.indirectDiffuse+=skyTint*tread*night*(.23*diffuseColor.rgb+vec3(.034));
      `:''}
      reflectedLight.directDiffuse*=direct;
      reflectedLight.directSpecular*=direct;
      #include <aomap_fragment>
    `)
  }
}
