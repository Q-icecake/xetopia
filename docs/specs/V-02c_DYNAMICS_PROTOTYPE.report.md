# V-02 · V-02-r8

## 완료 내용

**p2 기술 검사 통과.** 네 컷의 A·B·C 시제품 12개와 24초 비교 영상 2개를 만들었다. 첫 칸에는 편별 b6 완성 영상의 해당 프레임을 사용했다. 사용자의 강도 선택과 Master의 연출 검수는 대기 중이다.

- [최종 비교 영상 · 1920×1200](../../video/out/film-v5/candidates/V-02/p2/compare.mp4) · [휴대폰용 · 1280×800, 4.60 MB](../../video/out/film-v5/candidates/V-02/p2/compare-phone.mp4)
- [최종 개별 영상 12개와 6프레임 스트립 12개](../../video/out/film-v5/candidates/V-02/p2/) · [초안 비교 영상](../../video/out/film-v5/candidates/V-02/p1/compare.mp4)
- [p2 움직임 측정](../evidence/V-02/p2/dynamics.json) · [전 프레임 화면 검사](../evidence/V-02/p2/screen.json) · [비교 영상 검사](../evidence/V-02/p2/comparison-check.json)

### 컷별 구현과 의도

| 컷 | 강도 | 추가한 동작과 의도 |
|---|---|---|
| V00_C05 노트 탑 | A | 책 더미가 계속 작은 각도로 흔들리고 두 번의 충격에 X가 숨을 멈췄다 움찔한다. 쌓아 올린 탑의 불안함을 길게 남겼다. |
| V00_C05 | B | 각 붕괴 앞에서 탑이 기울고 세 책 층이 시차를 두고 회전·반동한다. 충격 뒤 흙먼지와 짧은 흔들림, 두 번째 충격 뒤 7프레임 접근으로 시선을 X로 돌렸다. |
| V00_C05 | C | 충격마다 X의 몸폭이 커지고 높이가 줄어든다. 책의 속도선·종잇조각·두 번의 ‘쿵!’이 충격을 각각 짚는다. |
| V00_C08 깨어남 | A | X가 숨을 들이켜며 늘어나고 눈이 조금 커진다. 램프와 두 깊이의 먼지가 정적인 칠판 주변에서 움직인다. |
| V00_C08 | B | 웅크림과 신전, 눈빛과 ‘!’ 뒤 38–47프레임에 카메라가 칠판으로 돌아선다. 고정된 증명 위로 빛을 한 번 흘려 보낸다. |
| V00_C08 | C | 19–20프레임에 X를 길게 늘이고 팬에 속도선과 ‘번쩍!’을 얹었다. 몸이 먼저 깨고 시선이 뒤따라간다. |
| V20_C06 네 색 지도 | A | 네 색이 차례로 드러나며 가볍게 튄다. 그 박자에 맞춰 X가 몸을 흔들고 양쪽 촛불이 일렁인다. |
| V20_C06 | B | 18·46·74·102프레임을 색의 시작점으로 삼았다. 씨앗점에서 원형으로 번지는 물감과 반짝임, X의 작은 점프를 카메라가 따라간다. |
| V20_C06 | C | ‘톡!’과 물감 방울이 각 색의 시작을 표시한다. 네 번째 색에서 가장 크게 뛰어 한 문장의 마침표를 만든다. |
| V21_C02 시상대와 창 | A | 시상대가 내려앉으며 돌가루와 파편이 떨어진다. 창 다섯이 열리고 빛살 속에서 먼지가 계속 흐른다. |
| V21_C02 | B | 붕괴의 반동 뒤 같은 프레임에 다섯 창이 열린다. 광선과 확산광, 빛 번짐을 겹치고 카메라가 잠깐 뒤로 밀린다. |
| V21_C02 | C | 열리기 직전 47–52프레임 동안 그림 동작을 정지한다. 다음 프레임에 별빛·방사선·‘쾅!’이 함께 나오고 자막은 원래 박자를 이어간다. |

### 초안 검수와 수정 1회

p1 비교 영상 720프레임을 로컬 Chrome에서 1배속 재생하고 사건 프레임을 뽑아 보았다. 지도 C의 네 번째 점프에서 X 뒤로 둥근 금색 윤곽과 오른발 조각이 남았다. p2에서는 기존 몸 마스크에 원화의 연결된 금색 영역과 분필을 합쳤다. 가려졌던 벽은 주변 픽셀로 부드럽게 메우고, 바닥선은 같은 높이의 픽셀로 이어 붙였다. f106에서 발과 배경이 분리된 모습을 확인했다. [초안 비교 화면](../evidence/V-02/p1/compare-review.png) · [같은 프레임 수정 전후](../evidence/V-02/p2/map-jump-review.png)

별도로 p1의 노트 탑 B f45에서 H.264 디코딩 뒤 비허용 색상 4픽셀을 검출했다. p2는 첫 충격 부근의 잉크색을 미세하게 따뜻하게 보정했다. 이 컷과 지도 A·B·C를 다시 렌더했고 나머지 8개는 p1과 SHA-256이 동일하다. [초안 화면 검사](../evidence/V-02/p1/screen.json) · [재사용 영상 해시](../evidence/V-02/p2/reused.json)

## 변경 파일

| 경로 | 내용 |
|---|---|
| `video/src/film/v5/candidates/V02P/` | `art.tsx`, `scenes.tsx`, `accents.tsx`, `Compositions.tsx`, `index.ts` 구현. `probe-entry.tsx`, `render.mjs`, `compare.py`, `verify.py`, `playback.mjs`, `inputs.py`, `map_layers.py`, `repair_map.py`, `reuse.py` 제작·검증 도구. |
| `video/src/Root.tsx` | 등록 JSX 1줄과 해당 정적 import 1줄 추가. 두 줄을 제외한 바이트 해시가 b6 기록과 일치한다. |
| `video/public/art/film-v5/V02D/motion/p1/` | 지도 X·배경 각 2판, 원화·몸 마스크·레이어 해시와 수정 출처. 다른 컷은 기존 층을 사용했다. |
| `video/out/film-v5/candidates/V-02/{p1,p2}/` | 판마다 개별 MP4 12개, 비교 MP4 2개, 6프레임 간격 스트립 PNG 12개. |
| `docs/evidence/V-02/{p1,p2}/` | 움직임·화면·재생·비교·렌더 시간·출처 검사 및 육안 검수 이미지. |
| `docs/specs/V-02c_DYNAMICS_PROTOTYPE.report.md` | 이 보고서. |

## 테스트와 한계

### 움직임 측정

각 칸은 **화면의 2% 이상이 바뀐 프레임 쌍 비율 / 평균 변화 면적**이며 단위는 %다. FFmpeg bicubic으로 해상도를 192×120 회색조로 줄이고 위 93행에서 차의 절댓값이 6을 넘는 화소를 셌다. 분모는 컷 안의 인접한 149쌍 또는 134쌍이다. 편별 b6의 원래 프레임에서 같은 코드로 재측정해 Master 수치 네 개를 소수 첫째 자리까지 재현했다.

| 컷 | 지금 b6 | A 생기 | B 카메라 연출 | C 만화 연출 |
|---|---:|---:|---:|---:|
| V00_C05 | 38.9 / 3.01 | 35.6 / 2.80 | 39.6 / 8.42 | 41.6 / 8.60 |
| V00_C08 | 0.0 / 0.40 | 23.5 / 1.63 | 34.9 / 5.77 | 34.9 / 6.04 |
| V20_C06 | 0.0 / <0.01 | 15.4 / 0.75 | 39.6 / 6.57 | 40.9 / 6.89 |
| V21_C02 | 22.4 / 3.43 | 25.4 / 3.80 | 37.3 / 10.20 | 35.1 / 10.07 |

노트 탑 A에서 변화 면적과 움직인 시간은 b6보다 작았다. 깨어남 B와 C는 문턱을 넘은 프레임 수가 같고 C에서 움직인 면적이 더 컸다. 시상대 C는 의도적인 6프레임 정지가 있어 B보다 움직인 시간이 짧았다. [p1 수치](../evidence/V-02/p1/dynamics.json) · [p2 수치](../evidence/V-02/p2/dynamics.json)

### 영상·자막·색·동기화

- p2 변형 12개를 끝까지 디코딩했다. 앞 세 컷은 각각 150프레임, 마지막 컷은 135프레임이다. 모두 960×600, 30fps, H.264 yuv420p, CRF 16, 오디오 스트림 0개다. 각 스트립은 0프레임부터 6프레임 간격이다.
- A·B·C 총 1,755프레임에서 해당 시점 V5 원문과 표시 글자가 일치했다. 자막·말풍선 한 줄, 잘림·효과 글자 겹침 0프레임. 표정의 눈 경계로 검사한 얼굴 하단 최댓값은 y=357.24로 자막 띠 시작 y=468 위였다. V20·V21의 그림에 붙어 있는 눈은 원화 좌표를 기준으로 검사했다.
- 디코딩한 960×600 RGB 전체에 기존 Pillow HSV 기준(H 122–178, S≥64, V≥55)을 적용했다. 승인된 칠판 증명 다각형과 흐림 샘플의 카메라 변환, 3px 경계 여유를 적용한 뒤 AI 밖 파랑·청록은 0픽셀이었다. 창은 세 변형 모두 f53에서 열린 창의 수가 0개에서 5개가 되었다.
- 두 붕괴의 밝은 강조는 f44·76에서 각각 2프레임이다. 30프레임 구간의 의도한 섬광은 최대 1회였다. 화면 25% 이상에 10% 휘도 상승·하강이 10프레임 안에 짝을 이루는 별도 검사에서는 0회였고, 화면 전체 빨강도 0프레임이었다. 이 검사는 명시한 영상 기준에 한정한다.
- 비교판은 720프레임이다. 컷 시작은 0·195·390·585이며 사이마다 검정 15프레임과 다음 컷 이름 카드 30프레임을 확인했다. b6 원본 시작은 각 편의 f585·1020·660·120이다. 두 파일의 모든 칸을 해당 원본의 같은 프레임과 비교했다. 이름표와 경계 제외, 96×60 인코딩 Y 표본의 단일 프레임 평균 오차 최댓값은 큰 판 0.65, 휴대폰판 1.10(8비트)이었다. 큰 판은 로컬 Chrome에서 24초 1배속 완주, 디코딩 오류 0·드롭 0이었다. 실물 휴대폰 재생은 미검증이다. [프레임별 검사 요약](../evidence/V-02/p2/screen.json) · [동기화 검사](../evidence/V-02/p2/comparison-check.json) · [재생 기록](../evidence/V-02/p2/playback-1x.json)
- 실제 프로젝트 진입점 `video/src/index.ts`에서 등록 13개를 조회했다. 등록된 비교 컴포지션에서 네 사건 프레임을 별도 렌더해 출력 MP4의 각 칸과 대조했다. MP4는 확정된 12개 스트림과 b6 원본으로 FFmpeg에서 조립했다. [등록 목록](../evidence/V-02/p2/root-compositions.json) · [등록 컴포지션 대조](../evidence/V-02/p2/registered-compare-check.json)

### Remotion 스킬 및 설치본 확인

0절 지정 순서로 `.agents/skills/remotion-best-practices/SKILL.md`를 먼저 읽었다. 이어서 `.agents/skills/remotion-markup/`의 `SKILL.md`, `timing.md`, `transitions.md`, `motion-blur.md`, `effects.md`, `light-leaks.md`와 `.agents/skills/remotion-render/SKILL.md`를 읽었다. 스킬 문서는 4.0.548, 실행 패키지는 4.0.542다. 아래 소스 파일명은 `video/src/film/v5/candidates/V02P/` 기준이다.

| 규칙 | 파일:줄 | 지켰는지 |
|---|---|---|
| 명시한 시제품만 렌더하고 원본 보존 | `remotion-best-practices/SKILL.md:7`, `inputs.py:24` | 준수. 선택 원화·층의 원래 SHA를 대조했다. |
| 프레임에 따라 움직이고 카메라를 그림에만 적용 | `remotion-markup/SKILL.md:36`, `scenes.tsx:136`, `Compositions.tsx:67` | 준수. 자막은 그림 변환의 형제 요소다. 기존 층의 이미지 해석과 r6 눈 합성을 보존하려고 b6의 `Img` 방식을 재사용했다. |
| 보간 구간을 제한하고 반동은 spring으로 구성 | `timing.md:3`, `art.tsx:34`, `art.tsx:36`, `accents.tsx:46` | 준수. `interpolate`, `Easing.bezier`, `spring`과 프레임을 사용했다. |
| 겹치는 전환이 컷 길이를 줄이는 점을 반영 | `transitions.md:11`, `Compositions.tsx:79` | 준수. 검정과 카드는 별도 구간에 두고 원래 컷 길이를 유지했다. |
| 흐림 샘플은 양의 정수, 셔터 각도 0–360 | `motion-blur.md`의 shutterAngle·samples 절, `scenes.tsx:149` | 준수. 설치본 `@remotion/motion-blur/dist/cjs/CameraMotionBlur.d.ts:7` 확인. 책 충격과 10프레임 팬에 3샘플·235도를 썼다. |
| 픽셀 효과의 대상과 백엔드 확인 | `effects.md:55`, `probe-entry.tsx:6`, `render.mjs:69` | 준수. 실제 PNG를 켜짐·꺼짐으로 비교한 뒤 사용했다. |
| lightLeak 진행도 0→1, 캔버스 기반 대상 | `light-leaks.md:12`, `scenes.tsx:128` | 준수. `Solid` 위 국소 효과에 사용. 설치 타입 `@remotion/effects/dist/light-leak.d.ts:32`, `remotion/dist/cjs/effects/Solid.d.ts:239` 확인. |
| 난류·먼지는 같은 프레임에서 재현 | `accents.tsx:6`, `accents.tsx:10`, `accents.tsx:18` | 고정 seed의 `random`과 `@remotion/noise`의 `noise2D`. 카메라와 별개로 전경·후경의 속도가 다르다. |
| 렌더 대상 명시, 번들은 OneDrive 밖, 무음 | `remotion-render/SKILL.md:8`, `render.mjs:22`, `render.mjs:48` | 명시적 composition으로 한 편씩 렌더. 번들·프레임 작업은 E-12 임시 경로 사용. 로컬 번들 브라우저에 실행 파일이 없어 b6과 같은 설치 Chrome을 사용했다. |

### 효과 실험과 렌더 시간

`@remotion/effects` 4.0.542의 `lightLeak`은 이 PC의 헤드리스 Chrome, `gl: 'angle'`, `preferredEffectBackend: 'webgl2'`에서 작동했다. 320×200 f9 정지화면에서 OFF 0.311초, ON 0.359초(1.15배). 64,000픽셀 전체가 달라졌고 RGB 채널 평균 절대차는 95.73/255였다. WebGPU의 브라우저 API 존재 여부만 조회했다. WebGPU 렌더 성능은 미측정이다. 첫 대조 실험은 해결된 composition props가 그대로여서 결과가 같았다. 위 결과는 효과 값을 실제 composition props에도 전달한 재시험 결과다. [시험 기록](../evidence/V-02/p1/effects-webgl2.json) · [OFF](../evidence/V-02/p1/webgl2-off.png) · [ON](../evidence/V-02/p1/webgl2-on.png)

동일 PC·960×600·30fps·무음·H.264 CRF 16·veryfast 조건에서 b6 코드의 해당 컷 전 구간을 임시 렌더한 시간을 분모로 삼았다. 아래 A/B/C 값은 **초 / b6 대비 배수**다. 번들 생성과 비교판 조립은 제외했다. 같은 파일을 재사용한 칸은 p1의 최초 렌더 시간이다. 컷별 1회 측정이며 첫 컷 초기화와 캐시, 백그라운드 부하를 통제한 벤치마크는 아니다.

| 컷 | b6 초 | A | B | C |
|---|---:|---:|---:|---:|
| V00_C05 | 26.898 | 16.430 / 0.61× | 15.866 / 0.59× | 16.646 / 0.62× |
| V00_C08 | 15.805 | 15.692 / 0.99× | 15.539 / 0.98× | 15.449 / 0.98× |
| V20_C06 | 16.468 | 15.961 / 0.97× | 15.676 / 0.95× | 16.590 / 1.01× |
| V21_C02 | 15.004 | 14.445 / 0.96× | 14.374 / 0.96× | 14.816 / 0.99× |

[컷별 b6 실측](../evidence/V-02/p1/baseline-times.json) · [p2 컷별 시간·검사 파일](../evidence/V-02/p2/)

### 실제 명령과 결과

아래 제작 명령은 저장소 루트 기준이며 `P`는 `video/src/film/v5/candidates/V02P`를 뜻한다. 산출물은 새 폴더에서 만들도록 되어 있다.

| 실행 | 결과 |
|---|---|
| `node tools/control/cp.mjs check V-02` | 명령은 자체적으로 `docs/control/out`에 저장하므로 이 세션의 재실행은 쓰기 전에 중단했다. Master가 실행 직전 저장한 검사의 C05는 G-02e-r1 live-process로 FAIL이며 병렬 실행 승인 기록을 확인했다. C07에는 기존 Root 미커밋 경고가 있었다. 명세·범위·전달문 해시와 실제 HEAD를 별도로 재계산했다. |
| `python -B -X utf8 P/inputs.py before`, `P/map_layers.py`, `P/repair_map.py` | 입력 해시 116개 기록, 원화에서 지도 층 2판 생성. |
| `node P/render.mjs baseline`, `node P/render.mjs probe` | b6 크기 보정 재렌더 4개, WebGL2 실제 영상 효과 대조. |
| `node P/render.mjs variants p1`, `node P/render.mjs layout p1` | 12개 렌더. 초기 Chromium 탭마다 첫 4프레임의 DOM 너비가 0으로 관측되어 마운트 뒤 측정하는 방식으로 해당 48개 관측치만 재수집했다. |
| `node P/render.mjs variants p2 V00_C05-B V20_C06-A V20_C06-B V20_C06-C`, `python -B -X utf8 P/reuse.py` | 4개 재렌더, 8개 SHA 일치 복사. |
| `python -B -X utf8 P/compare.py p1`, 같은 명령의 `p2` | 각 판 2×2 비교와 휴대폰 인코딩 완료. |
| `python -B -X utf8 P/verify.py variants p1`, `variants p2`, `compare p1`, `compare p2` | p1 색상 4픽셀 검출, p2 모든 변형 통과. 비교 검사는 양쪽 판 모두 통과. 버전별 JSON과 스트립 저장. |
| `node P/render.mjs comparison-stills p2` | 실제 Root의 13개 등록, 4개 사건 프레임 별도 렌더. |
| `node P/playback.mjs video/out/film-v5/candidates/V-02/p2 docs/evidence/V-02/p2/playback-1x.json`, 같은 명령의 `p1` | 실제 시간으로 각각 24초 완주. |
| `node video/node_modules/typescript/bin/tsc --project video/tsconfig.json --noEmit --incremental false` | 종료 코드 0. |
| `node docs/evidence/V-01/kit/qa-story.mjs docs/planning/XETOPIA_STORY_V5.json` | PASS_WITH_SUMMARY_WARNINGS. 기존 요약의 총길이 337초와 합산 350.5초, 첫 시청 필수 183초와 합산 196.5초 차이를 재확인했다. |
| `python -B -X utf8 P/inputs.py after` | 시작 시점 보호 입력 116개 전부 SHA-256 동일. |

## 원본 보존

기준 커밋 `3ef5c4669710192219985e29feb143a9fc98ffba`, 체크포인트 `cp20-r2`, 승인 상태 `verified`, 명세 SHA-256 `aa92ae6fda0e87deef01e8ef4b6152c5f52e679a8f52725a79c35b13a06ca1fe`. 샌드박스 계정의 Git 소유권 경고는 그대로 두고 HEAD가 가리키는 ref 파일을 읽어 대조했다. b6 원본·선택 원화·사용한 층·V02 코드·대본과 사본·package/lock을 포함한 보호 입력 116개가 일치한다. `Root.tsx`는 추가한 두 줄을 제외한 SHA-256이 `391187a6376bd623914686fccb4232a4795dcd951c1c60896941679baf580844`로 b6 기록과 같다. 게임 작업은 G-02e 소관으로 코드·검사·서버를 실행하지 않았다. 외부 계정·인증 없이 로컬에서 렌더·검증했다. [시작 해시](../evidence/V-02/p1/input-sha256.json) · [완료 대조](../evidence/V-02/p2/preservation.json)

## TODO(design)

사용자가 A·B·C 또는 컷별 조합을 선택하고 Master가 그림의 여백, 몸 반응, 자막의 읽기 리듬을 검수한다. 장편 재제작·상영 승인은 대기 중이다.

## 자체 추론과 명세 이탈

- Remotion 4.0.542가 composition ID에서 밑줄을 거부한다(`remotion/dist/cjs/validation/validate-composition-id.js:4`). 등록 ID만 `V02P-V00-C05-A` 형식으로 바꾸고 파일명·대본 ID에는 `V00_C05-A` 표기를 유지했다.
- b6의 V20_C06 말풍선은 마지막 구절이 두 번째 줄에 놓인다. ‘지금’ 칸은 그 프레임을 보존했다. 세 변형은 말풍선 박스·꼬리·왼쪽 여백·원문·글자 등장 시점을 유지하고, 가로 글자폭을 84%로 맞춰 가운데 한 줄에 배치했다.
- 실제 비교 출력은 같은 판의 확정 MP4를 사용해 이름표와 카드를 얹었다. 정상 진입점에서 `V02P-COMPARE` 컴포지션을 직접 렌더한 화면도 추가 확인했다.
- 스킬 권장 번들 브라우저는 실행 파일이 없고 미완성 압축만 있어, 기존 설치 Chrome과 로컬 FFmpeg를 사용했다. 패키지·도구 설치 및 업데이트는 0건이다.

## 알려진 문제

초안 p1에는 지도 점프 경계와 노트 탑 B의 색상 4픽셀이 남아 있다. 최종 검토 대상은 p2다. 얼굴 검사는 원화 눈 위치와 변환된 경계, 섬광 검사는 명시한 디코딩·휘도 기준에 기초한다. 실제 관객의 가독성, 미술 선호, 휴대폰 기종별 체감은 확인하지 않았다.

## Commit 여부

stage·commit·push 0건. 추가 체크포인트·게임 통합·외부 업로드 0건.
