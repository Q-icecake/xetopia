"""E-13 Game Review Studio build: embed real screenshots and selected game sounds into one HTML.

Reads only. Writes deliverables/XETOPIA_Game_Review_Studio.html and docs/evidence/E-13/build-manifest.json.
Run from anywhere:  python docs/evidence/E-13/build_studio.py
"""
import base64, hashlib, io, json, os, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
SRC = os.path.join(HERE, 'studio.src.html')
OUT = os.path.join(ROOT, 'deliverables', 'XETOPIA_Game_Review_Studio.html')
MANIFEST = os.path.join(HERE, 'build-manifest.json')

S = 'docs/evidence/E-13/shots/'
EV = 'docs/evidence/'
# id: (repo-relative path, max width, crop box or None, scale)
IMAGES = {}
def shots(prefix, name):
    IMAGES['o_' + prefix] = (S + 'cp16-r2--' + name + '.png', 1200, None, 1)
    IMAGES['c_' + prefix] = (S + 'cp20-r2--' + name + '.png', 1200, None, 1)
for p, n in [('open', 'open-3s'), ('island', 'island-start'), ('ice', 'ice-start'), ('horror', 'horror-start'),
             ('icemid', 'ice-mid'), ('pause', 'pause'), ('quizwrong', 'quiz-wrong'),
             ('quizright', 'quiz-right'), ('quizafter', 'quiz-after'), ('lava1', 'lava1-150ms'),
             ('lava4b', 'lava4-900ms')]:
    shots(p, n)
IMAGES['c_lava4a'] = (S + 'cp20-r2--lava4-250ms.png', 1200, None, 1)
IMAGES['c_lava4c'] = (S + 'cp20-r2--lava4-2200ms.png', 1200, None, 1)
for p, n in [('v00last', 'v00-last'), ('cut0', 'cut-0ms'), ('cut150', 'cut-150ms'), ('cut650', 'cut-650ms')]:
    IMAGES['c_' + p] = (S + 'cp20-r2--' + n + '.png', 1200, None, 1)
HUD = (930, 4, 1276, 58)
IMAGES['o_hud'] = (S + 'cp16-r2--island-start.png', 900, HUD, 2)
IMAGES['c_hud'] = (S + 'cp20-r2--island-start.png', 900, HUD, 2)
IMAGES.update({
    'x_cutpairs': (EV + 'cp17-r1/cut-pairs.jpg', 760, None, 1),
    'x_reveal': (EV + 'cp17-r2/reveal/compare-1280x800.png', 1400, None, 1),
    'p_sudokuwrong': (EV + 'cp18-r1/previous-proof/sudoku-wrong.png', 960, None, 1),
    'n_sudokuwrong': (EV + 'cp18-r1/feedback-proof/sudoku-wrong.png', 960, None, 1),
    'p_return': (EV + 'cp18-r1/previous-proof/return.png', 960, None, 1),
    'n_return': (EV + 'cp18-r1/feedback-proof/return.png', 960, None, 1),
    'p_bosshit': (EV + 'cp18-r1/previous-proof/boss-hit.png', 960, None, 1),
    'n_bosshit': (EV + 'cp18-r1/feedback-proof/boss-hit.png', 960, None, 1),
    'p_restartmid': (EV + 'cp18-r1/previous-restart/restart-middle.png', 640, None, 1),
    'n_restartmid': (EV + 'cp18-r1/restart-shipped/restart-middle.png', 640, None, 1),
    'p_restartafter': (EV + 'cp18-r1/previous-restart/restart-after.png', 640, None, 1),
    'n_restartafter': (EV + 'cp18-r1/restart-shipped/restart-after.png', 640, None, 1),
    'n_guidehint': (EV + 'cp18-r1/feedback-proof/guide-third-hint.png', 640, None, 1),
    'b18_count': (EV + 'cp19-r1/previous/device/bell-count.png', 960, None, 1),
    'b19_count': (EV + 'cp19-r1/final/device-compare/bell-count.png', 960, None, 1),
    'b18_hidden': (EV + 'cp19-r1/previous/device/bell-hidden.png', 960, None, 1),
    'b19_hidden': (EV + 'cp19-r1/final/device-compare/bell-hidden.png', 960, None, 1),
    'b18_success': (EV + 'cp19-r1/previous/device/success-960.png', 960, None, 1),
    'b19_success': (EV + 'cp19-r1/final/device-compare/success-960.png', 960, None, 1),
    'b18_early': (EV + 'cp19-r1/previous/device/early-960.png', 960, None, 1),
    'b19_early': (EV + 'cp19-r1/final/device-compare/early1-960.png', 960, None, 1),
    'b18_late': (EV + 'cp19-r1/previous/device/late-960.png', 960, None, 1),
    'b19_late': (EV + 'cp19-r1/final/device-compare/late-960.png', 960, None, 1),
    'b19_demo': (EV + 'cp19-r1/final/device/demo-390.png', 780, None, 1),
    'vfx_overview': (EV + 'cp19-r1/vfx-style/overview.jpg', 1600, None, 1),
})
for k in ['gyaru-enemy', 'gyaru-kill', 'gyaru-player', 'horror-enemy', 'ice-iceEnter', 'boss-bossF', 'boss-bossQ']:
    short = {'gyaru-enemy': 'enemy', 'gyaru-kill': 'kill', 'gyaru-player': 'player', 'horror-enemy': 'horror',
             'ice-iceEnter': 'ice', 'boss-bossF': 'bossF', 'boss-bossQ': 'bossQ'}[k]
    IMAGES['f18_' + short] = (EV + 'cp19-r1/compare/cp18-' + k + '.png', 768, None, 2)
    IMAGES['f19_' + short] = (EV + 'cp19-r1/compare/cp19-' + k + '.png', 768, None, 2)
IMAGES['fr_bossQ'] = (EV + 'cp19-r1/compare/reduced-boss-bossQ.png', 768, None, 2)

AUDIO = {'a_wrong': 'S80', 'a_hurt': 'S86', 'a_ok': 'S09', 'a_gain': 'S30', 'a_device': 'S27',
         'a_hit': 'S20', 'a_kill': 'S04', 'a_restart': 'S16'}

def sha(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        h.update(f.read())
    return h.hexdigest()

def encode(rel, maxw, crop, scale):
    path = os.path.join(ROOT, rel)
    im = Image.open(path).convert('RGB')
    w0, h0 = im.size
    if crop:
        im = im.crop(crop)
    if scale != 1:
        im = im.resize((im.width * scale, im.height * scale), Image.LANCZOS)
    if im.width > maxw:
        im = im.resize((maxw, round(im.height * maxw / im.width)), Image.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, 'WEBP', quality=78, method=6)
    data = buf.getvalue()
    return {'src': 'data:image/webp;base64,' + base64.b64encode(data).decode(), 'w': w0, 'h': h0, 'ew': im.width, 'eh': im.height,
            'from': rel + (f' (crop {crop}, x{scale})' if crop else '')}, {'source': rel, 'sourceSha256': sha(path),
            'sourceSize': [w0, h0], 'crop': crop, 'scale': scale, 'embedded': [im.width, im.height], 'webpBytes': len(data)}

def main():
    assets, log = {}, {}
    missing = [k for k, v in IMAGES.items() if not os.path.exists(os.path.join(ROOT, v[0]))]
    if missing:
        print('MISSING', missing); sys.exit(1)
    for k, v in IMAGES.items():
        assets[k], log[k] = encode(*v)
    for k, sid in AUDIO.items():
        rel = f'game/audio/mp3/{sid}.mp3'
        path = os.path.join(ROOT, rel)
        with open(path, 'rb') as f:
            b = f.read()
        assets[k] = {'src': 'data:audio/mpeg;base64,' + base64.b64encode(b).decode(), 'from': rel}
        log[k] = {'source': rel, 'sourceSha256': hashlib.sha256(b).hexdigest(), 'bytes': len(b)}
    with open(SRC, encoding='utf-8') as f:
        tpl = f.read()
    marker = '<!--ASSETS-->'
    assert tpl.count(marker) == 1
    blob = json.dumps(assets, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    html = tpl.replace(marker, '<script>window.ASSETS=' + blob + ';</script>')
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, 'w', encoding='utf-8', newline='\n') as f:
        f.write(html)
    out_sha = sha(OUT)
    manifest = {'builtFrom': os.path.relpath(SRC, ROOT).replace('\\', '/'), 'templateSha256': sha(SRC),
                'output': os.path.relpath(OUT, ROOT).replace('\\', '/'), 'outputBytes': os.path.getsize(OUT),
                'outputSha256': out_sha, 'assets': log}
    with open(MANIFEST, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(manifest, f, ensure_ascii=False, indent=1)
    print(f'{len(IMAGES)} images, {len(AUDIO)} sounds -> {manifest["output"]} {manifest["outputBytes"]:,} bytes sha256 {out_sha}')

if __name__ == '__main__':
    main()
