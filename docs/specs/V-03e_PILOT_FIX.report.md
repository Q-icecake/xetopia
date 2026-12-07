# V-03 · V-03-c3

## 완료 내용

시범 5편의 14컷 중 지정한 9컷을 고쳤다. V05 → V07 → V12 → V17 → V03 순서로 1,845프레임, 61.5초다. 그림본과 소리본은 각 1920×1200, 30fps다. 휴대폰 합본은 16,261,575바이트, 비교본은 16,264,350바이트다. 비교본은 왼쪽에 c2, 오른쪽에 c3를 같은 프레임으로 놓고 a3 소리를 썼다. [휴대폰 합본](../../video/out/film-v5/candidates/V-03/a3/V-03-pilot_MIX-phone.mp4) · [c2·c3 비교본](../../video/out/film-v5/candidates/V-03/a3/compare-c2-c3-phone.mp4)

아래 위치와 높이는 960×600 무대 기준이다. 컷 안의 프레임은 0부터 센다. 실루엣 겹침은 가장자리의 알파가 0보다 큰 픽셀까지 별도로 검사했다.

| 컷 | 구현과 최종 측정 | 동일 프레임 대조 |
|---|---|---|
| V17_C03 | C02 원화의 네 칸 고리를 성당 앞쪽으로 확대했다. 이름 없는 넷째 칸은 **19.92%**다. **90/90프레임 모두 X와 겹침 0px**이고 가장 가까운 거리는 10px다. X는 −34°로 몸을 내민 자세를 +58~89(32프레임) 유지한다. 칸 안 빛의 평균 밝기는 +37의 59.58에서 +61의 102.3으로 바뀌었다(8비트 휘도). | [비교 그림](../evidence/V-03/c3/V17_C03-c2-c3.jpg) |
| V17_C02 | X를 고리 오른쪽에 세웠다. 넷째 칸은 화면의 3.44%이고 150/150프레임 모두 X와 겹침 0px다. 질문·증명·현실과 잇기 글자의 높이는 각각 30·31·31px다. 고리 전체와 세 이름판까지 포함한 검사에서도 X와 겹침은 0px다. | [비교 그림](../evidence/V-03/c3/V17_C02-c2-c3.jpg) |
| V05_C01 | 폭 302px(31.46%)의 불투명한 생각 거품이 X의 머리로 이어진다. +34에는 왕관 없이 한 자리를 위한 시상대가, +85에는 숫자 없는 칠판 스케치와 파란 한 칸이 보인다. 작은 식은 `Re(s) = ½`다. 최종 V05 그림·소리본, 합본과 비교본 오른쪽에서 +85의 마지막 글자를 디코딩해 ½와 ?의 별도 글리프에 대조했다. | [비교 그림](../evidence/V-03/c3/V05_C01-c2-c3.jpg) |
| V05_C03 | 착지 압축 +68~71(4프레임) 뒤 +72에서 반동을 주고, +74~89(16프레임) 동안 8° 앞으로 기운 원래 비율의 선 자세를 유지했다. | [비교 그림](../evidence/V-03/c3/V05_C03-c2-c3.jpg) |
| V07_C02 | 사과가 X 왼쪽에 떨어진다. +33의 중심은 (85, 399)이고 막 닿은 사과 외곽은 70×76px, X 몸 높이는 228px다. 잎·꼭지를 포함한 사과 전체와 X의 실루엣 겹침은 180프레임 모두 0px였다. 디코딩한 붉은 과육 높이는 66px다. +40에 한 번 되튀고 +46에 (73, 399)에 다시 닿아 +76에 (45, 399)까지 구른다. 사과→달→사과 시선은 +40~59(20프레임), +78~94(17프레임), +108~132(25프레임)다. 물음표를 두 대상 사이에 놓고 석비 식의 c2 위치와 글리프를 사용했다. | [비교 그림](../evidence/V-03/c3/V07_C02-c2-c3.jpg) |
| V12_C02·C03 | 양쪽 식을 진한 남보라와 흰 테두리로 새겼다. 두 컷에서 선요소·장방정식 잉크 높이는 각각 48px·47px다. 장방정식 오른쪽 경계는 x=809로 기둥 안쪽이다. C02에는 `곡률 R`, 1854·1915·60년을 유지하고 C03에는 다리와 양쪽 연도를 유지했다. | [비교 그림](../evidence/V-03/c3/V12_C02-c2-c3.jpg) · [비교 그림](../evidence/V-03/c3/V12_C03-c2-c3.jpg) |
| V05_C05 | 위 상자 중심 (418, 108)과 아래 상자 중심 (465, 239)의 뚜껑을 따로 밝혔다. X가 왼팔과 오른팔 끝으로 각각 +12~26(15프레임), +42~55(14프레임) 가리킨 다음 +65에 뛴다. 두 자세의 총 29프레임 모두 양쪽 자물쇠가 보인다. | [비교 그림](../evidence/V-03/c3/V05_C05-c2-c3.jpg) |
| V07_C01 | +48~66의 19프레임 동안 팔 끝의 에메랄드 꼭짓점이 석비 홈 (485, 154)에 닿는다. 손과 돌의 변환 좌표로 계산한 최대 오차는 0.01px 미만이다. 접촉점에서 넓어지는 빛을 문양 왼쪽 절반으로 잘랐다. | [비교 그림](../evidence/V-03/c3/V07_C01-c2-c3.jpg) |

[컷별 측정](../evidence/V-03/c3/shot-measurements.json) · [고리·사과·자물쇠 가림 검사](../evidence/V-03/c3/staging-checks.json) · [넷째 칸 240프레임](../evidence/V-03/c3/V17-frame-measurements.json) · [사과 궤적 180프레임](../evidence/V-03/c3/V07-frame-measurements.json) · [착지 자세 90프레임](../evidence/V-03/c3/V05-frame-measurements.json)

## 변경 파일

| 위치 | 내용 |
|---|---|
| [V03C](../../video/src/film/v5/candidates/V03C/) · [V03A](../../video/src/film/v5/candidates/V03A/) · [Root.tsx](../../video/src/Root.tsx) | c3용 연기·소품·글리프·검사, a3 믹스와 합본. 기존 컴포지션에 선택적으로 수정 층을 넘기며 Root에는 등록 및 import 두 줄을 추가했다. |
| [셀 준비본](../../video/public/art/film-v5/V03D/cel/c3-detail/) · [최종 셀 출처](../../video/public/art/film-v5/V03D/cel/c3-detail-final/provenance-c3.json) · [추가 음원](../../video/public/audio/film-sfx-20261204/v03e-pilot/) | 원화에서 분리한 고리와 사과, 잉크와 검사용 마스크, V05·V17의 48kHz/24bit WAV와 출처 sidecar. 중간 그림은 별도 새 파일에 남겼다. |
| [그림본](../../video/out/film-v5/candidates/V-03/c3/) · [소리본](../../video/out/film-v5/candidates/V-03/a3/) | MP4 12개, 편별 contact, 14컷 스트립과 원화 대조, 검사 JSON. |
| [그림 검증](../evidence/V-03/c3/) · [소리 검증](../evidence/V-03/a3/) | 프레임별 측정, 14컷 행동 표, 색·깊이 대조, 자막·표기 목록, 수정 컷마다 2개 이상의 시점 비교, 소리 사건·음원·계측 표. 22편 제안 표에는 지정 9컷을 반영했다. |

[파일별 크기와 SHA-256](../evidence/V-03/c3/file-inventory.json) · [22편 제안 표](../evidence/V-03/c3/cel-proposal.html)

## 테스트와 한계

**렌더 및 화면.** 설치된 `@remotion/renderer` 4.0.542와 `C:/Program Files/Google/Chrome/Application/chrome.exe`로 MP4 12개를 `renderMedia`에서 출력했다. 합본 제작 시 FFmpeg는 확정 그림본을 축소·디코딩했고 Chrome 컴포지션이 편 순서, 좌우 배치, 소리를 합성했다. 다섯 그림본 모두 `qa-film` PASS. V5의 대사·화자·컷 순서·길이와 1,845프레임 자막 배치를 대조했다. 페이지는 한 줄, 가로 비율 1.0, 첫 글자 튐과 조판 잘림 0건이다. 14컷 모두 마지막 그림을 15프레임 이상 유지했고, 아래 22% 자막 띠의 얼굴 침범과 검사 기준의 번쩍임은 0건이었다. [렌더 로그](../evidence/V-03/c3/render.log) · [화면 검사](../evidence/V-03/c3/visual-acceptance.json) · [자막](../evidence/V-03/c3/subtitle-lines.json)

**그림 보존과 깊이.** 지정하지 않은 V03_C01·V05_C02·V05_C04·V12_C01·V17_C01에서 c2 대비 인물·글자·소품 구역·자막의 프레임별 배치 차이는 0건이었다. 재인코딩한 같은 시점의 축소 휘도 평균 차이도 파일에 남겼다. 세 V12 프레임에서 글자·인물을 각각 끄고 켜서 실제 가려진 잉크 1,020픽셀을 검사했다. X 앞으로 나온 잉크와 노출 부위에서 지워진 잉크는 0픽셀이었다. X 내부 27,688픽셀과 쪽지 내부 4,111픽셀은 흰색·검은색 배경을 바꾸어도 그대로였다. 그림본과 휴대폰 합본에서 AI 영역 밖 지정색은 0픽셀이었다. 비교본 아이스 장면의 좌우도 따로 검사했다. 새 소품의 원화·인쇄물·검수용 썸네일을 대조했고, 화면에 퍼즐 답·배치나 V17의 바늘·시각 숫자는 발견되지 않았다. [깊이 대조](../evidence/V-03/c3/depth-controls.json) · [행동 측정표](../evidence/V-03/c3/action-metrics.md) · [글자 목록과 수학 검토](../evidence/V-03/c3/text-inventory.json) · [최종 시트](../evidence/V-03/c3/review-final.jpg)

**소리.** V05의 착지 회복 +73과 V17의 숨빛 +61에 보유 CC0 테이크를 더했다. V07의 접지·되튐·구름과 V05의 두 가리키기는 기존 사건 프레임에 동작을 맞췄다. 두 추가 효과음 범위 밖의 무손실 PCM 샘플은 a2와 일치했다. 나머지 세 편은 동일한 원본 WAV를 사용했다. 음악은 V05 B09→B06, V07 B06, V12 B02, V17 B04, V03 B09다. 목소리와 음성용 덕킹은 사용하지 않았다. SFXMint 계정 조회는 HTTP 401이었다. 신규 다운로드·구매는 0건이며 키는 읽기 전용으로 사용했다. 총 80개 사건 중 69개의 스펙트럼 중심이 1.5kHz 미만이다. 두 새 WAV의 로컬 audio-mcp 측정은 V05 −15.56 LUFS-I/−1.87 dBTP, V17 −15.83 LUFS-I/−3.21 dBTP였고 두 파일 모두 클리핑 샘플은 0개였다. 아래 표는 인코딩된 최종 AAC를 FFmpeg로 측정한 값이다. [사건 표](../evidence/V-03/a3/sound-events.md) · [PCM 보존 검사](../evidence/V-03/a3/a2-preservation.json) · [음원 출처](../evidence/V-03/a3/credits.json) · [접속 기록](../evidence/V-03/a3/source-access.json)

| 편 | 프레임 | 저역 사건 / 전체 | 최종 AAC LUFS-I | dBTP | 최대 사건 지연(프레임) |
|---|---:|---:|---:|---:|---:|
| V05 | 585 | 25/30 | -15.99 | -1.94 | 0.0000 |
| V07 | 300 | 12/13 | -16.01 | -1.89 | 0.0000 |
| V12 | 435 | 13/15 | -16.02 | -2.59 | 0.0000 |
| V17 | 405 | 17/18 | -16.02 | -3.20 | 0.0000 |
| V03 | 120 | 2/4 | -16.03 | -4.11 | 0.0000 |

**실행 명령.** 아래 명령은 저장소 루트에서 실행했다. `C`는 `video/src/film/v5/candidates/V03C`, `A`는 같은 위치의 `V03A`다. 검수 도구는 `python -B -X utf8`로 실행했다.

- `python -B -X utf8 C/pilot-preflight.py`, `C/pilot-art.py`, `A/pilot-sound.py`, `C/pilot-inventory.py`로 기준 해시·소품·소리·글자 목록을 준비했다.
- `npm.cmd --prefix video run typecheck` 종료 코드 0. `node C/pilot-controls.mjs`로 Chrome 대조 스틸을 출력했다. 수정 뒤에는 바뀐 편만 다시 확인했다.
- `node C/render-pilot-fix.mjs`에 시범 ID `V03C3-{V05,V07,V12,V17,V03}`, `V03A3-{V05,V07,V12,V17,V03}`를 지정했다. 합본 호출은 `node C/render-pilot-fix.mjs V03A3-Phone V03A3-Compare`였다. 모든 개별 호출·완료 SHA-256은 렌더 로그에 있다.
- `C/pilot-review.py`가 각 편에 `node docs/evidence/V-01/kit/qa-film.mjs docs/planning/XETOPIA_STORY_V5.json <편> <c3 MP4>`를 호출하고 c2·c3 프레임을 디코딩했다. 이어 `C/pilot-acceptance.py`, `C/pilot-clearance.py`, `C/pilot-glyph-check.py`, `A/pilot-delivery.py --after 2026-12-04T10:02:56.000Z --wait-scenes V05`, `C/pilot-preflight.py --after`, `C/pilot-handoff.py`, `C/pilot-manifest.py`로 화면·소리·배포 파일·보존 여부를 검사했다.

| 적용한 제작 기준 | 구현·검사 위치 |
|---|---|
| 로컬 Chrome 최종 렌더 | `V03C/render-pilot-fix.mjs:72` |
| V02 모델·자세와 12fps 노출 | `V03C/pilot-motion.ts:3`, 기존 `rework-motion.ts`·c2 포즈 |
| 넷째 칸·생각 거품·닫힌 상자·에메랄드 | `V03C/PilotDetail.tsx:18` 이후. 실제 렌더와 알파·깊이 대조 |
| 무대와 자막의 독립성 | `V03C/Rework.tsx:142`와 `V03C/pilot-review.py` |
| 소리 보존과 사건 측정 | `V03A/pilot-sound.py`, `V03A/pilot-delivery.py` |

실행에는 프로젝트 `remotion-render/SKILL.md`를 적용했다. 명세가 참조한 프로젝트 Remotion 마크업·타이밍·이미지·전환·효과 문서, 연출·연기·룩 가이드와 소리 등록표를 확인했다.

## 원본 보존

Master가 전달 직전에 실행한 사전 검사의 전체 판정은 WARN, 승인 범위 C04는 PASS였다. 실제 실행 기록명은 V-03-c3이다. 이 세션에서 master ref `64e5c7741819e9d9ec4b34833e4a00aab20849ed`, 체크포인트 `cp21-r3`, 승인 범위·명세·전달문 해시를 대조했다. V5·기존 아트·음원·package/lock·c1/a1·c2/a2를 포함한 보호 입력 1,310개의 SHA-256이 일치했다. Root의 추가 두 줄을 제외한 기존 바이트도 시작 해시와 같았다. [보존 검사](../evidence/V-03/c3/preservation.json)

## TODO(design)

Master가 합본을 실제 속도로 보며 넷째 칸 앞의 멈춤, 사과와 달의 시선 전환, 얼음 식의 읽기 시간을 검수할 단계다. 실제 휴대폰 디스플레이·스피커에서의 재생과 현장 관객 반응은 확인하지 않았다.

## 자체 추론

V17_C03은 성당 벽 앞에 고리가 떠 있는 구도를 택했다. V12에는 명세가 허용한 ‘곡률 R’을 사용했다. 1854와 1915의 차이는 61년이며 화면의 ‘60년’은 승인 대본 표기다. 사과는 X 왼쪽에 떨어져 바깥쪽으로 구른다.

## 명세 이탈

제작 중간본의 겹침·색 번짐과 사과·상자 가림을 발견해 재렌더했다. 검수 시트에서 Windows 파이프로 전달된 ½이 물음표로 치환된 것도 발견했다. UTF-8로 글리프를 다시 만들고 해당 마스터와 두 휴대폰본을 재렌더했다. 초기 휴대폰 색 검사에서 사용한 c2 마스크를 c3에서 실제 투영한 파란 칸 마스크로 수정했다. 최초 측정, 수정 이유와 최종 로그를 증거에 남겼다. [디코딩 글리프 대조](../evidence/V-03/c3/memory-glyph-check.json) 최종 MP4의 합성은 전부 지정된 Remotion 경로를 사용했다. [점검 기록](../evidence/V-03/c3/review-passes.json)

## 알려진 문제

샌드박스 계정의 Git 상태 조회는 저장소 소유권 검사로 거부됐다. 사용자 전역 설정을 유지했고, 기준 ref와 보호 입력은 파일 바이트로 검증했다. 게임 전환의 같은 상태 캡처는 V05에서만 대조할 수 있었다. [게임 전환 기록](../evidence/V-03/c3/game-transitions.json)

## Commit 여부

stage·commit·push 0건. 게임 파일 수정, 새 설치, 외부 업로드 0건.
