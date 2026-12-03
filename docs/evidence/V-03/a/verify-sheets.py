"""Compare actual sheet thumbnail pixels with the expected film still in every slot."""
import re
from PIL import Image,ImageChops,ImageOps
from finish import ART,EV,OUT,ROOT,dump,read
V5=read(ROOT/'docs/planning/XETOPIA_STORY_V5.json')
scene_ids=[s['sceneId'] for s in V5['scenes']]
assert scene_ids==[f'V{i:02d}' for i in range(25)]
cuts=[c['cutId'] for s in V5['scenes'] for c in s['cuts']]
new=[c for c in cuts if c[:3] not in ('V00','V20','V21')]
old=read(ROOT/'docs/evidence/V-02/review/final-selection.json')['selection']
variants={'V07_C01','V09_C01','V15_C01'}
starts={'V04_C02','V09_C04','V12_C03','V14_C02','V17_C02','V22_C01','V23_C01','V24_C01'}
def representative(c):return c+'-emerald' if c in variants else c
def compare(sh,n,x,y,w,h):
    path=ROOT/old[n]['path'] if n in old else ART/'originals'/(n+'.png')
    with Image.open(path) as frame:
        ref=frame.convert('RGB').resize((w,h),Image.Resampling.LANCZOS)
    if ImageChops.difference(sh.crop((x,y,x+w,y+h)).convert('RGB'),ref).getbbox():
        raise ValueError('Thumbnail differs: '+n)
def grid(filename,names,cols,w,dx,dy,first_y,h):
    with Image.open(OUT/filename) as sheet:
        for i,n in enumerate(names):
            compare(sheet,n,32+i%cols*dx,first_y+i//cols*dy,w,h)
    return len(names)
counts={}
counts['full-arc.png']=grid('full-arc.png',[representative(c) for c in cuts],8,211,218,166,118,132)
counts['colorscript.png']=grid('colorscript.png',[representative(c) for c in new],5,330,344,round(330*5/8)+89,118,round(330*5/8))
groups={'gyaru':set(range(1,6))|{22},'island':set(range(6,10))|{23},'ice':set(range(10,15))|{24},'horror':set(range(15,20))}
for name,seq in groups.items():
    filename=name+'-contact.png';names=[]
    for c in new:
        if int(c[1:3]) not in seq:continue
        if c in starts:names.append(c+'-start')
        names.append(representative(c))
    counts[filename]=grid(filename,names,3,504,518,round(504*5/8)+89,118,315)
with Image.open(OUT/'island-piece.png') as sheet:
    for i,c in enumerate(sorted(variants)):
        for j,suffix in enumerate(['-teal','-emerald']):
            compare(sheet,c+suffix,32+j*626,173+i*347,492,308)
counts['island-piece.png']=6
names=sorted([representative(c) for c in new]+[c+'-start' for c in starts])
compared_x=0
with Image.open(OUT/'x-consistency.png') as sheet:
    assert len(names)==56 and sheet.height==1954
    for i,n in enumerate(names):
        item=read(EV/'frame-checks'/(n+'.json'))['x']
        if item is None:continue
        with Image.open(ART/'originals'/(n+'.png')) as pic:
            a,b,c,d=item['bodyBoundsPx'];pad=round(.11*max(c-a,d-b))
            crop=pic.crop((max(0,a-pad),max(0,b-pad),min(pic.width,c+pad),min(pic.height,d+pad)))
            thumb=ImageOps.contain(crop,(218,158))
        x=32+i%7*234+(226-thumb.width)//2;y=328+i//7*198+(158-thumb.height)//2
        assert not ImageChops.difference(sheet.crop((x,y,x+thumb.width,y+thumb.height)),thumb).getbbox(),n
        compared_x+=1
dump(EV/'sheet-check.json',dict(result='PASS',method='Exact RGB comparisons for each film-frame slot and each visible actor crop. V5 order for full frames; emerald is the representative in all sheets except the explicit colour comparison.',slots=counts,xSheetSlots=len(names),matchedActorCrops=compared_x,fullArcCuts=cuts))
print('PASS:',sum(counts.values()),'individual thumbnail slots match the exact selected source PNG;',counts)
