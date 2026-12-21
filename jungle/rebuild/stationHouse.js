import {ridge,frontPitch,rearPitch,supports} from './stationLayout.js'
import {applyTexture} from '../procedural.js'
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// 04-stacja-a/b/c. Static shell, metres from the foot of the facade,
// 7.78 × 4.88 × 7.86 incl. steps. Closest study is on the porch (~1 m).
// Rear wall, back pitch and interior darkness behind the shutters are inferred.
export function stationHouse(group){
  let seed=4629
  const random=()=> (seed=seed*16807%2147483647)/2147483647
  const parts=[]
  const sage=0xb3b092, ivory=0xd5cfaa, timber=0x886e55, iron=0x584739
  const paint=1, boards=2, tin=3, stone=4, slats=5
  const sides=[-1,1]
  let wall=new T.Matrix4()

  // Unwrap each timber along its long axis before orienting it. Carry
  // surface family and grain coordinates through the static merge.
  function add(g,color,kind,x,y,z,rx=0,rz=0){
    const c=new T.Color(color).multiplyScalar(.87+.22*random())
    const {position:p}=g.attributes
    const rgb=[],surface=[],a=random()*9,b=random()*9
    g.computeBoundingBox()
    const size=g.boundingBox.getSize(new T.Vector3())
    const dims=size.toArray(),long=dims.indexOf(Math.max(...dims))
    for(let i=0;i<p.count;i++){
      const v=[p.getX(i),p.getY(i),p.getZ(i)]
      const j=(long+1)%3,k=(long+2)%3
      rgb.push(c.r,c.g,c.b)
      surface.push(kind,v[long]+a,v[j]+v[k]+b)
    }
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    g.setAttribute('surface',new T.Float32BufferAttribute(surface,3))
    parts.push(g.rotateX(rx).rotateZ(rz).translate(x,y,z).applyMatrix4(wall))
  }
  function box(color,kind,x,y,z,w,h,d,rx,rz){
    add(new T.BoxGeometry(w,h,d),color,kind,x,y,z,rx,rz)
  }
  function nail(x,y,z,r=.008){
    add(new T.CylinderGeometry(r,r,.006,6),iron,0,x,y,z,Math.PI/2)
  }

  const posts=supports
  for(const z of [-4.9,-2.5,-.1,1.34]){
    box(timber,boards,0,.565,z,7.04,.18,.19)
    for(const x of posts){
      box(0x807157,stone,x,.048,z,.405,.716,.39)
      box(timber,boards,x,.445,z,.22,.084,.21)
    }
  }
  box(0x261e14,0,0,.644,-2.5,7,.152,5)
  for(const x of posts){
    box(0x735c47,boards,x,.55,-1.77,.144,.187,6.45)
    box(ivory,paint,x,1.998,1.34,.138,2.556,.138)
    for(const s of sides){
      if(Math.abs(x+s*.43)>3.5) continue
      box(0xc9c5a5,paint,x+s*.238,3.041,1.34,.09,.63,.094,0,-s*.76)
      nail(x+s*.075,2.88,1.388)
    }
    for(const y of [.79,3.19]) nail(x,y,1.41,.012)
  }
  box(sage,paint,0,3.36,1.34,7.56,.172,.181)
  for(let i=0;i<9;i++){
    const z=(i+.5)*1.48/9
    box(timber,boards,0,.687,z,7.067,.066,.154)
    for(const x of posts) for(const offset of sides)
      add(new T.CylinderGeometry(.008,.008,.003,6),iron,0,x,.72,z+offset*.049)
  }
  for(const s of sides){
    const x=.24+s*.875
    box(0x6a543f,boards,x,.312,1.879,.14,.192,1.15,.632)
    for(let i=0;i<3;i++)
      box(timber,boards,x,.532-i*.24,1.625+i*.315,.14,.236,.27)
  }
  for(let i=0;i<3;i++){
    const y=.72-i*.24,z=1.644+i*.315
    box(0x9a8065,boards,.24,y-.033,z,2.077,.066,.326)
    for(const s of sides) for(const offset of sides)
      add(new T.CylinderGeometry(.011,.011,.004,6),iron,0,.24+s*.875,y,z+offset*.09)
  }

  const blades=[]
  function shutter(x,y,w,h,panes,rows){
    box(0x110e09,0,x,y,-.101,w+.051,h+.04,.026)
    for(const s of sides){
      box(0x81765b,boards,x+s*w/2,y,.008,.047,h+.065,.14)
      box(0x82775e,boards,x,y+s*h/2,.011,w+.05,.04,.143)
      box(0xaaa184,paint,x,y+s*(h/2+.033),.022,w+.075,.032,.055)
      for(const t of sides) nail(x+s*w/2,y+t*(h/2-.022),.079)
    }
    if(panes===2) box(iron,boards,x,y,.01,.043,h,.157)
    for(let p=0;p<panes;p++){
      const cx=x+w*((p+.5)/panes-.5)
      for(let j=0;j<rows;j++){
        const cy=y+(h-.053)*((j+.5)/rows-.5)
        const angle=.29+.42*(1-j/rows)**2
        const d=(h-.06)/rows*1.12
        const pivot=new T.Vector3(cx,cy,.001).applyMatrix4(wall)
        const axis=new T.Vector3(1,0,0).transformDirection(wall)
        blades.push({start:parts.length,pivot,axis})
        box(0x413e35,slats,cx,cy,.001,w/panes-.037,.012,d,angle)
        box(iron,boards,cx,cy-d*.5*Math.sin(angle),.001+d*.5*Math.cos(angle),w/panes-.036,.018,.012,angle)
      }
    }
  }
  function siding(left,right,i){
    if(right<=left) return
    const y=.72+.18*(i+.5)
    box(sage,paint,(left+right)/2,y,-.025,right-left,.171,.053,.085)
    for(const x of [left+.035,right-.035]) nail(x,y-.05,-.001,.005)
  }
  const pitch=frontPitch
  for(const s of sides){
    wall=new T.Matrix4().makeRotationY(s===1?0:Math.PI).setPosition(0,0,s===1?0:-5)
    const windows=s===1?[-2.07,2.38]:[]
    for(let i=0;i<(s===1?17:16);i++){
      const holes=[]
      if(i>=5 && i<12) for(const x of windows) holes.push([x-.795,x+.795])
      if(s===1 && i<13) holes.push([-.26,.74])
      let left=-3.5
      for(const [a,b] of holes.sort((u,v)=>u[0]-v[0])){
        siding(left,a,i)
        left=b
      }
      siding(left,3.5,i)
    }
    if(s===1) box(sage,paint,.24,2.989,-.025,1,.138,.043)
    for(const x of windows) shutter(x,2.25,1.59,1.26,2,8)
    // Dark backing reveals the fine shadow lines between lap boards.
    if(s===1){
      for(const [a,b] of [[-3.485,-.26],[.74,3.485]])
        box(0x3c3828,0,(a+b)/2,2.153,-.164,b-a,2.866,.05)
      box(0x30291d,0,.24,3.25,-.164,1,.7,.05)
      // Recessed vestibule seen through the partly open door.
      box(0x231e14,0,.24,2.94,-.8,1.1,.08,1.6)
      for(const side of sides){
        for(let j=0;j<13;j++)
          box(0x423629,boards,.24+side*.52,.805+j*.17,-.8,.05,.166,1.6)
        for(const z of [-.26,-1.34])box(0x423629,boards,.24+side*.46,1.82,z,.068,2.2,.085)
      }
      for(const y of [1.22,1.87]){
        box(0x594634,boards,-.09,y,-.92,.31,.043,.9)
        for(const z of [-.63,-1.18]){
          box(iron,boards,-.19,y-.11,z,.067,.2,.04)
          box(0x323022,boards,-.1,y+.14,z,.23,.23,.31)
          box(0x64513c,boards,-.1,y+.264,z,.24,.027,.325)
          box(iron,boards,.02,y+.19,z,.015,.083,.045)
        }
      }
      box(0x16140f,0,.24,1.82,-1.6,1.1,2.2,.05)
      for(let j=0;j<8;j++)box(timber,boards,.24,.715,-.1-j*.2,1.02,.04,.194)
      box(0x433524,boards,.46,1.03,-1.22,.56,.58,.54)
      box(0x624f35,boards,.46,1.33,-1.22,.58,.04,.56)
    }else box(0x3c3828,0,0,2.153,-.164,6.97,2.866,.05)
    for(const edge of sides) box(0x99987b,paint,edge*3.47,2.19,0,.103,2.94,.114)

    wall=new T.Matrix4().makeRotationY(s*Math.PI/2).setPosition(s*3.5,0,-2.5)
    for(let i=0;i<16;i++){
      if(s<0 && i>=5 && i<12){
        siding(-2.5,-.795,i)
        siding(.795,2.5,i)
      }else siding(-2.5,2.5,i)
    }
    if(s<0) shutter(0,2.25,1.59,1.26,2,8)
    else shutter(0,3.97,.62,.48,1,4)
    box(0x332d21,0,0,2.155,-.161,4.99,2.87,.05)
    for(let i=-24;i<=24;i++){
      const x=i*.103
      const top=ridge-.025-Math.abs(x)*(x*s>0?rearPitch:pitch)
      const bottom=s>0 && Math.abs(i)<=3?4.21:3.60
      if(bottom>3.6) box(sage,paint,x,3.664,-.017,.1,.132,.047)
      if(top>bottom) box(sage,paint,x,(bottom+top)/2,-.017,.1,top-bottom,.047)
    }
  }
  wall.identity()

  // Rolled zinc sheets with real scalloped edges and overlapping ridge.
  for(const s of sides){
    const run=s===1?4.1:2.92,grade=s===1?pitch:rearPitch
    const angle=Math.atan(grade)*s,length=run/Math.cos(angle)
    const sheet=new T.PlaneGeometry(7.76,length,96*8,1)
    const p=sheet.attributes.position
    for(let i=0;i<p.count;i++) p.setZ(i,.016*Math.cos(i%769*Math.PI/4))
    sheet.computeVertexNormals()
    add(sheet,0xaaa69a,tin,0,ridge-grade*run/2,-2.5+s*run/2,angle-Math.PI/2)
    for(let i=-5;i<=5;i++)
      box(sage,paint,.754*i,ridge-.107-grade*run/2,-2.5+s*run/2,.092,.146,length-.084,angle)
    box(0xb7af93,paint,0,ridge-.092-grade*(run-.122),-2.5+s*(run-.122),7.64,.15,.091)
    for(let j=0;j<4;j++){
      const t=(j+.26)*run/4
      box(0x8e836a,boards,0,ridge-.045-grade*t,-2.5+s*t,7.68,.051,.075,angle)
      for(let i=-45;i<=45;i+=3)
        add(new T.CylinderGeometry(.015,.018,.021,6),iron,0,i*7.76/96,ridge+.02-grade*t,-2.5+s*t,angle)
    }
  }
  add(new T.CylinderGeometry(.045,.045,7.78,12),0x926850,boards,0,ridge,-2.5,0,Math.PI/2)
  const mesh=new T.Mesh(mergeGeometries(parts),finish(random))
  mesh.name='Station | weatherboards, louvres and corrugated iron'
  mesh.castShadow=mesh.receiveShadow=true
  group.add(mesh)
  // Each blade and its metal edge share a pivot. Keep the shell in one draw.
  const offsets=[0]
  for(const part of parts)offsets.push(offsets.at(-1)+part.attributes.position.count)
  const {position,normal}=mesh.geometry.attributes
  const rest=blades.map(({start,pivot,axis})=>{
    const first=offsets[start],last=offsets[start+2]
    return {first,pivot,axis,xyz:position.array.slice(first*3,last*3),n:normal.array.slice(first*3,last*3)}
  })
  let previous=0
  mesh.userData.rattle=value=>{
    if(value===previous)return
    previous=value
    const rotation=new T.Quaternion(),v=new T.Vector3()
    for(const {first,pivot,axis,xyz,n} of rest){
      rotation.setFromAxisAngle(axis,value*.21*Math.sin(pivot.y*12))
      for(let j=0;j<xyz.length;j+=3){
        const i=first+j/3
        v.fromArray(xyz,j).sub(pivot).applyQuaternion(rotation).add(pivot)
        position.setXYZ(i,v.x,v.y,v.z)
        v.fromArray(n,j).applyQuaternion(rotation)
        normal.setXYZ(i,v.x,v.y,v.z)
      }
    }
    position.needsUpdate=normal.needsUpdate=true
  }
  return mesh
}

// A single, linear random field sampled at physical scales. Mip filtering
// fades small flakes and streaks at distance. No dependency on world pose.
function finish(random){
  const pixels=Uint8Array.from({length:256*256},()=>256*random())
  const noise=new T.DataTexture(pixels,256,256,T.RedFormat)
  noise.wrapS=noise.wrapT=T.RepeatWrapping
  noise.magFilter=T.LinearFilter
  noise.minFilter=T.LinearMipmapLinearFilter
  noise.generateMipmaps=noise.needsUpdate=true
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.88})
  applyTexture(mat,'station-cladding','')
  const baseCompile=mat.onBeforeCompile
  mat.onBeforeCompile=shader=>{
    baseCompile(shader)
    shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      if(family>1.5 && family<2.5){
        float rain=smoothstep(.92,1.42,houseP.z);
        float wet=smoothstep(.42,.71,.56*cloud+.44*scale+.19*rain);
        roughnessFactor=mix(.78,.16,wet);
        diffuseColor.rgb*=1.-.41*wet;
      }
    `).replace('#include <aomap_fragment>',`
      #include <aomap_fragment>
      // Approximate sky visibility under the deep veranda and gable overhangs.
      if(abs(family-3.)>.5){
        float inset=smoothstep(.02,1.42,1.6-houseP.z)*smoothstep(-.46,0.,houseP.z);
        float overhang=mix(.32,1.,inset);
        float shade=1.-overhang*(.22+.64*smoothstep(1.62,3.39,houseP.y));
        reflectedLight.indirectDiffuse*=shade;
        reflectedLight.indirectSpecular*=shade;
      }
    `)
    shader.uniforms.stationField={value:noise}
    const vars='varying vec3 houseP, houseSurface;\n'
    shader.vertexShader=vars+'attribute vec3 surface;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\nhouseP=position; houseSurface=surface;')
    shader.fragmentShader=vars+`
      uniform sampler2D stationField;
      float grain(vec2 q){return texture2D(stationField,q/256.).r;}
    `+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 uvWood=houseSurface.yz;
      float family=houseSurface.x;
      vec2 q=vec2(houseP.x+houseP.z,houseP.y+houseP.z*.65);
      if(family>1.5)q=uvWood;
      if(family>2.5 && family<3.5)q=houseP.xz;
      float damp=1.-smoothstep(.72,1.58,houseP.y);
      float cloud=grain(q*3.1);
      float scale=grain(q*17.);
      float pores=grain(q*293.);
      float weathering=.33*cloud+.29*scale+.23*grain(q*54.)+.15*pores;
      float warp=grain(uvWood*vec2(3.,11.));
      vec2 grainUV=uvWood+vec2(0.,.019*warp+.008*cloud);
      float fiber=grain(grainUV*vec2(32.,163.));
      vec3 coat=diffuseColor.rgb;
      if(family>.5 && family<1.5){
        float wear=weathering+.12*damp+.06*(scale-.38)+.13*(fiber-.5)+.19*(pores-.5);
        float peel=smoothstep(.68,.74,wear);
        coat=mix(coat,vec3(.19,.142,.094),peel);
        coat*=1.-.32*damp;
        coat*=.51+.46*fiber+.4*pores;
        float seam=fract((houseP.y-.72)/.18);
        if(houseP.y<3.36 && houseP.z<.026)coat*=.52+.48*smoothstep(0.,.11,seam);
        coat=mix(coat,vec3(.74,.719,.608),1.-smoothstep(.21,.32,wear-.174*damp));
        coat=mix(coat,vec3(.114,.112,.028),smoothstep(.63,.78,weathering+.14*damp));
      }else if(family>2.5 && family<3.5){
        float oxide=smoothstep(.485,.565,weathering+.14*(grain(houseP.xz*vec2(19.,2.))-.5));
        coat=mix(coat,vec3(.352,.145,.081),oxide);
        coat=mix(coat,vec3(.23,.222,.056),smoothstep(.66,.728,weathering+.07*max(-houseP.x*.26,0.)));
        if(!gl_FrontFacing) coat*=.36;
      }else if(family>4.5){
        coat=mix(coat,vec3(.279,.241,.096),smoothstep(.681,.742,weathering));
      }else if(family>3.5){
        coat=mix(coat,vec3(.144,.146,.039),smoothstep(.51,.68,weathering));
        coat*=.35+1.23*pores;
      }else if(family>1.5){
        // Dark waterlogged wood exposed in streaks between worn golden ridges.
        float ring=grain(grainUV*vec2(9.,68.));
        float scrape=smoothstep(.56,.76,.32*ring+.24*fiber+.24*scale+.2*cloud);
        coat*=vec3(.55,.58,.61)*(.41+.93*fiber);
        coat=mix(coat,vec3(.298,.185,.102),scrape);
        coat=mix(coat,vec3(.107,.112,.029),smoothstep(.59,.71,weathering+.13*(pores-.5)));
        coat*=.65+.72*pores;
        if(houseP.z>1.48 && houseP.y<.721)coat*=1.34;
        if(houseP.y>.717 && houseP.y<.721 && houseP.z>0. && houseP.z<1.48){
          float edge=abs(fract(houseP.z*(9./1.48))-.5);
          coat*=1.-.68*smoothstep(.42,.47,edge);
        }
      }
      diffuseColor.rgb=coat*(.30+.54*weathering+.27*fiber+.42*pores+.17*scale);
    `)
  }
  return mat
}
