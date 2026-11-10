"""Read-only raster analysis: emit frame rectangles; never rewrite source PNGs."""
from PIL import Image
from pathlib import Path
import json

root = Path(__file__).resolve().parent
names = {
    'island': ['x-idle','x-left','x-right','x-attack','chest','chest-open','rock','key','tile','log','exit','pedestal'],
    'ice': ['chest','chest-open','snowman','icicle','tile','step','exit','pedestal','crystal','crystal-lit','ice','snow'],
    'horror': ['chest','chest-open','bat','ghost','tile','raft','gate','spike','pendulum','button','ladder','flame'],
}
for theme, frames in names.items():
    path = root / 'generated' / f'{theme}-atlas-v1.png'
    if not path.exists(): continue
    im = Image.open(path).convert('RGBA')
    w,h=im.size
    rects={}
    for i,name in enumerate(frames):
        x,y=round(i%4*w/4),round(i//4*h/3)
        right,bottom=round((i%4+1)*w/4),round((i//4+1)*h/3)
        # Alpha threshold ignores barely visible antialiasing speckles.
        if theme=='ice':
            # Generated cells are not perfectly uniform. These inspected regions
            # isolate the actual sprites without modifying a single raster pixel.
            regions=[(35,55,345,345),(395,45,687,345),(750,45,1055,345),(1165,45,1350,345),
                     (10,488,409,646),(450,488,675,646),(715,365,1086,719),(1138,427,1404,710),
                     (86,780,230,1025),(340,772,535,1025),(585,840,1086,972),(1125,773,1414,1015)]
            x,y,right,bottom=regions[i]
        alpha=im.getchannel('A').crop((x,y,right,bottom)).point(lambda v:255 if v>=96 else 0)
        box=alpha.getbbox()
        if not box: raise RuntimeError(f'Empty sprite: {theme}/{name}')
        l,t,r,b=box
        rects[name]=[x+l,y+t,r-l,b-t]
    out={'size':[w,h],'frames':rects}
    (root/'runtime'/f'{theme}-frames.json').write_text(json.dumps(out,indent=2)+'\n',encoding='utf8')
    print(theme,json.dumps(out))
