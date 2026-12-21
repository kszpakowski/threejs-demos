import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {timberRelief} from './timberMaps.js'

const asset=name=>fileURLToPath(new URL('./assets/'+name+'.png',import.meta.url))
const run=args=>execFileSync('ffmpeg',['-v','error',...args],{maxBuffer:8<<20})
for(const [i,name] of ['trail','hemp','gravel','blade','wood','bark'].entries()){
  const n=i<4?512:768
  const filter=i<4?`scale=1536:1536,crop=744:744:${12+768*(i%2)}:${12+768*Math.floor(i/2)},scale=512:512`:'scale=768:768'
  const rgba=run(['-i',asset(i<4?'surfaces':name),'-vf',filter,'-pix_fmt','rgba','-f','rawvideo','-'])
  const {normals,surface}=timberRelief(rgba,n,name==='bark')
  function save(key,bytes,flip){
    execFileSync('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',n+'x'+n,'-i','-',...(flip?['-vf','vflip']:[]),'-frames:v','1',asset(key)],{input:bytes})
  }
  if(i<4){
    // Share a filtered height channel with sRGB color in one texture fetch.
    for(let y=0;y<n;y++)for(let x=0;x<n;x++)rgba[4*(y*n+x)+3]=surface[4*((n-y-1)*n+x)+2]
    save(name,rgba,false)
  }else{
    save(name+'-normal',normals,true)
    save(name+'-surface',surface,true)
  }
}
