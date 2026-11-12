"""Read local rendered PNG pixels; no generation, edits, or network."""
import json,sys,math
from pathlib import Path
from PIL import Image,ImageChops,ImageStat

directory=Path(sys.argv[1]).resolve()
rows=json.loads((directory/'stills.json').read_text(encoding='utf-8'))
checks=[]
def get(style,moment,local=121):
    row=next(r for r in rows if r['style']==style and r['moment']==moment and r['local']==local)
    return Image.open(directory/row['file']).convert('RGB')
def blue(im):
    pixels=list(im.crop((0,0,960,468)).resize((240,117),Image.Resampling.BOX).getdata())
    return sum(b>r+25 and b>g+8 and b>65 for r,g,b in pixels)/len(pixels)

blue_rows=[]
for style in 'FGHIJKLM':
    earlier=[blue(get(style,m)) for m in range(3)]
    peak=blue(get(style,3))
    blue_rows.append({'style':style,'before':earlier,'peak':peak})
checks.append({'id':'pixel-blue-ownership-and-M4-contrast','pass':all(max(r['before'])<.001 and r['peak']>.005 for r in blue_rows),'samples':blue_rows,'method':'Rendered artwork region y<468; blue means B>R+25 and B>G+8 and B>65. M1-M3 <0.1%, M4 >0.5%. This verifies visible blue presence, not artistic approval.'})

pixel_rows=[]
for r in rows:
    if r['style']!='K':continue
    im=Image.open(directory/r['file']).convert('RGB').crop((0,0,960,468))
    reconstructed=im.resize((240,117),Image.Resampling.NEAREST).resize(im.size,Image.Resampling.NEAREST)
    palette=im.getcolors(1000000)
    pixel_rows.append({'frame':r['frame'],'colors':len(palette),'exact4x':ImageChops.difference(im,reconstructed).getbbox() is None})
checks.append({'id':'K-exact-4x-pixels-and-16-colors','pass':all(r['exact4x'] and r['colors']<=16 for r in pixel_rows),'samples':pixel_rows,'method':'Lossless rendered PNG artwork, excluding high-resolution StoryText. Native canvas evidence separately checks all 240x150 pixels.'})

pairs=[]
for i,a in enumerate('FGHIJKLM'):
    for b in 'FGHIJKLM'[i+1:]:
        x=get(a,0).crop((0,0,960,468)).resize((120,59))
        y=get(b,0).crop((0,0,960,468)).resize((120,59))
        rms=math.sqrt(sum(v*v for v in ImageStat.Stat(ImageChops.difference(x,y)).rms)/3)
        pairs.append({'a':a,'b':b,'rgbRms':rms})
checks.append({'id':'distinct-rendered-material-frames','pass':all(p['rgbRms']>12 for p in pairs),'pairs':pairs,'method':'28 pairwise M1 artwork RGB RMS >12/255. A duplication guard; visual inspection assesses whether techniques differ.'})

sizes={name:list(Image.open(directory/name).size) for name in ['compare_all.png','compare_M4.png']}
checks.append({'id':'sheet-dimensions','pass':sizes=={'compare_all.png':[2400,2832],'compare_M4.png':[1920,2616]},'sizes':sizes})
print(json.dumps({'checks':checks},ensure_ascii=True))
