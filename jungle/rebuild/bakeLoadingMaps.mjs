// Run from the repository root with FFmpeg and cwebp after library updates.
import {execFileSync} from 'node:child_process'
import {wingMaterial} from '@jungle/three-assets/butterfly'
import {maps} from '@jungle/three-assets/maps'

function bake(name,{image:{data,width,height}},size){
  const png=execFileSync('ffmpeg',['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba',
    '-s',width+'x'+height,'-i','pipe:0','-vf','scale='+size+':'+size,
    '-frames:v','1','-c:v','png','-f','image2pipe','pipe:1'],{input:data})
  execFileSync('cwebp',['-quiet','-q','84','-o','jungle/rebuild/assets/'+name+'.webp','--','-'],{input:png})
}
bake('loading-morpho',wingMaterial(0x10baff).map,384)
bake('loading-monstera',maps('monstera').map,320)
