from pathlib import Path
import subprocess
for angle in ['east','down','ne','west','south','up']:
 for file in ['reference/'+angle]+[p.name+'/render-'+angle for p in sorted(Path('photo-walk/station-002').glob('pass-*')) if p.is_dir()]:
  path=Path('photo-walk/station-002/'+file+'.jpg')
  if not path.exists():continue
  data=subprocess.check_output(['ffmpeg','-v','error','-i',str(path),'-vf','scale=256:256','-pix_fmt','rgb24','-f','rawvideo','-'])
  colors=[data[i::3] for i in range(3)]
  luma=sorted(.2126*r+.7152*g+.0722*b for r,g,b in zip(*colors))
  print(file,'RGB',*[round(sum(a)/len(a)) for a in colors],'Y',round(sum(luma)/len(luma)), 'P90',round(luma[58982]))
