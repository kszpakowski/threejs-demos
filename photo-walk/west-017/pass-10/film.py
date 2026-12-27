"""Measure only the print response on matched 800 px diagnostic views."""
from pathlib import Path
from subprocess import check_output
folder=Path(__file__).parent/'diagnostics'
for off in sorted(folder.glob('film-*-off.jpg')):
    def values(file):
        args=['ffmpeg','-v','error','-i',str(file)]
        if file.name.startswith('film-down-'):
            args+=['-vf','crop=196:156:281:297']
        rgb=check_output(args+['-pix_fmt','rgb24','-f','rawvideo','-'])
        return [round(sum(rgb[i::3])*3/len(rgb),2) for i in range(3)]
    before=values(off)
    after=values(off.with_name(off.name.replace('-off','-on')))
    assert before!=after
    print(off.stem[5:-4],before,after)
