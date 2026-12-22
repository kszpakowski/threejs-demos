import {jungleUsage,jungleImports} from './jungleInventory.js'
import {groups,needsWork,tier,rating} from './quality.js'
import {prepareExport} from './export.js'
import {modelPreset,generatorVersion,models,createModel,disposeModel} from '@jungle/three-assets'
import * as viewer from './viewer.js'
import cards from './thumbnails/index.json'
const images=import.meta.glob('./thumbnails/*.webp',{eager:true,query:'?url&no-inline',import:'default'})
const $=s=>document.querySelector(s)
const icons={
  review:'M4 3h16v18H4zM8 8h8M8 13l3 3 5-5',
  camera:'M2 7h5l2-3h6l2 3h5v13H2zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  light:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
  gallery:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  code:'M7 6l-6 6 6 6m10-12 6 6-6 6M14 3l-4 18',
  download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
  full:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
  rotate:'M4 9C-8 21 32 21 20 9M9 5l-5 4 5 3',
  box:'M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5m-9 5v10M12 2v10',
  grid:'M3 3h18v18H3zM9 3v18m6-18v18M3 9h18M3 15h18',
  home:'M2 11 12 3l10 8M5 9v12h5v-7h4v7h5V9',
  reset:'M3 4v6h6M3 10a9 9 0 1 1 2 8'
}
for(const el of document.querySelectorAll('[data-icon]')){
  el.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[el.dataset.icon]+'"/></svg>')
  if(el.title)el.setAttribute('aria-label',el.title)
}
const names={
  bridgePlank:'Bridge plank',bridgePost:'Bridge anchor post',postHitch:'Post lashing',hanger:'Rope hanger',
  deckFern:'Bridge seam fern',bankTrail:'Riverbank trail',riverBend:'Wooded river bend',forestSlope:'Forest approach slope',
  highlandRidge:'Highland ridge',poolSurface:'River pool surface',poolLitter:'River leaf drift',cascadeSheet:'Waterfall sheet',
  cenotePool:'Cenote pool and bed',terraceBank:'Terrace bank',terraceBasin:'Terrace basin',terraceSpill:'Terrace spill curtain',
  clearing:'Station clearing',ravineSpill:'Ravine waterfall',timberRiser:'Trail log step',trailGravel:'Trail gravel',
  bankLedge:'Bank ledge',dryLeaf:'Folded leaf',trailStick:'Forked stick',buttressFan:'Trail buttress roots',
  landingRoot:'Bridge landing root',groveTrunk:'Bent forest trunk',canopyTree:'Canopy tree',crownSpray:'Leafy crown spray',
  branchFork:'Forked branch',forestBush:'Broadleaf bush',climber:'Trunk climber',barkRosette:'Trunk epiphyte cluster',
  gorgeBlock:'Gorge wall block',cascadeBoulder:'Stratified cascade boulder',cascadeBed:'Cascade channel bed',rockFern:'Rock fern',
  heartRosette:'Heart-leaf rosette',rockRoots:'Rock-hugging roots',caveVines:'Cave vine curtain',caveVault:'Folded limestone vault',
  passageShell:'Cenote passage',chamberShell:'Skylight chamber',flowstone:'Flowstone column',gravelBeach:'Gravel beach shelf',
  rimBranch:'Skylight branch',wallRosette:'Cenote wall rosette',rimFern:'Skylight fern',floatingLeaf:'Floating leaf',
  travertine:'Travertine lip and twin chutes',terraceCobble:'Pool cobble',ironStone:'Iron-rich stream stone',shutter:'Louvered shutter',
  dishLead:'Dish feed cable',mastConduit:'Mast conduit bundle',roomWiring:'Radio room wiring',tapeReel:'Tape reel',
  windowPatch:'Window foliage patch',supportTree:'Aircraft support tree',accessLimb:'Fallen access limb',wingLiana:'Wing liana',
  wingTuft:'Wing epiphyte',fuselage:'Torn fuselage',windscreen:'Shattered windscreen',propeller:'Damaged propeller',
  flightGauge:'Flight instrument',beacon:'Cockpit beacon',
  pencil:'Journal pencil',cotPillow:'Cot pillow',cotBlanket:'Draped blanket',
  beachRock:'Beach rock',pebble:'Pebble',steps:'Steps with handrail',web:'Spider web',chair:'Chair',toolbox:'Toolbox',chart:'River map',coil:'Cable coil',
  pilotSeat:'Pilot seat',yoke:'Control yoke',panel:'Instrument panel',throttle:'Throttle',engine:'Radial engine',wing:'Aircraft wing',
  boulder:'Cenote boulder',outcrop:'Limestone outcrop',pendant:'Cave pendant',cenoteRoots:'Roots on boulders',
  limestone:'Limestone',stalactite:'Stalactite',looseRock:'Loose rock',bankTree:'Rooted trunk',log:'Fallen log',cargo:'Cargo crate',
  fish:'Fish',bat:'Bat',station:'Radio station',door:'Station door',chest:'Steamer trunk',dish:'Satellite dish',mast:'Radio mast',
  desk:'Desk and chair',transmitter:'Transmitter',recorder:'Tape recorder',receiver:'Radio receiver',microphone:'Microphone',
  pencil:'Journal pencil',cotPillow:'Cot pillow',cotBlanket:'Draped blanket',
  lamp:'Desk lamp',journal:'Field journal',mug:'Mug',lockers:'Lockers',cot:'Field cot',sillVines:'Window vines',
  fan:'Ceiling fan',wreck:'Aircraft wreck',bridge:'Suspension bridge',
  palm:'Palm tree',fern:'Fern',broad:'Banana plant',heart:'Philodendron',ceiba:'Kapok tree',monstera:'Monstera',
  nest:"Bird's nest fern",heliconia:'Heliconia',trunk:'Tree trunk',butterfly:'Butterfly',
  shrub:'Understory shrub',forest:'Forest tree',vine:'Hanging vine',roots:'Hanging roots',groundRoot:'Surface root',
  epiphyte:'Epiphyte',moss:'Moss',shelf:'Bracket fungus',litter:'Leaf litter',fallen:'Dry palm frond'}
const labels={
  erosion:'Surface irregularity',equipment:'Furnishings',dew:'Droplet size',variant:'Variant',looseRoots:'Free roots',loops:'Cable loops',damaged:'Damaged',
  aspect:'Vertical stretch',scale:'Scale',pose:'Animation progress',shutters:'Shutter opening',tail:'Tail angle',
  branches:'Branches',blades:'Leaves per branch',spikes:'Flower spikes',width:'Crown width',lean:'Lean',
  sway:'Stem curve',strands:'Roots',tangle:'Entanglement',forks:'Forks',spike:'Flower spike height',
  pads:'Moss cushions',fuzz:'Fuzz',tiers:'Tiers',fan:'Fan span',crinkle:'Wrinkling',wear:'Wear',dry:'Dry frond damage',
  coconuts:'Coconuts',fibres:'Trunk fibers',droop:'Leaflet droop',
  fiddleheads:'Fiddleheads',curl:'Turns',bunches:'Bunches',hands:'Hands per bunch',ripeness:'Ripeness',
  internode:'Node spacing',rootlets:'Roots per cluster',crown:'Crown spread',buttress:'Buttress spread',
  windows:'Opening size',aerial:'Aerial roots',ripple:'Edge ripples',cup:'Rosette lift',
  blooms:'Blooms',arch:'Flower arch',flutes:'Buttresses',scallop:'Wing scalloping',spots:'Spot size',
  flowers:'Bracts',height:'Trunk height',length:'Leaf length',count:'Leaves',spread:'Spread',bend:'Trunk bend',span:'Wingspan',angle:'Wing angle',radius:'Trunk radius'}
const specific={
  pebble:{radius:'Radius'},steps:{count:'Steps'},ceiba:{count:'Main branches'},fallen:{curl:'Curl'},shrub:{height:'Stem height'},
  vine:{length:'Stem length'},groundRoot:{arch:'Arch height',length:'Root length'},roots:{length:'Root length'},
  moss:{radius:'Patch radius'},shelf:{radius:'Cap radius'},litter:{radius:'Patch radius'}}
const taxa={...Object.fromEntries(Object.entries(models).map(([id,m])=>[id,m.category])),
  butterfly:'Animals',shrub:'Understory',forest:'Trees',vine:'Vines',roots:'Aerial roots',groundRoot:'Forest floor',epiphyte:'Bromeliads',
  moss:'Bryophytes',shelf:'Wood fungi',litter:'Forest floor',fallen:'Leaf litter',palm:'Euterpe precatoria',fern:'Nephrolepis biserrata',broad:'Musa acuminata',heart:'Philodendron hederaceum',ceiba:'Ceiba pentandra',monstera:'Monstera deliciosa',nest:'Asplenium nidus',heliconia:'Heliconia rostrata',trunk:'Ceiba pentandra'}
let id,options
const buttons=new Map(),reports=new Map(),sections=new Map()
const groupSelect=$('#group'),work=$('#work'),search=$('input[type=search]')
const usage=$('#usage'),backlog=$('#backlog'),findImport=$('#findImport')
$('#imports small').textContent=jungleImports.length
if(!jungleImports.length){
  $('#backlog p').textContent='Every model identified in the latest Jungle inventory is available in the library.'
  $('#backlog .search').hidden=true
}
function listImports(){
  const query=findImport.value.trim().toLowerCase()
  const rows=jungleImports.filter(item=>Object.values(item).join(' ').toLowerCase().includes(query))
  $('#matches').textContent=jungleImports.length?rows.length+' of '+jungleImports.length+' placeholders':''
  $('#backlog ul').replaceChildren(...rows.map(({area,id,name,source,note})=>{
    const row=document.createElement('li')
    row.innerHTML='<small></small><h3></h3><code></code><p></p>'
    row.querySelector('small').textContent=area
    row.querySelector('h3').textContent=name
    row.querySelector('code').textContent=id+' · '+source
    row.querySelector('p').textContent=note
    return row
  }))
  $('#backlog ul').scrollTop=0
}
findImport.oninput=listImports
$('#imports').onclick=()=>{
  findImport.value=''
  listImports()
  backlog.showModal()
  if(jungleImports.length)findImport.focus()
}
function mark(button,report){
  const badge=button.querySelector('small')
  const metric=['photo','visual','technical'].includes(sort.value)?sort.value:'score'
  badge.textContent=report[metric]??'—'
  badge.dataset.tier=tier(report)
  badge.title=report.review
    ? 'Default quality '+report.score+'/100 · Photorealism '+report.photo+' · Visual '+report.visual+' · Technical '+report.technical
    : 'Awaiting visual review'
  button.querySelector('em').textContent=report.review?.note??'Awaiting visual review'
  badge.setAttribute('aria-label',badge.title)
}
for(const [group,keys] of Object.entries(groups)){
  groupSelect.add(new Option(group,group))
  const section=document.createElement('section')
  section.innerHTML='<h3><span></span><small></small></h3><div></div>'
  section.querySelector('span').textContent=group
  sections.set(group,section)
  $('nav').append(section)
  for(const key of keys){
    const button=document.createElement('button')
    button.dataset.id=key
    button.innerHTML='<img alt="" loading="lazy" decoding="async" width="384" height="384"><span></span><small hidden></small><em></em>'
    button.querySelector('span').textContent=names[key]
    const {used,note}=jungleUsage[key]
    const status=document.createElement('i')
    status.className='usage'
    status.textContent=used?'Used in Jungle':'Not used in Jungle'
    status.title=note
    button.dataset.usage=used?'used':'unused'
    button.append(status)
    button.onclick=()=>{
      if(key!==id)select(key)
      if(document.body.classList.contains('gallery'))toggleGallery(false)
    }
    buttons.set(key,button)
    section.querySelector('div').append(button)
  }
}
const camera=$('#camera')
viewer.init(()=>{camera.value='custom'})
const nav=$('nav'),sort=$('#sort'),gallery=$('#gallery')
function toggleGallery(open){
  document.body.classList.toggle('gallery',open)
  gallery.setAttribute('aria-pressed',open)
  $('#gallery span').textContent=open?'Studio':'Gallery'
  if(!open){
    const selected=buttons.get(id)
    if(!selected.hidden)selected.scrollIntoView({block:'nearest',inline:'nearest'})
    gallery.focus({preventScroll:true})
  }
}
gallery.onclick=()=>toggleGallery(!document.body.classList.contains('gallery'))

const review=$('#review')
let queue=[],index=-1
function updateQueue(){
  queue=[...nav.querySelectorAll('button:not([hidden])')]
  index=queue.indexOf(buttons.get(id))
  $('#position').textContent=queue.length?(index<0?'—':index+1)+' of '+queue.length:'No results'
  $('#prev').disabled=index<1
  $('#next').disabled=index+1>=queue.length
  $('#next').textContent=index<0?'Start →':'Next →'
}
function step(delta){
  const button=queue[index+delta]
  if(!button)return
  select(button.dataset.id)
  $('article').scrollTop=0
  if(matchMedia('(max-width:780px)').matches)window.scrollBy(0,$('aside').getBoundingClientRect().bottom)
  else button.scrollIntoView({block:'nearest'})
}
$('#prev').onclick=()=>step(-1)
$('#next').onclick=()=>step(1)
review.onclick=()=>{
  const active=document.body.classList.toggle('reviewing')
  review.setAttribute('aria-pressed',active)
  if(document.body.classList.contains('gallery'))toggleGallery(false)
  if(active){
    previousPanel=$('.panels [aria-pressed=true]')
    $('[aria-controls=quality]').click()
    if(matchMedia('(max-width:780px)').matches)window.scrollBy(0,$('aside').getBoundingClientRect().bottom)
  }else previousPanel.click()
}
let previousPanel
function selectionStatus(){
  updateQueue()
  $('#outside').hidden=!buttons.get(id)?.hidden
  $('#outside').textContent=names[id]+' is outside these results.'
}
function filter(){
  const query=search.value.trim().toLowerCase()
  const flagged=work.getAttribute('aria-pressed')==='true'
  const order=sort.value
  let total=0
  nav.classList.toggle('sorted',!!order)
  for(const [group,keys] of Object.entries(groups)){
    const section=sections.get(group)
    let count=0
    for(const key of keys){
      const button=buttons.get(key)
      if(reports.has(key))mark(button,reports.get(key))
      const terms=[names[key],group,taxa[key],key==='palm'?'Cocos nucifera coconut':''].join(' ')
      const visible=(!usage.value||usage.value===button.dataset.usage)&&(!groupSelect.value||groupSelect.value===group)&&terms.toLowerCase().includes(query)&&
        (!flagged||needsWork(reports.get(key)))
      button.hidden=!visible
      if(!order&&button.parentNode!==section.lastElementChild)section.lastElementChild.append(button)
      if(visible)count++
    }
    section.hidden=!!order||!count
    section.querySelector('h3 small').textContent=count
    total+=count
  }
  if(order){
    const keys=[...buttons.keys()].sort((a,b)=>order==='name'
      ?names[a].localeCompare(names[b],'en')
      :(reports.get(a)[order]??-1)-(reports.get(b)[order]??-1))
    nav.append(...keys.map(key=>buttons.get(key)))
  }
  $('#total').textContent=total
  $('#empty').hidden=total>0
  $('#clear').hidden=!(usage.value||query||groupSelect.value||flagged||order)
  nav.scrollTo(0,0)
  if(!usage.value&&!query&&!groupSelect.value&&!order&&!flagged)buttons.get(id)?.scrollIntoView({block:'nearest',inline:'nearest'})
  selectionStatus()
}
usage.onchange=search.oninput=groupSelect.onchange=sort.onchange=filter
work.onclick=()=>{
  const active=work.getAttribute('aria-pressed')!=='true'
  work.setAttribute('aria-pressed',active)
  sort.value=active?'score':''
  filter()
}
$('#clear').onclick=()=>{
  usage.value=search.value=groupSelect.value=sort.value=''
  work.setAttribute('aria-pressed',false)
  filter()
  search.focus()
}
filter()

function setCard(button,url,quality){
  button.querySelector('img').src=url
  button.querySelector('small').hidden=false
  mark(button,quality)
  reports.set(button.dataset.id,quality)
}
function cardsReady(){
  work.disabled=false
  work.textContent='Needs work'
  for(const option of sort.options)option.disabled=false
  nav.setAttribute('aria-busy','false')
}

// Only fall back to live generation for new or unbaked model versions.
function loadCards(){
  const pending=new Set()
  for(const [key,button] of buttons){
    const url=images['./thumbnails/'+key+'.webp']
    const technical=cards.technical[key]
    if(cards.generatorVersion===generatorVersion&&url&&Number.isFinite(technical)){
      setCard(button,url,rating({id:key,version:generatorVersion},technical))
    }else pending.add(button)
  }
  if(!pending.size)return cardsReady()
  const thumbnails=viewer.thumbnailRenderer()
  const visible=new Set()
  const observer=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(isIntersecting&&pending.has(target))visible.add(target)
      else visible.delete(target)
    }
  })
  for(const button of pending)observer.observe(button)
  function next(){
    const button=visible.values().next().value??pending.values().next().value
    pending.delete(button)
    visible.delete(button)
    observer.unobserve(button)
    const key=button.dataset.id
    const {url,quality}=thumbnails.render(key)
    setCard(button,url,quality)
    if(pending.size)return requestAnimationFrame(next)
    observer.disconnect()
    thumbnails.dispose()
    cardsReady()
  }
  requestAnimationFrame(next)
}
work.disabled=true
work.textContent='Scoring…'
nav.setAttribute('aria-busy','true')
for(const option of sort.options)option.disabled=!!option.value&&option.value!=='name'
requestAnimationFrame(loadCards)

const panels=document.querySelectorAll('.panels button')
for(const button of panels)button.onclick=()=>{
  for(const item of panels){
    item.setAttribute('aria-pressed',item===button)
    document.getElementById(item.getAttribute('aria-controls')).hidden=item!==button
  }
  $('article').scrollTop=0
}
function showQuality(report){
  $('#quality').dataset.tier=tier(report)
  const {review,photo,visual,technical,score}=report
  $('#score').textContent=score??'—'
  $('#ratings').textContent=review?'Photorealism '+photo+' · Visual '+visual:'Awaiting visual review'
  $('.meter div').style.width=(score??0)+'%'
  $('#visual').hidden=!review
  if(review){
    $('#votes').textContent='Visual ratings '+review.upper+' and '+review.lower
    $('#finding').textContent=review.note
  }
  $('#technical').textContent='Technical checks · '+technical+'/100'
  $('#breakdown').replaceChildren(...report.parts.map(([name,value,max])=>{
    const row=document.createElement('div')
    row.textContent=name
    const points=document.createElement('b')
    points.textContent=value+' / '+max
    row.append(points)
    return row
  }))
  $('#cost').textContent=report.triangles.toLocaleString('en-US')+' export triangles · '+report.mib.toFixed(1)+' MiB of decoded textures'
  const tips=report.tips
  $('#advice').replaceChildren(...tips.map(text=>{
    const li=document.createElement('li')
    li.textContent=text
    return li
  }))
}
let urlTimer
function update(reset=false,drag=false){
  if(id==='palm')$('#category').textContent=options.coconuts?'Cocos nucifera':taxa.palm
  const hash=encodeURIComponent(JSON.stringify(modelPreset(id,options)))
  clearTimeout(urlTimer)
  const sync=()=>history.replaceState(null,'','#'+hash)
  if(drag)urlTimer=setTimeout(sync,130)
  else sync()
  $('#versions').value=saved.includes(hash)?hash:''
  const stats=viewer.show(id,options,reset)
  showQuality(stats.quality)
  const custom=JSON.stringify(options)!==JSON.stringify(modelPreset(id).options)
  $('#variant').hidden=!custom
  $('#variant').textContent='Custom variant · Seed '+options.seed+'. Only technical checks update for your settings.'
  for(const key of ['triangles','vertices'])$('#'+key).textContent=stats[key].toLocaleString('en-US')
  $('#size').textContent=stats.height.toFixed(2)+' m'
}
function select(key,preset={}){
  id=key
  selectionStatus()
  const {params,colors}=models[id]
  options=modelPreset(key,preset).options
  $('#seed').value=options.seed
  for(const [k,b] of buttons)b.setAttribute('aria-pressed',k===id)
  $('h1').textContent=names[id]
  $('#category').textContent=taxa[id]
  $('#params').replaceChildren()
  for(const [name,[value,min,max,step]] of Object.entries(params)){
    const label=document.createElement('label')
    label.innerHTML=(specific[id]?.[name]??labels[name])+'<b></b><input type="range">'
    const input=label.querySelector('input')
    Object.assign(input,{min,max,step,value:options[name]})
    input.dataset.key=name
    function read(){
      const n=options[name]=input.valueAsNumber
      const suffix=['angle','tail'].includes(name)?'°':['pose','shutters'].includes(name)?'%':['aspect','scale'].includes(name)?'×':
        ['height','length','radius','span','internode','lean'].includes(name)||name==='bend'&&id==='palm'?' m':
        ['spread','droop','windows','crown','ripple','cup','buttress','scallop'].includes(name)?'×':''
      label.querySelector('b').textContent=name==='equipment'?['None','Exterior','Full'][n]:
        name==='damaged'?['No','Yes'][n]:n.toLocaleString('en-US')+suffix
      input.setAttribute('aria-valuetext',label.querySelector('b').textContent)
      input.style.setProperty('--progress',100*(n-min)/(max-min)+'%')
    }
    input.oninput=()=>{read();update(false,true)}
    input.onchange=()=>{
      clearTimeout(urlTimer)
      history.replaceState(null,'','#'+encodeURIComponent(JSON.stringify(modelPreset(id,options))))
    }
    read()
    $('#params').append(label)
  }
  $('#palette').replaceChildren()
  for(const color of colors){
    const b=document.createElement('button')
    b.style.setProperty('--color',color)
    b.setAttribute('aria-label','Color '+color)
    b.setAttribute('aria-pressed',color===options.color)
    b.onclick=()=>{
      options.color=color
      for(const item of $('#palette').children)item.setAttribute('aria-pressed',item===b)
      update()
    }
    $('#palette').append(b)
  }
  update(true)
}
const key='jungle-presets-'+generatorVersion
let saved=[]
try{saved=JSON.parse(localStorage.getItem(key)||'[]').filter(x=>typeof x==='string')}catch{}
function decode(hash){
  const preset=JSON.parse(decodeURIComponent(hash))
  if(![generatorVersion,'0.30.0','0.29.0','0.28.0','0.27.0','0.26.0','0.25.0','0.24.0','0.23.0','0.22.0','0.21.0','0.20.0','0.19.0','0.18.0','0.17.0','0.16.0','0.15.0','0.14.0','0.13.0','0.12.0','0.11.0','0.10.0','0.9.0','0.8.0','0.7.0','0.6.0','0.5.0','0.4.0'].includes(preset.version)||!/^#[0-9a-f]{6}$/i.test(preset.options.color))throw Error('Preset')
  return modelPreset(preset.id,preset.options)
}
for(const version of ['0.30.0','0.29.0','0.28.0','0.27.0','0.26.0','0.25.0','0.24.0','0.23.0','0.22.0','0.21.0','0.20.0','0.19.0','0.18.0','0.17.0','0.16.0','0.15.0','0.14.0','0.13.0','0.12.0','0.11.0','0.10.0','0.9.0','0.8.0','0.7.0','0.6.0','0.5.0','0.4.0'])try{
  const prior=JSON.parse(localStorage.getItem('jungle-presets-'+version)||'[]')
  for(const entry of prior){
    const hash=encodeURIComponent(JSON.stringify(decode(entry)))
    if(!saved.includes(hash))saved.push(hash)
  }
}catch{}
function list(){
  const select=$('#versions')
  select.replaceChildren(new Option('Saved variants',''))
  for(const hash of saved){
    try{
      const p=decode(hash)
      select.add(new Option((select.length)+'. '+names[p.id]+' · '+p.options.seed,hash))
    }catch{}
  }
}
list()
function restore(){
  try{
    const p=decode(location.hash.slice(1))
    select(p.id,p.options)
  }catch{select('palm')}
}
restore()
window.addEventListener('hashchange',restore)
$('#versions').onchange=e=>{
  if(!e.target.value)return
  const p=decode(e.target.value)
  select(p.id,p.options)
}
$('#store').onclick=()=>{
  const hash=encodeURIComponent(JSON.stringify(modelPreset(id,options)))
  if(!saved.includes(hash))saved.push(hash)
  try{
    localStorage.setItem(key,JSON.stringify(saved))
    list()
    $('#versions').value=hash
    notice('Variant saved in this browser')
  }catch{notice('Unable to save. Copy the variant URL instead.')}
}
$('#seed').onchange=e=>{
  if(!e.target.reportValidity()){e.target.value=options.seed;return}
  options.seed=e.target.valueAsNumber
  update()
}
$('#random').onclick=()=>{
  options.seed=crypto.getRandomValues(new Uint32Array(1))[0]
  $('#seed').value=options.seed
  update()
}
$('#reset').onclick=()=>select(id)
function setView(view){
  if($('#rotate').getAttribute('aria-pressed')==='true')$('#rotate').click()
  camera.value=view
  viewer.setView(view)
}
camera.onchange=()=>setView(camera.value)
$('#home').onclick=()=>setView('home')
$('#light').onchange=()=>{
  const outline=$('#light').value==='outline'
  for(const key of ['grid','wire'])$('#'+key).disabled=outline
  viewer.lighting($('#light').value)
}
for(const key of ['wire','grid','rotate']){
  const b=$('#'+key)
  b.onclick=()=>{
    const on=b.getAttribute('aria-pressed')!=='true'
    b.setAttribute('aria-pressed',on)
    if(key==='rotate'&&on)camera.value='custom'
    viewer.toggle(key,on)
  }
}
function expandPreview(expanded){
  document.body.classList.toggle('expanded',expanded)
  const button=$('#full')
  button.title=expanded?'Exit expanded preview':'Expand preview'
  button.setAttribute('aria-label',button.title)
}
$('#full').onclick=()=>expandPreview(!document.body.classList.contains('expanded'))
document.onkeydown=e=>{if(e.key==='Escape'&&!backlog.open){
  if(document.body.classList.contains('gallery'))toggleGallery(false)
  else if(document.body.classList.contains('expanded'))expandPreview(false)
  else if(document.body.classList.contains('reviewing'))review.click()
}}
let timer
function notice(message){
  clearTimeout(timer)
  $('output').textContent=message
  $('output').hidden=false
  timer=setTimeout(()=>$('output').hidden=true,2400)
}
$('#copy').onclick=async()=>{
  const code="import { createModel } from '@jungle/three-assets'\n\nscene.add(createModel('"+id+"', "+JSON.stringify(options,null,2)+"))"
  try{await navigator.clipboard.writeText(code);notice('Code copied')}
  catch{$('pre').textContent=code;$('dialog').showModal()}
}
$('#save').onclick=async()=>{
  const exportModel=createModel(id,options)
  try{
    const {GLTFExporter}=await import('three/addons/exporters/GLTFExporter.js')
    prepareExport(exportModel)
    const data=await new GLTFExporter().parseAsync(exportModel,{binary:true})
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([data],{type:'model/gltf-binary'}))
    link.download=exportModel.name+'.glb'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),30000)
  }catch(error){console.error(error);notice('Could not create the GLB file')}
  finally{disposeModel(exportModel)}
}
