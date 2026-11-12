"""Assemble labeled evidence sheets; never modify source captures or generated originals."""
import json
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

output, art = map(Path, sys.argv[1:3])
font_path = Path('C:/Windows/Fonts/consola.ttf')
font = ImageFont.truetype(str(font_path), 17) if font_path.exists() else ImageFont.load_default()

def sheet(rows, target, columns, width, height):
    if target.exists():
        raise FileExistsError(target)
    margin, label_h = 6, 26
    canvas = Image.new('RGB', (columns * (width + margin) + margin,
                              ((len(rows) + columns - 1) // columns) * (height + label_h + margin) + margin), '#16121c')
    draw = ImageDraw.Draw(canvas)
    for index, row in enumerate(rows):
        image = Image.open(row['file']).convert('RGBA')
        image.thumbnail((width, height), Image.Resampling.LANCZOS)
        x = margin + index % columns * (width + margin)
        y = margin + index // columns * (height + label_h + margin)
        canvas.paste(image, (x + (width - image.width) // 2, y + (height - image.height) // 2), image)
        draw.text((x + 4, y + height + 4), row['label'], fill='#f1e7d5', font=font)
    canvas.save(target)

rows = json.loads((output / 'sheets.json').read_text(encoding='utf8'))
for name, columns, w, h in [('contact', 4, 320, 200), ('beats', 2, 640, 400)]:
    sheet([dict(row, file=output / row['file']) for row in rows[name]], output / f'{name}.png', columns, w, h)
if rows.get('actions'):
    sheet([dict(row, file=output / row['file']) for row in rows['actions']], output / 'actions.png', 4, 320, 200)
provenance = json.loads((art / 'provenance.json').read_text(encoding='utf8'))
sheet([{'file': art / row['file'], 'label': f"{row['number']:02d} | {row['id']}"} for row in provenance['assets']],
      output / 'plates.png', 3, 360, 225)
