"""Verify the sealed output against disk and the pre-edit digest inventory."""
import hashlib
import json
from pathlib import Path

out=Path(__file__).resolve().parent
root=out.parents[2]
def digest(path):
    result=hashlib.sha256()
    for file in sorted(path.rglob('*')) if path.is_dir() else [path]:
        if not file.is_file():
            continue
        if path.is_dir():
            result.update(file.relative_to(path).as_posix().encode()+b'\0')
        with file.open('rb') as stream:
            for chunk in iter(lambda:stream.read(1048576),b''):
                result.update(chunk)
    return result.hexdigest()

before=json.loads((out/'before/integrity.json').read_bytes())
now={p:digest(root/p) for p in before}
changed={'game/minigames/choice.mjs','game/minigames/guides/akari/guide-fragment.html',
         'game/minigames/guides/akari/run-latest.html'}
assert {p for p in before if before[p]!=now[p]}==changed
records={}
entries=0
for path in sorted((root/'game/checkpoints').glob('cp*/checkpoint.json')):
    checkpoint=json.loads(path.read_bytes())
    assert checkpoint['id']==path.parent.name
    files={e['path']:e for e in checkpoint['files']}
    assert len(files)==len(checkpoint['files'])
    assert {p.relative_to(path.parent).as_posix() for p in path.parent.rglob('*') if p.is_file()}=={'checkpoint.json',*files}
    for name,info in files.items():
        f=path.parent/name
        assert f.stat().st_size==info['bytes'] and digest(f)==info['sha256']
        if checkpoint['id']=='cp23-p1':
            assert digest(out/'build'/name)==info['sha256']
    records[checkpoint['id']]=files
    entries+=len(files)
def common(extensions):
    def select(k):
        return {name:v['sha256'] for name,v in records[k].items() if name.endswith(extensions)}
    assert select('cp22-r2')==select('cp23-p1')
    return len(select('cp22-r2'))
frag=root/'game/minigames/guides/akari/guide-fragment.html'
standalone=frag.with_name('run-latest.html')
assert standalone.read_bytes().count(frag.read_bytes())==1
summary={'verifiedProtectedGroups':len(now)-len(changed),'previousCheckpoints':len(records)-1,
         'verifiedCheckpointEntriesIncludingPilot':entries,'pilotEntries':len(records['cp23-p1']),
         'matchingFilmHashes':common('.mp4'),'matchingImageHashes':common(('.png','.webp')),
         'buildMatchesPilot':True,'fragmentOccursOnceInStandalone':True,
         'originalSourceHashes':{k:before[k] for k in sorted(changed)},'pilotSourceHashes':{k:now[k] for k in sorted(changed)},
         'manifestSha256':digest(root/'game/checkpoints/cp23-p1/checkpoint.json'),
         'gitIndexSha256Preserved':before['.git/index']==now['.git/index']}
(out/'integrity.json').write_text(json.dumps(summary,indent=2)+'\n',encoding='utf8')
print('PASS',summary['previousCheckpoints'],'previous checkpoints;',summary['pilotEntries'],'pilot files')
