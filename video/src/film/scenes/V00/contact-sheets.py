"""Local PNG evidence assembly only; never edits rendered originals or game assets."""
import json
import math
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageChops

root = Path.cwd()
run = root / 'out' / 'film-v4' / 'V00' / sys.argv[1]
rows = json.loads((run / 'v00-frame-evidence.json').read_text(encoding='utf-8'))
font = ImageFont.truetype('C:/Windows/Fonts/malgun.ttf', 17)
small = ImageFont.truetype('C:/Windows/Fonts/malgun.ttf', 13)
background = '#18221f'

def save_new(image, name):
    target = run / name
    if target.exists():
        raise RuntimeError(f'Preserving existing output: {target}')
    image.save(target)

def row_for(name):
    return next(r for r in rows if r['name'] == name)

age_strip = Image.new('RGB', (960, 280), background)
draw = ImageDraw.Draw(age_strip)
scales = [2, 1.75, 1.65, 1.75 * (1 + .04 * 60 / 119)]
ages = [0, .6 * 75 / 149, .85, 1]
for i in range(4):
    name = f'evidence/age-{i}.png'
    r = row_for(name)
    box = r['characters'][0]['box']
    cx, foot = box['x'] + box['width'] / 2, box['y'] + box['height']
    ratio = scales[i] / 2
    crop = Image.open(run / name).crop((round(cx - 96 * ratio), round(foot - 180 * ratio),
                                      round(cx + 96 * ratio), round(foot + 20 * ratio)))
    age_strip.paste(crop.resize((192, 200), Image.Resampling.LANCZOS), (i * 240 + 24, 48))
    draw.text((i * 240 + 16, 10), f"{r['cutId']} / age {ages[i]:.2f}", font=font, fill='#f3efe6')
    draw.text((i * 240 + 16, 255), f"frame {r['frame']} | common scale 2", font=small, fill='#e0d9cc')
save_new(age_strip, 'age_strip.png')

blank_track = Image.new('RGB', (1920, 680), background)
draw = ImageDraw.Draw(blank_track)
for i in range(7):
    name = f'evidence/blank-{i}.png'
    r = row_for(name)
    x, y = (i % 4) * 480, (i // 4) * 340
    blank_track.paste(Image.open(run / name).convert('RGB').resize((480, 300)), (x, y + 32))
    b = r['blank']
    cx, cy = b['x'] + b['width'] / 2, b['y'] + b['height'] / 2
    draw.text((x + 10, y + 6), f"{r['cutId']} / f{r['frame']} / anchor ({cx:.1f}, {cy:.1f})", font=font, fill='#f3efe6')
    left, top = x + b['x'] / 2, y + 32 + b['y'] / 2
    draw.rectangle((left - 3, top - 3, left + b['width'] / 2 + 3, top + b['height'] / 2 + 3), outline='#69ffc3', width=2)
    draw.line((x + cx / 2 - 7, y + 32 + cy / 2, x + cx / 2 + 7, y + 32 + cy / 2), fill='#69ffc3', width=1)
draw.text((1450, 520), 'One world anchor; the camera pivots here.', font=font, fill='#f3efe6')
save_new(blank_track, 'blank_track.png')

ai = Image.new('RGB', (1200, 11 * 178), background)
draw = ImageDraw.Draw(ai)
for i in range(55):
    name = f'evidence/ai-{i:02}.png'
    r = row_for(name)
    x, y = (i % 5) * 240, (i // 5) * 178
    ai.paste(Image.open(run / name).convert('RGB').resize((240, 150)), (x, y + 26))
    draw.text((x + 5, y + 5), f"{r['cutId']} / f{r['frame']} / +6f", font=small, fill='#f3efe6')
save_new(ai, 'ai_pass.png')

swap = Image.new('RGB', (720, 3 * 272), background)
draw = ImageDraw.Draw(swap)
for i in range(9):
    name = f'evidence/swap-{i}.png'
    r = row_for(name)
    x, y = (i % 3) * 240, (i // 3) * 272
    crop = Image.open(run / name).crop((68, 322, 308, 562)).convert('RGB')
    swap.paste(crop, (x, y + 32))
    draw.text((x + 5, y + 6), f"f{r['frame']} / {r['characters'][0]['kind']} / X={len(r['characters'])}", font=small, fill='#f3efe6')
save_new(swap, 'swap_check.png')

baseline = json.loads((run.parent / 'preflight' / 'preservation-before.json').read_text(encoding='utf-8'))
expected = '9a2592d83403d49f6a311b184b8ca925d6ac04cc00be357458550319b74c4da7'
reference = next(f['path'] for f in baseline['files'] if f['sha256'] == expected and f['path'].endswith('.png'))
ref = Image.open(root.parent / reference).convert('RGBA')
last = Image.open(run / 'last_frame.png').convert('RGBA')
diff = ImageChops.difference(ref, last)
changed = sum(1 for p in diff.getdata() if any(p))
swap_rows = [r for r in rows if r['name'].startswith('evidence/swap-')]
checks = {
    'lastFrame': {'reference': reference, 'changedPixels': changed, 'pass': changed == 0},
    'swap': {'frames': [r['frame'] for r in swap_rows], 'counts': [len(r['characters']) for r in swap_rows],
             'kinds': [r['characters'][0]['kind'] for r in swap_rows],
             'pass': all(len(r['characters']) == 1 for r in swap_rows)},
    'source': 'Actual renderStill DOM and PNGs; dust occludes the single mounted character at the swap.',
}
target = run / 'contact-checks.json'
with target.open('x', encoding='utf-8') as f:
    json.dump(checks, f, indent=2)
print(json.dumps(checks, indent=2))
