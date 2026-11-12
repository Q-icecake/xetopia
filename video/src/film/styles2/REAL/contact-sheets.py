"""Contact sheets from the actual local renders. No source image is modified."""
import json
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

directory = Path(sys.argv[1]).resolve()
root = Path(__file__).resolve().parents[5]
font = ImageFont.truetype('C:/Windows/Fonts/malgun.ttf', 22)
small = ImageFont.truetype('C:/Windows/Fonts/malgun.ttf', 16)
names = ['draft-10 다듬기', '램프 서재', '창 빛 시계', '벽 그림자', 'X가 빛', '미니어처 모형', '3D 애니메이션 영화풍', '다큐 카메라']
ids = [f'R{i}' for i in range(1, 9)]
rows = json.loads((directory / 'stills.json').read_text(encoding='utf-8'))

def frame(style, moment):
    row = next(r for r in rows if r['style'] == style and r['moment'] == moment and r['local'] == 121)
    return Image.open(directory / row['file']).convert('RGB')

def save(im, name):
    with (directory / name).open('xb') as stream:
        im.save(stream, format='PNG')

sheet = Image.new('RGB', (2400, 2784), '#191715')
draw = ImageDraw.Draw(sheet)
for i, style in enumerate(ids):
    for moment in range(5):
        x, y = moment * 480, i * 348
        draw.text((x+12, y+4), f'{style} {names[i]} / M{moment+1}', font=font, fill='#efe4ce')
        sheet.paste(frame(style, moment).resize((480, 300), Image.Resampling.LANCZOS), (x, y+32))
        draw.text((x+12, y+331), f'f121 / {moment*135+121}', font=small, fill='#a99e8e')
save(sheet, 'compare_all.png')

for moment in [1, 3]:
    sheet = Image.new('RGB', (1920, 2576), '#191715')
    draw = ImageDraw.Draw(sheet)
    for i, style in enumerate(ids):
        x, y = (i % 2)*960, (i//2)*644
        draw.text((x+16, y+7), f'{style} {names[i]} / M{moment+1} / f121', font=font, fill='#efe4ce')
        sheet.paste(frame(style, moment), (x, y+36))
    save(sheet, f'compare_M{moment+1}.png')

sheet = Image.new('RGB', (1920, 1320), '#191715')
draw = ImageDraw.Draw(sheet)
ref = root / 'video/out/v00-draft10/B1c.png'
for i in range(9):
    x, y = (i % 3)*640, (i//3)*440
    title = 'REFERENCE / V00 draft-10 B1c' if i == 0 else f'{ids[i-1]} {names[i-1]} / M2'
    draw.text((x+14, y+5), title, font=font, fill='#efe4ce')
    source = Image.open(ref).convert('RGB') if i == 0 else frame(ids[i-1], 1)
    sheet.paste(source.resize((640, 400), Image.Resampling.LANCZOS), (x, y+34))
save(sheet, 'compare_vs_draft10.png')
print('CONTACT SHEETS: 8x5; M2/M4 2x4; reference + 8 variants 3x3; local f121')
