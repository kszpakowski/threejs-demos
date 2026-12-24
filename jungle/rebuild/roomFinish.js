import {applyTexture} from '../procedural.js'
import * as T from 'three'
import {materialMap} from './materialAssets.js'
import {origin,yaw,sideOpening} from './stationLayout.js'

// Local lighting in the station frame. Keep the jungle's exposure and shadow
// volume unchanged. The occlusion terms follow the desk, lockers and sill.
export function roomFinish(open,draw,climate,moss){
  const atlas=materialMap('station-finishes.jpg',new URL('./assets/station-finishes.jpg',import.meta.url),draw)
  atlas.colorSpace=T.SRGBColorSpace
  atlas.anisotropy=4
  const bay=sideOpening(1)
  let seed=672
  const field=new T.DataTexture(Uint8Array.from({length:256*256},()=>256*(seed=seed*16807%2147483647)/2147483647),256,256,T.RedFormat)
  field.wrapS=field.wrapT=T.RepeatWrapping
  field.magFilter=T.LinearFilter
  field.minFilter=T.LinearMipmapLinearFilter
  field.generateMipmaps=field.needsUpdate=true
  const frame=new T.Matrix4().makeRotationY(yaw).setPosition(origin).invert()
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.72})
  applyTexture(mat,'room-05','')
  const compile=mat.onBeforeCompile
  mat.onBeforeCompile=s=>{
    compile(s)
    s.uniforms.roomMoss=moss
    s.uniforms.roomAtlas={value:atlas}
    s.uniforms.sill={value:new T.Vector2(bay.center,bay.width/2)}
    s.uniforms.grit={value:field}
    s.uniforms.room={value:frame}
    s.uniforms.opening=open
    s.uniforms.roomSky=climate.daylight
    s.uniforms.roomMoon=climate.moon
    s.uniforms.roomSun=climate.beam
    s.uniforms.windowRay=climate.windowRay
    s.vertexShader='uniform mat4 room; attribute float finish; varying float kind; varying vec3 roomP; varying vec3 restP;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      kind=finish;
      restP=position;
      roomP=(room*modelMatrix*vec4(position,1.)).xyz;
    `)
    s.fragmentShader=`
      uniform mat4 room;
      uniform sampler2D roomAtlas,roomMoss;
      uniform vec2 sill;
      uniform sampler2D grit;
      uniform float opening;
      uniform vec3 roomSky,windowRay;
      uniform float roomSun,roomMoon;
      varying vec3 roomP;
      varying vec3 restP;
      varying float kind;
      // Ray / box slab test along the projected sunlight, in room metres.
      float clearRay(vec3 p,vec3 lo,vec3 hi){
        vec3 ray=windowRay;
        vec3 a=(lo-p)/ray,b=(hi-p)/ray;
        float enter=max(max(a.x,a.y),max(a.z,.003));
        float leave=min(min(b.x,b.y),b.z);
        return 1.-smoothstep(.0,.026,leave-enter);
      }
      float grain(vec2 uv){return texture2D(grit,uv).r;}
    `+s.fragmentShader.replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      vec3 p=roomP;
      vec2 uv=vec2(restP.x+restP.z,restP.y+.47*restP.z);
      float dirt=grain(uv*.52)*.36+grain(uv*.13)*.32+grain(uv*2.7)*.32;
      float speck=grain(uv*3.1);
      float wood=1.-step(.5,abs(kind-1.));
      float steel=1.-step(.5,abs(kind-2.));
      float wall=1.-step(.5,abs(kind-3.));
      float linen=1.-step(.5,abs(kind-4.));
      float wool=1.-step(.5,abs(kind-6.));
      float fabric=linen+wool;
      float locker=1.-step(.5,abs(kind-7.));
      float streak=grain(uv*vec2(.038,1.6)+.007*grain(uv*.15));
      if(p.y<.747)streak=.5+.38*(streak-.5);
      float flake=smoothstep(.70,.77,dirt+.09*speck);
      diffuseColor.rgb*=.58+.74*dirt+.52*(streak-.5)*(wood+wall);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.23,.081,.026),flake*(.8*steel+.7*wall+.4*wood));
      diffuseColor.rgb*=1.-wall*.42*smoothstep(.58,.8,grain(uv*vec2(.47,.043))*.5+dirt*.5);
      // Project in metres along the face of each board. Mirror the swatch
      // before sampling to keep both sides of repeat boundaries continuous.
      vec3 plane=abs(normalize(cross(dFdx(restP),dFdy(restP))));
      vec2 grainUV=plane.y>.6?restP.xz:(plane.x>.6?restP.zy:restP.xy);
      if(wood>.5)grainUV*=vec2(.73,1.34);
      else if(locker>.5)grainUV*=vec2(1.47,.56);
      else grainUV*=vec2(.53,.73);
      if(p.y<.747)grainUV.x+=.24*floor(-p.z/.155);
      vec2 tile=1.-abs(mod(grainUV+vec2(.16,.29),2.)-1.);
      if(wool>.5)tile=meshUV;
      vec2 corner=.5*vec2(wall+wool,wood+wall);
      vec3 wear=texture2D(roomAtlas,corner+.014+.472*tile).rgb;
      float relief=dot(wear,vec3(.29,.57,.14));
      if(wood>.5){
        float age=smoothstep(.35,.8,grain(uv*.047));
        diffuseColor.rgb*=mix(vec3(1.),wear*vec3(3.75,9.5,18.),.8);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.39,.25,.123),.22*age*flake);
      }
      if(wall>.5)diffuseColor.rgb=mix(diffuseColor.rgb,wear*vec3(.82,.94,.87),.86);
      if(locker>.5)diffuseColor.rgb=wear*vec3(1.11,1.31,1.08);
      if(wool>.5)diffuseColor.rgb=wear*vec3(1.27,1.25,1.23);
      // Project leaks down the lining and across floor seams in station metres.
      vec2 stainUV=p.y<.747?p.xz:vec2(p.x+p.z,p.y);
      float cloud=.55*grain(stainUV*.011)+.29*grain(stainUV*.044)+.16*grain(stainUV*.21);
      float rivulet=grain(stainUV*vec2(.097,.009)+.008*cloud);
      float seepage=grain(stainUV*vec2(.007,.004));
      float trail=.48*cloud+.16*rivulet+.16*speck+.20*seepage;
      float low=1.-smoothstep(.75,1.48,p.y);
      float east=smoothstep(1.48,3.35,p.x);
      float underSill=east*(1.-smoothstep(1.04,1.48,abs(p.z-sill.x)));
      float border=smoothstep(2.46,3.42,abs(p.x))+smoothstep(3.35,4.7,-p.z);
      float rot=0.;
      float mossCover=0.;
      if(wall>.5 || wood>.5 || locker>.5){
        float leak=max(underSill*(1.-smoothstep(1.53,1.73,p.y)),smoothstep(2.38,3.54,p.y));
        float wetZone=.33*low+.38*leak+.13*east+.11*border;
        float decayField=trail+.25*wetZone;
        rot=smoothstep(.57,.76,decayField);
        if(p.y<.747){
          float seam=smoothstep(.34,.5,abs(fract((p.z+.08)/.155)-.5));
          decayField=cloud+.106*border+.19*underSill+.056*seam+.065*speck;
          rot=smoothstep(.49,.81,decayField);
          mossCover=smoothstep(.73,.85,decayField);
        }else{
          mossCover=(wood>.5 ? .33 : 1.)*smoothstep(.69,.80,decayField+.047*cloud)*max(low,max(leak,underSill*.74));
        }
        diffuseColor.rgb*=mix(vec3(1.),vec3(.30,.22,.11),rot);
        // Failing paint and orange oxide bleed down the metal doors.
        if(wall>.5 || locker>.5){
          float bare=smoothstep(.61,.695,trail+.075*low+.065*leak);
          vec3 flakeColor=locker>.5?vec3(.24,.062,.015):vec3(.19,.105,.043);
          diffuseColor.rgb=mix(diffuseColor.rgb,flakeColor*(.32+.86*dirt),bare);
        }
        vec3 mossColor=texture2D(roomMoss,stainUV*.93).rgb;
        diffuseColor.rgb=mix(diffuseColor.rgb,mossColor*vec3(.82,.71,.43),mossCover*.94);
      }
      if(fabric>.5){
        float foxing=smoothstep(.52,.67,cloud+.12*speck);
        diffuseColor.rgb*=mix(vec3(.86,.78,.62),vec3(.31,.19,.085),foxing*.83);
      }
      // Dust settles on upward faces. A dried cup ring survives by the log.
      if(wood>.5 && abs(p.y-1.52)<.003 && abs(p.x)<1.21){
        float ring=abs(length(p.xz-vec2(-.258,-4.019))-.054);
        diffuseColor.rgb*=1.-.64*(1.-smoothstep(.001,.006,ring))*(.48+speck*.52);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.29,.215,.126),smoothstep(.45,.79,.64*cloud+.36*speck)*.36);
      }
      // Abrasion along the exposed desk lip and oxidation on fittings.
      if(wood>.5 && abs(p.z+3.93)<.019 && abs(p.x)<1.21 && p.y>1.44){
        float worn=smoothstep(.55,.73,.53*cloud+.47*speck);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.39,.21,.085),worn*.77);
      }
      if(steel>.5){
        float tarnish=smoothstep(.56,.74,.46*cloud+.34*dirt+.2*speck);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.049,.016),.79*tarnish);
      }
      if(kind>7.5){
        float ink=1.-smoothstep(.08,.22,abs(fract(meshUV.y*16.)-.5));
        float block=step(.12,meshUV.x)*step(meshUV.x,.81+.08*sin(floor(meshUV.y*16.)));
        diffuseColor.rgb*=1.-.6*ink*block*(.5+.5*speck);
      }
      float patina=grain(uv*.072)*.36+dirt*.44+speck*.2;
      if(steel>.5||locker>.5)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.26,.073,.018),.75*smoothstep(.635,.75,patina));
      roughnessFactor=clamp(.65-.38*steel+.18*fabric-.25*wood+.32*(dirt-.5)+.2*flake+.31*mossCover+.15*rot,.19,1.);
    `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      // Small relief from the same registered albedo and grain.
      float micro=(wood+wall+locker+wool)*relief+.11*dirt+.17*mossCover;
      normal=normalize(normal+vec3(-dFdx(micro),-dFdy(micro),0.)*.63);
    `).replace('#include <opaque_fragment>',`
      // Project each louvre onto surfaces along a shared time-dependent sun ray.
      vec3 exteriorLight=outgoingLight;
      float run=3.45-p.x;
      float h=p.y+windowRay.y*run-1.65;
      float along=p.z+windowRay.z*run-sill.x;
      // Sample foliage in the aperture plane so a shadow continues across
      // the locker, drawers and boards. Broaden the penumbra with distance.
      vec2 slatUV=vec2(h,along);
      float canopy=grain(slatUV*.016);
      float leafShadow=smoothstep(.31,.67,.67*canopy+.33*grain(slatUV*.057));
      float blur=smoothstep(.45,3.8,run);
      float margin=min(sill.y-abs(along),.6-abs(h-.6));
      float windowMask=smoothstep(-.032,.04+blur*(.08+.19*(1.-canopy)),margin);
      float slatPhase=fract(h/.151);
      float slit=smoothstep(.11-.09*blur,.26+.11*blur,slatPhase)
        *(1.-smoothstep(.52+.3*opening-.1*blur,.78+.2*opening,slatPhase));
      float mullions=smoothstep(.012,.036+.025*blur,abs(abs(along)-sill.y/3.));
      float sunPatch=windowMask*slit*mullions*(.075+1.12*leafShadow);
      if(p.y<1.518){
        sunPatch*=clearRay(p,vec3(-1.21,1.44,-4.75),vec3(1.21,1.52,-3.93));
        for(int i=0;i<2;i++){
          float x=i==0?-.86:.86;
          sunPatch*=clearRay(p,vec3(x-.28,.74,-4.73),vec3(x+.28,1.44,-3.99));
        }
      }
      // Diffuse sky through the lower slats on the fabric below the sill.
      if(fabric>.5&&p.x>2.42){
        sunPatch+=.92*slit*(.35+.72*leafShadow)*smoothstep(2.42,3.12,p.x);
      }
      // Roll off the direct beam on the pale pillow before adding sky fill.
      if(linen>.5 && p.x>2.42 && p.z< -3.58) sunPatch*=.31/(1.+1.8*sunPatch);
      float lamp=exp(-5.*length((p-vec3(.624,1.768,-4.15))*vec3(1.,.75,1.)));
      float floorShade=smoothstep(.72,.99,p.y);
      float windowLight=exp(-.51*length((p-vec3(3.46,2.44,sill.x))*vec3(1.,1.4,1.2)));
      float base=.26+.25*floorShade+.83*windowLight;
      vec3 n=inverseTransformDirection(normal,viewMatrix);
      vec3 facing=mat3(room)*n;
      float fill=.48+.52*max(0.,dot(facing,normalize(vec3(.94,.8,.42))));
      base*=fill;
      float edge=abs(fract((p.y-.74)/.18)-.5);
      if(kind>2.5&&kind<3.5&&(p.z< -4.75||abs(p.x)>3.36)){
        base*=1.-.84*smoothstep(.43,.5,edge);
      }
      if(p.y<.747){
        float chair=length((p.xz-vec2(-.3,-3.54))*vec2(.95,1.15));
        base*=.26+.74*smoothstep(.04,.44,chair);
        base*=.31+.69*smoothstep(.02,.32,length(max(abs(p.xz-vec2(2.965,-3.11))-vec2(.354,.998),vec2(0.))));
      }
      if(p.y>1.515&&p.y<1.523&&abs(p.x)<1.22){
        base*=.28+.72*smoothstep(.0,.115,length(max(abs(p.xz-vec2(-.33,-4.41))-vec2(.72,.212),vec2(0.))));
        base*=.31+.69*smoothstep(.07,.133,distance(p.xz,vec2(.558,-4.114)));
        base*=.31+.69*smoothstep(.059,.11,distance(p.xz,vec2(-.38,-4.056)));
      }
      float sheen=pow(max(0.,dot(reflect(-normalize(windowRay),facing),normalize(mat3(room)*inverseTransformDirection(normalize(vViewPosition),viewMatrix)))),14.);
      outgoingLight+=steel*roomSun*sheen*vec3(.69,.56,.4);
      base*=.62+.38*smoothstep(.0,.44,4.87+p.z+.24*wall);
      base*=1.-.55*(1.-floorShade)*smoothstep(3.51,4.04,-p.z);
      base*=1.-.48*(1.-floorShade)*smoothstep(2.26,2.65,p.x);
      vec3 warmth=vec3(1.,.83,.56);
      vec3 viewDir=normalize(mat3(room)*inverseTransformDirection(normalize(vViewPosition),viewMatrix));
      vec3 ray=reflect(-viewDir,facing);
      float roomAperture=smoothstep(.57,.98,ray.x);
      float contact=1.;
      if(p.y<.747){
        // Open tin at the west wall and the longer one on its side.
        contact*=.23+.77*smoothstep(.046,.098,distance(p.xz,vec2(-2.39,-3.78)));
        vec2 delta=p.xz-vec2(1.48,-3.34);
        vec2 axis=vec2(-.505,-.863);
        contact*=.18+.82*smoothstep(.02,.096,length(delta-axis*clamp(dot(axis,delta),-.084,.084)));
        contact*=.22+.78*smoothstep(-.05,.26,length(p.xz-vec2(-.3,-3.54))-.21);
        contact*=.15+.85*smoothstep(0.,.39,3.98+p.z);
        contact*=.24+.76*smoothstep(0.,.34,abs(p.x-2.96)-.31);
      }
      if(p.y>1.515&&p.y<1.523&&abs(p.x)<1.22){
        contact*=.23+.77*smoothstep(.0,.075,length(max(abs(p.xz-vec2(-.33,-4.41))-vec2(.72,.212),vec2(0.))));
        contact*=.21+.79*smoothstep(.077,.127,distance(p.xz,vec2(.558,-4.114)));
        contact*=.24+.76*smoothstep(.059,.11,distance(p.xz,vec2(-.38,-4.056)));
        contact*=.23+.77*smoothstep(.0,.044,length(max(abs(p.xz-vec2(.11,-4.073))-vec2(.266,.136),vec2(0.))));
      }
      // A little scattered daylight reaches the boards beside the cot.
      if(p.y<.747)base+=.14*roomSun*windowLight*smoothstep(1.7,2.52,p.x);
      float roomBeam=roomSun*sunPatch*max(0.,dot(facing,normalize(windowRay)));
      outgoingLight=outgoingLight*.43+diffuseColor.rgb*(base*vec3(.88,.77,.62)+warmth*(3.25*lamp+7.7*roomBeam));
      float sheenMask=mix(.08+.19*smoothstep(.35,.68,grain(p.xz*.011)),1.,step(.751,p.y));
      outgoingLight+=wood*warmth*(.014+.14*roomAperture)*sheenMask*(.62+.36*streak)*max(0.,facing.y);
      if(steel>.5&&length((p-vec3(.558,1.724,-4.114))*vec3(1.,.42,1.))<.132){
        float band=.32*smoothstep(.04,.31,ray.y)+1.55*roomAperture+.72*smoothstep(.83,.96,ray.z);
        outgoingLight=outgoingLight*.13+diffuseColor.rgb*(.055+.62*band*roomSky.g)*vec3(.96,.91,.84);
      }
      outgoingLight*=contact;
      // Rough, interrupted reflections of the daylight opening. The reflected
      // ray meets the actual wall plane rather than following screen coordinates.
      if(wood>.5 && facing.y>.72){
        vec3 hit=p+ray*(3.46-p.x)/max(.001,ray.x);
        float skyReflection=(1.-smoothstep(.52,1.18,abs(hit.y-2.25)))*(1.-smoothstep(.95,1.66,abs(hit.z-sill.x)));
        float wet=smoothstep(.46,.69,.38*dirt+.62*grain(p.xz*.024));
        float splash=wet*smoothstep(.3,1.94,p.x)*(1.-smoothstep(.75,.79,p.y));
        // Filter the reflected opening across the wet grain and louvre gaps.
        float bars=smoothstep(.018,.083,abs(abs(hit.z-sill.x)-sill.y/3.));
        float gaps=.5-.5*cos(6.283*(hit.y-1.65)/.151);
        float visibility=.31+.69*bars*mix(gaps,1.,.55*opening);
        outgoingLight+=contact*skyReflection*vec3(.78,.89,1.)*(.012+.19*splash*visibility)*(.34+.66*speck);
        outgoingLight+=contact*warmth*lamp*smoothstep(.35,.76,patina)*.33;
      }
      if(steel>.5){
        float stripe=smoothstep(.73,.98,ray.x)+.62*smoothstep(.84,.98,ray.z);
        outgoingLight+=warmth*(.025+stripe*.45)*(.4+.56*speck)*max(.18,diffuseColor.r);
      }
      outgoingLight*=1.-.33*mossCover;
      if(linen>.5)outgoingLight*=.79+.41*speck;
      // Tint the baked window and bounce contributions independently of
      // the physically lit surfaces and the local desk lamp.
      outgoingLight=exteriorLight*.43+(outgoingLight-exteriorLight*.43)*roomSky;
      outgoingLight+=contact*diffuseColor.rgb*warmth*lamp*(steel>.5 ? 1.15 : 3.25)*(vec3(1.)-roomSky);
      // Preserve the dark finish on bentwood. Only the exposed side catches
      // window light, with less sky visible below the seat.
      if(wood>.5 && abs(p.x+.3)<.23 && p.z>-3.78 && p.z<-3.23 && p.y>.74 && p.y<1.71){
        vec3 toSill=normalize(vec3(3.46,2.25,sill.x)-p);
        float exposed=max(0.,dot(facing,toSill));
        float lift=smoothstep(.76,1.52,p.y);
        float grazing=1.-clamp(dot(viewDir,facing),0.,1.);
        outgoingLight+=diffuseColor.rgb*roomMoon*exposed*lift*(.105+.14*grazing);
      }
      if(kind>4.5 && kind<5.5){
        float rim=smoothstep(.47,.80,grain(uv*.017));
        float rib=1.-smoothstep(.004,.024,abs(meshUV.x-.5));
        float vein=pow(.5+.5*cos(104.*meshUV.y-18.*abs(meshUV.x-.5)),8.);
        float light=1.07+2.35*rim+1.9*max(0.,facing.y)+.41*vein+rib;
        // The tall plants are outside the shutters and receive real
        // forest shadows. Keep the sill foliage inside the window fill.
        float leafLight=.42+.42*roomMoon*rim+roomSun*(.65+2.7*rim+1.6*abs(dot(facing,normalize(windowRay))));
        outgoingLight=p.x>4.
          ? exteriorLight*(.86+.14*speck+.08*vein+.16*rib)
            + diffuseColor.rgb*roomSky*leafLight*(.72+.35*vein+.42*rib)*vec3(1.34,1.,.69)
          : diffuseColor.rgb*light*roomSky;
      }
      #include <opaque_fragment>
    `)
  }
  return mat
}
