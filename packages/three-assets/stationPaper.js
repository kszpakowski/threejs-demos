// Original artwork for 05. UVs are local to each sheet, including the meter faces.
import * as T from 'three'

export function printedPaper(kind){
  if(typeof document==='undefined')return null
  const canvas=document.createElement('canvas')
  const log=kind==='log',panel=kind==='panel'
  const controls=kind==='controls'
  const w=canvas.width=controls?1024:800,h=canvas.height=controls?82:480
  const c=canvas.getContext('2d')
  let seed=68
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647
  function line(color,width,points){
    c.strokeStyle=color
    c.lineWidth=width
    c.beginPath()
    for(const [x,y] of points)c.lineTo(x,y)
    c.stroke()
  }
  function text(label,x,y,size,color='#48372b'){
    c.fillStyle=color
    c.font=(log?'italic bold ':'')+size+'px '+(log?'Georgia':'monospace')
    c.fillText(label,x,y)
  }
  c.fillStyle=panel?'#332f28':'#efd4a0'
  c.fillRect(0,0,w,h)
  if(controls){
    c.fillStyle='#242824'
    c.fillRect(0,0,w,h)
    for(const [i,name] of ['GAIN','PLATE','TUNE','BIAS','LOAD'].entries())
      text(name,53+i*204,58,43,'#ffdea1')
  }else if(log){
    for(let i=0;i<2;i++){
      const x=i*400
      text(i?'Field notes':'Radio log',x+38,58,32)
      const cx=x+(i?384:101),cy=i?428:12
      const stain=c.createRadialGradient(cx,cy,12,cx,cy,111)
      stain.addColorStop(0,'#99551d22')
      stain.addColorStop(.64,'#89441542')
      stain.addColorStop(.69,'#78361065')
      stain.addColorStop(.76,'#87461300')
      c.fillStyle=stain
      c.fillRect(x,0,400,h)
      for(let j=0;j<10;j++){
        const y=95+38*j
        line('#93724b',2,[[x+22,y],[x+378,y]])
        text(i?['Weak signal at dawn','Rain above the falls','Check antenna at noon','North fork flooded','Last contact 18.40'][j]||'':(11+j)+' NOV      14.2'+j+'      '+(15+j%6)+':25',x+33+5*Math.sin(j*1.8),y-6,26,'#30241d')
      }
    }
    line('#7d5d40',5,[[400,0],[400,h]])
  }else if(panel){
    for(const [label,x,y] of [['RF GAIN',91,211],['AF GAIN',229,211],['ANT',104,342],['NB',254,342],['TUNING',497,452],['POWER',680,155],['BAND',686,342],['RX  74',689,53],['SQUELCH',673,211]]){
      text(label,x,y,15,'#f9deb4')
    }
    for(let i=0;i<80;i++){
      const a=i/79*4.82-3.98
      const x=Math.cos(a),y=Math.sin(a),r=i%5?123:131
      line('#d3bd96',1.8,[[529+115*x,310+115*y],[529+r*x,310+r*y]])
    }
  }else{
    for(let i=0;i<=40;i++){
      const x=40+i*18,y=165+.00074*(x-400)**2
      line('#392d1d',4,[[x,y],[x+(x-400)*.06,y-(i%5?21:48)]])
      if(i%5===0)text(String(kind==='MHz'?140+i/5:i/5),x-30,y-64,34)
    }
    text(kind,295,390,64)
    if(['kV','mA','RF'].includes(kind))line('#9c4023',9,[[578,124],[642,140],[731,176]])
  }
  for(let i=0;i<12500;i++){
    c.fillStyle=i%2?'#462a1460':'#fff4c338'
    c.fillRect(w*rnd(),h*rnd(),1+rnd()*2,1+rnd()*2)
  }
  if(!panel){
    const shadow=c.createLinearGradient(0,0,w,0)
    for(const [x,a] of (log?[[0,.1],[.3,.01],[.49,.18],[.5,.39],[.57,.01],[1,.09]]:[[0,.32],[.065,.03],[.84,.01],[1,.3]]))
      shadow.addColorStop(x,'rgba(61,32,12,'+a+')')
    c.fillStyle=shadow
    c.fillRect(0,0,w,h)
  }
  const texture=new T.CanvasTexture(canvas)
  texture.colorSpace=T.SRGBColorSpace
  texture.anisotropy=4
  return texture
}
