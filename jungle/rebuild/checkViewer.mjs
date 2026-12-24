import {strict as assert} from 'node:assert'
import {PerspectiveCamera,Vector3} from 'three'
import {framing,cameraPoints} from './viewer.js'
import {shots} from './cameras.js'
import {studies,resolution} from './studies.js'

const bridge={style:{setProperty(){}},toggleAttribute(){}}
const actions={ignition:'wreck-c',tune:'interior',tape:'interior',chart:'interior',fan:'interior',shutters:'interior',radio:'wreck',dish:'station',door:'station',surge:'terraces',stone:'terraces',roots:'cenote',pebble:'cenote',shoal:'cenote',bats:'cenote'}
const buttons=Object.fromEntries(Object.keys(actions).map(id=>['#'+id,{...bridge,id,dataset:{},style:{...bridge.style}}]))
const pins=[]
const nav={dataset:{},append:b=>pins.push(b)}
globalThis.document={
  querySelector:q=>q==='nav'?nav:q==='#load'?bridge:buttons[q]??{},
  createElement:()=>({dataset:{},style:{setProperty(){}},setAttribute(key,value){this[key]=value},toggleAttribute(key,on){this[key]=on},append(child){this.child=child}})
}
const camera=new PerspectiveCamera()
const points=cameraPoints(camera,()=>{})
for(const [w,h,left=0,right=0] of [[320,568],[390,844],[800,800],[1152,720],[1920,1080],[844,390],[568,320],[844,390,47,0],[844,390,0,47],[844,390,47,47]]){
  globalThis.getComputedStyle=()=>({paddingLeft:left+'px',paddingRight:right+'px'})
  points.resize()
  globalThis.innerWidth=w
  globalThis.innerHeight=h
  for(const [index,[,eye,target,fov]] of shots.entries()){
    camera.fov=fov
    camera.position.set(...eye)
    camera.lookAt(...target)
    for(const crop of [undefined,...Object.values(studies).filter(s=>s.frame===index)]){
      framing(camera,crop,w,h)
      points.update(index)
      const visible=pins.filter(b=>!b.hidden)
      const zone=shots[index][4]?.split('-')[0]
      const expected=shots.filter((shot,i)=>{
        const key=shot[4]
        const entry=i===0||key?.endsWith('-a')
        return i!==index && (entry || key?.split('-')[0]===zone)
      })
      assert.deepEqual(visible.map(b=>b.dataset.shot),expected.map(s=>s[4]??shots.indexOf(s)+1))
      for(const [i,shot] of expected.entries()){
        const remote=shot[4]?.split('-')[0]!==zone
        assert.equal(!!visible[i]['data-destination'],remote)
        assert.equal(visible[i]['aria-label'],remote?'Go to '+shot[0]:shot[0])
      }
      const icons=visible.filter(b=>b['data-destination']).map(b=>b.child.innerHTML)
      assert.equal(new Set(icons).size,5)
      assert(icons.every(icon=>icon.includes('<path')&&!icon.includes('undefined')))
      assert.equal(bridge.hidden,zone!==undefined)
      if(!bridge.hidden)visible.push(bridge)
      for(const [id,target] of Object.entries(actions)){
        const button=buttons['#'+id]
        assert.equal(button.hidden,(id==='ignition'?shots[index][4]:zone)!==target)
        if(!button.hidden)visible.push(button)
      }
      const coords=visible.map(b=>{
        const [,x,y]=b.style.transform.match(/^translate3d\((-?\d+)px,(-?\d+)px,0\)$/)
        return [Number(x)+22,Number(y)+22]
      })
      if(zone==='terraces'&&!crop){
        const [x,y]=coords[visible.findIndex(b=>b.dataset.shot==='wreck-a')]
        assert(y<=h*.34,'Wreck should be above the pools')
        if(shots[index][4]!=='terraces-b')assert(Math.abs(x-w/2)<w*.26,'Wreck should lead over the falls')
        points.update(index,true)
        assert(buttons['#surge'].hidden&&buttons['#stone'].hidden)
        assert(visible.some(b=>b.dataset.shot==='wreck-a'&&!b.hidden))
      }
      coords.forEach(([x,y],i)=>{
        assert(x>=left+22 && y>=22 && x<=w-right-22 && y<=h-22)
        for(const [a,b] of coords.slice(i+1))assert(Math.hypot(x-a,y-b)>=44)
      })
      const p=new Vector3(...target).project(camera)
      const {x=0,y=0,size=resolution}=crop??{}
      const k=Math.min(w,h)/size
      assert(Math.abs(p.x*w/2-(resolution/2-x-size/2)*k)<0.001)
      assert(Math.abs(-p.y*h/2-(resolution/2-y-size/2)*k)<0.001)
    }
  }
}
console.log('All views preserve their central projection with separated markers at seven viewport sizes and three landscape inset combinations.')
