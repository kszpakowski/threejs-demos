// Allocate audio only on an explicit gesture. Each cue owns its scheduled
// sources so restarting a crossing or resetting can cancel future beats.
export function sceneSound(toggle,rain){
  let context,output,noise,weather,playing=false
  const cues=new Map()

  function stop(id){
    for(const source of cues.get(id)||[])source.stop()
    cues.delete(id)
  }
  function reset(){
    for(const id of cues.keys())stop(id)
  }
  function sync(){
    if(!context)return
    weather.gain.setTargetAtTime(rain.checked?.19:0,context.currentTime,.25)
    if(playing&&!document.hidden)context.resume().catch(disable)
    else context.suspend().catch(disable)
  }
  function disable(){
    reset()
    context?.close().catch(()=>{})
    context=output=noise=weather=null
    toggle.checked=false
  }
  toggle.disabled=!window.AudioContext
  toggle.onchange=()=>{
    if(!toggle.checked)return disable()
    try{
      context=new AudioContext()
      output=context.createGain()
      output.gain.value=.45
      output.connect(context.createDynamicsCompressor()).connect(context.destination)
      noise=context.createBuffer(1,context.sampleRate*5,context.sampleRate)
      const samples=noise.getChannelData(0)
      for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
      const shower=context.createBufferSource()
      shower.buffer=noise
      shower.loop=true
      weather=context.createGain()
      weather.gain.value=0
      const filter=context.createBiquadFilter()
      filter.frequency.value=2500
      shower.connect(filter).connect(weather).connect(output)
      shower.start()
      sync()
    }catch{disable()}
  }
  rain.addEventListener('change',sync)
  document.addEventListener('visibilitychange',sync)

  function play(id){
    if(!context)return
    stop(id)
    const sources=new Set()
    cues.set(id,sources)
    const now=context.currentTime
    function voice(source,delay,length,level,attack){
      const start=now+delay
      const envelope=context.createGain()
      const gain=envelope.gain
      gain.setValueAtTime(0,start)
      gain.linearRampToValueAtTime(level,start+attack)
      gain.exponentialRampToValueAtTime(.0001,start+length)
      envelope.connect(output)
      sources.add(source)
      source.onended=()=>sources.delete(source)
      source.start(start)
      source.stop(start+length)
      return envelope
    }
    function tone(at,duration,hz,end,volume,attack=.005){
      const osc=context.createOscillator()
      osc.frequency.setValueAtTime(hz,now+at)
      osc.frequency.exponentialRampToValueAtTime(end,now+at+duration)
      osc.connect(voice(osc,at,duration,volume,attack))
    }
    function rush(at,duration,hz,volume,attack=.01){
      const src=context.createBufferSource()
      src.buffer=noise
      src.loop=true
      src.playbackRate.value=.86+Math.random()*.28
      const band=context.createBiquadFilter()
      band.type='bandpass'
      band.frequency.value=hz
      src.connect(band).connect(voice(src,at,duration,volume,attack))
    }
    function knock(at,hz){
      rush(at,.13,1900,.42,.002)
      tone(at,.32,hz,hz*.57,.32)
      tone(at,.17,hz*2.7,hz*2.4,.09)
    }
    function splash(at,size){
      rush(at,1.8*size,780,.65,.055)
      rush(at+.05,1.2*size,4200,.29,.12)
      for(let i=0;i<12;i++){
        const hz=(390+Math.random()*800)/size
        tone(at+Math.random()*.68*size,.11,hz,hz*1.65,.055)
      }
    }
    switch(id){
      case 'load':
        for(let i=0;i<18;i++){
          const step=(i+.5)*8.6/18
          knock(step,135+Math.random()*35)
          rush(step+.04,.46,480,.18)
        }
        break
      case 'stone':
        rush(0,1.15,320,.64,.4)
        knock(.68,130)
        splash(1.16,1.5)
        break
      case 'pebble':
        rush(0,.62,1600,.14,.1)
        tone(.99,.22,285,790,.22)
        splash(.99,.65)
        break
      case 'surge':
        for(let i=0;i<6;i++)rush(i*1.8,5,350+i*190,.54,1.25)
        break
      case 'shoal':
        for(let i=0;i<6;i++)rush(i*.13,.55,2100+Math.random()*1900,.29,.055)
        break
      case 'roots':
        for(let i=0;i<9;i++)rush(i*.32,.75,3200,.34/(1+i*.25),.09)
        break
      case 'bats':
        for(let i=0;i<27;i++){
          rush(i*.13,.26,950,.26,.045)
          if(i%5===0)tone(i*.13,.105,5700,2900,.034)
        }
        break
      case 'door':
        knock(0,310)
        tone(.12,2,320,535,.065,.63)
        rush(.12,2,740,.2,.6)
        tone(3.15,.7,530,250,.07,.29)
        knock(3.85,109)
        knock(3.96,320)
        break
      case 'shutters':
        for(const at of [0,2.5]){
          rush(at,2.4,610,.36,.78)
          for(let i=1;i<=6;i++)knock(at+i*.38,360+i*19)
        }
        break
      case 'dish':
        for(const at of [0,3.5]){
          tone(at,3.5,91,178,.09,1.5)
          rush(at,3.5,460,.31,1.45)
        }
        break
      case 'fan':
        for(let i=0;i<9;i++)rush(2.5+Math.asin((i-4)/4)*1.5,.62,290,.39,.11)
        break
      case 'chart':
        rush(0,1.25,3400,.24,.25)
        rush(2.6,1.9,2200,.2,.43)
        break
      case 'radio':
        for(let i=0;i<10;i++){
          const at=i*2*Math.PI/11
          rush(at,.07,3100,.23)
          tone(at,.29,120,120,.085,.025)
        }
        break
      case 'tune':
        for(let i=0;i<5;i++){
          rush(i,1.1,2200,.21,.23)
          tone(i+.1,.82,450+i*170,1250-i*180,.048,.12)
        }
        break
      case 'tape':
        knock(0,430)
        rush(.08,4.8,3600,.09,1.9)
        for(const at of [.4,.64,.88,1.6,2.1,2.6,3.4,3.64,3.88])
          tone(at,at>=1.6&&at<=2.6?.46:.18,680,677,.066,.025)
        knock(4.84,340)
        break
    }
  }
  return {play,reset,playback(on){playing=on;sync()}}
}
