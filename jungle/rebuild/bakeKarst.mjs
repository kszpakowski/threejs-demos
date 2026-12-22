// Rebuild the linear material channels from the generated color tile.
// Run with Node and ffmpeg from any directory. No browser readback is needed.
import {execFileSync} from 'node:child_process'
import {writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'

const asset=name=>fileURLToPath(new URL('./assets/'+name,import.meta.url))
const n=1024
const source=execFileSync('ffmpeg',['-v','error','-i',asset('karst.png'),'-vf','scale=1024:1024','-pix_fmt','gray','-f','rawvideo','-'],{maxBuffer:2**21})
const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(v,hi))
const integral=new Float64Array((n+1)*(n+1))
const at=(x,y)=>x+y*(n+1)
for(let y=0;y<n;y++){
  let sum=0
  for(let x=0;x<n;x++){
    sum+=source[x+n*y]/255
    integral[at(x+1,y+1)]=sum+integral[at(x+1,y)]
  }
}
function mean(x,y,r){
  const a=Math.max(0,x-r),b=Math.max(0,y-r),c=Math.min(n,x+r+1),d=Math.min(n,y+r+1)
  return (integral[at(c,d)]-integral[at(a,d)]-integral[at(c,b)]+integral[at(a,b)])/((c-a)*(d-b))
}
// Local contrast suppresses broad differences in mineral pigmentation.
// A dark seam is a relief estimate, not a measured depth.
const relief=new Float32Array(n*n)
const packed=new Uint8Array(4*n*n)
const coarse=[]
for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=x+y*n,wide=mean(x,y,42),plate=mean(x,y,10),grain=mean(x,y,2)
  const pit=clamp(4.8*(plate-grain)+1.4*(wide-plate))
  const grit=Math.abs(source[i]/255-grain)
  relief[i]=clamp(0.5+1.55*(plate-wide)+0.91*(grain-plate)-0.25*pit+0.21*(source[i]/255-grain))
  packed[4*i+2]=255*clamp(0.69+grit+0.19*pit+0.18*(wide-plate))
  packed[4*i+3]=255*(1-0.64*pit)
  if(x%16===8&&y%16===8)coarse.push(Math.round(255*clamp(0.5+2.7*(plate-wide)+1.7*(wide-0.42))))
}
const height=(x,y)=>relief[clamp(x,0,n-1)+n*clamp(y,0,n-1)]
for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=4*(x+y*n)
  // PNG row order runs opposite to the vertical texture coordinate.
  const a=1.86*(height(x-1,y)-height(x+1,y))
  const b=1.86*(height(x,y+1)-height(x,y-1))
  const scale=127/Math.hypot(a,b,1)
  packed[i]=Math.round(128+scale*a)
  packed[i+1]=Math.round(128+scale*b)
}
execFileSync('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1024x1024','-i','-','-frames:v','1',asset('karst-detail.png')],{input:packed})
writeFileSync(new URL('../../packages/three-assets/karst-height.js',import.meta.url),'export default '+JSON.stringify(coarse)+'\n')
