"""Compare protected inputs without recording puzzle data or individual paths."""
from hashlib import sha256
import json
from pathlib import Path
import sys

here = Path(__file__).resolve().parent
game = here.parents[2] / 'game'
editable = {
    'audio/runtime.mjs', 'audio/link.mjs', 'minigames/guide-host.mjs',
    'minigames/guide-contract.mjs', 'minigames/guide-fixes.css', 'server.mjs',
    'checkpoints/index.json', 'world/tests/film-return-sound.test.mjs',
    'verification/film-results.test.mjs', 'verification/guide-integration.test.mjs',
    'browser-tests/film-local.mjs',
}

def digest_group(root):
    digest = sha256()
    count = 0
    def visit(path):
        nonlocal count
        rel = path.relative_to(game).as_posix()
        if (path.name.startswith('.') or path.name == 'node_modules' or
                rel in editable or rel == 'checkpoints/cp24-r2' or
                (rel.startswith('browser-tests/') and path.name.startswith(('film-first-map', 'guide-first-map')))):
            return
        if path.is_dir():
            for child in sorted(path.iterdir(), key=lambda p: p.name):
                visit(child)
        else:
            h = sha256()
            with path.open('rb') as stream:
                for chunk in iter(lambda: stream.read(1024 * 1024), b''):
                    h.update(chunk)
            count += 1
            digest.update(rel.encode() + b'\0' + h.digest())
    visit(root)
    return {'files': count, 'sha256': digest.hexdigest()}

groups = {p.name: digest_group(p) for p in sorted(game.iterdir())
          if p.name != 'node_modules' and not p.name.startswith('.') and p.name != 'server.mjs'}
baseline = here / 'baseline' / 'protected.json'
if sys.argv[1:] == ['baseline']:
    with baseline.open('x', encoding='utf-8') as f:
        json.dump(groups, f, indent=2)
else:
    same = groups == json.loads(baseline.read_text(encoding='utf-8'))
    (here / 'integrity.json').write_text(json.dumps({'unchanged':same, 'groups':groups}, indent=2), encoding='utf-8')
    if not same:
        raise SystemExit('Protected file digest changed')
print('Protected files:', sum(row['files'] for row in groups.values()))
