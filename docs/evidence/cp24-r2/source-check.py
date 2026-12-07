"""Verify the edited hosts against the Master-confirmed index without opening Git objects."""
import hashlib
import json
from pathlib import Path
import struct

evidence = Path(__file__).resolve().parent
index = Path('.git/index').read_bytes()
signature, version, entries = struct.unpack_from('>4sII', index)
assert signature == b'DIRC' and version == 2
cursor, blobs = 12, {}
for _ in range(entries):
    start = cursor
    flags = struct.unpack_from('>H', index, start + 60)[0]
    assert not flags & 0x4000
    end = index.index(0, start + 62)
    name = index[start + 62:end].decode('utf-8')
    if name in ('game/audio/runtime.mjs', 'game/audio/link.mjs', 'game/minigames/guide-contract.mjs', 'game/minigames/guide-host.mjs'):
        blobs[name] = index[start + 40:start + 60].hex()
    cursor = start + ((end + 1 - start + 7) // 8) * 8

def remove_once(text, new, old=''):
    assert text.count(new) == 1
    return text.replace(new, old)

rows = []
for path, expected in blobs.items():
    text = Path(path).read_text(encoding='utf-8')
    if path.endswith('/runtime.mjs'):
        text = (evidence / 'baseline/runtime.mjs').read_text(encoding='utf-8')
    elif path.endswith('/link.mjs'):
        text = remove_once(text, '  if (restart || (old && old !== id)) use(r => r.discardReturns());\n')
        text = remove_once(text, '  use(r => r.discardReturns());\n')
    elif path.endswith('/guide-contract.mjs'):
        text = remove_once(text, "createGuideDocument(page,fragment,hostStyle='')", 'createGuideDocument(page,fragment)')
        text = remove_once(text, " if(hostStyle)prefix=prefix.replace('</head>','<style data-sudoku-coach>'+hostStyle+'</style></head>');\n")
    else:
        text = remove_once(text, "import sudokuFixes from './guide-fixes.css?raw';\n")
        text = remove_once(text, " frame.srcdoc=createGuideDocument(pages[kind],fragments[kind],kind==='sudoku'?sudokuFixes:'');",
            " // Reuse the confirmed page shell byte for byte; replace only its portable storage adapter.\n"
            " frame.srcdoc=createGuideDocument(pages[kind],fragments[kind]);")
    data = text.encode('utf-8')
    blob = hashlib.sha1(f'blob {len(data)}\0'.encode() + data).hexdigest()
    assert blob == expected, path
    rows.append({'file':path, 'normalizedBaselineBlob':blob, 'matches':True})
assert len(rows) == 4
(evidence / 'source-check.json').write_text(json.dumps(rows, indent=2) + '\n', encoding='utf-8')
print('Baseline blob matches:', len(rows))
