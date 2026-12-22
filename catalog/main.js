import {groups,needsWork,tier} from './quality.js'
import {prepareExport} from './export.js'
import {modelPreset,generatorVersion,models,createModel,disposeModel} from '@jungle/three-assets'
import * as viewer from './viewer.js'
const $=s=>document.querySelector(s)
const icons={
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
  beachRock:'Beach rock',pebble:'Pebble',steps:'Steps with handrail',web:'Spider web',chair:'Chair',toolbox:'Toolbox',chart:'River map',coil:'Cable coil',
  pilotSeat:'Pilot seat',yoke:'Control yoke',panel:'Instrument panel',throttle:'Throttle',engine:'Radial engine',wing:'Aircraft wing',
  boulder:'Cenote boulder',outcrop:'Limestone outcrop',pendant:'Cave pendant',cenoteRoots:'Roots on boulders',
  limestone:'Limestone',stalactite:'Stalactite',looseRock:'Loose rock',bankTree:'Rooted trunk',log:'Fallen log',cargo:'Cargo crate',
  fish:'Fish',bat:'Bat',station:'Radio station',door:'Station door',chest:'Steamer trunk',dish:'Satellite dish',mast:'Radio mast',
  desk:'Desk and chair',transmitter:'Transmitter',recorder:'Tape recorder',receiver:'Radio receiver',microphone:'Microphone',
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
function mark(button,report){
  const badge=button.querySelector('small')
  badge.textContent=report.score??'—'
  badge.dataset.tier=tier(report)
  badge.title=report.review
    ? 'Default quality '+report.score+'/100 · Photorealism '+report.photo+' · Visual '+report.visual+' · Technical '+report.technical
    : 'Awaiting visual review'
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
    const {url,quality}=viewer.thumbnail(key)
    button.dataset.id=key
    button.innerHTML='<img alt=""><span></span><small></small>'
    button.querySelector('img').src=url
    button.querySelector('span').textContent=names[key]
    mark(button,quality)
    reports.set(key,quality)
    button.onclick=()=>select(key)
    buttons.set(key,button)
    section.querySelector('div').append(button)
  }
}
viewer.init()
function filter(){
  const query=search.value.trim().toLowerCase()
  const flagged=work.getAttribute('aria-pressed')==='true'
  let total=0
  for(const [group,keys] of Object.entries(groups)){
    const section=sections.get(group)
    let count=0
    for(const key of keys){
      const button=buttons.get(key)
      const terms=[names[key],group,taxa[key],key==='palm'?'Cocos nucifera coconut':''].join(' ')
      const visible=(!groupSelect.value||groupSelect.value===group)&&terms.toLowerCase().includes(query)&&
        (!flagged||needsWork(reports.get(key)))
      button.hidden=!visible
      button.style.order=flagged?(reports.get(key).score??-1):''
      if(visible)count++
    }
    section.hidden=!count
    section.querySelector('h3 small').textContent=count
    total+=count
  }
  $('#total').textContent=total
  $('#empty').hidden=total>0
}
search.oninput=groupSelect.onchange=filter
work.onclick=()=>{
  work.setAttribute('aria-pressed',work.getAttribute('aria-pressed')!=='true')
  filter()
}
filter()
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
  for(const key of ['triangles','vertices'])$('#'+key).textContent=stats[key].toLocaleString('en-US')
  $('#size').textContent=stats.height.toFixed(2)+' m'
}
function select(key,preset={}){
  id=key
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
  if(![generatorVersion,'0.12.0','0.11.0','0.10.0','0.9.0','0.8.0','0.7.0','0.6.0','0.5.0','0.4.0'].includes(preset.version)||!/^#[0-9a-f]{6}$/i.test(preset.options.color))throw Error('Preset')
  return modelPreset(preset.id,preset.options)
}
for(const version of ['0.12.0','0.11.0','0.10.0','0.9.0','0.8.0','0.7.0','0.6.0','0.5.0','0.4.0'])try{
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
$('#home').onclick=viewer.home
for(const key of ['wire','grid','rotate']){
  const b=$('#'+key)
  b.onclick=()=>{
    const on=b.getAttribute('aria-pressed')!=='true'
    b.setAttribute('aria-pressed',on)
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
document.onkeydown=e=>{if(e.key==='Escape')expandPreview(false)}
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
