"""Arrange locally rendered stills; no asset synthesis, downloads or input edits."""
import json
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

directory = Path(sys.argv[1]).resolve()
font = ImageFont.truetype('C:/Windows/Fonts/malgun.ttf', 22)
small = ImageFont.truetype('C:/Windows/Fonts/malgun.ttf', 17)
names = ['수채 그림책', '목판화', '미니어처 디오라마', '네온 선', '연필 스케치북', '픽셀 아트', '스테인드글라스', '수묵화']
ids = list('FGHIJKLM')
stills = json.loads((directory / 'stills.json').read_text(encoding='utf-8'))

def frame(style, moment):
    row = next(r for r in stills if r['style'] == style and r['moment'] == moment and r['local'] == 121)
    return Image.open(directory / row['file']).convert('RGB')

def save_new(im, name):
    with (directory / name).open('xb') as f:
        im.save(f, format='PNG')

sheet = Image.new('RGB', (2400, 2832), '#111111')
d = ImageDraw.Draw(sheet)
for s, style in enumerate(ids):
    y = s * 354
    for moment in range(5):
        x = moment * 480
        d.text((x + 12, y + 5), f'{style} {names[s]} / M{moment+1}', font=font, fill='#efefef')
        sheet.paste(frame(style, moment).resize((480, 300), Image.Resampling.NEAREST if style == 'K' else Image.Resampling.LANCZOS), (x, y + 36))
        d.text((x + 12, y + 335), f'local f121 / global f{moment * 135 + 121}', font=small, fill='#aaaaaa')
save_new(sheet, 'compare_all.png')

# Two columns by four rows: 960x600 frames retained at full resolution.
sheet = Image.new('RGB', (1920, 2616), '#111111')
d = ImageDraw.Draw(sheet)
for s, style in enumerate(ids):
    x, y = (s % 2) * 960, (s // 2) * 654
    d.text((x + 16, y + 7), f'{style} {names[s]} / M4', font=font, fill='#efefef')
    sheet.paste(frame(style, 3), (x, y + 36))
    d.text((x + 16, y + 635), 'local f121 / global f526 / 90%', font=small, fill='#aaaaaa')
save_new(sheet, 'compare_M4.png')
print('CONTACT SHEETS: 8x5 overview, M4 2 columns x 4 rows; local f121')
