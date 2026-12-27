import subprocess
for p in ['reference/down','pass-9/render-down','pass-10/render-down']:
 from pathlib import Path
 f=Path('photo-walk/west-017/'+p+'.jpg')
 if not f.exists():continue
 data=subprocess.check_output(['ffmpeg','-v','error','-i',str(f),'-vf','crop=250:200:360:380','-pix_fmt','rgb24','-f','rawvideo','-'])
 rgb=list(zip(*[data[k::3] for k in range(3)]))
 luma=sorted(.2126*r+.7152*g+.0722*b for r,g,b in rgb)
 print(p,'rgb',*[round(sum(a)/len(a),1) for a in zip(*rgb)],'mean',round(sum(luma)/len(luma),1),'luma percentiles 10 50 90 99',*[round(luma[int(len(luma)*a)],1) for a in [.1,.5,.9,.99]])
 rows=[rgb[i:i+250] for i in range(0,len(rgb),250)]
 def y(c):return .2126*c[0]+.7152*c[1]+.0722*c[2]
 for label,lines in [('horizontal',rows),('vertical',zip(*rows))]:
  detail=[abs(y(a)-2*y(b)+y(c)) for row in lines for a,b,c in zip(row,row[1:],row[2:])]
  print(label,'mean absolute second difference',round(sum(detail)/len(detail),2))
