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
  beachRock:'Kamień plażowy',pebble:'Otoczak',steps:'Schody z poręczą',web:'Pajęczyna',chair:'Krzesło',toolbox:'Skrzynka narzędziowa',chart:'Mapa rzeki',coil:'Zwój kabla',
  pilotSeat:'Fotel pilota',yoke:'Wolant',panel:'Tablica przyrządów',throttle:'Przepustnica',engine:'Silnik gwiazdowy',wing:'Skrzydło samolotu',
  boulder:'Głaz cenoty',outcrop:'Wychodnia wapienia',pendant:'Naciek jaskiniowy',cenoteRoots:'Korzenie na głazach',
  limestone:'Wapień',stalactite:'Stalaktyt',looseRock:'Luźny kamień',bankTree:'Pień z korzeniami',log:'Powalony pień',cargo:'Skrzynia ładunkowa',
  fish:'Ryba',bat:'Nietoperz',station:'Budynek stacji',door:'Drzwi stacji',chest:'Kufer',dish:'Antena satelitarna',mast:'Maszt',
  desk:'Biurko z krzesłem',transmitter:'Nadajnik',recorder:'Magnetofon',receiver:'Odbiornik',microphone:'Mikrofon',
  lamp:'Lampa biurkowa',journal:'Dziennik',mug:'Kubek',lockers:'Szafki',cot:'Łóżko polowe',sillVines:'Pnącza okienne',
  fan:'Wentylator',wreck:'Wrak samolotu',bridge:'Most wiszący',
  palm:'Palma',fern:'Paproć',broad:'Bananowiec',heart:'Filodendron',ceiba:'Puchowiec',monstera:'Monstera',nest:'Zanokcica',heliconia:'Helikonia',trunk:'Pień drzewa',butterfly:'Motyl',
  shrub:'Krzew podszytu',forest:'Drzewo leśne',vine:'Pnącze zwisające',roots:'Korzenie wiszące',groundRoot:'Korzeń naziemny',
  epiphyte:'Epifit',moss:'Mech',shelf:'Huba',litter:'Ściółka',fallen:'Suchy liść palmy'}
const labels={
  erosion:'Nieregularność',equipment:'Wyposażenie',dew:'Wielkość kropli',variant:'Wariant',looseRoots:'Wolne korzenie',loops:'Liczba zwojów',damaged:'Uszkodzenie',
  aspect:'Wydłużenie w pionie',scale:'Skala',pose:'Faza animacji',shutters:'Otwarcie żaluzji',tail:'Kąt ogona',
  branches:'Liczba gałęzi',blades:'Liście na gałąź',spikes:'Liczba kłosów',width:'Szerokość korony',lean:'Pochylenie',
  sway:'Wygięcie pędu',strands:'Liczba korzeni',tangle:'Splątanie',forks:'Rozgałęzienia',spike:'Wysokość kwiatostanu',
  pads:'Liczba poduszek',fuzz:'Włochatość',tiers:'Liczba owocników',fan:'Rozpiętość',crinkle:'Pofałdowanie',wear:'Uszkodzenia',dry:'Uszkodzenia suchych liści',
  coconuts:'Liczba kokosów',fibres:'Włókna pnia',droop:'Zwis listków',
  fiddleheads:'Zwinięte liście',curl:'Liczba zwojów',bunches:'Liczba kiści',hands:'Piętra w kiści',ripeness:'Dojrzałość',
  internode:'Odstęp węzłów',rootlets:'Korzenie w wiązce',crown:'Zasięg korony',buttress:'Zasięg przypór',
  windows:'Wielkość okien',aerial:'Korzenie powietrzne',ripple:'Falowanie brzegów',cup:'Wznios rozety',
  blooms:'Liczba kwiatów',arch:'Łuk kwiatostanu',flutes:'Liczba przypór',scallop:'Falowanie skrzydeł',spots:'Jasność plamek',
  flowers:'Liczba podsadek',height:'Wysokość pnia',length:'Długość liści',count:'Liczba liści',spread:'Rozłożystość',bend:'Wygięcie pnia',span:'Rozpiętość skrzydeł',angle:'Kąt skrzydeł',radius:'Promień pnia'}
const taxa={...Object.fromEntries(Object.entries(models).map(([id,m])=>[id,m.category])),
  shrub:'Podszyt',forest:'Drzewa',vine:'Pnącza',roots:'Korzenie powietrzne',groundRoot:'Runo leśne',epiphyte:'Bromeliowate',
  moss:'Mszaki',shelf:'Grzyby nadrzewne',litter:'Runo leśne',fallen:'Ściółka',palm:'Euterpe precatoria',fern:'Nephrolepis biserrata',broad:'Musa acuminata',heart:'Philodendron hederaceum',ceiba:'Ceiba pentandra',monstera:'Monstera deliciosa',nest:'Asplenium nidus',heliconia:'Heliconia rostrata',trunk:'Ceiba pentandra'}
let id,options
const buttons=new Map()
for(const key of Object.keys(models)){
  const button=document.createElement('button')
  button.innerHTML='<img alt="" src="'+viewer.thumbnail(key)+'">'+names[key]
  button.onclick=()=>select(key)
  buttons.set(key,button)
  $('nav').append(button)
}
viewer.init()
function filter(){
  let count=0
  for(const [key,button] of buttons){
    const visible=(names[key]+' '+(key==='palm'?'Euterpe precatoria Cocos nucifera kokosowa':taxa[key]||'')).toLowerCase().includes($('input').value.trim().toLowerCase())
    button.style.display=visible?'':'none'
    if(visible)count++
  }
  $('#total').textContent=count
  $('#empty').hidden=count>0
}
$('input').oninput=filter
filter()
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
  for(const key of ['triangles','vertices'])$('#'+key).textContent=stats[key].toLocaleString('pl-PL')
  $('#size').textContent=stats.height.toFixed(2).replace('.',',')+' m'
}
function select(key,preset={}){
  id=key
  const {params,colors}=models[id]
  options=modelPreset(key,preset).options
  $('#seed').value=options.seed
  for(const [k,b] of buttons)b.setAttribute('aria-pressed',k===id)
  $('h1').textContent=names[id]
  $('#category').textContent=id==='butterfly'?'Zwierzęta':taxa[id]
  $('#params').replaceChildren()
  for(const [name,[value,min,max,step]] of Object.entries(params)){
    const label=document.createElement('label')
    const specific={pebble:{radius:'Promień'},steps:{count:"Liczba stopni"},ceiba:{count:'Liczba konarów'},fallen:{curl:'Podwinięcie'},shrub:{height:'Wysokość pędu'},
      vine:{length:'Długość pędu'},groundRoot:{arch:'Wypiętrzenie',length:'Długość korzenia'},roots:{length:'Długość korzeni'}}
    label.innerHTML=(specific[id]?.[name]??labels[name])+'<b></b><input type="range">'
    const input=label.querySelector('input')
    Object.assign(input,{min,max,step,value:options[name]})
    input.dataset.key=name
    function read(){
      const n=options[name]=input.valueAsNumber
      const suffix=['angle','tail'].includes(name)?'°':['pose','shutters'].includes(name)?'%':['aspect','scale'].includes(name)?'×':
        ['height','length','radius','span','internode','lean'].includes(name)||name==='bend'&&id==='palm'?' m':
        ['spread','droop','windows','crown','ripple','cup','buttress','scallop'].includes(name)?'×':''
      label.querySelector('b').textContent=name==='equipment'?['Brak','Elewacja','Całość'][n]:
        name==='damaged'?['Nie','Tak'][n]:n.toLocaleString('pl-PL')+suffix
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
    b.setAttribute('aria-label','Kolor '+color)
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
  if(![generatorVersion,'0.6.0','0.5.0','0.4.0'].includes(preset.version)||!/^#[0-9a-f]{6}$/i.test(preset.options.color))throw Error('Preset')
  return modelPreset(preset.id,preset.options)
}
for(const version of ['0.6.0','0.5.0','0.4.0'])try{
  const prior=JSON.parse(localStorage.getItem('jungle-presets-'+version)||'[]')
  for(const entry of prior){
    const hash=encodeURIComponent(JSON.stringify(decode(entry)))
    if(!saved.includes(hash))saved.push(hash)
  }
}catch{}
function list(){
  const select=$('#versions')
  select.replaceChildren(new Option('Zapisane warianty',''))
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
    notice('Zapisano w tej przeglądarce')
  }catch{notice('Brak miejsca. Skopiuj adres wariantu.')}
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
$('#full').onclick=()=>document.body.classList.toggle('expanded')
document.onkeydown=e=>{if(e.key==='Escape')document.body.classList.remove('expanded')}
let timer
function notice(message){
  clearTimeout(timer)
  $('output').textContent=message
  $('output').hidden=false
  timer=setTimeout(()=>$('output').hidden=true,2400)
}
$('#copy').onclick=async()=>{
  const code="import { createModel } from '@jungle/three-assets'\n\nscene.add(createModel('"+id+"', "+JSON.stringify(options,null,2)+"))"
  try{await navigator.clipboard.writeText(code);notice('Skopiowano kod')}
  catch{$('pre').textContent=code;$('dialog').showModal()}
}
$('#save').onclick=async()=>{
  const exportModel=createModel(id,options)
  try{
    const {GLTFExporter}=await import('three/addons/exporters/GLTFExporter.js')
    const data=await new GLTFExporter().parseAsync(exportModel,{binary:true})
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([data],{type:'model/gltf-binary'}))
    link.download=exportModel.name+'.glb'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),30000)
  }catch(error){console.error(error);notice('Nie udało się utworzyć pliku GLB')}
  finally{disposeModel(exportModel)}
}
