import {shoreline,shoreHeight,bankShelf,highlandRidge} from '@jungle/three-assets/riverTerrain'
import {brokenGlass,windscreen} from '../packages/three-assets/wreckInstruments.js'
import {wingPoint} from '../packages/three-assets/wreckWing.js'
import {pinnate} from '@jungle/three-assets/fronds'
import {models,createModel,disposeModel} from '@jungle/three-assets'
import {Box3,Group,Raycaster,Vector3} from 'three'
import assert from 'node:assert/strict'

// Full crown, pinnae and curved attachments have different silhouette costs.
const budgets={
  // Standalone parts inherit the tessellation of the scene assemblies.
  bridgePlank:1200,bridgePost:270,postHitch:1800,hanger:1450,deckFern:200,
  shutter:1550,dishLead:7200,mastConduit:8600,roomWiring:15500,tapeReel:5200,windowPatch:56000,
  fuselage:201000,windscreen:5400,propeller:23000,flightGauge:5300,beacon:9800,
  supportTree:20700,accessLimb:7100,wingLiana:10000,wingTuft:12500,ravineSpill:50000,
  bankTrail:37000,riverBend:49000,forestSlope:56000,highlandRidge:80500,clearing:36000,
  poolSurface:53000,poolLitter:9300,cascadeSheet:25400,cascadeBed:31100,
  gorgeBlock:4200,cascadeBoulder:24000,terraceBank:83000,terraceBasin:35000,terraceSpill:17800,
  travertine:79300,terraceCobble:3400,ironStone:610,
  timberRiser:4700,trailGravel:25000,bankLedge:10600,dryLeaf:410,trailStick:1270,buttressFan:2700,
  landingRoot:6100,groveTrunk:6000,canopyTree:20500,crownSpray:2250,branchFork:1400,
  forestBush:730,climber:3450,barkRosette:11700,rockFern:220,heartRosette:5400,rockRoots:32500,caveVines:21500,
  caveVault:73000,passageShell:49000,chamberShell:29100,flowstone:42100,gravelBeach:67000,
  cenotePool:41500,rimBranch:3300,wallRosette:2270,rimFern:12000,floatingLeaf:680,
  beachRock:2200,pebble:1450,chair:2600,toolbox:10100,chart:17300,coil:11700,steps:4600,web:12600,
  pilotSeat:11400,yoke:8100,panel:95500,throttle:17500,engine:46500,wing:26400,
  boulder:4800,outcrop:6500,pendant:2350,cenoteRoots:56000,
  cargo:7200,limestone:3200,stalactite:2400,looseRock:2200,bankTree:26500,log:6300,
  fish:4400,bat:5400,station:139000,door:10000,chest:22000,dish:13000,mast:23000,
  desk:13500,transmitter:11000,recorder:26500,receiver:42500,microphone:7000,lamp:7800,
  pencil:560,cotPillow:3400,cotBlanket:10800,journal:1800,mug:2200,lockers:33500,cot:16000,sillVines:32000,fan:5600,wreck:256000,bridge:163000,
  palm:17500,fern:8600,broad:9000,heart:4900,monstera:3700,nest:3000,
  heliconia:3700,ceiba:11400,trunk:5900,
  shrub:6300,forest:7200,vine:3800,roots:6400,groundRoot:3300,epiphyte:11700,moss:12000,shelf:5700,litter:3500,fallen:2400}
for(const [id,{params}] of Object.entries(models)){
  const signature=model=>{
    model.updateMatrixWorld(true)
    const result=[]
    model.traverse(m=>{
      if(m.isMesh)result.push([m.geometry.attributes.position.array,m.matrixWorld.toArray(),m.material.roughness])
    })
    return result
  }
  const original=createModel(id,{seed:0})
  const {options}=JSON.parse(JSON.stringify(original.userData.preset))
  const copy=createModel(id,options)
  const other=createModel(id,{...options,seed:4294967295})
  assert.deepEqual(signature(copy),signature(original),id)
  assert.notDeepEqual(signature(other),signature(original),id)
  // The end of a scene action often returns to its rest pose.
  for(const key of ['pose','shutters','angle','tail','aspect']){
    if(!models[id].category||!params[key])continue
    const [start,,end]=params[key]
    const posed=createModel(id,{...options,[key]:key==='aspect'?end:Math.round(start+.4*(end-start))})
    assert.notDeepEqual(signature(original),signature(posed),id+' '+key)
    disposeModel(posed)
  }
  for(const m of [original,copy,other])disposeModel(m)
  for(const i of [0,1,2]){
    const options=Object.fromEntries(Object.entries(params).map(([k,v])=>[k,v[i]]))
    const model=createModel(id,options)
    const box=new Box3().setFromObject(model,true)
    assert(!box.isEmpty()&&box.max.toArray().every(Number.isFinite))
    let vertices=0
    model.traverse(m=>{
      if(!m.isMesh)return
      vertices+=m.geometry.attributes.position.count
      assert(m.material.isMeshStandardMaterial)
      for(const [name,a] of Object.entries(m.geometry.attributes)){
        assert(a.array.every(Number.isFinite),id+' '+name)
        if(!a.isInstancedBufferAttribute)assert.equal(a.count,m.geometry.attributes.position.count,id+' '+name)
      }
    })
    if(!i&&id!=='butterfly'){
      assert(vertices<=budgets[id],id)
      assert(model.children.length<=6,id)
      if(['vine','roots'].includes(id))assert(box.min.y<0&&Math.abs(box.max.y)<0.025,id)
      else assert(Math.abs(box.min.y)<0.001,id)
    }
    disposeModel(model)
  }
}
// These standalone parts must use the exact parent triangles, including
// the seeded fringe and piped edges, before catalog centering.
for(const [parent,ids] of [['journal',['pencil']],['cot',['cotPillow','cotBlanket']]]){
  const assembly=createModel(parent)
  const positions=model=>model.getObjectsByProperty('isMesh',true)
    .map(mesh=>Buffer.from(mesh.geometry.attributes.position.array.buffer))
  for(const id of ids){
    const part=createModel(id)
    const [vertices]=positions(part)
    assert(vertices.length&&positions(assembly).some(buffer=>buffer.includes(vertices)),id)
    disposeModel(part)
  }
  disposeModel(assembly)
}
// The lower corners meet at a projecting keel, and both roof posts rake
// aft. A flat pair of square panes loses the characteristic forward V.
for(const side of [-1,1]){
  const [a,b,c,d]=windscreen(side)
  assert(a.x===0&&d.x===0&&side*b.x>side*c.x)
  assert(b.z-a.z>.2&&d.z-a.z>.4&&c.z-b.z>.4)
  assert((d.y-a.y)/Math.abs(b.x)<.68)
}
// The front glass, crack lines and exported gasket must remain within
// the installed 9 mm seal. Test all four edges of each swept-back pane.
{
  const group=new Group()
  brokenGlass(group,true)
  const p=group.children[0].geometry.attributes.position
  for(const side of [-1,1]){
    const corners=windscreen(side)
    const center=corners[0].clone().lerp(corners[2],.5)
    const seal=corners.map(v=>v.clone().lerp(center,.093))
    const normal=seal[1].clone().sub(seal[0]).cross(seal[3].clone().sub(seal[0])).normalize()
    for(let i=0;i<4;i++){
      const origin=seal[i],edge=seal[(i+1)%4].clone().sub(origin)
      const inward=normal.clone().cross(edge).normalize()
      for(let k=0;k<p.count;k++){
        if(side*p.getX(k)<=0)continue
        const point=new Vector3().fromBufferAttribute(p,k)
        assert(point.sub(origin).dot(inward)>=-.0091,'Glass crosses cockpit trim')
      }
    }
  }
  disposeModel(group)
}
const chord=x=>wingPoint(-1,x,1).z-wingPoint(-1,x,0).z
assert(chord(7)<.55*chord(1.5),'Port wing taper')
// A full loop or a deep weld pad can pass through the enamel wall.
const mug=createModel('mug')
const cup=mug.getObjectsByProperty('isMesh',true)[0]
for(const height of [.081,.082,.084,.085]){
  const ray=new Raycaster(new Vector3(-.38,1.52+height,-4.056),new Vector3(-1,0,0))
  const hits=ray.intersectObject(cup,false)
  assert(hits[0].distance>.0469&&hits[0].distance<.0474,'Mug inner wall clearance')
  assert(hits.some(hit=>hit.distance>.06),'Mug handle attachment')
}
disposeModel(mug)
// Silhouette regressions from the default reference poses. These coarse
// guards complement visual checks of the individual openings and forks.
for(const id of ['forest','roots','chair','microphone','boulder']){
  const model=createModel(id)
  const size=new Box3().setFromObject(model,true).getSize(new Vector3())
  if(id==='forest')assert(size.x>1.2*size.y&&size.z>size.y,'Crown spread')
  if(id==='roots')assert(size.z>.17*size.y&&size.x>.42*size.y,'Aerial root depth')
  if(id==='chair'){
    assert(size.y>1.9*size.x&&size.y<2.3*size.x,'Bentwood proportions')
    const seat=model.getObjectsByProperty("isMesh",true).find(part=>part.material.alphaTest)
    assert(seat&&seat.material.map.image.data.some((v,i)=>i%4===3&&!v),'Open cane')
  }
  if(id==='microphone')assert(size.y>2*size.x&&size.y<2.5*size.x,'Desk stand aspect')
  if(id==='boulder')assert(size.x>1.25*size.y,'Limestone bedding')
  disposeModel(model)
}
assert.throws(()=>createModel('heliconia',{flowers:5.5}),RangeError)


for(const seed of [-1,0.5,NaN,4294967296,'42'])assert.throws(()=>createModel('palm',{seed}),RangeError)
for(const [id,param] of Object.entries({palm:'coconuts',broad:'bunches',fern:'fiddleheads'})){
  const leaves=m=>m.children.filter(c=>c.material.alphaTest).map(c=>c.geometry.attributes.position.array)
  const a=createModel(id,{[param]:0}),b=createModel(id)
  assert(leaves(a).length)
  assert.deepEqual(leaves(a),leaves(b))
  disposeModel(a)
  disposeModel(b)
}

// Pole duplicates and seam duplicates on each moss cushion must coincide.
for(const fuzz of [0,1,2]){
  const m=createModel('moss',{fuzz})
  const p=m.children.find(c=>!c.material.alphaTest).geometry.attributes.position
  const gap=(i,j)=>new Vector3().fromBufferAttribute(p,i).distanceTo(new Vector3().fromBufferAttribute(p,j))
  assert.equal(p.count,9*273)
  for(let base=0;base<p.count;base+=273){
    for(let i=1;i<=20;i++){
      assert(gap(base,base+i)<1e-6,'moss pole')
      assert(gap(base+252,base+252+i)<1e-6,'moss bottom')
    }
    for(let i=base;i<base+273;i+=21)assert(gap(i,i+20)<1e-6,'moss seam')
  }
  disposeModel(m)
}
const root=createModel('groundRoot')
const positions=root.children[0].geometry.attributes.position
// Last section of the primary stem and every fork touches the substrate.
let end=0
function checkTip(rows,sides){
  end+=(rows+1)*(sides+1)
  assert(Array.from({length:sides+1},(_,i)=>positions.getY(end-i-1)).some(y=>y<.001))
}
checkTip(46,16)
for(let fork=0;fork<5;fork++){
  checkTip(23,10)
  for(let feeder=0;feeder<3;feeder++)checkTip(10,6)
}
assert.equal(end,positions.count)
disposeModel(root)

// The centre of each antenna must clear either wing throughout its sweep.
for(const angle of [0,12,24,36,48,60,72,80]){
  const m=createModel('butterfly',{angle})
  m.updateMatrixWorld()
  const [body,...wings]=m.children
  if(angle===0){
    // Open Morpho reference has a wing depth near half the full span.
    const size=new Box3().setFromObject(wings[0],true).getSize(new Vector3())
    const ratio=size.z/(2*size.x)
    assert(ratio>.43&&ratio<.55,`Morpho depth/span ${ratio}`)
  }
  const p=body.geometry.attributes.position
  const ray=new Raycaster()
  for(let side=0;side<2;side++){
    function center(row){
      const offset=9*8+8*6+(9*side+row)*5
      const v=new Vector3()
      for(let j=0;j<4;j++)v.add(new Vector3().fromBufferAttribute(p,offset+j))
      return v.multiplyScalar(0.25).applyMatrix4(body.matrixWorld)
    }
    for(let i=0;i<8;i++){
      const start=center(i),d=center(i+1).sub(start)
      ray.far=d.length()
      ray.set(start,d.normalize())
      assert.equal(ray.intersectObjects(wings).length,0,'antenna '+angle)
    }
  }
  disposeModel(m)
}

for(const spread of [0.5,1,1.6]){
  const m=createModel('heliconia',{spread,count:45,length:1,seed:53})
  const blades=m.children.find(c=>c.material.alphaTest)
  const p=blades.geometry.attributes.position
  for(let i=0;i<p.count;i++)assert(Math.hypot(p.getX(i),p.getZ(i))>0.029)
  disposeModel(m)
}

// A midrib connects consecutive axial stations. Leaflet triangles may
// reference their own strip only, never the next station on the midrib.
for(const palm of [true,false]){
  const g=pinnate(palm,1,1.1,0.87,4)
  const {position,uv}=g.attributes
  const indices=g.index.array
  const rib=[]
  let links=0
  for(let i=0;i<position.count;i+=2){
    if(i===0||Math.abs(position.getX(i)-position.getX(i+1))>0.0001&&uv.getY(i)>0&&uv.getY(i)<=1&&
      position.getZ(i)===position.getZ(i+1))rib.push(i)
  }
  assert.equal(rib.length,palm?35:25)
  for(let k=0;k<indices.length;k+=3){
    const hits=Array.from(indices.slice(k,k+3)).filter(i=>rib.includes(i-i%2)).length
    assert(hits===0||hits===3)
    if(hits===3)links++
  }
  assert.equal(links,2*(rib.length-1))
  g.dispose()
}
// The installed bank scatter bisects this interval for every contact.
for(let i=-90;i<=90;i++){
  const x=i/10,z=shoreline(x)
  assert(shoreHeight(x,z-1)<0&&shoreHeight(x,z+3)>0,'Unbracketed river edge')
}
for(const g of [bankShelf(),bankShelf(4),highlandRidge((x,z)=>Math.hypot(x+11,z+27)).ridge]){
  const {widthSegments:w,heightSegments:h}=g.parameters
  const p=g.attributes.position
  for(let j=0;j<=h;j++){
    const i=j*(w+1)
    assert(new Vector3().fromBufferAttribute(p,i).distanceTo(
      new Vector3().fromBufferAttribute(p,i+w))<1e-5,'Open terrain seam')
  }
  g.dispose()
}
console.log('Verified default and extreme models, PBR, vertex budgets, ground contact and midrib connectivity.')

// The palm-sized controls and animated wildlife need more geometry than
// the repeated cave scatter. Guard those costs independently.
async function checkCenoteAssets(){
  const {bat,flap}=await import('@jungle/three-assets/wildlife')
  const {pendant}=await import('@jungle/three-assets/cenoteGrid')
  const {pebble}=await import('@jungle/three-assets/stone')
  const {Group}=await import('three')
  assert.equal(pebble(1,true).attributes.position.count,240)
  assert.equal(pendant(0,true).index.count,14*11*6)
  const model=bat(new Group())
  const rest=model.children.map(wing=>wing.geometry.attributes.position.array.slice())
  for(let degrees=-54;degrees<=54;degrees+=3){
    flap(model,degrees*Math.PI/180)
    for(const [side,wing] of model.children.entries()){
      const p=wing.geometry.attributes.position.array
      assert(p.every(Number.isFinite))
      for(let i=0;i<p.length;i+=3){
        if(!degrees||rest[side][i]<=.04){
          assert(Math.abs(rest[side][i]-p[i])<1e-7)
          assert(Math.abs(rest[side][i+1]-p[i+1])<1e-7)
        }
      }
    }
  }
  disposeModel(model)
}
await checkCenoteAssets()

// A portable fan has the same rotor pivot as the installed assembly.
// Check the moving silhouette in rotor coordinates, away from the motor.
const portable=createModel('fan')
const rotor=portable.getObjectByName('Fan')
const bladePoints=rotor.geometry.attributes.position
const blades=new Set()
let span=0
for(let i=0;i<bladePoints.count;i++){
  const x=bladePoints.getX(i),z=bladePoints.getZ(i),r=Math.hypot(x,z)
  span=Math.max(span,r)
  if(r>.5)blades.add(Math.round(Math.atan2(z,x)*3/(2*Math.PI)))
}
assert.equal(blades.size,3)
assert(span>.73&&span<.76)
const installed=createModel('station',{equipment:2})
const installedRotor=installed.getObjectByName('Fan')
assert(installedRotor.position.equals(rotor.position))
assert.deepEqual(installedRotor.geometry.attributes.position.array,bladePoints.array)
assert(installed.getObjectByName('Sill foliage').material.normalMap)
disposeModel(portable)
disposeModel(installed)
console.log('Verified fan span, rotor geometry, pivot and installed foliage.')

// Close each bank on both sides of the polar seam. Check the crest
// coverage as well as geometry so a reversed transfer curve cannot
// silently replace a clear pool with a full sheet of whitewater.
for(const id of ['poolSurface','terraceBasin','cenotePool','ravineSpill']){
  const pool=createModel(id)
  const surface=pool.getObjectByName('Ripples')
  const floor=pool.getObjectByName('Submerged shelf').geometry.attributes.position
  const water=surface.geometry.attributes.position
  assert.equal(floor.count,water.count)
  let rim=0
  for(let i=0;i<floor.count;i++){
    assert.equal(floor.getX(i),water.getX(i))
    assert.equal(floor.getZ(i),water.getZ(i))
    assert(floor.getY(i)<=water.getY(i))
    if(floor.getY(i)===water.getY(i))rim++
  }
  assert(rim>=80)
  for(const geo of [surface.geometry,pool.getObjectByName('Submerged shelf').geometry]){
    const {position:p}=geo.attributes
    const columns=geo.parameters.thetaSegments+1
    for(let i=0;i<p.count;i+=columns){
      const first=new Vector3().fromBufferAttribute(p,i)
      assert(first.distanceTo(new Vector3().fromBufferAttribute(p,i+columns-1))<1e-5,id+' open water seam')
    }
  }
  const {data,width,height}=surface.material.map.image
  let bright=0
  for(let i=3;i<data.length;i+=4)if(data[i]>215)bright++
  assert(bright<width*height*.11,id+' foam beyond the outlets')
  if(id==='ravineSpill')assert(data[4*(width*height/2+width/2)+3]>195,'Missing ravine impact')
  disposeModel(pool)
}
