// Audit of the detailed rebuild. Each row points to a scene entry point,
// including builders that bypass createModel to merge or animate their parts.
const usage=[
  ['catalogPlants','palm fern nest heliconia groundRoot moss litter','Direct presets at the bridge approaches or terraces'],
  ['trailDetails','fallen','Preset fitted to the trail surface'],
  ['trailDetails','shelf','Shared bracket geometry in trunk clusters'],
  ['butterflies','butterfly','Shared wings and thorax'],
  ['span','bridge web','Shared crossing and web layout'],
  ['limestone','limestone stalactite','Shared rock and hanging dripstone variants'],
  ['rockfall','looseRock','Moving rock at the terraces'],
  ['terraceWood','bankTree log','Shared terrace timber'],
  ['cenote','beachRock pebble pendant','Beach and ceiling scatter'],
  ['cenoteStone','boulder outcrop','Shared root supports and outcrops'],
  ['cenoteLife','fish bat cenoteRoots','Shared wildlife and root assembly'],
  ['stationForest','steps','Clearing approach'],
  ['stationHouse','station','Shared building shell'],
  ['stationProps','door dish mast chest coil','Exterior fixtures'],
  ['stationInterior','desk chair cot cotPillow cotBlanket pencil lockers lamp fan transmitter recorder receiver microphone journal mug chart toolbox sillVines','Radio room assembly'],
  ['wreck','wreck wing engine pilotSeat yoke panel throttle cargo','Airframe, flight deck and freight'],
  ['span','bridgePlank bridgePost postHitch hanger deckFern','Shared scene geometry'],
  ['banks','bankTrail timberRiser trailGravel bankLedge dryLeaf','Shared scene geometry'],
  ['forest','riverBend forestSlope canopyTree forestBush climber','Shared scene geometry'],
  ['highlands','highlandRidge','Shared scene geometry'],
  ['pool','poolSurface poolLitter','Shared scene geometry'],
  ['cascade','cascadeSheet cascadeBed','Shared scene geometry'],
  ['cenoteLife','cenotePool','Shared scene geometry'],
  ['terraceBanks','terraceBank','Shared scene geometry'],
  ['terraceWater','terraceBasin terraceSpill terraceCobble','Shared scene geometry'],
  ['stationGround','clearing','Shared scene geometry'],
  ['wreckForest','ravineSpill supportTree accessLimb wingLiana wingTuft','Shared scene geometry'],
  ['trailDetails','trailStick buttressFan landingRoot barkRosette','Shared scene geometry'],
  ['timberline','groveTrunk','Shared scene geometry'],
  ['crowns','crownSpray','Shared scene geometry'],
  ['limbs','branchFork','Shared scene geometry'],
  ['gorge','gorgeBlock cascadeBoulder','Shared scene geometry'],
  ['riparian','rockFern heartRosette','Shared scene geometry'],
  ['attachments','rockRoots','Shared scene geometry'],
  ['cavePlants','caveVines','Shared scene geometry'],
  ['cave','caveVault','Shared scene geometry'],
  ['cenote','passageShell chamberShell flowstone gravelBeach rimBranch wallRosette rimFern floatingLeaf','Shared scene geometry'],
  ['terraceRock','travertine','Shared scene geometry'],
  ['terraceWood','ironStone','Shared scene geometry'],
  ['stationHouse','shutter','Shared scene geometry'],
  ['stationProps','dishLead mastConduit','Shared scene geometry'],
  ['stationInterior','roomWiring tapeReel windowPatch','Shared scene geometry'],
  ['wreck','fuselage windscreen propeller flightGauge beacon','Shared scene geometry'],
  [null,'broad heart','The scene uses individual blades, without these plant generators'],
  [null,'ceiba trunk','The forest uses a separate trunk and crown system'],
  [null,'monstera','No split-leaf plant generator used in the rebuild'],
  [null,'forest shrub','The scene assembles its own instanced vegetation'],
  [null,'vine roots epiphyte','The scene uses surface-fitted growth and local leaf clusters']
]
export const usageEntries=usage.flatMap(([file,ids,note])=>
  ids.split(' ').map(id=>[id,{used:!!file,file,note:file?note+' · jungle/rebuild/'+file+'.js':note}]))
export const jungleUsage=Object.fromEntries(usageEntries)

// Proposed IDs only. Keep these out of the generator, preset and rating registries.
// Each future gap needs {area, id, name, source, note}. Source is a repository path.
export const jungleImports=[]
