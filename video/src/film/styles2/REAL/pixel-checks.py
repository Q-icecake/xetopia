"""Independent checks on rendered PNG pixels, alongside DOM/decoded-video evidence."""
import json
import sys
from pathlib import Path
from PIL import Image, ImageChops, ImageStat

directory = Path(sys.argv[1]).resolve()
rows = json.loads((directory/'stills.json').read_text(encoding='utf-8'))
checks=[]

def still(style,moment):
    row=next(r for r in rows if r['style']==style and r['moment']==moment and r['local']==121)
    return Image.open(directory/row['file']).convert('RGB')

def blue_fraction(im):
    r,g,b=im.crop((0,0,960,470)).split()
    rb=ImageChops.subtract(b,r).point(lambda n:255 if n>18 else 0)
    gb=ImageChops.subtract(b,g).point(lambda n:255 if n>9 else 0)
    bright=b.point(lambda n:255 if n>65 else 0)
    mask=ImageChops.multiply(ImageChops.multiply(rb,gb),bright)
    return mask.histogram()[255]/(960*470)

palette=[]
for i in range(1,9):
    style=f'R{i}'
    before=[blue_fraction(still(style,m)) for m in [0,1,2]]
    after=blue_fraction(still(style,3))
    palette.append({'style':style,'preAI':before,'M4BlueArea':after})
checks.append({'id':'pixels-blue-caused-by-AI','pass':all(max(r['preAI'])<.003 and r['M4BlueArea']>.15 for r in palette),'rows':palette,'threshold':'B-R>18, B-G>9, B>65, artwork y<470; prior <0.3%, M4 >15%'})

im=still('R5',2).crop((158,249,275,365)).convert('L')
hist=im.histogram();total=im.width*im.height
def percentile(q):
    s=0
    for i,n in enumerate(hist):
        s+=n
        if s>=total*q:return i
    return 255
mean=ImageStat.Stat(im).mean[0];spread=percentile(.9)-percentile(.1)
checks.append({'id':'pixels-R5-paper-remains-readable','pass':mean>=18 and spread>=10,'meanLuma':mean,'p90MinusP10':spread,'roi':[158,249,275,365],'limitation':'Local paper visibility diagnostic, not an artistic approval.'})

sizes={'compare_all.png':(2400,2784),'compare_M2.png':(1920,2576),'compare_M4.png':(1920,2576),'compare_vs_draft10.png':(1920,1320)}
actual={f:Image.open(directory/f).size for f in sizes}
checks.append({'id':'comparison-sheet-layout-pixels','pass':all(actual[k]==v for k,v in sizes.items()),'actual':actual,'sampleFrame':121,'referenceTopLeft':'video/out/v00-draft10/B1c.png'})
print(json.dumps({'checks':checks,'pass':all(c['pass'] for c in checks)},ensure_ascii=False))
