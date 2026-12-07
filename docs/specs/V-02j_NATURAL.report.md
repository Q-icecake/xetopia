# V-02 · V-02-r15

2026-12-04 · 단계 j · engineering 구현 · 기준 c7/a4 · 결과 c8/a5

## 완료 내용

V00·V20·V21의 30컷을 다시 렌더했다. 세 편을 이은 상영본은 2분 19.5초다. 휴대폰 비교본은 왼쪽 c7, 오른쪽 c8이며 그림만 담았다. [휴대폰 상영본](../../video/out/film-v5/candidates/V-02/a5/V-02_MIX-phone.mp4) · [좌우 비교본](../../video/out/film-v5/candidates/V-02/a5/compare-c7-c8-phone.mp4) · [1920×1200 상영본](../../video/out/film-v5/candidates/V-02/a5/V-02_MIX.mp4)

### 1. 칠판과 인물의 깊이

c8에서는 인물 위치를 칠판 글씨 그리기에 전달하지 않는다. 칠판과 종이의 글씨를 먼저 그리고, 파수꾼과 X의 몸·손, 가장 가까운 소품을 차례로 합성한다. 두루마리와 종이 조각은 자체 좌표에 글씨를 인쇄한 채 접히고 회전한다. X가 지나가면 그 자리에 있던 획이 드러난다. C04의 분필 끝과 새로 쓰이는 획 끝은 같은 경로와 시계를 쓴다. 지우개는 실제로 쓴 줄을 따라간다. c1~c7 재생 경로의 네모 처리는 별도 파일에 격리했다. [칠판 확대 비교](../evidence/V-02/c8/depth-detail.jpg) · [C04 손과 칠판](../evidence/V-02/c8/V00_C04-compare.png) · [파수꾼과 두루마리](../evidence/V-02/c8/V20_C03-compare.png) · [V21의 글자](../evidence/V-02/c8/V21_C03-compare.png)

**새 검사 정의.** 1920×1200에서 같은 시간·카메라·소품으로 인물을 뺀 화면을 독립적으로 다시 그리고, 몸·손·파수꾼·앞 소품의 실제 알파값으로 기준 화면을 합성한다. 완전 불투명한 지점은 인물·앞 소품의 색과, 완전 노출된 지점은 글씨가 쓰인 표면과 픽셀 값이 같아야 한다. 반투명 가장자리까지 포함한 전체 합성도 기준과 비교한다. 이어 같은 시각의 표면에 직전 포즈를 놓는다. 두 실루엣 밖에 있는 픽셀 변화는 오류로 센다. 이 방식은 카메라가 움직이거나 획이 진행되는 프레임도 검사한다. C11의 SVG 글씨는 칠판과 앞 인물 캔버스 사이의 실제 그리기 순서, 글씨 경계, 자막 검사로 별도 확인한다.

| 검사 | 결과 |
| --- | ---: |
| 렌더 프레임 / 같은 컷의 인접 프레임 쌍 | 4,185 / 4,155 |
| 불투명 인물·앞 소품 위의 오염 / 노출 표면 불일치 | 0 / 0픽셀 |
| 두 실루엣 밖의 이동 유발 변화 / 전체 합성 불일치 | 0 / 0픽셀 |
| 실제로 가려진 글씨·표식 표본 / 직전 포즈에서 가렸다가 드러난 표본 | 51,919,555 / 345,600 |
| 글씨·표식의 하단 22% 자막 띠 침범 | 0픽셀 |

검사의 검출력도 실제 그림에 오류를 넣어 확인했다. 아래 수치는 각각 그 프레임에서 발견한 잘못된 픽셀 수다. 정상 그림에서는 두 종류 모두 0이었다. [프레임별 집계와 예외 목록](../evidence/V-02/c8/depth-continuity.json) · [오류 주입 결과](../evidence/V-02/c8/controls/negative-controls.json)

| 컷과 프레임 | 예전 방식으로 네모를 지움 | 인물 위에 글씨를 덧그림 |
| --- | ---: | ---: |
| V00_C04 +149 | 9,048 | 11,512 |
| V20_C03 +92 | 19,019 | 130,714 |
| V21_C03 +124 | 9,313 | 15,067 |

장면 자체가 달라져도 되는 구간을 컷별로 기록했다. 예를 들어 V00_C04의 쓰기는 +12~25·+62~75·+112~125, 지우기는 +31~40·+81~90·+131~140이다. C05의 두 취소선, C11의 두 쪽, C12의 꿈 전환, C16의 마지막 30프레임, V20의 도장·균열, V21의 표식 변화도 기록했다. 같은 시각의 깊이 검사는 이 구간에서도 실행했다. 서로 다른 컷을 잇는 29개 경계만 인접 포즈 비교에서 제외했다.

### 2. 전편에서 찾아 고친 움직임과 가림

프레임 번호는 각 컷의 시작을 +0으로 센다. c7과 최종 c8을 전편 디코딩하고 화면을 순서대로 검토했다. 30컷의 동일 시점 비교, 6프레임 간격 스트립, 전편을 15프레임 간격으로 펼친 그림을 남겼다. 색이나 위치가 튄 후보는 앞뒤 개별 프레임도 대조했다. [V00 전편](../evidence/V-02/c8/c8-V00-review.jpg) · [V20 전편](../evidence/V-02/c8/c8-V20-review.jpg) · [V21 전편](../evidence/V-02/c8/c8-V21-review.jpg)

| 컷 · 프레임 | 관찰 | 처리와 확인 |
| --- | --- | --- |
| V00_C03 전 구간, +35·+89 | X가 빽빽한 칠판 앞을 넓게 가렸다. | X를 왼쪽 바닥에 놓고 최대 높이를 화면 높이의 31.7%(190/600)로 줄였다. 고개 들기와 가리키는 동작을 유지했다. [비교](../evidence/V-02/c8/V00_C03-compare.png) |
| V00_C04 세 번의 쓰기·지우기 | 칠판 식이 네모에서 끊기고 손과 새 획이 떨어져 보였다. | 고정된 식 뒤로 세 영점의 끝자리 725i·040i·858i를 분필로 쓰고 지운다. 손을 떠난 기존 획은 칠판에 남는다. [비교](../evidence/V-02/c8/V00_C04-compare.png) |
| V00_C05 +31~98 | 책의 두 포즈가 겹쳐 X 아래가 비쳤고 오답의 취소선이 묻혔다. | 책마다 한 개의 불투명 포즈를 쓰고 가장 가까운 책 한 권만 X 앞에 두었다. 종잇조각과 뒤쪽 두 권은 뒤로 옮겼다. 0.491…와 ⅓에 +44, +76부터 빨간 선이 그어진다. [오답 확대](../evidence/V-02/c8/C05-board-detail.jpg) |
| V00_C08 +37~47 | 빠른 카메라 이동 중 X의 윤곽이 둘로 보였다. | 이동 중에도 현재 포즈 한 번만 합성한다. [비교](../evidence/V-02/c8/V00_C08-compare.png) |
| V00_C10·C12 +65~70 | X의 노랑·회색·꿈 색이 한 포즈 사이에 바뀌었다. | 불투명 본체를 유지하며 6프레임에 걸쳐 색을 바꿨다. C12 마지막 15프레임은 완성된 두 장면을 녹여 개별 레이어의 잔상을 없앴다. [인코딩 후 색 측정](../evidence/V-02/c8/encoded-color.json) |
| V00_C12 종이, V20_C03 두루마리, V20_C07 조각의 이동 구간 | 회전한 소품에서 하단 글씨만 잘리거나 자막 띠 안으로 내려갈 수 있었다. | 인쇄 면적을 소품 좌표에서 계산해 필요한 만큼 종이와 그림자를 함께 올렸다. [조각 비교](../evidence/V-02/c8/V20_C07-compare.png) |
| V00_C14 +8~17 | +12에만 길게 늘어난 X가 다음 프레임에서 갑자기 줄었다. | 변형을 +8~16에 나누고 +17 착지 시점을 보존했다. [비교](../evidence/V-02/c8/V00_C14-compare.png) |
| V00_C16 +87~107 | 보고된 +97의 화면 전체 보라색 튐은 c7 원본과 a4 휴대폰 파일에서 재현되지 않았다. | 인물 질감의 난수 기준을 컷 내에서 고정했다. +97에서 양옆 프레임보다 보라 성분이 24단계 이상 동시에 오른 면적은 c7·c8·a4/a5 휴대폰판 모두 0%. +87~107 중 c8 최대는 0.0761%, a5 휴대폰은 0.0681%였다. +165부터 게임 화면으로 이어지는 30프레임 전환은 유지했다. [앞뒤 프레임](../evidence/V-02/c8/V00_C16-encoded-color.png) |
| V20_C03 +23~34 | +28 한 프레임에서만 펼쳐진 두루마리 폭이 튀었다. | 폭 변화가 펼침과 되감기에 연속으로 이어지도록 했다. 효과음 중심은 +28이다. [비교](../evidence/V-02/c8/V20_C03-compare.png) |
| V20_C04 +23·+65·+92 | 찢긴 문서의 문구가 파수꾼과 X의 앞에 뜰 수 있었다. | 문서에 글씨를 그린 뒤 두 인물을 합성했다. [비교](../evidence/V-02/c8/V20_C04-compare.png) |
| V21_C02 +52~58 | 회랑과 파수꾼이 한 프레임에 교체됐다. | 세트와 파수꾼이 같은 구간에서 넘어가도록 했다. [비교](../evidence/V-02/c8/V21_C02-compare.png) |
| V20_C02 +67, V20_C06 +112 | c8 중간본에서는 조명 원화가 종이의 식을 덮었고 색칠한 지도 조각이 번호 1~4를 가렸다. | 조명과 지도 채색을 인쇄 아래에 두고 V20과 a5 세 배포본을 다시 만들었다. 실제 인코딩 화면의 다섯 영역에서 선명하게 구분되는 4,700표본 모두 수정 전보다 c7 원래 획의 픽셀 값에 가까워졌다. [수정 전후 확대](../evidence/V-02/c8/printed-surfaces.jpg) · [영역별 측정](../evidence/V-02/c8/printed-surfaces.json) |

### 3. 질문 카드 A

본편 V00_C11은 분필 칠판 A안이다. 한글 자모를 실제 획으로 나누고 분필 끝을 진행 중인 획에 붙였다. 글자별 시작 간격과 획 길이, 쉼표 뒤 멈춤을 달리했다. 마지막 물음표는 C03 빈칸과 같은 금빛 점선 테두리에서 빛난다. 두 쪽의 승인 원문과 한 줄 배치, 마지막 글자 뒤 45프레임 유지, X가 글씨 앞에 있는 레이어 순서를 검사했다. 이번 출력에 B·C 변주는 없다. [두 쪽의 쓰기 과정](../evidence/V-02/c8/V00_C11-keyframes.jpg)

### 4. 목소리 없는 a5

a4에 실제 적용됐던 음악의 2.1kHz 감쇄(−1.5dB)를 제거했다. a4 믹서에 음성 신호로 작동하는 덕킹은 없었다. a5의 음성 트랙·음성용 EQ·음성용 덕킹은 모두 0이며, 행동 효과음을 위한 −2/−3dB 음악 감쇄만 남겼다. V00_C01~05·C07~08·C10에는 B09의 앞 악구를 작게 깔고 C06·C09·C11의 고요함을 유지했다. C12의 본격적인 B09 진입, V20의 B15, V21의 B02를 보존했다. V00 끝의 PCM 3,200샘플은 기존 게임 루프 꼬리와 일치한다. [믹스 설계와 편별 측정](../evidence/V-02/a5/mix-design.json)

이전 음성 예정 구간 29곳의 실제 AAC 디코딩 음량을 같은 샘플 범위에서 대조했다. 아래는 전체 대역 RMS(dBFS)이며 전체 표에 1~4kHz 측정도 있다. [29곳 전체 측정](../evidence/V-02/a5/measurements.json)

| 이전 음성 구간 | a4 | a5 | 차이 |
| --- | ---: | ---: | ---: |
| V00_C01 | −19.219 | −19.668 | −0.449dB |
| V00_C03 | −25.345 | −21.527 | +3.818dB |
| V00_C04 | −26.155 | −21.759 | +4.396dB |
| V00_C08 | −17.580 | −15.900 | +1.680dB |
| V00_C06 / C11 | 둘 다 −150 미만 | −115.547 / −131.162 | 측정 바닥 아래 구간 |
| V20_C03 / V21_C05 | −18.566 / −18.607 | −18.532 / −18.691 | +0.034 / −0.084dB |

기존 녹음 125건의 선택 테이크를 SHA-256으로 확인했다. 파형에서 공격음 시작을 재고 장면의 접촉·정점과 맞췄다. 이 중 98건은 코드상 접촉 시점, 27건은 연속 동작의 강조 시점이다. 최대 오차는 **0.01프레임**이다. 재측정한 스펙트럼 중심이 1.5kHz 미만인 효과음은 **101/125건(80.8%)**이다. C04 쓰기 접촉은 +13·+63·+113, 지우기 접촉은 +32·+82·+132, 마지막 지우개 정지는 +140이다. [효과음 사건 표](../evidence/V-02/a5/events.csv) · [파형 측정](../evidence/V-02/a5/cue-audit.json) · [출처·크레딧](../evidence/V-02/a5/credits.json)

## 변경 파일

| 경로 | 파일·산출물 |
| --- | --- |
| `video/src/film/v5/candidates/V02C/` | 장면·그리기·렌더 변경은 `Stage.tsx`, `Films.tsx`, `acting.ts`, `action-performance.ts`, `drawing.ts`, `effects.ts`, `props.ts`, `content-layer.ts`, `zeta.ts`, `render-feedback.mjs`. 새 구현은 `physical-stage.ts`, `legacy-ink-matte.ts`, `chalk-question.tsx`. |
| 같은 영상 소스 경로 | `natural-preflight.mjs`, `natural-preservation.py`, `natural-qa.py`, `natural-review.py`, `natural-color.py`, `natural-surface-check.py`, `natural-evidence.py`, `natural-secret-check.py` |
| `video/src/film/v5/candidates/V02A/` | `natural-mix.py`, `package.py`, `check-delivery.py`. 공용 믹스 도구는 가져오기만 할 때 기존 출력 폴더를 만들지 않도록 했다. |
| `video/out/film-v5/candidates/V-02/c8/`, `a5/` | 무음 마스터 3편·30컷 비교·스트립·깊이 검사, 상영 및 비교 MP4 3개·음향 사건·측정·크레딧 |
| `docs/evidence/V-02/c8/`, `a5/`, `docs/specs/V-02j_NATURAL.report.md` | 검사 사본과 그림, 입력 보존 기록, 이 보고서 |

## 테스트와 한계

| 무음 마스터 | 프레임 / 길이 | 크기(바이트) | qa-film |
| --- | ---: | ---: | --- |
| [V00](../../video/out/film-v5/candidates/V-02/c8/V00.mp4) | 2,220 / 74초 | 161,278,181 | PASS |
| [V20](../../video/out/film-v5/candidates/V-02/c8/V20.mp4) | 1,035 / 34.5초 | 83,635,156 | PASS |
| [V21](../../video/out/film-v5/candidates/V-02/c8/V21.mp4) | 930 / 31초 | 110,776,301 | PASS |

| 배포본 | 해상도 | 크기(바이트) | 통합 음량 / 진짜 최고점 |
| --- | ---: | ---: | --- |
| MIX | 1920×1200 | 359,555,855 | −15.85 LUFS / −2.50 dBTP |
| MIX-phone | 1280×800 | 19,604,465 | −15.85 LUFS / −2.50 dBTP |
| c7 왼쪽 · c8 오른쪽 비교 | 1280×400 | 14,232,291 | 무음 |

세 마스터는 1920×1200 30fps H.264다. 자막이 있는 4,110프레임에서 원문과 쪽 일치, 쪽마다 한 줄, scaleX=1을 확인했다. 잘림·쪽 전환 튐·얼굴의 22% 띠 침범·효과 글자와 자막 겹침·AI 허용 영역 밖 파랑/청록은 모두 0이다. 세 편 모두 1초당 번쩍임은 최대 1회, 마지막 글자 유지 최솟값은 45프레임이었다. V00 마지막 프레임과 게임 인계 그림의 평균 절대 픽셀 차이는 1.695(기준 ≤2)였다. 활동 컷 27개 중 25개가 움직임 프레임 쌍 40% 이상이었다. V21의 끝 30프레임은 지정 포즈 유지도 통과했다. [전체 검사](../evidence/V-02/c8/checks.json) · [마스터 SHA-256](../evidence/V-02/c8/master-render.json)

세 배포본은 모두 4,185프레임을 끝까지 디코딩했고 프레임 타임스탬프가 연속이었다. 원해상도 MIX의 영상 패킷은 무음 c8 세 편과 일치했다. 원해상도·휴대폰 MIX의 AAC 패킷 SHA-256도 일치했다. 편별 믹스의 LUFS/dBTP는 V00 −15.61/−1.87, V20 −16.08/−2.00, V21 −16.01/−3.59였다. [배포 검사](../evidence/V-02/a5/delivery-checks.json)

주요 실행 명령을 아래에 적었다. PowerShell 변수는 명령에 쓰인 경로를 나타낸다. 영상 마스터는 전체 렌더 뒤 수정 컷만 재렌더·조립했다. 최종 V20 C02·C06은 아래의 별도 부분 렌더와 조립을 거쳤다. 편별 검사는 내부에서 기존 `docs/evidence/V-01/kit/qa-film.mjs`를 승인 V5와 해당 MP4로 실행한다.

```powershell
$vis = 'video/src/film/v5/candidates/V02C'
$aud = 'video/src/film/v5/candidates/V02A'
node "$vis/natural-preflight.mjs"
python -B -X utf8 "$vis/natural-preservation.py"
python -B -X utf8 "$vis/natural-review.py" c7
node "$vis/render-feedback.mjs" --natural --master
node "$vis/render-feedback.mjs" --natural --depth-controls
python -B -X utf8 "$vis/natural-surface-check.py" before
node "$vis/render-feedback.mjs" --natural --refine --parts-only V20_C02 V20_C06
node "$vis/render-feedback.mjs" --natural --assemble V20
python -B -X utf8 "$vis/natural-surface-check.py" after
python -B -X utf8 "$vis/natural-review.py" c8
python -B -X utf8 "$vis/natural-qa.py" V00
python -B -X utf8 "$vis/natural-qa.py" V20
python -B -X utf8 "$vis/natural-qa.py" V21
python -B -X utf8 "$vis/natural-qa.py" --aggregate
python -B -X utf8 "$aud/natural-mix.py" mix
python -B -X utf8 "$aud/natural-mix.py" deliver
python -B -X utf8 "$aud/check-delivery.py" --natural
python -B -X utf8 "$vis/natural-color.py"
python -B -X utf8 "$vis/natural-evidence.py"
node video/node_modules/typescript/bin/tsc -p video/tsconfig.json --noEmit
python -B -X utf8 "$vis/natural-preservation.py"
python -B -X utf8 "$vis/natural-secret-check.py"
```

## 원본 보존

시작 전 기록한 1,279개 입력 파일의 SHA-256을 최종 파일과 대조해 변경 0개를 확인했다. c7·a4 산출물과 증거, 원화·음원, V5, package/lock이 포함된다. V5 SHA-256은 `2ab3d13e3f8ecaedc1db0a910369aba15da2114c0e9036d32c0ab0d1f28443fb`이다. 기준 커밋은 `64e5c7741819e9d9ec4b34833e4a00aab20849ed`, 체크포인트는 `cp21-r3`다. 승인 명세·전달문·범위 해시도 확인했다. 원화·음향 다운로드, 새 설치, 업로드는 없었다. SFXMint는 로컬 키 유출 대조에만 사용했다. [입력 해시](../evidence/V-02/c8/input-sha256.json) · [보존 결과](../evidence/V-02/c8/preservation.json) · [키 값이 없는 검사 결과](../evidence/V-02/c8/credential-check.json)

## TODO(design)

Master의 렌더 승인과 실제 휴대폰·행사 스피커에서의 청취는 남아 있다. 특히 C11의 손글씨 리듬과 마지막 물음표의 밝기, V00 초반 음악과 조용한 컷 사이의 대비는 실물 상영 환경에서 판단할 항목이다.

## 자체 추론

X가 고개를 들면서 칠판을 읽게 할 수 있도록 C03의 위치와 높이를 정했다. C05의 앞쪽 책 한 권, C11의 쉼표 뒤 호흡, V00 초반에 B09의 같은 악구를 낮게 쓰는 구간과 음량은 명세 안에서 정한 구현 선택이다. C16의 +97은 전체 화면 색이 튄 원인을 특정할 수 없어 원본·배포본의 실제 수치를 함께 남겼다.

## 명세 이탈

일반 `node tools/control/cp.mjs check V-02`의 출력 경로가 7절 쓰기 범위 밖이므로 기록 전에 중단했다. 같은 검사를 메모리 출력으로 실행하고 허용된 c8 증거 폴더에 결과를 저장했다. 기존 Master 검사 원본은 보존했다. TypeScript 검사와 제작물 QA는 통과했으며, 운영 검사 자체에는 아래 실패 항목이 남아 있다. [운영 검사 기록](../evidence/V-02/c8/preflight.json)

## 알려진 문제

- Master 기록의 승인 C04·보호 C06은 PASS였다. 이 샌드박스에서는 Git 소유권 검사와 프로세스 조회 권한 때문에 C04·C05가 FAIL로 표시됐다. master ref, 승인 해시, 현재 실행 기록을 직접 확인했다. 전역 Git 설정은 건드리지 않았다.
- C11 자격 증명 패턴 검사는 이전 수학 기호 변수와 중간 웹 번들의 라이브러리 변수명을 검출했다. 수학 기호 변수는 이름을 바꿨다. 외부 호출 없이 실제 SFXMint 키와 로컬 텍스트 산출물을 대조한 결과는 위 키 검사에 기록했다.
- 중단된 렌더의 임시 폴더 `c8/render-qZY8yq`, `c8/render-VMrzkV`가 합계 약 653MiB 남아 있다. 두 폴더를 지정한 재귀 정리는 자동 승인 심사에서 차단됐다. 상영 파일·검사 사본과 구분되는 로컬 작업 캐시다.

## commit 여부

Git add·commit·push 모두 수행하지 않았다.
