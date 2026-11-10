from pathlib import Path
from PIL import Image
import hashlib,json
base=Path(__file__).resolve().parent
root=base.parent.parent
sources={'gyaru':'보충자료/6bca2ea786cbaf113d77d3fc665e7322.jpg','island':'1차수집/소예/553c20e7b71dc1e3bda551a03ecc6035.jpg','ice':'1차수집/소예/50e2a772028437aef6d12cb9a03c7b58.jpg','horror':'1차수집/승한/80483c256728f66168d233903a5ce8f2.png','boss':'1차수집/승한/e0f6cbd731bd7af1a3bcef506b2080e6.jpg'}
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
uses={
 'gyaru-background-v1.png':('game/world/src/gyaru-scene.ts','Reconstructed pink decorated wall; removed annotations and all functional terrain/actors.'),
 'gyaru-atlas-v1.png':('game/world/src/gyaru-scene.ts','Transparent matching pink platforms, silver lift, button, chests, four red slimes, stone, ladder, gate and heart keys; JSON frames only.'),
 'island-background-v1.png':('game/world/src/island-scene.ts','Reconstructed tropical masonry background; removed HUD, functional terrain and actors.'),
 'island-atlas-v1.png':('game/world/src/art.ts; all world scenes; game/boss/renderer.mjs','Transparent X movement/attack poses and island objects; sampled with frame JSON.'),
 'ice-background-v1.png':('game/world/src/ice-scene.ts','Reconstructed ice cavern wall/windows; removed HUD, platforms and active objects.'),
 'ice-atlas-v1.png':('game/world/src/ice-scene.ts','Transparent ice platforms, chests, snowmen, icicle, gate and lamps; inspected nonuniform frames.'),
 'horror-background-v1.png':('unused draft retained for comparison','First cathedral wall reconstruction; gate-like window corrected in v2.'),
 'horror-background-v2.png':('game/world/src/horror-scene.ts','Corrected closed stained-glass window; no baked functional gate or HUD.'),
 'horror-atlas-v1.png':('game/world/src/horror-scene.ts','Transparent cathedral objects; moving platforms, spikes, pendulums, ladder, monsters and gate.'),
 'boss-background-v1.png':('game/boss/renderer.mjs; preloaded by horror scene','Reconstructed cathedral arena; removed HUD and actors, aligned wall ground at source y805.')}
out={'method':'built-in image_gen; copied generated files unchanged; JSON atlas frames only','prompts':['README.md','ice-prompts.json','horror-prompts.json','refinement-prompts.json','gyaru-prompts.json'],'sources':{},'assets':[]}
for name,path in sources.items(): out['sources'][name]={'file':path,'sha256':sha(root/path)}
for p in sorted((base/'generated').glob('*.png')):
 im=Image.open(p);use,edit=uses[p.name];out['assets'].append({'file':p.relative_to(base).as_posix(),'source':p.name.split('-')[0],'size':im.size,'mode':im.mode,'sha256':sha(p),'usedBy':use,'edit':edit})
(base/'provenance.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
print(json.dumps({'assets':len(out['assets']),'sources':len(out['sources']),'status':'recorded'}))
