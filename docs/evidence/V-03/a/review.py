"""Make compact visual inspection panels with the real mask contour and subtitle boundary."""
from PIL import Image,ImageDraw,ImageFilter,ImageFont
from finish import EV,ROOT,ART,read,title_world
from sheets import font
import math
import sys
def make(selected=None):
    folder=EV/'frame-checks'
    for world in ['gyaru','island','ice','horror']:
        ids=[p.stem for p in sorted(folder.glob('*.json')) if title_world(p.stem)==world and (not selected or p.stem in selected)]
        if not ids: continue
        w,h=400,250;cols=3
        page=Image.new('RGB',(w*cols,(h+28)*math.ceil(len(ids)/cols)),(32,26,38))
        d=ImageDraw.Draw(page)
        for i,n in enumerate(ids):
            f=read(folder/(n+'.json'));x=i%cols*w;y=i//cols*(h+28)
            with Image.open(ROOT/f['path']) as source:pic=source.convert('RGB').resize((w,h),Image.Resampling.LANCZOS)
            if f['x']:
                with Image.open(EV/'x-masks'/(n+'.png')) as m:
                    edge=m.convert('L').resize((w,h),Image.Resampling.NEAREST).filter(ImageFilter.FIND_EDGES)
                pic.paste((255,255,255),(0,0,w,h),edge)
            dr=ImageDraw.Draw(pic)
            for r in f['blueCyanRegions']:
                dr.polygon([(round(a*w/1000), round(b*h/1000)) for a,b in r['polygon']],outline='#59fab9',width=1)
            for q in range(0,w,12):dr.line((q,round(.78*h),q+6,round(.78*h)),fill='#fcaaa2',width=1)
            page.paste(pic,(x,y))
            d.text((x+5,y+h+2),n,font=font(15),fill='#ffffff')
        page.save(EV/('review-'+world+'.jpg'),quality=91)
if __name__=='__main__':make(sys.argv[1:])
