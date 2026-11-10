"""One-time reproducible adaptation of the preserved submission, never edits it."""
from pathlib import Path
import hashlib, json
root=Path(__file__).resolve().parent
source=root.parent/'reference'/'seunghan-boss.html'
html=source.read_text(encoding='utf-8')
model=html[html.index('const CFG='):html.index('globalThis.BossGame=')]
start=model.index('class BossGame')
model="export const CFG=Object.freeze({version:'boss-30-4/1',width:1000,floor:470,playerHP:8,bossHP:30,bossDamage:4,swingDamage:1,speed:300,jump:650,gravity:1750,recovery:2,invincible:1,swing:.24,cooldown:.32});\n"+model[start:]
model=model.replace('class BossGame','export class BossGame',1)
model=model.replace('constructor(){this.failures=0;this.assist=false;', 'constructor({failures=0,assist=false}={}){this.failures=failures;this.assist=assist;')
model=model.replace('hp:8','hp:CFG.playerHP').replace('hp:12','hp:CFG.bossHP')
model=model.replace('this.p.hp-1','this.p.hp-CFG.bossDamage').replace('this.b.hp-1','this.b.hp-CFG.swingDamage')
model=model.replace("this.notice='피격 −1 · 1초 무적'", "this.notice=`피격 −${CFG.bossDamage} · 1초 무적`")
model=model.replace("this.notice='반격 성공 −1'", "this.notice=`반격 성공 −${CFG.swingDamage}`")
draw=html[html.index('function text(t,x,y'):html.index("let previousUI='',hintOpen=false;")]
draw=draw.replace('for(let i=0;i<8;i++)','for(let i=0;i<CFG.playerHP;i++)')
draw=draw.replace('`${p.hp} / 8`','`${p.hp} / ${CFG.playerHP}`').replace('`${b.hp} / 12`','`${b.hp} / ${CFG.bossHP}`')
draw=draw.replace('for(let i=0;i<12;i++)rect(666+i*26,38,20,11,', 'for(let i=0;i<CFG.bossHP;i++)rect(666+i*(306/CFG.bossHP),38,Math.max(2,306/CFG.bossHP-3),11,')
header='// Adapted from the preserved seunghan-boss.html submission. See provenance.json.\n'
outputs={'model.mjs':header+model,'renderer.mjs':header+"import {CFG} from './model.mjs';\nexport function createBossRenderer(canvas,game){\nconst ctx=canvas.getContext('2d');\n"+draw+'\nreturn {draw,phaseLabel};\n}\n'}
for name,content in outputs.items():
    path=root/name
    if path.exists() and path.read_text(encoding='utf-8')!=content:
        raise RuntimeError('Refusing to overwrite modified adaptation: '+name)
    path.write_text(content,encoding='utf-8')
data={'source':'game/reference/seunghan-boss.html','sourceSHA256':hashlib.sha256(source.read_bytes()).hexdigest(),'reused':['BossGame combat state and patterns','canvas cathedral, ghost, hazards, character and ending rendering'],'adaptations':['central configuration HP30/damage4/playerHP8/swing1','resetActors uses configuration','constructor receives page-session failures and assist','30-segment HUD and dynamic HP labels','DOM and animation lifecycle extracted into separate runtime']}
(root/'provenance.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print('Extracted combat model and drawing code; source preserved.')
