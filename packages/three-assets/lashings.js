export const deck = x => 4.65+0.55*(x/6)**2

// Travel up from the bearer, wrap the waist rail and finish with a
// crossed turn around the handrail and a short tucked working end.
export function hanger(x,side,rnd,seat){
  const y=deck(x),path=[]
  const handed=rnd()<0.5?-1:1
  const lean=0.052*(rnd()-0.5)
  function add(dx,h,z){
    path.push([x+handed*dx+lean*h,y+h,side*z])
  }
  add(-0.025,-0.063,0.572)
  add(-0.023,-0.086,0.521)
  add(-0.012,-0.151,0.511)
  add(0.007,-0.189,0.566)
  add(0.024,-0.154,0.629)
  // Fit the return around the actual board end, including camber and skew.
  const end=seat?.end??0.76
  const top=(seat?.top??y)-y
  add(0.008,top-0.098,end-0.021)
  add(0,top-0.083,end+0.009)
  add(0,top-0.041,end+0.011)
  add(0,top-0.004,end+0.01)
  add(0,top+0.012,end-0.004)
  add(0.003,top+0.062,0.71+(end-0.71)*0.46)
  add(-0.006,0.22,0.71+0.009*rnd())
  for(const high of [false,true]){
    const h=high?0.98:0.46
    const radius=high?0.0285:0.0215
    const tilt=0.008*(rnd()-0.5)
    const wrap=(dx,up,out)=>add(dx,h+up*radius+tilt*out,0.71+out*radius)
    wrap(-0.013,-2.05,0.52)
    wrap(-0.015,-0.62,0.95)
    wrap(-0.012,0.42,0.89)
    wrap(-0.008,0.97,0.15)
    wrap(-0.002,0.71,-0.67)
    wrap(0.006,-0.12,-1)
    wrap(0.014,-0.88,-0.55)
    wrap(0.017,-0.96,0.47)
    wrap(0.013,-0.17,1.05)
    if(high){
      wrap(0.016,0.77,0.65)
      wrap(0.021,0.96,-0.33)
      wrap(0.024,0.08,-1.03)
      wrap(0.009,-1.47,-0.58)
      wrap(-0.032,-1.88,0.13)
      wrap(-0.013,-2.35,1.06)
      wrap(0.012,-2.08,0.31)
      wrap(0.019,-2.83,-0.19)
      add(0.022+0.027*rnd(),h-0.108-0.064*rnd(),0.704+0.034*rnd())
    }else{
      wrap(0.006,0.92,1.21)
      wrap(-0.008,2.1,0.28)
      add(-0.002,0.72,0.7+0.022*rnd())
    }
  }
  return path
}

export function postHitch(x,side,h,rnd){
  const dir=Math.sign(x),base=5.2+h
  const r=h>0.5?0.019:0.014
  const radius=0.12-0.016*(base-5.55)/1.68+r
  const turns=h>0.5?2:1
  const slope=0.013+0.011*rnd()
  const phase=0.38*rnd()
  const path=[]
  function add(a,height,lift=0){
    const u=side*radius*Math.cos(a),v=dir*radius*Math.sin(a)
    const bark=1+0.025*Math.sin(Math.atan2(v,u)*7+side*x)+0.014*Math.cos(u*121)
    const d=(radius-r-0.016*height/1.68)*bark+r+lift
    path.push([x+dir*d*Math.sin(a),base+height,side*(0.71+d*Math.cos(a))])
  }
  for(let i=0;i<=turns*22;i++){
    const t=i/22,a=t*2*Math.PI
    add(a,-2.02*r*t+slope*Math.sin(a)+0.006*Math.sin(2*a+phase)*Math.sin(a))
  }
  const low=-2.02*r*turns
  // Climb over the standing turns, tuck below the diagonal and drop a tail.
  const bias=0.18+0.41*rnd()
  add(0.33,low+0.006,0.007)
  add(0.53,low+0.035,2*r)
  add(0.24,0.017,2.25*r)
  add(-0.13,0.034,1.2*r)
  add(-0.36,0.016,0.42*r)
  add(-0.46,low+0.019,2.08*r)
  add(-0.21,low-0.023,1.65*r)
  add(0.07,low-0.011,1.15*r)
  add(bias,low-0.041,0.44*r)
  add(bias+0.16,low-0.081,0.74*r)
  add(bias+0.22,low-0.116-0.087*rnd(),1.28*r)
  return path
}
