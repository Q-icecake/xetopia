"""Write the engineering handoff from verified, on-disk records."""
from collections import Counter
from finish import EV,ART,ROOT,OUT,read,digest
from sheets import START,SPLIT,TARGET
def write_report():
    check=read(EV/'check.json');s=check['summary'];prov=read(ART/'provenance.json')
    frames=check['frames'];f_by_id={f['id']:f for f in frames}
    gen=Counter(g['id'].split('-')[0] for g in prov['generations'])
    copy=read(EV/'report-text.json')
    with_x=[f for f in frames if f['x']]
    small=min(with_x,key=lambda f:f['x']['heightFraction'])
    low_l=min(with_x,key=lambda f:f['x']['absDeltaL'])
    low_e=min(with_x,key=lambda f:f['x']['deltaE_OK'])
    report=[
      '# V-03 (1단계 a) · V-03-r1','',
      '## 완료 내용','',
      f"V01–V19와 V22–V24의 {s['cuts']}컷을 1920×1200 PNG로 제작했다. 시작 순간 8장과 무인도 분필의 다른 색 3장을 포함해 원화는 {s['frames']}장이다. 동작·대사·자막 재생은 이번 작업 범위 밖이다.",
      '', '## 변경 파일','',
      '- [색 대본](../../video/out/film-v5/candidates/V-03/a/colorscript.png)과 [전체 78컷](../../video/out/film-v5/candidates/V-03/a/full-arc.png). 앞 시트는 48컷의 ID·길이·대사 첫 구절·색 띠를, 뒤 시트는 V00에서 V24까지 시간순 원화를 담았다.',
      '- 맵별 시트 네 장. [갸루](../../video/out/film-v5/candidates/V-03/a/gyaru-contact.png) · [무인도](../../video/out/film-v5/candidates/V-03/a/island-contact.png) · [아이스](../../video/out/film-v5/candidates/V-03/a/ice-contact.png) · [공포 성당](../../video/out/film-v5/candidates/V-03/a/horror-contact.png).',
      '- [X 일관성](../../video/out/film-v5/candidates/V-03/a/x-consistency.png)과 [미정 조각색 비교](../../video/out/film-v5/candidates/V-03/a/island-piece.png).',
      '- [원화](../../video/public/art/film-v5/V03D/originals/), 생성 원본 `raw/`, 탈락본 `rejects/`, V12_C03의 연표·다리 층 `layers/V12_C03/`, [프롬프트와 참조 순서](../../video/public/art/film-v5/V03D/prompts.json), [해시 목록](../../video/public/art/film-v5/V03D/provenance.json).',
      '- [검사 결과](../evidence/V-03/a/check.json), 컷별 수치·X 마스크·영역 주석·검사 스크립트·검토용 오버레이는 [검사 폴더](../evidence/V-03/a/)에 있다.',
      '', '## 테스트와 한계','',
      f"- 검사 결과 **{check['technicalStatus']}**. PNG {s['frames']}장의 형식·크기·고유 해시, 시트 8장의 디코딩, V5 컷 집합, 생성 횟수와 참조 해시를 확인했다.",
      f"- 컷 평균 sRGB가 표의 바탕과 그늘 사이인 원화는 {s['paletteWithin']}/{s['frames']}장이다. 두 기준색까지의 OKLab 거리도 컷별로 기록했다. 파랑·청록은 전체 {s['blueCyanTotal']:,}화소, 허용 소품 및 청록 조각 예외 바깥 {s['blueCyanOutside']:,}화소다.",
      f"- X가 보이는 {len(with_x)}장의 본체와 경계 밖 40px를 측정했다. 최소 OKLab ΔE는 {low_e['x']['deltaE_OK']:.3f}({low_e['id']}), 최소 절대 밝기 차는 {low_l['x']['absDeltaL']:.3f}({low_l['id']})다. 수치는 조명 판단의 참고값이다.",
      f"- X 마스크 최소 높이는 화면의 {small['x']['heightFraction']:.1%}({small['id']})다. 하단 22%는 y=936부터이며 얼굴과 핵심 소품을 육안으로 확인했다. 원화에 읽히는 글자가 있는지도 눈으로 확인했다. 물음표·느낌표와 빈 기하 도형은 대본의 시각 소품이다.",
      '- 생성 시점 원본의 크기는 파일별로 기록했다. 납품본은 16:10 프레이밍, 필요한 컷의 색 보정, LANCZOS 리샘플링을 거친 PNG다. V12_C03의 배경과 두 다리 자세는 분리해 보관했다. 나머지 원화는 단일 레이어다.',
      '', '실행한 명령과 결과','',
      '- 실행 직전 Master의 `node tools/control/cp.mjs check V-03` 기록은 C04 PASS, C05 FAIL(V-02-r6 병행), C01 WARN(실행 PC 환경변수 미설정)이었다. 이번 세션은 쓰기 금지 경로인 `docs/control/out/`의 기록을 읽고, 동일한 해시 함수로 기준을 다시 확인했다.',
      '- `git rev-parse HEAD`는 샌드박스 계정의 소유권 검사에서 중단됐다. HEAD가 가리키는 브랜치 참조 파일을 읽어 승인 SHA와 일치함을 확인했다.',
      '- `python -B docs/evidence/V-03/a/finish.py <컷 ID들>`로 프레임별 규격화·마스킹·색 측정을 수행했다.',
      '- `python -B docs/evidence/V-03/a/sheets.py`로 검수 시트 8장, `python -B docs/evidence/V-03/a/review.py`로 마스크·자막 기준선 검토 이미지를 만들었다.',
      '- `python -B docs/evidence/V-03/a/verify-sheets.py`로 전체 78컷을 포함한 시트 7장의 원화 칸 188개를 원본 축소 화소와 대조했다. [시트 대조 결과](../evidence/V-03/a/sheet-check.json).',
      '- `python -B docs/evidence/V-03/a/verify.py package` 및 `python -B docs/evidence/V-03/a/verify.py verify`로 완성 PNG에서 색·분리 수치를 다시 계산하고 원본과 산출물 해시를 대조했다.',
      '', '## 컷별 연출과 재생성','',
      '재생성은 명세가 요구한 시작 컷과 조각색 두 번째 판을 제외한 추가 생성 횟수다. 생성 기준은 컷당 최대 3회다.',
      '', '| 컷 | 보이는 순간과 의도 | 재생성 | 주의한 장면 notes | 남은 문제 |',
      '|---|---|---:|---|---|']
    for c in TARGET:
        n=gen[c]-(2 if c in START or c in SPLIT else 1)
        outstanding=[o['issue'] for o in check['issues'] if o['id'].split('-')[0]==c]
        if c in SPLIT:outstanding.append('분필 조각색 미정')
        report.append('| '+' | '.join([c,copy['intents'][c],str(n),copy['notes'][c[:3]],' / '.join(outstanding) or '—'])+' |')
    report.extend(['','## 원본 보존','',
      f"기준 커밋 `{check['baselineCommit']}`과 `cp20-r2`를 대조했다. 작업 입력 {len(prov['sources'])}개와 V-02 선정 원화 30장의 SHA-256을 검사했다. V5 대본 SHA-256은 `{prov['sources']['docs/planning/XETOPIA_STORY_V5.json']}`이다. V-02-r6이 소유한 경로에는 이 실행에서 쓰지 않았다.",
      '', '## TODO(design)','',
      'V07_C01, V09_C01, V15_C01의 청록과 에메랄드 중 최종 조각색을 정하는 일과 48컷의 미술 승인은 Master 검수에 남겨 두었다. 비교 시트 외 대표 컷에는 에메랄드를 사용했다.',
      '', '## 자체 추론과 명세 이탈','',
      '- 그림에 글자나 답을 넣지 않는 조건에 맞춰 이름표는 빈 판, 교과서와 연표의 문장은 그림·홈·기하 표식으로 옮겼다. 시계 버튼의 3초 안내는 V5 대사에 유지되어 있다. 길이와 대사 첫 구절은 V5에서 읽었다.',
      '- V12_C03의 생성판은 금빛 다리를 층 사이에 놓았다. V12_C02의 얼음 연표를 배경으로 삼고 각 생성판에서 다리만 분리해 시작·정점 두 자세를 합성했다. 원본과 층 파일로 확인할 수 있다.',
      '- 무인도 석비 두 색에는 같은 확대 구도를 적용했다. 평균색은 표의 HEX와 같은 8비트 정밀도로 반올림해 sRGB 채널별 범위와 대조했다. 반올림 전 평균과 두 기준색까지의 OKLab 거리도 남겼다.',
      '', '## 알려진 문제와 연결 상태','',
      ('기술 검사에서 남은 항목은 '+str(len(check['issues']))+'개다. '+ ' / '.join(o['id']+' '+o['issue'] for o in check['issues'])) if check['issues'] else '현재 정지 원화 검사에서 남은 기술 실패는 없다. X의 연기, 장면별 색의 흐름과 조각색 선택은 디자인 검수 항목이다.',
      '내장 image_gen 생성과 로컬 파일 검사를 수행했다. 실제 재생·모션·음향·게임 통합·원격 인증 상태는 이번 정지화 검사 범위 밖이다.',
      '', '## commit 여부','', 'stage·commit·push 0건.',''])
    (ROOT/'docs/specs/V-03a_D_KEYFRAMES_22.report.md').write_text('\n'.join(report),encoding='utf8')
if __name__=='__main__':write_report()
