# V-02s · V-02s-r1

## 완료 내용

V5의 V00_C02 한 컷을 셀 애니메이션, 분필 한 줄, 픽셀 아트로 제작했다. 초안 `s1`을 1배속으로 보고 스타일별로 한 가지씩 고친 판이 `s2`다. 비교 영상에서 왼쪽 위는 기존 b6, 오른쪽 위는 셀, 왼쪽 아래는 분필 선화, 오른쪽 아래는 픽셀이다. 휴대폰본은 같은 5초를 두 번 재생한다. [수정판 비교](../../video/out/film-v5/candidates/V-02/s2/compare.mp4) · [휴대폰본](../../video/out/film-v5/candidates/V-02/s2/compare-phone.mp4) · [초안 비교](../../video/out/film-v5/candidates/V-02/s1/compare.mp4)

| 스타일 | 컷에서 보이는 동작과 구현 위치 | 초안에서 본 문제와 수정 결과 |
|---|---|---|
| S1 셀 애니메이션 | D의 선정 원화에서 분리된 교실 배경에 안료의 명암 단계를 줄였다. X의 굵은 윤곽은 2~3프레임마다 네 가지 난류 시드를 순환한다. 평상시는 12fps, 이탈·충돌만 30fps다. f31에 세로를 172% 더 늘린 한 프레임, f31·101의 손그림 가루와 별, 마지막에 곱하기 12% 종이 결을 넣었다. `prepare.py:38`, `Cel.tsx:21,43,46,59,64,67` | 작은 x가 예비 동작에서 더하기표로 읽혔다. 첫 x를 키우고 기울기를 제한했다. 떨어질 때 칠판에 끊긴 분필 자국이 잠깐 남아 이탈 위치를 보여 준다. |
| S2 분필 한 줄 | 같은 끝점을 공유하는 선을 x → 낙하 곡선 → X의 네 팔 → 두 눈 → 분필의 비행 궤적으로 이었다. 3.6px 둥근 선과 거친 가장자리, 빛나는 끝점, 끝점을 따르는 카메라를 사용했다. 모서리에서 베지에 (0.65, 0, 0.35, 1)로 감속한다. f109~132에 노란 면이 차오르고 f117에 분필과 가루가 홈에 닿는다. `Line.tsx:23,34,38,47,62,75,78,81`, `motion.ts:5` | 처음 그린 x가 작은 고리처럼 보였다. 한 획 안에서 같은 팔을 되짚고 반대 대각선으로 꺾도록 바꿨다. 수정판 f15에 교차점이 보인다. |
| S3 픽셀 아트 | 320×200 캔버스에서 교실, X·분필, 앞쪽 램프와 책을 따로 그렸다. 정수 좌표 시차, 4×4 디더링, 10fps 스프라이트, 착지 압축과 충돌 먼지를 사용했다. 960×600에서 최근접 3배, 최종 1920×1200에서 6배다. 기본 팔레트는 게임 갸루 맵과 D 그림에서 고른 서로 다른 23색이다. 수정판은 칠판용 네 색을 같은 D 그림의 표본으로 교체했다. `Pixel.tsx:8,22,71,98,105,118,133` | 꽂힌 분필이 몸의 밝은 테두리에 묻혔다. 길이를 15→24, 폭을 4→6 내부 픽셀로 키우고 밝은 단면과 짙은 경계를 남겼다. |

각 스타일의 마지막 자세, 자막 완성 상태와 6프레임 간격의 움직임은 다음 파일에서 확인할 수 있다.

| 스타일 | 5초 영상 | 25장 스트립, f0~144 | 대표 프레임 f144 |
|---|---|---|---|
| 셀 | [영상](../../video/out/film-v5/candidates/V-02/s2/V00_C02-S1.mp4) | [스트립](../../video/out/film-v5/candidates/V-02/s2/V00_C02-S1-strip.png) | [PNG](../../video/out/film-v5/candidates/V-02/s2/V00_C02-S1-frame144.png) |
| 분필 | [영상](../../video/out/film-v5/candidates/V-02/s2/V00_C02-S2.mp4) | [스트립](../../video/out/film-v5/candidates/V-02/s2/V00_C02-S2-strip.png) | [PNG](../../video/out/film-v5/candidates/V-02/s2/V00_C02-S2-frame144.png) |
| 픽셀 | [영상](../../video/out/film-v5/candidates/V-02/s2/V00_C02-S3.mp4) | [스트립](../../video/out/film-v5/candidates/V-02/s2/V00_C02-S3-strip.png) | [PNG](../../video/out/film-v5/candidates/V-02/s2/V00_C02-S3-frame144.png) |

## 변경 파일

- `video/src/film/v5/candidates/V02S/`에 독립 진입점 `index.ts`, 등록·자막·비교 레이아웃 `Styles.tsx`, 공통 박자 `motion.ts`, 스타일 구현 `Cel.tsx`, `Line.tsx`, `Pixel.tsx`, 준비·렌더·검사·재생 도구 `prepare.py`, `render.mjs`, `verify.py`, `playback.mjs`를 추가했다.
- `video/public/art/film-v5/V02D/style-test/`에 `cel-classroom.png`, `paper.png`, `palette.json`, 프레임 무손실 비교 입력 `baseline.mp4`, `provenance.json`을 추가했다. 참조한 기법 설명, MIT 표기와 참조 커밋 `96dbd78980df351f416f2940513c3cb32dfff504`는 작업 명세에 근거했다. 그림과 경로는 로컬 자료로 제작했다. [출처와 입력·파생 해시](../../video/public/art/film-v5/V02D/style-test/provenance.json)
- `video/out/film-v5/candidates/V-02/{s1,s2}/` 각 판에 단독 영상 3개, 비교 영상 2개, 스트립 3개, 대표 프레임 3개를 저장했다. `docs/evidence/V-02/{s1,s2}/`에는 판별 측정값·해시·레이아웃·재생 기록이 있다. 이 파일이 지정 보고서다.

## 테스트와 한계

### 움직임

192×120 면적 축소 회색조의 위쪽 93행을 사용했다. 인접 프레임 사이 밝기 차의 절댓값이 6을 넘는 화소를 세고, 해당 화소가 2% 이상인 프레임 쌍의 비율과 변화 면적 평균을 구했다. 각 영상의 분모는 149쌍이다. b6는 원본 영상에서 직접 잘라 재측정했다. [초안 측정](../evidence/V-02/s1/dynamics.json) · [수정판 측정](../evidence/V-02/s2/dynamics.json)

| 스타일 | 초안 움직인 쌍 | 수정판 움직인 쌍 | 수정판 비율 | 초안 → 수정판 평균 변화 면적 |
|---|---:|---:|---:|---:|
| 기존 b6 | 61 | 61 | 40.94% | 3.06% → 3.06% |
| S1 셀 | 69 | 71 | 47.65% | 2.74% → 2.83% |
| S2 분필 | 88 | 87 | 58.39% | 3.22% → 3.14% |
| S3 픽셀 | 71 | 71 | 47.65% | 4.65% → 3.98% |

분필 선화에서 변화가 가장 자주 일어났다. 한 번에 바뀐 화면의 넓이는 픽셀이 가장 컸다. 셀은 b6보다 움직인 프레임이 많았고 프레임당 평균 변화 면적은 작았다.

### 화면·인코딩

- 세 단독 영상은 각각 1920×1200, 30fps, 150프레임, H.264 yuv420p CRF 16, 오디오 스트림 0개다. 비교본도 같은 규격이다. 휴대폰본은 1280×800, 300프레임이며 25,000,000바이트 이하를 검사했다. 왼쪽 위 입력은 b6 전역 f135~284다. 원본과 잘라낸 입력의 전체 해상도 YUV 디코딩 해시가 150프레임 모두 같았다. 완성 비교본에서도 이름표 영역을 제외한 네 칸을 같은 시각의 원본과 대조했다. [프레임별 동일성](../evidence/V-02/s1/baseline-frames.json) · [수정판 출력·동기 검사](../evidence/V-02/s2/checks.json)
- 자막은 b6의 `Subtitle`과 V5의 승인 문장 33자를 그대로 사용했다. 맑은 고딕 28px, 좌우 48px, 아래 24px, 글자당 2.5프레임이다. f0에 첫 글자, f80에 문장 전체가 보이고 f149까지 유지된다. 각 스타일 150프레임의 글자 내용·한 줄 배치와 하단 띠의 디코딩된 글자 모양을 확인했다. 수정판 세 영상에서 b6와 글자 경계 차이가 최대 0px였고 글자 마스크 교집합/합집합의 최솟값은 99.5482%였다. [자막 기록과 디코딩 검사](../evidence/V-02/s2/checks.json)
- 화면에서 칠판의 x, 둥근 노란 X, 긴 짙은 갈색 눈 두 개, 깜빡임과 위쪽 홈의 분필을 확인했다. 사람이나 영어 단어는 보이지 않았다. 승인 자막의 인물명 X와 칠판의 수학 기호는 보존했다. 수정판 세 단독 영상의 파랑·청록 검출은 각각 0픽셀이다. 기준은 전체 해상도 디코딩 RGB의 Pillow HSV H 122~178, S ≥64, V ≥55다. 2×2 비교본과 휴대폰본도 전체 프레임을 별도로 검사했다. [단독 화면 검사](../evidence/V-02/s2/checks.json) · [비교본 색·섬광 검사](../evidence/V-02/s2/comparison-screen.json)
- 30프레임 이동 창에서 화면 25% 이상에 걸친 반대 방향의 밝기 변화 쌍을 세었다. 수정판에서 1초당 최대 검출 횟수는 0이었다. 확대 화면과 스트립에서도 밝은 가루가 충돌 지점 주변에 머무는 것을 확인했다. 밝기 검사는 192×120 회색조 근사이며 의학적 광과민성 인증은 수행하지 않았다.
- 초안에서 단독 분필 75픽셀·픽셀판 31픽셀이 금지색 범위에 들어갔다. 수정판에서 칠판 안료와 인코더의 색차 정밀도를 조정했다. 4분할 이름표에서 다시 잡힌 글자 가장자리는 명도 단일 채널로 합성했다. 최종 축소·압축에서는 픽셀 칸과 휴대폰 축소본의 청록 경계 부근 색차에 여유를 주었다. 단독 마스터 세 파일의 해시를 재확인한 뒤 비교 영상 두 개만 교체했다. [비교 인코딩 수정 이력](../evidence/V-02/s2/comparison-repair.json)
- 최종 비교본은 5,742,452바이트, 휴대폰본은 5,567,838바이트다. 최종 4분할 150프레임과 휴대폰본 300프레임 전체에서 금지색은 각각 0픽셀이었다. 초안과 최종 비교본을 설치된 Chrome에서 1배속으로 끝까지 재생했고, 최종 파일 두 개의 드롭 프레임은 각각 0이었다. 실제 휴대폰의 화면 크기·밝기·색재현과 사용자 선호는 확인하지 않았다. [초안 재생](../evidence/V-02/s1/playback.json) · [최종 파일 재생](../evidence/V-02/s2/playback-final.json)

### Remotion 규칙 대조

0절 순서대로 `.agents/skills/remotion-best-practices/SKILL.md`, `remotion-markup/SKILL.md`, 같은 폴더의 `timing.md`, `effects.md`, `images.md`, `remotion-render/SKILL.md`를 읽었다. 추가로 `remotion-markup/compositions.md`, `ffmpeg.md`, `motion-blur.md`의 관련 항목을 참조했다. 스킬은 4.0.548이며 실행과 타입 검사는 설치본 4.0.542로 했다. 아래 구현 파일의 기준 디렉터리는 `video/src/film/v5/candidates/V02S/`다.

| 규칙 | 스킬 파일:줄 | 구현 파일:줄 | 준수 결과 |
|---|---|---|---|
| 명시한 영상·등록 단위로 렌더 | `remotion-best-practices/SKILL.md:86`, `remotion-render/SKILL.md:21` | `index.ts:3`, `Styles.tsx:52`, `render.mjs:35` | 독립 진입점과 ID 4개 확인, 프롬프트 없이 실행 |
| 로컬 프레임에서 애니메이션·자막 계산 | `remotion-markup/SKILL.md:20,33` | `Cel.tsx:21`, `Line.tsx:27`, `Pixel.tsx:92`, `Styles.tsx:31` | 프레임 훅과 보간으로 처리, 자막은 카메라 밖에 고정 |
| 베지에 감속·계단 시간 사용 | `remotion-markup/timing.md:59,100` | `motion.ts:5,9`, `Line.tsx:65`, `Pixel.tsx:98` | 구간별 감속과 12/10fps 작화 박자 확인 |
| 지정 요소에만 효과 적용 | `remotion-markup/effects.md:8` | `Cel.tsx:43,46`, `Line.tsx:47,62` | SVG 난류·변위를 윤곽에만 적용, 신규 패키지 0개 |
| 로컬 그림 참조와 크기 명시 | `remotion-markup/SKILL.md:105`, `remotion-markup/images.md:3` | `Cel.tsx:38,67` | `staticFile`, `Img`와 명시 크기 사용 |
| 시험 렌더·브라우저 선택 | `remotion-render/SKILL.md:9,49` | `render.mjs:22,46` | `isProduction:false`. 번들 브라우저 실행 파일이 없어 기존 b6와 같은 설치형 Chrome 사용. 다운로드 차단 |
| 실제 렌더 화면으로 점검 | `remotion-markup/SKILL.md:327` | `verify.py`, `playback.mjs` | 전체 디코딩, 스트립, 1배속 재생 확인 |

### 실행 명령

저장소 루트에서 실행했다. 아래 예시의 `$src`는 `video/src/film/v5/candidates/V02S`다. 출력은 판별로 보존하며 기존 결과가 있는 경로에는 새 초안을 쓰지 않는다.

```powershell
$src = 'video/src/film/v5/candidates/V02S'
python -B "$src/prepare.py"
node "$src/render.mjs" 1 preflight
node video/node_modules/typescript/bin/tsc --noEmit --strict --jsx react-jsx --esModuleInterop --resolveJsonModule --module ESNext --moduleResolution Bundler --target ES2022 --lib ES2022,DOM --skipLibCheck "$src/index.ts"
node "$src/render.mjs" 1
python -B -X utf8 "$src/verify.py" s1
node "$src/playback.mjs" s1
node "$src/render.mjs" 2
python -B -X utf8 "$src/verify.py" s2
python -B -X utf8 "$src/verify.py" s1 comparison-screen
python -B -X utf8 "$src/verify.py" s2 comparison-screen
node "$src/render.mjs" 2 repair-comparison
python -B -X utf8 "$src/verify.py" s2 refresh-comparison
node "$src/playback.mjs" s2 final
```

단독 영상은 Remotion에서 960×600 구성에 scale 2를 적용했다. 비교 영상은 비교 컴포지션에서 이름표를 렌더하고, FFmpeg로 실제 단독 마스터 세 편과 b6 구간을 동일 PTS로 조립했다. 수정판 개별 렌더 시간은 셀 27.8초, 분필 22.5초, 픽셀 14.1초였다. 임시 번들과 브라우저 재생용 파일은 OneDrive 밖 시스템 임시 폴더를 사용했다. V-02-r8의 수정판 비교본 생성 뒤에 이 작업의 첫 단독 렌더를 시작했다.

## 원본 보존

기준 커밋 `3ef5c4669710192219985e29feb143a9fc98ffba`, 체크포인트 `cp20-r2`, 정규화 명세·전달문·승인 범위 해시를 대조했다. 실행 직전 Master 기록에서 C04는 PASS, C05는 사용자가 병행 지정한 V-02-r8·G-02e-r2로 FAIL이었다. 현재 셸의 Git은 다른 소유자로 판정되어 HEAD 참조 파일을 읽어 기준을 확인했다. 검사 결과를 보호 경로에 다시 쓰는 자체 `cp.mjs check V-02s` 호출은 기록 교체 전에 중단했고, Master가 생성한 원래 결과와 별도 해시 대조를 사용했다. [승인 대조](../evidence/V-02/s1/approval.json)

V5 SHA-256은 `2ab3d13e3f8ecaedc1db0a910369aba15da2114c0e9036d32c0ab0d1f28443fb`, 선정 D 원화는 `e25f2afe140656875eff8d84edb57776d21ecde8880c69529e4d27d6670be182`, b6 V00은 `2c4214aea7ee3c29da98cf7e5ee49af58ba29bb56623eba8785a3a67f1e09cda`다. 사용한 배경 층, 갸루 맵, 대본 미러, video package/lock도 처음과 끝의 SHA-256이 일치했다. 이 작업의 쓰기는 허용 경로와 명세에 지정된 외부 임시 폴더에 한정했다. 별도 게임·영상 통합, 외부 전송, Git 쓰기 작업은 수행하지 않았다. [보존 입력 목록](../evidence/V-02/s2/checks.json)

## TODO(design) · 25편 적용 시 작업량

**셀 애니메이션.** 선정된 D 교실 원화와 배경 분리층을 재사용할 수 있다. 새 컷마다 움직일 대상의 윤곽·가려진 배경·접촉 위치를 정하고, 예비 동작과 스미어, 충돌 후 자세를 맞추는 일이 남는다. 같은 방의 컷은 배경과 종이 결을 공유할 수 있다. 가림이 복잡한 장면은 윤곽이 원화에서 떠 보이거나 분리 흔적이 남을 위험이 크다.

**분필 한 줄.** 종점 추적, 필압 표현, 채움과 카메라는 다시 쓸 수 있다. D 원화는 구도 참고로 쓰고 컷마다 행동을 설명하는 연속 경로, 방향을 꺾을 지점, 얼굴의 완성 순서를 새로 그려야 한다. 이 컷은 12개 구간을 연결했다. 여러 인물이 겹치거나 글자를 읽어야 하는 컷에서는 되짚는 선이 표정이나 기호와 섞이는 것이 주된 위험이다.

**픽셀 아트.** 한 번 만든 X 스프라이트와 소품, 팔레트, 같은 방의 레이어는 여러 컷에 쓸 수 있다. 새 장소마다 낮은 해상도의 배경·앞쪽 소품을 만들고, 새 행동마다 정수 좌표 포즈와 카메라의 박자를 맞춰야 한다. 이번처럼 작은 소품은 원래 칸에서도 읽히고 4분할에서도 보이는지 따로 검수해야 한다. 세 단락은 한 컷 구현에서 산정한 작업 종류이며 25편의 총공수는 실측하지 않았다.

스타일 채택과 본편 미술 방향은 사용자·Master 검수에 남긴다.

## 자체 추론 · 명세 이탈 · 알려진 문제

- 비교용 대표 프레임은 자막과 분필이 모두 자리 잡은 f144로 정했다. “영어 없음”은 승인 자막의 이름 X와 칠판에서 떨어지는 수학 기호 x를 보존하고 새 영어 문구를 넣지 않는 것으로 적용했다.
- 번들 브라우저 대신 설치형 Chrome을 썼고, 비교본은 실제 마스터를 조립하는 방식으로 만들었다. 외부 저장소 코드나 그림은 내려받지 않았다. 픽셀판의 선택 사항인 CRT 주사선은 생략했다.
- 첫 단독 렌더에서는 검사 옵션이 컴포지션 속성 확정 뒤에 전달되어 자막 로그가 비었다. 수집 방식을 고친 뒤 영상과 150개 기록을 함께 저장했다. 초안 검사 JSON 기록 중 NumPy 불리언 직렬화도 고쳤다. 양쪽 모두 재측정한 값으로 보고했다.
- 수정판 DOM 위치 측정에서 분필 f1과 픽셀 f0이 띠 밖으로 표시됐다. 같은 두 프레임을 포함한 최종 인코딩의 글자 위치와 모양을 b6와 비교해 경계 차이 0px를 확인했다. 원래 DOM 판정도 증거에 남겼다. 실물 휴대폰의 재생 품질과 기법의 사용자 선택은 미검증이다.

## Commit 여부

Stage·commit·push 0회.

