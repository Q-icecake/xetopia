"""Copy exact JSON blocks from submitted MD. Never writes either input folder."""
from pathlib import Path
import hashlib
import json
import re

root = Path(__file__).resolve().parents[2]
target = Path(__file__).resolve().parent / 'data'
target.mkdir(exist_ok=True)
specs = [
    ('초이/CHOI_SPEC.md', 'grid_main_v1', 'power-grid.json'),
    ('유연/YUYEON_SPEC.md', 'akari_main_v1', 'akari-main.json'),
    ('유연/YUYEON_SPEC.md', 'akari_tutorial_v1', 'akari-backup.json'),
]
provenance = []
for source_name, puzzle_id, filename in specs:
    source = root / '1차수집' / source_name
    raw = source.read_bytes()
    blocks = re.findall(r'```\s*json\s*\n(.*?)```', raw.decode('utf-8-sig'), re.S)
    required = {'nodes', 'edges', 'budget'} if puzzle_id == 'grid_main_v1' else {'board', 'oneSolution'}
    matches = [data for block in blocks if isinstance(data := json.loads(block), dict) and data.get('puzzleId') == puzzle_id and required.issubset(data)]
    if len(matches) != 1:
        raise ValueError(f'Expected one exact data block: {puzzle_id}')
    text = json.dumps(matches[0], ensure_ascii=False, indent=2) + '\n'
    output = target / filename
    if output.exists() and output.read_text(encoding='utf-8') != text:
        raise ValueError(f'Refusing to overwrite changed derived data: {output}')
    output.write_text(text, encoding='utf-8')
    provenance.append({'file': filename, 'puzzleId': puzzle_id,
                       'source': source.relative_to(root).as_posix(),
                       'sourceSha256': hashlib.sha256(raw).hexdigest(), 'policy': 'exact JSON block copy; original untouched'})
(target / 'provenance.json').write_text(json.dumps(provenance, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(json.dumps({'status': 'copied', 'puzzles': [p[1] for p in specs]}, ensure_ascii=False))
