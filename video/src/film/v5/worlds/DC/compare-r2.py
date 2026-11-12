"""Contact sheets from exact Remotion captures; never rewrite originals or r1."""
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).resolve().parents[6]
out = root / 'video/out/film-v5/V00/DC/r2'
r1 = out.parent / 'r1'
font = ImageFont.truetype('C:/Windows/Fonts/consola.ttf', 19)

def evidence(folder):
    rows = json.loads((folder / 'frame-evidence.json').read_text(encoding='utf8'))
    return {r['frame']: folder / r['file'] for r in rows}

def sheet(rows, target, columns, w=480, h=300):
    if target.exists(): raise FileExistsError(target)
    gap, label_h = 8, 32
    canvas = Image.new('RGB',(columns*(w+gap)+gap,((len(rows)+columns-1)//columns)*(h+label_h+gap)+gap),'#17131d')
    draw = ImageDraw.Draw(canvas)
    for i,(file,label) in enumerate(rows):
        src = Image.open(file).convert('RGB')
        src.thumbnail((w,h),Image.Resampling.LANCZOS)
        x,y = gap+(i%columns)*(w+gap),gap+(i//columns)*(h+label_h+gap)
        canvas.paste(src,(x,y));draw.text((x+3,y+h+5),label,font=font,fill='#f4e6cf')
    canvas.save(target)

def build(folder, previews=False):
    plan = json.loads((folder / 'plan.json').read_text(encoding='utf8'))
    cuts = {c['cutId'][-3:]: c for c in plan['cuts']}
    points = [('C03',105,'70%'),('C06',84,'70%'),('C07',20,'local 20'),('C07',120,'local 120'),('C07',160,'local 160'),('C08',135,'90%')]
    rows=[]
    for directory,label in [(r1,'r1'),(folder,'r2')]:
        frames=evidence(directory)
        for i,(cut,local,point) in enumerate(points):
            frame=cuts[cut]['start']+local
            rows.append((frames[frame],f'{label} | col {i+1} | {cut} {point}'))
    sheet(rows,folder/'compare-r1.png',6)
    frames=evidence(folder)
    if not previews:
        sheet([(frames[cuts['C07']['start']+f],f'C07 local {f:03d}') for f in list(range(0,165,10))+[164]],folder/'c07-montage.png',6,320,200)
    sheet([(frames[cuts['C07']['start']+f],f'C07 local {f:03d}') for f in [4,8,12,17,18,20,23,28,36,116,117,120,128,129,130,131,138,143]],folder/'c07-detail.png',6,320,200)
    print(f'Created comparison and montage evidence: {folder}')

if __name__ == '__main__':
    import sys
    build(Path(sys.argv[1]) if len(sys.argv)>1 else out, previews=len(sys.argv)>1)
