"""Assemble local rendered frames; does not modify inputs or generate artwork."""
import json
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

directory = Path(sys.argv[1]).resolve()
font = ImageFont.truetype('C:/Windows/Fonts/malgun.ttf', 22)
small = ImageFont.truetype('C:/Windows/Fonts/malgun.ttf', 17)
names = ['분필 만화', '빛과 그림자', '종이 콜라주', '만화책 액션', '미니멀 벡터']
ids = list('ABCDE')
stills = json.loads((directory / 'stills.json').read_text(encoding='utf-8'))

def frame(style, moment):
    row = next(r for r in stills if r['style'] == style and r['moment'] == moment and r['local'] == 121)
    return Image.open(directory / row['file']).convert('RGB')

def save_new(im, name):
    p = directory / name
    if p.exists():
        raise RuntimeError('Existing output is preserved: ' + str(p))
    im.save(p)

for moment in range(5):
    sheet = Image.new('RGB', (2400, 354), '#18221f')
    d = ImageDraw.Draw(sheet)
    for s, style in enumerate(ids):
        x = s * 480
        d.text((x + 12, 5), f'{style}  {names[s]}', font=font, fill='#f3efe6')
        sheet.paste(frame(style, moment).resize((480, 300), Image.Resampling.LANCZOS), (x, 36))
        d.text((x + 12, 335), f'M{moment+1} · local f121 · 90%', font=small, fill='#c5bda7')
    save_new(sheet, f'compare_M{moment+1}.png')

sheet = Image.new('RGB', (2400, 1770), '#18221f')
d = ImageDraw.Draw(sheet)
for s, style in enumerate(ids):
    y = s * 354
    for moment in range(5):
        x = moment * 480
        d.text((x + 12, y + 5), f'{style}  {names[s]}  /  M{moment+1}', font=font, fill='#f3efe6')
        sheet.paste(frame(style, moment).resize((480, 300), Image.Resampling.LANCZOS), (x, y + 36))
        d.text((x + 12, y + 335), f'local f121 · global f{moment * 135 + 121}', font=small, fill='#c5bda7')
save_new(sheet, 'compare_all.png')
print('CONTACT SHEETS 5 moment strips + 5x5 overview; local frame 121')
