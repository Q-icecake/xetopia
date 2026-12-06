"""Pair only the already masked screenshots. No access to game data."""
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

out=Path(__file__).resolve().parent
names={
    'quiz-01-entry':'퀴즈를 열었을 때의 포커스', 'quiz-02-first':'왕관을 처음 눌렀을 때',
    'quiz-03-empty':'보기를 고르기 전에 확인', 'quiz-04-selected':'포커스와 구별되는 선택 표시',
    'quiz-05-wrong':'오답을 확인한 순간', 'quiz-06-help':'장난감을 다시 누르고 도움 확인',
    'quiz-07-success':'소리가 선택한 보기로 이어지는 순간', 'quiz-07b-next':'정답을 확인하고 잠시 기다린 뒤',
    'quiz-08-return':'상자를 나간 뒤', 'akari-01-entry':'아카리 소개', 'akari-02-target':'첫 조작을 기다리는 칸',
    'akari-03-first':'소개 전구를 누른 직후', 'akari-04-rule':'규칙 직접 조작 진입', 'akari-05-light':'전구에서 퍼지는 빛',
    'akari-06-under':'전구가 부족한 숫자벽', 'akari-07-over':'전구가 초과된 숫자벽',
    'akari-08-conflict':'서로 비추는 전구', 'akari-09-practice':'연습 시작', 'akari-10-challenge':'실전 진입',
    'akari-11-wrong':'실전 오답 확인', 'akari-12-help':'도움을 요청한 자리', 'akari-13-success':'실전 결과와 복귀 버튼',
    'akari-14-return':'검증을 마치고 장치 선택으로 복귀'
}
fontdir=Path('C:/Windows/Fonts')
def font(size,bold=False):
    return ImageFont.truetype(str(fontdir/('malgunbd.ttf' if bold else 'malgun.ttf')),size)
ink='#22232c'
def write(draw,xy,text,size,bold=False,fill=ink):
    draw.text(xy,text,font=font(size,bold),fill=fill,anchor='lt')
def thumb(stem,side,width):
    with Image.open(out/side/(stem+'.jpg')) as im:
        return im.convert('RGB').resize((width,round(im.height*width/im.width)),Image.Resampling.LANCZOS)

for side in ('before','after'):
    assert {p.stem for p in (out/side).glob('*.jpg')}==names.keys()
for stem,title in names.items():
    image=Image.new('RGB',(1472,548),'#f6f4f0')
    d=ImageDraw.Draw(image);write(d,(22,14),title,27,True)
    for i,(side,label) in enumerate([('before','변경 전 · cp22-r2'),('after','시범판 · cp23-p1')]):
        x=20+724*i;write(d,(x,57),label,18,True,'#5b485f' if not i else '#2b6357')
        image.paste(thumb(stem,side,708),(x,88))
    image.save(out/('compare-'+stem+'.jpg'),quality=89,optimize=True)

rows=[
    ('quiz-01-entry','첫 포커스','보기에서 왕관으로'),
    ('quiz-07b-next','퀴즈 정답','소리와 보기를 확인한 뒤 다음으로'),
    ('akari-08-conflict','전구 충돌','서로 비추는 경로에 줄무늬'),
    ('akari-12-help','요청형 도움','마지막으로 만진 칸 가까이에 표시'),
    ('akari-13-success','실전 성공','결과를 읽은 뒤 직접 복귀')
]
sheet=Image.new('RGB',(1200,1910),'#f6f4f0');d=ImageDraw.Draw(sheet)
write(d,(24,21),'첫 행동 시범  |  갸루 첫 퀴즈 · 아카리 길잡이',32,True)
write(d,(25,75),'변경 전 · cp22-r2',21,True,'#5b485f');write(d,(612,75),'시범판 · cp23-p1',21,True,'#2b6357')
for i,(stem,title,detail) in enumerate(rows):
    y=115+i*354;write(d,(24,y),title,20,True);write(d,(186,y+2),detail,16)
    for j,side in enumerate(('before','after')):
        im=thumb(stem,side,492);sheet.paste(im,(62+j*587,y+32))
write(d,(25,1890),'보기 글과 퍼즐판은 보호 처리했습니다. 원본 크기의 비교 그림은 단계별 파일에서 확인할 수 있습니다.',13)
sheet.save(out/'compare-overview.jpg',quality=88,optimize=True)

record={'method':'Edge 자동 입력. firstInputMs는 화면 진입 후 첫 입력까지, discoveryMs는 조작 대상이 나타난 뒤 해당 입력까지의 시간이다. 측정 대상은 드라이버의 대기와 입력이다.',
        'unresponsiveClickDefinition':'첫 행동 영역의 클릭 뒤 230ms 안에 DOM 반응이 관측되지 않은 횟수. 도구가 지정한 경로만 포함한다.',
        'runs':[]}
for side in ('before','after'):
    for flow in ('quiz','akari'):
        x=json.loads((out/side/(flow+'-960-pointer.json')).read_text(encoding='utf8'))
        record['runs'].append({'edition':side,'flow':flow,**x['firstTry'],
            'transfer':('연습과 실전에서 전구를 직접 놓고 검증 완료' if x.get('practiceBulb') and x.get('challengeBulb') else '해당 단계 없음'),
            'course':x.get('course')})
(out/'first-try.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
print(len(names),'stage pairs, overview and first-try summary')
