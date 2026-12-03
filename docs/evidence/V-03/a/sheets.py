"""Build the eight review sheets from the delivered PNGs and V5 dialogue."""
from pathlib import Path
from functools import lru_cache
import math
import re
from PIL import Image, ImageDraw, ImageFont, ImageOps
from finish import ROOT, ART, EV, OUT, read, title_world

BG='#17141c'; CARD='#26222b'; TEXT='#faf5ec'; MUTED='#c1b8bf'; ACC='#ecc68e'
FONT=Path('C:/Windows/Fonts')
SPLIT={'V07_C01','V09_C01','V15_C01'}
START={'V04_C02','V09_C04','V12_C03','V14_C02','V17_C02','V22_C01','V23_C01','V24_C01'}
PLAN=read(EV/'cut-plan.json')
PALETTE={p[0]:p for p in PLAN['palette']}
TARGET={c['id']:c for c in PLAN['scenes']}
STORY=read(ROOT/'docs/planning/XETOPIA_STORY_V5.json')
ALL={c['cutId']:c for s in STORY['scenes'] for c in s['cuts']}
SELECTION={k:ROOT/v['path'] for k,v in read(ROOT/'docs/evidence/V-02/review/final-selection.json')['selection'].items() if re.fullmatch(r'V\d\d_C\d\d',k)}
MAPS={'gyaru':'갸루 거리','island':'무인도 유적','ice':'흰빛 얼음성','horror':'공포 성당'}

@lru_cache(maxsize=36)
def font(size,bold=False):
    return ImageFont.truetype(str(FONT/('malgunbd.ttf' if bold else 'malgun.ttf')),size)

def put(d,xy,text,size,color=TEXT,bold=False):
    d.text(xy,text,font=font(size,bold),fill=color,anchor='lt')

def fit_text(d,text,w,size):
    letters=''
    for ch in text:
        if d.textlength(letters+ch+'…',font=font(size))>w: return letters.rstrip()+'…'
        letters+=ch
    return letters

def main_name(c):
    return c+'-emerald' if c in SPLIT else c

def locate(n):
    return SELECTION[n] if n in SELECTION else ART/'originals'/(n+'.png')

def draw_film(sheet,n,box):
    with Image.open(locate(n)) as raw:
        sheet.paste(raw.convert('RGB').resize((box[2],box[3]),Image.Resampling.LANCZOS),box[:2])

def header(title,sub,w,h):
    im=Image.new('RGB',(w,h),BG);d=ImageDraw.Draw(im)
    put(d,(32,25),title,35,bold=True);put(d,(34,77),sub,18,MUTED)
    return im,d

def swatches(d,x,y,w,cut):
    row=PALETTE[cut]
    final=row[3]
    extra=(['#F08DB8','#4C8DF0','#9BD26A','#221D2A'] if cut=='V17_C02' else
           ['#28894A'] if cut in SPLIT else [final])
    cs=row[1:3]+extra
    for i,col in enumerate(cs):
        d.rectangle((x+round(i*w/len(cs)),y,x+round((i+1)*w/len(cs))-1,y+7),fill=col)

def panel(sheet,d,x,y,w,name,swatch=False):
    cut=name.split('-')[0];h=round(w*5/8)
    d.rectangle((x,y,x+w-1,y+h+76),fill=CARD)
    draw_film(sheet,name,(x,y,w,h))
    labels=[cut,('%g초'%ALL[cut]['durationSec'])]
    if name.endswith('start'):labels.append('시작')
    if cut in SPLIT:labels.append('조각색 미정')
    put(d,(x+9,y+h+9),'  ·  '.join(labels),17,ACC,True)
    line=ALL[cut]['lines'][0]['text']
    put(d,(x+9,y+h+37),fit_text(d,line,w-18,16),16)
    if swatch:swatches(d,x,y+h+69,w,cut)

def grid(filename,title,sub,names,columns,w,swatch=False):
    gap=14; margin=32; step=round(w*5/8)+89
    im,d=header(title,sub,2*margin+columns*w+(columns-1)*gap,126+math.ceil(len(names)/columns)*step+20)
    for i,n in enumerate(names):
        panel(im,d,margin+i%columns*(w+gap),118+i//columns*step,w,n,swatch)
    im.save(OUT/filename)

def make():
    OUT.mkdir(parents=True,exist_ok=True)
    keys=list(TARGET)
    grid('colorscript.png','22편의 색 대본','48컷  ·  V5 시간순  ·  색 띠는 바탕, 그늘, 빛 순서', [main_name(c) for c in keys],5,330,True)
    for world,title in MAPS.items():
        names=[]
        for cut in keys:
            if title_world(cut)!=world: continue
            if cut in START:names.append(cut+'-start')
            names.append(main_name(cut))
        grid(world+'-contact.png',title,'정점 원화와 동작 시작 순간  ·  V5 대사 첫 구절',names,3,504,True)
    im,d=header('무인도 분필 조각','조각색 미정  ·  같은 장면에서 분필과 석비에 나타나는 두 색',1290,1225)
    put(d,(34,130),'청록  /  V5 대본색',22,ACC,True)
    put(d,(660,130),'에메랄드  /  색 대본 시트에 사용',22,ACC,True)
    for i,c in enumerate(sorted(SPLIT)):
        y=173+i*347
        for j,suffix in enumerate(['-teal','-emerald']):
            x=32+j*626
            # Preserve the full 16:10 frame; columns leave room for the label.
            draw_film(im,c+suffix,(x,y,492,308))
            put(d,(x,y+315),c+'  ·  조각색 미정',16)
    im.save(OUT/'island-piece.png')
    grid_names=[main_name(c) if c in TARGET else c for c in ALL]
    cols=8;w=211;h=132;gap=7;step=166
    im,d=header('XETOPIA 전체 색 흐름','V00–V24  ·  V-02 최종 원화 30컷과 V-03 원화 48컷  ·  시간순',64+cols*w+(cols-1)*gap,126+math.ceil(len(grid_names)/cols)*step+18)
    for i,n in enumerate(grid_names):
        x=32+i%cols*(w+gap);y=118+i//cols*step;c=n.split('-')[0]
        draw_film(im,n,(x,y,w,h));put(d,(x+3,y+h+6),c+('   조각색 미정' if c in SPLIT else ''),14,ACC if c.startswith(('V00','V20','V21')) else TEXT)
    im.save(OUT/'full-arc.png')
    x_sheet()
    print('8 review sheets |',len(grid_names),'chronological frames in full arc')

def x_sheet():
    check={p.stem:read(p) for p in (EV/'frame-checks').glob('*.json')}
    ids=sorted(n for n in check if not n.endswith('-teal'));cols=7;w=226;h=158
    im,d=header('X 모델과 컷별 실루엣','모델 시트의 아홉 모습과 원화의 X  ·  시작 컷 포함  ·  무인도 조각은 에메랄드 기준',64+cols*(w+8),350+math.ceil(len(ids)/cols)*(h+40)+20)
    with Image.open(ROOT/'video/public/art/film-v5/V02D/model-sheet.png') as model:
        for i,title in enumerate(['정면','사선','옆','뒤','기쁨','지침','노년','상실','꿈']):
            cell=model.crop(tuple(round(v) for v in (model.width*(i%3)/3,model.height*(i//3)/3,model.width*(i%3+1)/3,model.height*(i//3+1)/3)))
            cell=ImageOps.contain(cell,(166,135));x=32+i*182;im.paste(cell,(x,121));put(d,(x,268),title,16,MUTED)
    for i,n in enumerate(ids):
        item=check[n];x=32+i%cols*(w+8);y=328+i//cols*(h+40)
        d.rectangle((x,y,x+w-1,y+h+28),fill=CARD)
        if item['x']:
            with Image.open(locate(n)) as pic:
                a,b,c,e=item['x']['bodyBoundsPx'];p=round(max(c-a,e-b)*.11)
                crop=pic.crop((max(0,a-p),max(0,b-p),min(pic.width,c+p),min(pic.height,e+p)))
                crop=ImageOps.contain(crop,(w-8,h));im.paste(crop,(x+(w-crop.width)//2,y+(h-crop.height)//2))
        else:put(d,(x+60,y+65),'X 미등장',18,MUTED)
        put(d,(x+7,y+h+4),n+('  조각색 미정' if n.split('-')[0] in SPLIT else ''),15,ACC)
    im.save(OUT/'x-consistency.png')

if __name__=='__main__':make()
