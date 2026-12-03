"""Compose the capture sheet and a file:// comparison from real, equal-size browser frames."""
import json
import os
import sys
from html import escape
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent
COMPARE = ROOT / "compare"
MAPS = [("gyaru", "갸루"), ("island", "무인도"), ("ice", "아이스"), ("horror", "공포")]
SCREENS = [("world", "월드", "상자 앞"), ("open", "퀴즈", "연 직후"), ("selected", "퀴즈", "보기 선택")]
CASES = [
    ("pickup", "열쇠 Ⅰ 획득", "갸루에서 첫 열쇠를 줍는 순간", "열쇠가 HUD로 날아가고, 첫 상자의 자물쇠가 반짝인다."),
    ("use", "첫 상자에서 E", "갸루의 같은 상자에서 E를 누른 직후", "HUD의 열쇠가 자물쇠로 날아가 돌아간 뒤 퀴즈가 열린다."),
    ("phase-1", "보스 1단계", "첫 충격파 예고", "두 판에서 같은 지면 공격의 첫 예고를 볼 수 있다."),
    ("summon-2", "첫 번째 소환과 보호막", "보스 HP가 처음 20 이하가 된 순간", "두 그림자와 보호막이 나타난다. 파수꾼은 잠시 공격을 멈춘다."),
    ("phase-2", "보스 2단계", "HP 20 이하에서 처음 시작한 예고", "종이 울리는 동안 꺼질 칸에 금이 가고, 나머지 칸에는 계속 설 수 있다."),
    ("summon-3", "두 번째 소환과 보호막", "보스 HP가 처음 10 이하가 된 순간", "부하 둘이 다시 나타나고 성당 배경에 진홍색이 더해진다."),
    ("phase-3", "보스 3단계", "HP 10 이하에서 처음 시작한 예고", "다음 공격까지 이어지는 연속 패턴의 첫 예고다."),
]

def read(path):
    return json.loads(path.read_bytes())

def font(size, bold=False):
    name = "malgunbd.ttf" if bold else "malgun.ttf"
    return ImageFont.truetype(str(Path(os.environ["WINDIR"]) / "Fonts" / name), size)

def sheet(current):
    w, h = 960, 600
    gap, left, top, right, bottom = 12, 142, 125, 20, 20
    canvas = Image.new("RGB", (left+4*w+3*gap+right, top+3*h+2*gap+bottom), "#191822")
    draw = ImageDraw.Draw(canvas)
    draw.text((22, 9), "네 맵의 첫 퀴즈", font=font(42, True), fill="#fcf6e8")
    draw.text((left+4*w+3*gap-5,27), "cp21-r1  ·  960 × 600 원본 캡처", font=font(23), fill="#d2c8be", anchor="rt")
    for col, (stage, label) in enumerate(MAPS):
        x = left + col*(w+gap)
        draw.text((x+2,74), label, font=font(32, True), fill="#fff0ca")
        for row, (state, title, sub) in enumerate(SCREENS):
            y = top+row*(h+gap)
            if not col:
                draw.text((22, y+12), title, font=font(29, True), fill="#fff0ca")
                draw.text((22, y+59), sub, font=font(20), fill="#d2c8be")
            capture = current / f"{stage}-{state}.png"
            if stage == "horror" and state in ("open","selected"):
                capture = ROOT / "browser/lock-input" / f"horror-{state}-complete.png"
            with Image.open(capture) as shot:
                assert shot.size == (w,h), (shot.filename,shot.size)
                canvas.paste(shot.convert("RGB"), (x,y))
    canvas.save(ROOT / "quiz-compare.png", compress_level=6)
    canvas.thumbnail((1200,720))
    canvas.save(COMPARE / "quiz-preview.webp", quality=87, method=4)

STYLE = """
:root{color-scheme:light;font:16px/1.6 "Malgun Gothic",system-ui,sans-serif;color:#25232c;background:#f6f3ee}
*{box-sizing:border-box}body{max-width:1160px;margin:auto;padding:36px 22px 64px}h1,h2,h3,p,figure,dl,dd{margin:0}h1{font-size:clamp(28px,5vw,48px);letter-spacing:-.06em}
h2{font-size:clamp(23px,3vw,32px);margin:44px 0 8px;letter-spacing:-.045em}h3{font-size:20px;letter-spacing:-.03em}
header p,.note{color:#5a5462}a{color:#563579;text-underline-offset:3px}nav{display:flex;flex-wrap:wrap;gap:16px;margin:16px 0}
.metrics{display:flex;flex-wrap:wrap;gap:12px 48px;padding:16px 0;border-block:1px solid #ccc4bf}.metrics dt,.band{color:#645a66;font-size:13px}.metrics dd{font-size:23px;font-weight:700}
.card{padding:22px 0 24px;border-bottom:1px solid #cbc3bd;scroll-margin-top:16px}.pair,.extras{display:grid;grid-template-columns:1fr 1fr;gap:16px}.pair{margin-top:12px}
figure strong{display:block;font-size:13px;margin-bottom:4px}.main img,.extras img,.sheet img{display:block;width:100%;height:auto;border-radius:5px}
.strip{display:flex;gap:4px;margin-top:6px}.strip button{background:#222;border:2px solid transparent;padding:0;cursor:pointer;flex:1;min-width:0;border-radius:3px}.strip button[aria-pressed=true]{border-color:#b87921}.strip img{width:100%;display:block}
figcaption,.caption{font-size:13px;color:#544e56}.frame-time{font-variant-numeric:tabular-nums}.extras{margin-top:16px}.sheet{display:block;margin:12px 0}
@media(max-width:650px){body{padding:20px 12px 40px}.pair{gap:6px}.card{padding:16px 0}.metrics{gap:8px 18px}.metrics dd{font-size:19px}.extras{grid-template-columns:1fr}figcaption{font-size:11px}}
"""
SCRIPT = """
for(const card of document.querySelectorAll('.card')){
 const pick=i=>{for(const fig of card.querySelectorAll('.pair figure')){
   const buttons=[...fig.querySelectorAll('.strip button')],b=buttons[i],link=fig.querySelector('.main');
   if(!b)continue;link.href=b.dataset.src;link.firstElementChild.src=b.dataset.src;
   fig.querySelector('.frame-time').textContent=b.dataset.label;
   buttons.forEach((btn,j)=>btn.setAttribute('aria-pressed',String(i===j)));
 }};
 card.querySelectorAll('.strip button').forEach((b,i)=>b.addEventListener('click',()=>pick(Number(b.dataset.index))));
}
"""

def caption(folder, name, i, battle, keys):
    if name == "use":
        cap = next(c for c in keys["captures"] if c.get("stage") == "gyaru" and "before" in c)
        frame = cap["frames"][i]
        return f"E 입력 후 {max(0,frame['at']-cap['before']):.0f} ms"
    if name == "pickup":
        cap = next(c for c in keys["captures"] if c.get("name") == "pickup")
        return f"획득 뒤 {cap['frames'][i]-cap['at']:.0f} ms"
    f = battle["frames"][name][i]
    phase = {"warn":"예고","recover":"반격","attack":"공격","stagger":"비틀거림","rest":"휴식","gap":"연속 공격 사이"}.get(f["phase"], f["phase"])
    return f"전투 {f['time']:.1f}초 · HP {f['hp']} · {phase}"

def figure(folder, name, version, battle, keys):
    images, buttons, labels = [], [], []
    for i in range(3):
        image = folder / f"{name}-{i}.png"
        assert image.is_file(), image
        src = "../"+image.relative_to(ROOT).as_posix()
        text = caption(folder,name,i,battle,keys)
        buttons.append(f'<button type="button" data-index="{i}" data-src="{src}" data-label="{escape(text)}" aria-label="{version} {i+1}번째 프레임" aria-pressed="{str(i==0).lower()}"><img loading="lazy" src="{src}" alt=""></button>')
        images.append(src);labels.append(text)
    return f'<figure><strong>{version}</strong><a class="main" href="{images[0]}"><img loading="lazy" src="{images[0]}" width="960" height="600" alt="{version} {name} 원본"></a><figcaption class="frame-time">{labels[0]}</figcaption><div class="strip">{"".join(buttons)}</div></figure>'

def build(previous, current):
    COMPARE.mkdir(exist_ok=True)
    sheet(current)
    old, new = [read(d / "report.json") for d in (previous,current)]
    assert old["passed"] and new["passed"]
    battles = [read(d / "battle-frames.json") for d in (previous,current)]
    keys = [read(d / "keys.json") for d in (previous,current)]
    def section(case):
        name,title,when,detail = case
        pair = "".join(figure(d,name,v,b,k) for d,v,b,k in zip((previous,current),("cp20-r2","cp21-r1"),battles,keys))
        return f'<article class="card" id="{name}"><p class="band">{when}</p><h3>{title}</h3><p>{detail}</p><div class="pair">{pair}</div></article>'
    cards = "".join(section(c) for c in CASES)
    extra = ""
    for name,label in [("floor-down","2단계 · 예고가 끝나 실제로 꺼진 세 칸"),("combo-next","3단계 · 두 번째 공격의 예고")]:
        pic = current / f"{name}-0.png"
        assert pic.is_file()
        src="../"+pic.relative_to(ROOT).as_posix()
        extra+=f'<figure><a href="{src}"><img loading="lazy" src="{src}" alt="{label}"></a><figcaption>{label}</figcaption></figure>'
    boss=new["boss"];longest=max(r["ms"] for r in keys[1]["timings"])
    html=f"""<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>보스와 열쇠 · cp20-r2 / cp21-r1 비교</title><style>{STYLE}</style><main>
<header><h1>보스와 열쇠의 변화</h1><p>같은 캠페인을 두 판에서 조작해 찍었다. 작은 프레임을 선택하면 두 판이 함께 바뀐다. 큰 이미지를 누르면 원본이 열린다.</p></header>
<nav aria-label="비교 위치"><a href="#pickup">열쇠 획득과 사용</a><a href="#phase-1">보스 전투</a><a href="#quizzes">네 맵 퀴즈</a></nav>
<dl class="metrics"><div><dt>cp21-r1 보스전 · 전투 시계</dt><dd>{boss['activeMs']/1000:.1f}초</dd></div><div><dt>승리 시 하트</dt><dd>{boss['remainingHP']} / 4</dd></div><div><dt>열쇠 8회 · 가장 늦게 열린 퍼즐</dt><dd>{longest:.0f} ms</dd></div></dl>
{cards}<div class="extras">{extra}</div>
<section id="quizzes"><h2>네 맵의 첫 퀴즈</h2><p>각 열은 같은 맵의 월드, 퀴즈를 연 직후, 첫 보기를 선택한 직후다. 선택 화면은 제출 전이다.</p>
<a class="sheet" href="../quiz-compare.png"><img src="quiz-preview.webp" alt="갸루, 무인도, 아이스, 공포의 월드와 첫 퀴즈를 비교한 4열 3행 시트"></a>
<p>공포 월드와 퀴즈에는 보라색 벽돌, 아치 창, 장미와 커튼이 함께 보인다. 퀴즈에서는 발판과 캐릭터가 사라지고, 왼쪽의 밝은 시계판과 오른쪽의 짙은 보라색 보기 네 칸이 화면을 차지한다. 보기를 고르면 해당 칸이 주황색으로 채워진다.</p>
<p><a href="../quiz-compare.png">전체 해상도 PNG</a> · <a href="../browser/cp21-r1/horror-open.png">공포 퀴즈가 열린 첫 화면</a> · <a href="../browser/lock-input/horror-open-complete.png">배경이 다 그려진 선택 전 화면</a></p></section></main><script>{SCRIPT}</script></html>"""
    (COMPARE/"index.html").write_text(html, encoding="utf-8", newline="\n")

if __name__ == "__main__":
    assert len(sys.argv) == 3, "compare.py previous-run current-run"
    build(*(ROOT/"browser"/s for s in sys.argv[1:]))
