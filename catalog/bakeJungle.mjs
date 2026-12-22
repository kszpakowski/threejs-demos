// Keep the synchronous package self-contained, including non-browser clients.
import {execFileSync} from 'node:child_process'
import {writeFileSync} from 'node:fs'

const tiles=[]
function bake(name,file,filter,format='gray'){
  const pixels=execFileSync('ffmpeg',['-v','error','-i','jungle/rebuild/'+file,
    '-vf',filter+',vflip','-pix_fmt',format,'-f','rawvideo','-'],{maxBuffer:2**21})
  tiles.push('export const '+name+"=Uint8Array.from(atob('"+pixels.toString('base64')+"'),c=>c.charCodeAt(0))")
}
for(const name of ['wood','hemp','calcite'])bake(name,'assets/'+name+'.png','scale=256:256')
bake('station','assets/station-finishes.jpg','scale=512:512','rgb24')
bake('chart','../reference/study/extensions/05-wnetrze-a.png','crop=496:292:273:262,scale=340:200','rgb24')
writeFileSync('packages/three-assets/jungleTiles.js',tiles.join('\n')+'\n')
