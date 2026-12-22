// A small 2D worker keeps the stem, leaf hinges and number on one clock
// while the main thread builds geometry and the WebGL worker draws the forest.
const tips=[[6,1,.65],[12,-1,.91],[18,1,1],[20,-1,.55],[29,1,.77],[36,-1,1],
  [43,1,1.14],[46,-1,.7],[54,1,.64],[60,-1,.96],[68,1,.88],[70,-1,.62],
  [79,1,1.07],[86,-1,.89],[92,1,.78],[95,-1,.62]]
const {sin,cos,exp,min,max}=Math
const y=x=>4*sin(x*.044)+2*sin(x*.093)
const stem=new Path2D()
for(let x=0;x<=400;x+=2)stem.lineTo(x,y(x))
const blade=new Path2D('M-6 -6C-18 -4 -21 -16 -29 -20C-18 -20 -6 -21 -6 -6Z')
const shade=new Path2D('M-6 -6Q-15 -15 -29 -20C-21 -16 -18 -4 -6 -6Z')
const veins=new Path2D('M-6 -6Q-14 -14 -24 -18M-13 -12L-14 -16M-14 -12L-19 -12')
const stalk=new Path2D('M0 0Q-5 -2 -8 -9')
const born=[]
let ctx,width,height,scale,still,frame,previous
let value=0,speed=0,completed=0,limit=5

function stroke(path,color,weight){
  ctx.strokeStyle=color
  ctx.lineWidth=weight
  ctx.stroke(path)
}

function leaf(i,time){
  const [at,side,size]=tips[i]
  if(value<at)return
  born[i]??=time
  const age=still?2:time-born[i]
  // Open the petiole first. The blade unfolds across its midrib and
  // settles with a small overshoot before joining the surrounding breeze.
  const length=1-exp(-8*age)
  const open=1-exp(-7*age)*cos(9*age)
  ctx.save()
  ctx.translate(at*4,y(at*4))
  ctx.scale(size*length,side*size*open)
  ctx.rotate((i%3-1)*.21-.56*(1-open)+.07*sin(2.6*time-i))
  stroke(stalk,'#bada61',1.7)
  const color=ctx.createLinearGradient(-24,-20,-7,-4)
  color.addColorStop(0,'#fff0a1')
  color.addColorStop(.52,i%3?'#bfde69':'#a7d96c')
  color.addColorStop(1,'#699944')
  ctx.fillStyle=color
  ctx.fill(blade)
  ctx.fillStyle='#44753680'
  ctx.fill(shade)
  stroke(veins,'#f3f5a1',.8)
  ctx.restore()
}

function dot(x,y,r,color){
  ctx.fillStyle=color
  ctx.beginPath()
  ctx.arc(x,y,r,0,2*Math.PI)
  ctx.fill()
}

function firefly(x,t){
  const r=18+3*sin(4*t)
  const glow=ctx.createRadialGradient(x,y(x),0,x,y(x),r)
  glow.addColorStop(0,'#fff5a4')
  glow.addColorStop(.26,'#ffce46b3')
  glow.addColorStop(1,'#f8a52300')
  dot(x,y(x),r,glow)
  dot(x,y(x),3.7,'#ffffcd')
  if(still)return
  for(let i=0;i<6;i++){
    const u=(t*.9+i/6)%1
    const px=x-u*(10+min(speed,18))
    if(px<0)continue
    ctx.globalAlpha=1-u
    dot(px,y(px)+u*11*sin(13*u+i*5),1.4-u,'#ffe990')
  }
  ctx.globalAlpha=1
}

function draw(time){
  ctx.clearRect(0,0,width+40,height+24)
  ctx.save()
  ctx.translate(20,height/2)
  ctx.scale(width/400,height/64)
  ctx.lineCap='round'
  stroke(stem,'#051e18',6)
  stroke(stem,'#a6bd92a8',2.5)
  const x=value*4
  ctx.save()
  ctx.beginPath()
  ctx.rect(-3,-16,x+3,32)
  ctx.clip()
  const color=ctx.createLinearGradient(0,0,max(x,1),0)
  color.addColorStop(0,'#87bd58')
  color.addColorStop(.78,'#d8e977')
  color.addColorStop(1,'#ffe394')
  stroke(stem,color,4)
  ctx.restore()
  for(let i=0;i<tips.length;i++)leaf(i,time)
  firefly(x,time)
  ctx.restore()
  ctx.textAlign='right'
  ctx.fillStyle='#ffe28d'
  ctx.font='bold 16px monospace'
  ctx.fillText(Math.floor(value)+'%',width+20,height+14)
}

function animate(now){
  if(now-previous>=15)tick(now)
  else frame=requestAnimationFrame(animate)
}

function tick(now){
  const dt=min(.05,max(0,(now-previous)/1000))
  previous=now
  if(still||completed===100){
    value=completed
    speed=0
  }else{
    // Preserve velocity across updates. Approach the next checkpoint
    // without crossing it, even if a single phase takes unusually long.
    const desired=min(30,1.8*max(0,limit-value)+3*max(0,completed-value))
    speed+=(desired-speed)*(1-exp(-9*dt))
    value=min(limit-.001,value+speed*dt)
  }
  draw(still?0:now/1000)
  if(!still&&completed<100)frame=requestAnimationFrame(animate)
}

self.onmessage=({data})=>{
  if(data.canvas)ctx=data.canvas.getContext('2d')
  if(data.width){
    width=data.width
    height=data.height
    scale=data.scale
    still=data.still
    ctx.canvas.width=Math.ceil((width+40)*scale)
    ctx.canvas.height=Math.ceil((height+24)*scale)
    ctx.setTransform(scale,0,0,scale,0,0)
  }
  if(data.completed!==undefined){
    completed=data.completed
    limit=data.limit
  }
  cancelAnimationFrame(frame)
  previous??=performance.now()
  tick(performance.now())
  if(data.canvas)self.postMessage('ready')
}
