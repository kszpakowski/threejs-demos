import {cascadeBanks,channel,mainChannel,sideChannel,trickle,outlets} from '@jungle/three-assets/riverWater'
import {lighting} from '../bounceLight.js'
import { addSpray } from '../spray.js'
import { textureRock } from '../rockTexture.js'
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { applyTexture } from '../procedural.js'

export const waterTime={value:0}

export {channel,mainChannel,sideChannel,trickle,outlets}

// Integrate travel time down each strand. World Z alone stalls on a
// vertical drop. Dissipate speed on shelves and accelerate over each lip.
function flowSheet(rows,index,compact=false){
  const g=channel(rows,index,false,compact)
  const {position:p}=g.attributes
  const stride=g.parameters.widthSegments+1
  // Filter abrupt changes in the channel displacement before deriving
  // velocities. Keep the terrain weld, the side feeds and the pool fixed.
  if(!index&&!compact){
    const kernel=[20,15,6,1]
    const original=p.array.slice()
    for(let i=3*stride;i<p.count-3*stride;i++){
      const z=g.attributes.uv.getY(i)
      const w=T.MathUtils.smoothstep(z,-9.35,-8.25)*(1-T.MathUtils.smoothstep(z,-1.2,.35))
      const lift=.085*Math.exp(-(((z+5.88)/.56)**2))+.058*Math.exp(-(((z+3.99)/.46)**2))
      for(let j=3*i;j<3*i+3;j++){
        let sum=20*original[j]
        for(let k=1;k<=3;k++)sum+=kernel[k]*(original[j-3*k*stride]+original[j+3*k*stride])
        p.array[j]=T.MathUtils.lerp(original[j],sum/64,w)
      }
      // Hold the upstream surface over each shoulder before it peels
      // away. Skew the crest across the current to stagger the break.
      const u=g.attributes.uv.getX(i)
      const shoulder=z+.13*Math.sin(8*u)+.07*Math.sin(19*u)
      const head=.17*Math.exp(-(((shoulder+7.86)/.4)**2))+
        .21*Math.exp(-(((shoulder+6.84)/.37)**2))
      p.setY(i,p.getY(i)+lift+head*Math.sin(Math.PI*u))
    }
    // The main tongue banks off the western spur. Fan out over its
    // shoulder, then follow the bed back to the common landing shelf.
    for(let i=0;i<p.count;i++){
      const z=g.attributes.uv.getY(i),u=g.attributes.uv.getX(i)-.5
      const curl=Math.exp(-(((z+7.13)/.37)**2))
      const fan=Math.exp(-(((z+6.42)/.39)**2))
      p.setX(i,p.getX(i)+.19*curl+(.46*u-.11)*fan)
      p.setY(i,p.getY(i)+.095*fan*(1-4*u*u))
    }
    // Average adjacent lanes over a few centimetres so ripples no
    // longer fold the surface back on itself at the lip.
    const smooth=p.array.slice()
    for(let i=2;i<p.count-2;i++){
      const u=i%stride
      if(u<2||u>=stride-2)continue
      const z=g.attributes.uv.getY(i)
      const w=T.MathUtils.smoothstep(z,-9.15,-8.1)*(1-T.MathUtils.smoothstep(z,-1.2,.35))
      for(let j=3*i;j<3*i+3;j++){
        const avg=(smooth[j-6]+4*smooth[j-3]+6*smooth[j]+4*smooth[j+3]+smooth[j+6])/16
        p.array[j]=T.MathUtils.lerp(smooth[j],avg,w)
      }
    }
    g.computeVertexNormals()
  }
  if(compact){
    // Roll the outer strand over the right shelf. Stagger the contact
    // along the width so the rock cannot cut every lane at one height.
    for(let i=0;i<p.count;i++){
      const u=g.attributes.uv.getX(i),z=g.attributes.uv.getY(i)
      const roll=Math.exp(-(((z+6.6)/.32)**2))*Math.sin(Math.PI*u)
      // Peel around the exposed rib and spread across the main flow.
      const bend=Math.exp(-(((p.getY(i)-3.62)/.47)**2))
      const apron=Math.exp(-(((p.getY(i)-3.07)/.38)**2))
      p.setX(i,p.getX(i)-.29*bend+(.15+.45*(u-.5))*apron)
      p.setZ(i,p.getZ(i)+roll*(.15+.062*Math.sin(16*u)))
      p.setY(i,p.getY(i)+roll*.062)
    }
    g.computeVertexNormals()
  }
  // At the last lip the displacement used for the rapids can exceed
  // the spacing of two rows. Rebuild the descent in downstream order
  // so adjacent ribbons cannot double back through the splash.
  if(!compact&&index<2){
    const path=new T.CatmullRomCurve3(rows.map(([x,y,z])=>new T.Vector3(x,y,z)))
    const width=new T.CatmullRomCurve3(rows.map(([,,,w],j)=>new T.Vector3(w,j,0)))
    const center=new T.Vector3(),span=new T.Vector3()
    for(let row=0;row<=g.parameters.heightSegments;row++){
      const t=row/g.parameters.heightSegments
      path.getPoint(t,center)
      width.getPoint(t,span)
      const blend=index?T.MathUtils.smoothstep(center.z,-3.36,-2.83)
        :T.MathUtils.smoothstep(center.z,-2.94,-2.19)
      if(!blend)continue
      for(let j=0;j<stride;j++){
        const i=row*stride+j,u=j/(stride-1)-.5
        const flare=T.MathUtils.smoothstep(center.z,.03,.77)
        const across=u*span.x*(1+.17*flare)
        const phase=21*u+1.6*center.z+index
        const rib=.025*Math.sin(phase)+.013*Math.sin(2.4*phase)
        const lip=.048*Math.sin(12*u+index)+rib
        const drop=T.MathUtils.smoothstep(center.z,-.5,.75)
        // The small rock nose guides the channel left. Retain the
        // shelf's head while the slower margins turn around the rock.
        const shoulder=index?0:Math.exp(-(((center.z+1.55)/.54)**2))
        const x=center.x-.054*shoulder+across+.025*Math.sin(5*u+3*center.z)
        const y=center.y+.035+rib-.41*u*u+lip*drop+.139*shoulder
        const z=center.z+.19*across+lip*(1+drop)+.118*shoulder
        p.setXYZ(i,T.MathUtils.lerp(p.getX(i),x,blend),
          T.MathUtils.lerp(p.getY(i),y,blend),T.MathUtils.lerp(p.getZ(i),z,blend))
      }
    }
    g.computeVertexNormals()
  }
  const clock=new Float32Array(p.count)
  const a=new T.Vector3(),b=new T.Vector3()
  for(let i=stride;i<p.count;i++){
    a.fromBufferAttribute(p,i-stride)
    b.fromBufferAttribute(p,i)
    const ds=a.distanceTo(b)
    const slope=T.MathUtils.clamp((a.y-b.y)/Math.max(ds,.001),0,1)
    const speed=(1.34+2.06*slope)*(index?.81:1)
    clock[i]=clock[i-stride]+ds/speed
  }
  g.setAttribute('flowClock',new T.BufferAttribute(clock,1))
  // The secondary stream fans out and loses its free edge as it meets
  // the lower shelf. Keep the upstream weld and the pool outlets intact.
  const taper=new Float32Array(p.count).fill(1)
  if(compact)for(let i=0;i<p.count;i++){
    taper[i]=T.MathUtils.smoothstep(p.getZ(i),-9.49,-9.1)*
      (1-T.MathUtils.smoothstep(p.getZ(i),-5.87,-5.18))
  }
  g.setAttribute('streamJoin',new T.BufferAttribute(taper,1))
  return g
}

// Peel short-lived droplets off the actual wet triangles. A shared point
// batch follows the initial tangent, then falls under gravity. The jitter
// in flight time keeps the edge of the spray from forming a hard curtain.
function whitewater(group,sheets){
  const origins=[],velocities=[],seeds=[]
  let seed=31283
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647
  const a=new T.Vector3(),v=new T.Vector3()
  for(const g of sheets){
    const p=g.attributes.position
    const stride=g.parameters.widthSegments+1
    for(let i=0;i<p.count-stride;i++){
      if(rnd()>.68)continue
      a.fromBufferAttribute(p,i)
      if(a.z< -9.34||a.y<.14||g.attributes.streamJoin.getX(i)<.32)continue
      v.fromBufferAttribute(p,i+stride).sub(a).normalize()
      if(v.y>-.22&&rnd()>.24)continue
      a.addScaledVector(v,rnd()*.044)
      v.multiplyScalar(1.05+1.23*rnd())
      v.x+=(rnd()-.5)*1.92
      v.y+=.14+.83*rnd()
      v.z+=.14+.57*rnd()
      origins.push(a.x,a.y,a.z)
      velocities.push(v.x,v.y,v.z)
      seeds.push(rnd(),.1+.19*rnd(),rnd())
    }
  }
  const geo=new T.BufferGeometry()
  for(const [name,values] of [['position',origins],['velocity',velocities],['seed',seeds]])
    geo.setAttribute(name,new T.Float32BufferAttribute(values,3))
  geo.computeBoundingSphere()
  geo.boundingSphere.radius+=1.6
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{waterTime,skyTint:lighting.skyTint,pixels:{value:1}},
    vertexShader:`
      attribute vec3 velocity,seed;
      uniform float waterTime,pixels;
      varying vec2 axis;
      varying float strength;
      void main(){
        float age=fract(seed.x+waterTime/seed.y);
        float t=age*seed.y;
        vec3 p=position+t*(velocity-vec3(0.,4.905*t,0.));
        vec4 mv=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mv;
        vec3 speed=mat3(modelViewMatrix)*(velocity-vec3(0.,9.81*t,0.));
        axis=normalize(speed.xy-speed.z*mv.xy/mv.z+vec2(.0001));
        float size=(.012+.042*seed.z*seed.z)*pixels*projectionMatrix[1][1]/max(.1,-2.*mv.z);
        gl_PointSize=clamp(size,1.,11.);
        strength=min(1.,size)*smoothstep(0.,.12,age)*(1.-smoothstep(.32,1.,age));
      }`,
    fragmentShader:`
      uniform vec3 skyTint;
      varying vec2 axis;
      varying float strength;
      void main(){
        vec2 d=(gl_PointCoord-.5)*vec2(2.,-2.);
        float r=length(vec2(dot(d,axis),dot(d,vec2(-axis.y,axis.x))*2.35));
        gl_FragColor=vec4(skyTint*vec3(.73,.79,.78),strength*.84*(1.-smoothstep(.12,1.,r)));
        #include <colorspace_fragment>
      }`
  })
  const drops=new T.Points(geo,material)
  const viewport=new T.Vector4()
  drops.onBeforeRender=renderer=>{material.uniforms.pixels.value=renderer.getCurrentViewport(viewport).w}
  drops.userData.water=true
  drops.renderOrder=3
  group.add(drops)
}

// Bake the distance from each water vertex to the nearest solid face.
// Bucket water samples first so each rock triangle visits only its vicinity.
// Both inputs share gorge-local coordinates. No per-frame depth pass.
function rockContact(sheet,rocks){
  const reach=.105,cell=.16
  const p=sheet.attributes.position
  const distance=new Float32Array(p.count).fill(reach)
  const buckets=new Map(),sample=new T.Vector3(),nearest=new T.Vector3()
  const key=(x,y,z)=>x+256*(y+256*z)
  for(let i=0;i<p.count;i++){
    sample.fromBufferAttribute(p,i).divideScalar(cell).floor()
    const id=key(sample.x,sample.y,sample.z)
    if(!buckets.has(id))buckets.set(id,[])
    buckets.get(id).push(i)
  }
  sheet.computeBoundingBox()
  const area=sheet.boundingBox.clone().expandByScalar(reach)
  const box=new T.Box3(),face=new T.Triangle(),corners=[face.a,face.b,face.c]
  const matrix=new T.Matrix4()
  for(const mesh of rocks){
    const g=mesh.geometry,positions=g.attributes.position
    if(!g.boundingBox)g.computeBoundingBox()
    for(let n=0;n<(mesh.isInstancedMesh?mesh.count:1);n++){
      if(mesh.isInstancedMesh)mesh.getMatrixAt(n,matrix)
      else matrix.identity()
      if(!box.copy(g.boundingBox).applyMatrix4(matrix).intersectsBox(area))continue
      for(let i=0;i<(g.index?.count??positions.count);i+=3){
        for(let j=0;j<3;j++)
          corners[j].fromBufferAttribute(positions,g.index?g.index.getX(i+j):i+j).applyMatrix4(matrix)
        box.setFromPoints(corners)
        // Collapsed faces at the closed return have no interior. Their
        // repeated endpoints otherwise cause a 0/0 barycentric coordinate.
        if(!box.intersectsBox(area)||face.getArea()<1e-10)continue
        box.expandByScalar(reach)
        const lo=box.min.divideScalar(cell).floor(),hi=box.max.divideScalar(cell).floor()
        for(let z=lo.z;z<=hi.z;z++)for(let y=lo.y;y<=hi.y;y++)for(let x=lo.x;x<=hi.x;x++){
          const list=buckets.get(key(x,y,z))
          if(!list)continue
          for(const j of list){
            sample.fromBufferAttribute(p,j)
            face.closestPointToPoint(sample,nearest)
            distance[j]=Math.min(distance[j],sample.distanceTo(nearest))
          }
        }
      }
    }
  }
  sheet.setAttribute('bankGap',new T.BufferAttribute(distance,1))
}

export function cascade(group,stones){
  const rockMaterial=new T.MeshStandardMaterial({color:0x45473c,side:T.DoubleSide})
  textureRock(rockMaterial)
  // Fan into the bank margin between the head weld and first fork.
  const upperRun=mainChannel.map(([x,y,z,w],i)=>[x,y,z,w+([0,.34,.53,.43,.32,.41,.38,.2][i]??0)])
  // Split at the head of the run. The eastern saddle stays visible
  // from midspan while the ascent occupies the opposite bank. Each row
  // follows the surveyed ledge height before rejoining the main channel.
  const fork=[
    [6.68,5.55,-9.47,.34],[6.79,5.38,-9.18,.54],[6.85,5.22,-8.84,.64],
    [6.91,5.17,-8.36,.53],[6.97,5.14,-7.99,.48],[6.92,5.09,-7.68,.56],
    [6.86,4.98,-7.37,.52],[6.77,4.74,-7.13,.36],[6.69,4.56,-7.02,.49],
    [6.62,4.31,-6.96,.79],[6.59,4.18,-6.91,.73],
    [6.56,4.03,-6.84,.5],[6.5,3.78,-6.72,.7],[6.39,3.63,-6.6,.69],
    [6.19,3.29,-6.41,.54],[5.98,2.77,-6.19,.67],[5.79,2.51,-5.92,.78],
    [5.51,2.38,-5.63,.67],[5.12,2.19,-5.16,.43]
  ]
  // Lead the side flow over the lip before it falls. Keep the two
  // downstream rows and the common pool contact fixed.
  const feeder=sideChannel.map(row=>row.slice())
  feeder[2]=[4.49,1.51,-2.67,.59]
  feeder[3]=[4.43,1.45,-2.36,.68]
  feeder[4]=[4.30,1.33,-1.89,.71]
  feeder[5]=[4.13,1.16,-1.53,.69]
  const channels=[upperRun,feeder,trickle]
  const bed=new T.Mesh(cascadeBanks(),rockMaterial)
  // Erode the high lip beneath the confluence. Displace every copy
  // of a shared edge by the same amount, including the closed return.
  const rock=bed.geometry.attributes.position
  for(let i=0;i<rock.count;i++){
    const dx=(rock.getX(i)-5.29)/.58,dz=(rock.getZ(i)+5.52)/.48
    const cut=.19*Math.exp(-dx*dx-dz*dz)*T.MathUtils.smoothstep(rock.getY(i),2.,2.46)
    // Cut a shallow runnel in the same bed across all copies of the
    // edge. Taper it out below the lip so the return stays closed.
    const z=rock.getZ(i),x=rock.getX(i)
    const lane=(x-4.37+.24*(z+1.93))/.42
    const notch=.19*Math.exp(-lane*lane-((z+1.94)**2)/.39)*
      T.MathUtils.smoothstep(rock.getY(i),.86,1.32)
    // The small feeder crosses a second sill where the two beds
    // overlap. Cut both lips with the same world-space profile.
    const sill=.29*Math.exp(-lane*lane-((z+1.56)**2)/.16)
    // Bury the angled underside before the film enters the pool.
    // Keep the side rocks in place and the upper channel untouched.
    const outlet=T.MathUtils.smoothstep(z,-.35,.27)*(1-T.MathUtils.smoothstep(Math.abs(x-2.27),.55,.9))
    const plunge=outlet*(1-T.MathUtils.smoothstep(z,.83,1.12))
    // The original bank overlaps the feeder upstream of the sill.
    // Cut a shallow trough through both shoulders, widening at the
    // crest. This includes every duplicated vertex of the closed bed.
    const groove=(x-4.39+.22*(z+2.32))/.345
    const trough=.205*Math.exp(-(groove**4))*T.MathUtils.smoothstep(z,-3.28,-2.72)
      *(1-T.MathUtils.smoothstep(z,-2.22,-1.62))
    rock.setY(i,rock.getY(i)-cut-notch-sill-.46*plunge-trough)
  }
  bed.geometry.computeVertexNormals()
  group.add(bed)
  const water=new T.MeshStandardMaterial({side:T.DoubleSide,transparent:true,depthWrite:false})
  water.forceSinglePass=true
  applyTexture(water,'cascade-filaments',`
    float u=meshUV.x;
    float v=meshUV.y;
    // Long filaments converge beyond each lip. Air entrainment peaks at contacts.
    float side=step(8.0,v);
    float travel=(streamAge-waterTime)*1.85;
    vec3 current=vec3(u*1.25,travel,worldPoint.z*.23+worldPoint.x*.17);
    float broad=texture(noiseVolume,worldPoint*0.215).r;
    float turbulence=texture(noiseVolume,current*0.65).r;
    float bank=u+0.096*(broad-0.5)+0.029*(turbulence-0.5)+0.019*sin(v*4.3+u*7.0);
    float bands=texture(noiseVolume,vec3(bank*0.49,0.12*travel,0.15)).r;
    float silk=texture(noiseVolume,vec3(bank*1.72,0.26*travel,0.5)).r;
    float threads=texture(noiseVolume,vec3(bank*5.2,0.5*travel,0.87)).r;
    float edge=abs(u-0.5)*2.0;
    float density=0.36*bands+0.29*silk+0.21*threads+0.14*turbulence;
    // Match the tributaries to the parent flow without a straight cut at the first row.
    float joinFade=mix(1.,smoothstep(0.,0.59,v-(v>25.?32.32:13.58)),side);
    // Disturb the footprint across the lip so the boil follows the
    // pockets in the stone instead of spanning the channel in a line.
    float pulse=sin(3.9*streamAge-3.9*waterTime+1.6*broad)+.48*sin(6.7*travel+4.*u);
    float strike=worldPoint.z+.116*pulse+.48*(broad-.5)+.26*(turbulence-.5);
    float confluence=1.-smoothstep(.06,.68,length((worldPoint.xz-vec2(5.3,-5.56))*vec2(1.13,.87)));
    float plunge=1.-smoothstep(.06,.61,min(abs(strike+5.98),abs(strike+3.95)));
    plunge=max(plunge,confluence*(.45+.73*turbulence));
    float saddle=1.-smoothstep(.07,.45,length(worldPoint-vec3(6.48,3.54,-6.43)));
    plunge=max(plunge,saddle*(.6+.64*turbulence));
    float stepHit=1.-smoothstep(.04,.26,min(length(worldPoint-vec3(6.65,4.42,-6.97)),
      length(worldPoint-vec3(6.49,3.94,-6.81))));
    stepHit*=1.-smoothstep(.012,.091,rockGap);
    plunge=max(plunge,stepHit*(.46+.76*turbulence));
    // Where the run levels out, turbulent foam spreads across the rock
    // instead of retaining the width and striation of the free fall.
    float stepDistance=min(abs(strike+8.54),min(abs(strike+7.61),abs(strike+6.85)));
    float ledgeFoam=1.-smoothstep(.028,.37+.09*pulse,stepDistance);
    float apron=1.-smoothstep(.11,.65,length((worldPoint-vec3(5.96,3.54,-6.69))*vec3(1.,.94,1.3)));
    ledgeFoam=max(ledgeFoam,apron*(.84+.16*pulse));
    ledgeFoam=max(ledgeFoam,1.-smoothstep(.04,.44,abs(strike+4.39)));
    plunge=max(plunge,ledgeFoam*(.48+.65*turbulence));
    float boil=min(abs(worldPoint.z+1.67),abs(worldPoint.z+3.89));
    boil=min(boil,abs(worldPoint.z+1.05));
    boil=min(boil,min(abs(worldPoint.z+6.05),abs(worldPoint.z+7.13)));
    float bubbles=1.0-smoothstep(0.01,0.34,min(worldPoint.y,boil)+0.32*(turbulence-0.5));
    float shelf=smoothstep(0.78,0.97,abs(inverseTransformDirection(normal,viewMatrix).y));
    float froth=texture(noiseVolume,current*1.6).r;
    float mist=texture(noiseVolume,current*4.35).r;
    float foam=max(bubbles,.87*plunge)*smoothstep(0.21,0.71,0.63*froth+0.37*mist);
    float softCore=1.0-smoothstep(0.13,0.82,edge+0.54*(broad-0.5));
    float aeration=0.25*foam-0.13*edge-0.087*side;
    float white=smoothstep(0.285,0.7,density+0.065*softCore-0.036*shelf+aeration);
    float veil=texture(noiseVolume,worldPoint*vec3(1.7,.74,1.43)+vec3(.06,1.8,.15)*waterTime).r;
    float rim=1.0-smoothstep(.57,1.01,edge+.44*(silk-.5)+.35*(veil-.5)+.24*(mist-.5));
    // Two rock ribs divide the upper sheet before the water reunites
    // on the shelf. Keep the gaps anchored to the bed as the foam moves.
    float upper=(1.-smoothstep(-6.48,-4.58,v))*smoothstep(-9.1,-7.3,v);
    float rib1=abs(bank-0.39-0.054*sin(v*1.9));
    float rib2=abs(bank-0.63+0.034*sin(v*3.1));
    // The narrow eastern fork skirts the ribs as a single stream.
    float split=(1.-smoothstep(6.08,6.52,worldPoint.x))*upper*(1.-smoothstep(0.012,0.079,min(rib1,rib2)));
    float filament=texture(noiseVolume,vec3(bank*9.3,travel*0.85,0.4+0.12*silk)).r;
    float lace=smoothstep(0.52,0.76,filament+0.41*(threads-0.5));
    float churn=texture(noiseVolume,vec3(bank*1.72,travel*0.86,0.61+0.29*turbulence)).r;
    float broken=smoothstep(0.26,0.65,churn+0.32*(mist-0.5));
    white=clamp(white*(0.48+0.45*broken+0.23*filament)+0.21*lace+0.15*foam,0.,1.)*(1.-0.73*split);
    // Use fast, discontinuous filaments over the slower aerated sheet.
    float jets=texture(noiseVolume,vec3(bank*4.38,travel*.42,.69+v*.046)).r;
    float wake=texture(noiseVolume,vec3(bank*12.7,travel*2.7,.45+jets*.18)).r;
    float streak=smoothstep(.43,.72,jets+.44*(silk-.5)+.28*(wake-.5));
    float fleck=smoothstep(.6,.81,wake+.33*(mist-.5)+.18*foam);
    white=clamp(white*(.44+.58*streak)+.29*streak+.48*fleck+.22*foam,0.,1.);
    // Fracture the white streaks at centimetre scales. Keep a translucent
    // aerated core behind the droplets, especially on the steep drops.
    float grain=texture(noiseVolume,vec3(u*8.6,travel*5.2,worldPoint.y*.33)).r;
    float fizz=texture(noiseVolume,worldPoint*8.3+vec3(0.,waterTime*3.1,-waterTime*2.7)).r;
    float bubbleField=.46*grain+.31*fizz+.23*mist;
    float air=smoothstep(.28,.7,bubbleField);
    white=clamp(.16+.48*white+.72*(air-.43)+.19*foam+.13*plunge,.04,.98);
    // Flow-aligned microfacets break up highlights between the white streaks.
    vec3 n=normalize(cross(dFdx(-vViewPosition),dFdy(-vViewPosition)));
    normal=normalize(mix(normal,n,0.07)+mat3(viewMatrix)*vec3(threads-0.5,filament-0.5,mist-0.5)*0.46);
    float fresnel=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
    
    // A continuous veil softens the joins. Fast beads separate where
    // the outer lanes lose support, without cutting the sheet into slabs.
    float feather=smoothstep(.035,.87,joinWeight+.38*(grain-.5)+.28*(wake-.5));
    float sprayEdge=smoothstep(.38,.93,edge);
    float bankVeil=smoothstep(.34,.78,edge)*smoothstep(.2,.8,veil+.35*(grain-.5));
    feather*=1.-.66*bankVeil;
    feather*=1.-saddle*.76*(1.-smoothstep(.31,.67,veil+.4*(grain-.5)));
    float shard=smoothstep(.22,.74,.39*grain+.39*fizz+.22*jets);
    // Separate the falling sheet into streamers. Let the moving
    // filaments cross a slower, irregular boundary set by the lip.
    float fall=1.-shelf;
    float clump=smoothstep(.33,.66,.57*silk+.29*threads+.14*grain);
    float fringe=smoothstep(.19,.81,edge+.45*(broad-.5));
    feather*=1.-fringe*(.29+.59*fall)*(1.-clump);
    white=mix(white,min(.99,white+.17*clump+.13*air),fall);
    float ragged=1.-sprayEdge*(1.-smoothstep(.26,.65,.53*grain+.47*fizz));
    // The rock surface intercepts the film at the two shelves. Reduce
    // sheet coverage in slower lanes and let the ballistic spray take over.
    float shelfEdge=smoothstep(.34,.86,edge)*smoothstep(.26,.86,shelf);
    feather*=1.-shelfEdge*(1.-smoothstep(.29,.64,.65*veil+.35*fizz));
    float contact=1.-smoothstep(.004,.086,rockGap+.032*(grain-.5));
    float sprayLace=smoothstep(.35,.73,.47*fizz+.32*grain+.21*threads);
    feather*=1.-contact*(.94-.64*sprayLace);
    white=mix(white,.88,contact*sprayLace);
    // Keep an aerated core through the final ledge into the receiving pool.
    float tail=1.-smoothstep(.12,1.08,worldPoint.y);
    white=mix(white,.96,tail*(.21+.53*air));
    float impact=max(tail,plunge);
    feather*=1.+.55*impact*softCore;
    white=mix(white,.95,impact*(.23+.46*sprayLace));
    rim=mix(rim,1.,impact*sprayLace*(1.-smoothstep(.54,.91,edge))*.83);
    // The thin eastern feed fans at the shoulders. Advect holes along
    // the flow clock so foam moves through a stationary impact footprint.
    float eastern=smoothstep(6.11,6.51,worldPoint.x)*smoothstep(3.21,3.82,worldPoint.y)*
      (1.-smoothstep(4.99,5.25,worldPoint.y));
    float sprayMass=smoothstep(.35,.68,.44*threads+.28*silk+.28*fizz);
    float breakup=mix(.18,.84,sprayMass)+.24*sprayLace;
    feather*=mix(1.,breakup,eastern);
    white*=1.-eastern*.29*(1.-sprayMass);
    float head=smoothstep(3.2,5.2,worldPoint.y);
    float boilField=smoothstep(.29,.69,.31*mist+.24*grain+.26*fizz+.19*froth);
    float aerated=clamp(.19*head+.85*ledgeFoam+.59*plunge,0.,1.);
    white=mix(white,.65+.34*boilField,aerated*(.48+.49*boilField));
    rim=mix(rim,1.,.65*aerated*boilField*(1.-smoothstep(.56,.96,edge)));
    feather*=1.+.53*aerated*boilField;
    diffuseColor.a=feather*ragged*mix(.52+.65*shard,1.,softCore)*joinFade*rim*(0.14+0.66*white+0.12*foam+0.17*plunge+0.02*fresnel)*(1.-0.79*split);
    // Roll the outer foam into transient clusters. A patch reaching
    // the end of a shelf thins before spraying off its unsupported edge.
    float scatter=smoothstep(.29,.72,.44*jets+.32*churn+.24*grain);
    float exposed=smoothstep(.22,.85,edge)+.54*(1.-shelf);
    float toe=1.-smoothstep(.07,.45,min(length(worldPoint-vec3(4.59,1.66,-3.84)),
      length(worldPoint-vec3(4.19,1.64,-3.58))));
    float feeder=1.-smoothstep(.07,.53,length((worldPoint-vec3(4.33,1.48,-1.96))*vec3(1.,.84,.64)));
    float crest=clamp(feeder+.65*ledgeFoam+.45*impact,0.,1.);
    float surges=clamp(.29+.78*scatter+.34*sprayLace+.17*pulse,0.,1.);
    float churnGap=apron*smoothstep(.22,.74,scatter+.13*pulse);
    diffuseColor.a=max(diffuseColor.a,.89*churnGap);
    white=mix(white,.95,churnGap);
    diffuseColor.a=mix(diffuseColor.a,max(diffuseColor.a,.81*surges),crest*softCore);
    diffuseColor.a*=1.-toe*.69*(1.-scatter);
    white=mix(white,.87,toe*sprayLace);
    white=mix(white,.55+.34*scatter,feeder*softCore);
    diffuseColor.a*=1.-.77*side*sprayEdge*(1.-scatter);
    float approach=side*smoothstep(-3.24,-2.75,worldPoint.z)*(1.-smoothstep(-2.,-1.42,worldPoint.z));
    float wetLip=max(feeder,approach)*(1.-smoothstep(.31,.83,edge+.17*(grain-.5)));
    white=mix(white,.42+.4*scatter,wetLip);
    diffuseColor.a=max(diffuseColor.a,wetLip*(.58+.29*air));
    // The actual foam below replaces the last few centimetres of
    // the film. Vary this transition across lanes and over time.
    float settle=worldPoint.y+.06*(froth-.5)+.043*(grain-.5);
    // A plunging film becomes optically diffuse before it reaches
    // the moving pool. Lose the sheet in individual aerated tongues.
    float hanging=1.-smoothstep(.15,.64,worldPoint.y);
    float impactGrain=.46*froth+.30*fizz+.24*threads;
    float dissolve=smoothstep(.03,.34,settle+.34*(impactGrain-.5)+.09*(silk-.5));
    diffuseColor.a*=dissolve*(1.-smoothstep(.72,1.,edge)*(1.-smoothstep(1.6,2.,worldPoint.y)));
    diffuseColor.a*=mix(1.,.32+.68*smoothstep(.28,.65,impactGrain),hanging);
    white=mix(white,.87+.11*impactGrain,hanging);
    float rockHit=1.-smoothstep(.06,.41,length((worldPoint-vec3(2.84,.93,-1.45))*vec3(1.,1.4,1.)));
    float frothPatch=smoothstep(.22,.74,.46*grain+.54*fizz+.13*pulse);
    white=mix(white,.58+.41*frothPatch,rockHit);
    diffuseColor.a=max(diffuseColor.a,rockHit*(.27+.6*frothPatch)*softCore);
    float lowFilm=(1.-side)*(1.-smoothstep(1.42,1.68,worldPoint.y));
    diffuseColor.a*=1.-lowFilm*smoothstep(.31,.9,edge+.42*(grain-.5))*(1.-frothPatch)*.77;
    diffuseColor.a*=1.-lowFilm*.48*(1.-smoothstep(.18,.62,impactGrain));
    // A film grazing stone loses depth across the contact. Resolve
    // aeration in metres here, where the flow UVs stretch around a bend.
    float lowerShelf=(1.-smoothstep(1.48,1.81,worldPoint.y))*smoothstep(.06,.32,worldPoint.y);
    float eddies=texture(noiseVolume,worldPoint*4.3+vec3(.13,1.76,-1.23)*waterTime).r;
    float microFoam=smoothstep(.32,.68,.48*eddies+.32*fizz+.20*grain);
    float filmDepth=smoothstep(.006,.078,rockGap+.042*(eddies-.5));
    float thinRim=smoothstep(.49,.95,edge+.44*(eddies-.5));
    float porous=mix(.13,1.,filmDepth)*(1.-thinRim*(1.-.39*microFoam));
    diffuseColor.a*=mix(1.,porous,lowerShelf*(1.-.82*wetLip));
    white=mix(white,.33+.63*microFoam,lowerShelf*(.36+.36*shelf));
    // Keep the aerated shelf brighter than the thin film above it.
    float freeFall=smoothstep(2.62,3.15,worldPoint.y)*(1.-smoothstep(3.9,4.35,worldPoint.y));
    diffuseColor.a*=1.-freeFall*(.13+.49*(1.-streak))*(1.-.73*impact);
    white*=1.-.22*freeFall*(1.-air);
    diffuseColor.a=min(.96,diffuseColor.a)*mix(1.,surges,clamp(exposed,0.,1.));
    white=clamp(white*(.61+.32*scatter)+.13*air,.04,.94);
    diffuseColor.rgb=mix(vec3(.096,.132,.134),vec3(.56,.64,.65),white);
    diffuseColor.rgb*=mix(vec3(.5,.46,.39),vec3(1.),sunVisibility);
    totalEmissiveRadiance=diffuseColor.rgb*sunVisibility*(.076+.21*white+.15*foam+.16*air+.097*plunge);
    totalEmissiveRadiance+=vec3(.14,.20,.25)*aerated*boilField*sunVisibility;
    roughnessFactor=0.64+0.31*white;
  `,'varying float streamAge,joinWeight,rockGap; uniform float waterTime;',{waterTime})
  // Small travelling ridges lift the sheet between the anchored banks.
  const compile=water.onBeforeCompile
  water.onBeforeCompile=shader=>{
    compile(shader)
    shader.vertexShader='attribute float flowClock,streamJoin,bankGap; varying float streamAge,joinWeight,rockGap; uniform float waterTime;\n'+shader.vertexShader.replace(
      '#include <displacementmap_vertex>',`
        rockGap=bankGap;
        streamAge=flowClock;
        joinWeight=streamJoin;
        float phase=(flowClock-waterTime)*13.2+sin(uv.x*9.0);
        float folds=sin(phase)+0.43*sin(phase*1.83+uv.x*26.);
        transformed+=normal*0.016*sin(uv.x*3.14159)*folds*smoothstep(-9.40,-8.8,uv.y);
        float rapid=smoothstep(-9.45,-8.7,uv.y)*(1.-smoothstep(-3.9,-2.8,uv.y));
        float sweep=sin(4.1*(flowClock-waterTime)+.62*sin(uv.x*5.3));
        transformed.x+=.074*sweep*rapid*smoothstep(.012,.115,bankGap);
        transformed.x+=.052*rapid*folds*mix(.36,1.,abs(2.*uv.x-1.));
        float margin=smoothstep(.19,.49,abs(uv.x-.5));
        float surge=sin(phase*.56+uv.x*19.)+.57*sin(phase*1.43+uv.x*6.);
        transformed.x+=mix(.012,.043,smoothstep(1.5,2.1,position.y))*margin*surge*smoothstep(-9.4,-8.4,position.z)*smoothstep(.2,.8,position.y);
        #include <displacementmap_vertex>
      `)
  }
  const sheets=channels.map((rows,i)=>flowSheet(rows,i))
  sheets.push(flowSheet(fork,0,true))
  const sheet=new T.Mesh(mergeGeometries(sheets),water)
  rockContact(sheet.geometry,stones?[bed,stones]:[bed])
  sheet.userData.water=true
  sheet.renderOrder=2
  group.add(sheet)
  whitewater(group,sheets)
  // Small-scale emitters sit just above the actual foot of each break.
  const breaks=[mainChannel[2],fork[8],fork[14],mainChannel[3],mainChannel[5],mainChannel[7],mainChannel[11],mainChannel[13],[5.3,2.44,-5.54,.94],[6.06,4.76,-8.35,1.18],[6.48,3.54,-6.43,.68],[6.65,4.42,-6.97,.56],[6.49,3.94,-6.81,.64],[6.22,5.16,-8.61,1.04],[5.91,4.19,-7.59,.88],[4.66,1.8,-4.4,1.15],
    [4.59,1.64,-3.84,.62],[4.19,1.62,-3.58,.59],[5.87,3.54,-6.84,.82],[4.26,1.37,-1.77,.41],[4.15,1.17,-1.49,.32],[2.84,.93,-1.45,.52]]
  for(const [i,[x,y,z,width]] of breaks.entries()){
    const spray=addSpray(group,{center:new T.Vector2(x,z),burst:true,scale:width*(i>=13?.34:i===9?.41:i<6?.35:.23),
      count:i>=16?840:480,opacity:i>=16?.95:.76,dropSize:i>=16?3.2:1.9,
      mistAlpha:i>=16?.59:i>=13||i===9?.46:i===8?.63:i===3||i===5?.27:.08})
    spray.position.y+=y+0.025
    spray.material.uniforms.fallsTime={get value(){return waterTime.value+0.27*i}}
    spray.renderOrder=3
  }
  outlets.forEach((center,i)=>{
    const spray=addSpray(group,{center,scale:i?0.19:0.36,count:i?380:990,opacity:0.73,dropSize:0.91,mistAlpha:0.47})
    spray.material.uniforms.fallsTime=waterTime
    spray.renderOrder=3
  })
}
