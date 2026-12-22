import * as T from 'three'
import {terraceTimber} from '@jungle/three-assets/terraceWood'
import { textureSurface } from '../surfaces.js'
import { woodMaps } from './surfaceMaps.js'
import { limestone } from './limestone.js'
import { terraceGround } from './terraceBanks.js'

// 01-tarasy-a/b/c. Static, world-space, three draws. The tapered bole rises
// from the right bank, ~1.5 m from the nearest lens. Its upper forks are
// inferred inside the canopy. The fallen trunk spans just over six metres.
export function terraceWood(group){
  const rocks=limestone(group,17)
  rocks(0xac7939,9.82,6.48,-14.86,0.55,0.77,0.61,0.32,-0.51,-0.56)
  rocks(0x645844,9.91,6.09,-14.87,0.38,0.37,0.31)
  rocks(0x71624a,9.46,6.12,-15.47,0.29,0.35,0.32)
  const stone=rocks.finish()
  // Soften the squared limestone prototype into a stream-worn cobble.
  const positions=stone.geometry.attributes.position
  const corner=new T.Vector3()
  for(let i=0;i<positions.count;i++){
    corner.fromBufferAttribute(positions,i)
    corner.multiplyScalar(0.58+0.42/corner.length())
    positions.setXYZ(i,corner.x,corner.y,corner.z)
  }
  stone.geometry.computeVertexNormals()
  const weather=stone.material.onBeforeCompile
  stone.material.customProgramCacheKey=()=>'iron-rich-stone'
  stone.material.onBeforeCompile=shader=>{
    weather(shader)
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`
      if(useTextures){
        float stain=texture(noiseVolume,worldPoint*0.52).r;
        float grit=texture(noiseVolume,worldPoint*3.4,-0.5).r;
        float oxide=smoothstep(.36,.54,stain+.52*(grit-.5));
        float splash=smoothstep(5.98,6.45,worldPoint.y+.21*(grit-.5));
        diffuseColor.rgb+=vec3(.25,.105,.017)*oxide*(.19+grit)*splash;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.084,.106,.011)*(.26+grit),
          .76*(1.-smoothstep(.28,.44,stain+.32*(grit-.5))));
        diffuseColor.rgb*=.46+1.23*grit;
        roughnessFactor=mix(.32,.68,splash);
        totalEmissiveRadiance+=diffuseColor.rgb*.095;
      }
      #include <emissivemap_fragment>
    `)
  }
  stone.name='Terrace root stones'
  const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0))
  function support(x,z){
    ray.ray.origin.set(x,10,z)
    const hit=ray.intersectObject(stone,false)[0]
    return Math.max(terraceGround(x,z),hit?.point.y??5.8)
  }

  const material=new T.MeshStandardMaterial({vertexColors:true})
  textureSurface(material,'bark')
  const maps=woodMaps('bark')
  if(maps.map){
    Object.assign(material,maps)
    material.color.setRGB(2.3,3.8,4.1)
  }
  const compile=material.onBeforeCompile
  material.customProgramCacheKey=()=>'terrace-bark'
  material.onBeforeCompile=(shader,renderer)=>{
    compile(shader,renderer)
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      if(useTextures){
        bool fallen=worldPoint.z < -18.6;
        float colony=texture(noiseVolume,worldPoint*0.86).r;
        float speck=texture(noiseVolume,worldPoint*3.9,-0.4).r;
        float crust=smoothstep(.684,.763,colony+.66*(speck-.5)+(fallen?.066:0.));
        float velvet=smoothstep(.58,.73,texture(noiseVolume,worldPoint*.29).r+.45*(speck-.5));
        diffuseColor.rgb*=fallen?1.64:1.04;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.088,.115,.014)*(.25+speck),.78*velvet);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.45,.44,.38)*(.31+speck),.56*crust);
        roughnessFactor=mix(.26+.36*roughnessFactor+.1*speck,.83,max(crust,velvet));
        totalEmissiveRadiance+=diffuseColor.rgb*.055;
      }
    `)
  }
  const mesh=new T.Mesh(terraceTimber({crown:group,base:terraceGround(10.3,-16.5),support}),material)
  mesh.name='Terrace buttresses and fallen trunk'
  mesh.castShadow=mesh.receiveShadow=true
  group.add(mesh)
}
