import {execFileSync} from 'node:child_process'
import {writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {strict as assert} from 'node:assert'

const root=fileURLToPath(new URL('.',import.meta.url))
const comparisons={}
const last=Number(process.argv[2]??6)
assert(Number.isSafeInteger(last)&&last>=3,'Expected the last captured pass number from 3 onward')
for(let pass=3;pass<=last;pass++){
  const readings={}
  for(const [name,clip,x,y,w,h,threshold] of [
    ['lower','falls',532,578,184,114,200],
    ['middle','falls',592,216,122,170,200],
    ['south','shore',310,380,550,78,125]
  ]){
    const path=root+'pass-'+pass+'/walk/'+clip+'.mp4'
    const buf=execFileSync('ffmpeg',['-loglevel','error','-i',path,'-vf',
      'crop='+[w,h,x,y].join(':')+',format=gray','-f','rawvideo','-'],{maxBuffer:12e6})
    assert.equal(buf.length,w*h*120)
    const bright=[]
    let light=0
    for(let i=0;i<120;i++){
      let count=0
      for(const value of buf.subarray(w*h*i,w*h*(i+1))){
        if(value>=threshold)count++
        light+=value
      }
      bright.push(count/(w*h))
    }
    const mean=bright.reduce((a,b)=>a+b)/120
    const sd=Math.sqrt(bright.reduce((a,b)=>a+(b-mean)**2,0)/120)
    readings[name]={clip,x,y,w,h,threshold,meanLuma:light/(120*w*h),brightMean:mean,brightSD:sd}
    console.log(pass,name,'mean luma',(light/(120*w*h)).toFixed(1),'bright area %',(mean*100).toFixed(2),'SD in percentage points',(sd*100).toFixed(2))
  }
  comparisons[pass]=readings
}
writeFileSync(root+'motion-check.json',JSON.stringify(comparisons,null,2))
