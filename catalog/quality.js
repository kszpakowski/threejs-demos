import {reviews,reviewVersion} from './visualReviews.js'

// Stable IDs let the catalog, downloads and automated checks share one inventory.
export const groups={
  'Foliage':['palm','fern','broad','heart','ceiba','monstera','nest','heliconia','shrub','forest','vine','epiphyte','sillVines','deckFern','canopyTree','crownSpray','forestBush','climber','barkRosette','rockFern','heartRosette','caveVines','rimBranch','wallRosette','rimFern','windowPatch','wingLiana','wingTuft'],
  'Forest floor':['trunk','roots','groundRoot','moss','shelf','litter','fallen','bankTree','log','cenoteRoots','dryLeaf','trailStick','buttressFan','landingRoot','groveTrunk','branchFork','rockRoots','supportTree','accessLimb'],
  'Rocks & minerals':['limestone','stalactite','looseRock','beachRock','pebble','boulder','outcrop','pendant','trailGravel','bankLedge','gorgeBlock','cascadeBoulder','flowstone','travertine','terraceCobble','ironStone'],
  'Wildlife':['butterfly','fish','bat','web'],
  'Structures':['station','door','bridge','steps','dish','mast','bridgePlank','bridgePost','postHitch','hanger','timberRiser','shutter'],
  'Furniture':['desk','chair','cot','lockers','chest','lamp','fan'],
  'Radio equipment':['transmitter','recorder','receiver','microphone','coil','dishLead','mastConduit','roomWiring','tapeReel'],
  'Props':['journal','pencil','cotPillow','cotBlanket','mug','chart','toolbox','cargo'],
  'Aircraft':['wreck','wing','engine','pilotSeat','yoke','panel','throttle','fuselage','windscreen','propeller','flightGauge','beacon'],
  'Terrain':['bankTrail','riverBend','forestSlope','highlandRidge','terraceBank','clearing','cascadeBed','caveVault','passageShell','chamberShell','gravelBeach'],
  'Water':['poolSurface','poolLitter','cascadeSheet','cenotePool','terraceBasin','terraceSpill','ravineSpill','floatingLeaf']
}
export const groupFor=Object.fromEntries(Object.entries(groups).flatMap(([group,ids])=>ids.map(id=>[id,group])))

export const needsWork=report=>report.score===null||report.score<70||report.photo<60||report.visual<60
export const tier=report=>report.score===null||report.score<50?'low':needsWork(report)?'medium':'high'

// Reviewers assessed the default GLB. Only the technical component changes
// while editing. An unknown model or generation has no combined rating.
export function rating({id,version},technical){
  const review=version===reviewVersion?reviews[id]:null
  if(!review)return {score:null,photo:null,visual:null,technical,review:null}
  const {photo,upper,lower}=review
  const visual=(upper+lower)/2
  const score=Math.round((2*photo+2*visual+technical)/5)
  return {score,photo,visual,technical,review}
}

export function assess(root){
  let triangles=0,area=0,detail=0,uvArea=0,stretch=0,textureBytes=0
  const images=new Set()
  root.updateMatrixWorld(true)
  root.traverseVisible(mesh=>{
    if(!mesh.isMesh)return
    const {index,attributes:{position:p,uv}}=mesh.geometry
    const m=mesh.material
    for(const t of [m.map,m.normalMap,m.roughnessMap,m.metalnessMap,m.aoMap]){
      if(!t||images.has(t.image))continue
      images.add(t.image)
      textureBytes+=t.image.width*t.image.height*4
    }
    const maps=(m.map?16:0)+(m.normalMap?12:0)+(m.roughnessMap?12:0)
    const v=p.array,idx=index?.array,scale=mesh.matrixWorld.elements
    // Include non-uniform scales such as the fish's body and tail.
    const sx=Math.hypot(scale[0],scale[1],scale[2])
    const sy=Math.hypot(scale[4],scale[5],scale[6])
    const sz=Math.hypot(scale[8],scale[9],scale[10])
    const end=index?.count??p.count
    for(let i=0;i<end;i+=3){
      const a=idx?idx[i]:i,b=idx?idx[i+1]:i+1,c=idx?idx[i+2]:i+2
      const x=(v[3*b]-v[3*a])*sx,y=(v[3*b+1]-v[3*a+1])*sy,z=(v[3*b+2]-v[3*a+2])*sz
      const u=(v[3*c]-v[3*a])*sx,w=(v[3*c+1]-v[3*a+1])*sy,h=(v[3*c+2]-v[3*a+2])*sz
      const size=Math.sqrt((y*h-z*w)**2+(z*u-x*h)**2+(x*w-y*u)**2)
      if(!size)continue
      triangles++
      area+=size
      detail+=maps*size
      if(uv){
        const du=uv.getX(b)-uv.getX(a),dv=uv.getY(b)-uv.getY(a)
        const ds=uv.getX(c)-uv.getX(a),dt=uv.getY(c)-uv.getY(a)
        const det=Math.abs(du*dt-dv*ds)
        if(det<=1e-12)continue
        uvArea+=size
        // Twice the area divided by the squared lengths of the two
        // texture basis vectors. Uniform, orthogonal mapping scores 1.
        const norm=(x*dt-u*dv)**2+(y*dt-w*dv)**2+(z*dt-h*dv)**2+
          (u*du-x*ds)**2+(w*du-y*ds)**2+(h*du-z*ds)**2
        stretch+=size*Math.min(1,2*size*det/norm)
      }
    }
  })
  const mib=textureBytes/1048576
  const budget=(value,start,max)=>Math.round(max/(1+Math.max(0,value/start-1)*.25))
  const parts=[
    ['Surface maps',area?Math.round(detail/area):0,40],
    ['Usable UVs',area?Math.round(10*uvArea/area):0,10],
    ['UV proportions',area?Math.round(15*stretch/area):0,15],
    ['Triangle budget',budget(triangles,8000,20),20],
    ['Texture budget',budget(mib,3,15),15]
  ]
  const technical=parts.reduce((sum,[,points])=>sum+points,0)
  const tips=[]
  if(parts[0][1]<38)tips.push('Check untextured surfaces for missing color, normal or roughness maps.')
  if(parts[1][1]<10)tips.push('Unwrap faces with missing or collapsed UVs.')
  if(parts[2][1]<12&&uvArea>0)tips.push('Check stretched textures on curved or angled faces.')
  if(parts[3][1]<18)tips.push('Consider a lower-detail mesh for repeated or distant use.')
  if(parts[4][1]<13)tips.push('Try smaller textures or reuse maps across parts.')
  return {...rating(root.userData.preset,technical),parts,tips,triangles,mib}
}
