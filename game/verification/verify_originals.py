"""Compare both input directories with the initial manifest. Never writes input files."""
from pathlib import Path
import hashlib
import json

root = Path(__file__).resolve().parents[2]
evidence = root / 'docs' / 'evidence'
before = json.loads((evidence / 'originals-before.json').read_text(encoding='utf-8-sig'))
current = []
for folder in ['1차수집', 'xetopia_sudoku_starter']:
    for p in sorted((root / folder).rglob('*')):
        if p.is_file():
            current.append({'path': p.relative_to(root).as_posix(), 'bytes': p.stat().st_size,
                            'sha256': hashlib.sha256(p.read_bytes()).hexdigest()})
old, new = ({x['path']: x for x in group} for group in [before, current])
report = {
    'status': 'passed' if old == new else 'failed',
    'filesBefore': len(old), 'filesAfter': len(new),
    'missing': sorted(old.keys() - new.keys()), 'added': sorted(new.keys() - old.keys()),
    'changed': sorted(k for k in old.keys() & new.keys() if old[k] != new[k]),
}
(evidence / 'originals-after.json').write_text(json.dumps(current, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
(evidence / 'originals-check.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(json.dumps(report, ensure_ascii=False, indent=2))
raise SystemExit(0 if report['status'] == 'passed' else 1)
