# 작업 명세 T01 — 공용 부품(장면 키트)과 영화 뼈대

- 상태: `dispatched` (prepared → dispatched 2026-11-11, Claude design)
- 역할: engineering (Codex), 모델 gpt-6-astra / max
- 사용자 승인: 밑그림 영상 확인 후 “괜찮아, 다음”(2026-11-11)

## 목표

25개 장면을 하나씩 그려 넣을 수 있는 **뼈대와 공용 부품**을 만든다. 이 작업이 끝나면:

1. `FILM-ALL` 하나로 영화 전체가 항상 렌더된다. 그림이 완성된 컷은 그림으로, 아직 없는 컷은 밑그림(기존 Animatic 방식)으로 나온다.
2. 장면을 만드는 사람은 대사를 치지 않는다. 자막·말풍선은 대본 JSON에서 자동으로 올라온다.
3. 렌더와 검증은 장면 번호만 주면 되는 스크립트 하나씩으로 한다. 시안마다 스크립트를 복사하지 않는다.

## 입력과 기준

| 항목 | 값 |
|---|---|
| Git HEAD | `93f5e9feec69dc9066000d43fe975b0ba82daf01` (git 명령은 쓰지 않는다) |
| 대본 | `video/src/story/story-v4.json` (원본 `docs/planning/XETOPIA_STORY_V4.json`, SHA-256 `55bea42b9c73bfb15fe1c5b30c0d64fbfd75de2337599c9b57a2f0c790fd447e`) |
| 디자인 규칙 | `docs/design/01_DESIGN_BIBLE.md` (전부 읽는다. 충돌하면 이 명세가 우선) |
| 참고(읽기만) | `video/src/animatic/**`, `video/src/shared/**`, `video/src/v00/Gyaru.tsx`, `game/boss/renderer.mjs`, `game/art/**` |

## 허용 파일

| 경로 | 허용 |
|---|---|
| `video/src/kit/**` | 신규. 공용 부품 |
| `video/src/film/**` | 신규. 영화 뼈대와 장면별 폴더 |
| `video/scripts/render-scene.mjs`, `verify-scene.mjs`, `kit-gallery.mjs` | 신규 |
| `video/out/film-v4/**` | 신규 산출물 |
| `video/public/art/**` | 게임 아트를 **복사해 추가**만(기존 파일 수정 금지) |
| `video/src/Root.tsx` | 등록 줄 추가만 |
| `video/package.json` | `scripts` 추가만 |
| `docs/specs/T01_SCENE_KIT.report.md` | 신규 보고서 |

## 금지

- `game/`, `story_handoff_cp15/`, `docs/planning/`, `docs/design/`, 원본 자료 폴더 수정.
- 기존 `video/src/v00/**`, `video/src/shared/**`, `video/src/animatic/**`, `video/src/story/**`, `video/scripts/{sync-story,render-animatic,verify-animatic}.mjs`, `video/out/v00-draft*/**`, `video/out/animatic-v4/**` 수정·삭제. import는 가능.
- 패키지 설치, lock 변경, 네트워크, git 명령, 다른 에이전트 실행, 렌더 동시 실행.
- 대사·화면 설명을 소스에 직접 쓰기. 대사 수정.
- 사람 모습, 실제 로고, 퍼즐 정답을 그리기.

## 만들 것

### 1. `video/src/kit/` 공용 부품

| 파일 | 내용 |
|---|---|
| `tokens.ts` | 디자인 바이블 5절의 색, 6절의 글자 크기, 7절의 수치를 상수로 |
| `story.ts` | 대본 JSON 타입과 조회 함수: 장면·컷 찾기, 장면 안 컷 시작 프레임, 영화 전체에서의 시작 프레임 |
| `text.tsx` | `Subtitle`, `XBubble`, `BossBubble`, `StoryText`(컷의 대사를 화자에 맞게 자동 표시). 타자기는 바이블 6절 “읽기 시간 규칙” 그대로(0프레임 시작, 글자당 2.5프레임). 줄바꿈은 타자 중에 움직이지 않게 |
| `sfx.tsx` | `SfxWord`. 허용 단어는 타입으로 다섯 개만: `탁!` `휙—!` `쨍!` `퐁` `쏙`. 이 다섯 글자는 부품 안의 상수로 둔다(대본 대사가 아니므로 허용) |
| `chalk.tsx` | `ChalkStroke`(SVG 경로가 그어지는 효과 + 끝에서 떨어지는 가루), `ChalkLabel`, `ChalkBoard`(분필 판 덧그림 틀), `ChalkPath`(바닥에 그어지는 길), `Dust`(떠다니는 가루) |
| `chars.tsx` | `XGlyph`(`age` 0~1, 바이블 3.1), `XSprite`(기존 `shared/Comic`의 X를 감싸고 통!·기울임·착지 찌그러짐 도우미 제공), `Emote`(`?` `!` `…` 땀방울 반짝), `AI`(바이블 3.3, 빛 꼬리 포함), `Guardian`(게임 보스 렌더러의 모습을 옮김), `Runner`(엔딩 기호 주자 4종) |
| `props.tsx` | `ChalkStick`(조각 색 0~4개), `Blank`(빛나는 점선 빈칸), `ProofBlock`(파란 ∎), `Podium`(1인용 시상대와 이름판), `ThoughtIcons`(4개), `RingMap`(네 칸 고리. 칸별 밝기와 이름표 표시 여부를 props로. 숫자·바늘 없음) |
| `camera.tsx` | `Camera`(확대·초점·깊이 3겹 시차), `Shake`(최대 6px, 8프레임 감쇠) |
| `motion.ts` | 자주 쓰는 순수 함수: 통 튀기, 착지 찌그러짐, 숨쉬기, 직선 등속 이동, 감쇠 흔들림 |

부품은 전부 `useCurrentFrame()`/`interpolate()` 기반이고 props로 프레임이나 진행도를 받는다. 부품 안에 대본 문장이 없어야 한다.

### 2. `video/src/film/` 영화 뼈대

| 파일 | 내용 |
|---|---|
| `registry.ts` | `cutId → 컷 컴포넌트` 표. 처음엔 거의 비어 있다 |
| `Film.tsx` | 장면 ID 목록을 받아 컷을 순서대로 배치. 표에 그림이 있으면 그 컴포넌트, 없으면 밑그림 화면(기존 Animatic의 컷 화면을 import해 재사용). 그림이 있는 컷 위에는 `StoryText`가 대사를 자동으로 올린다. 컷 컴포넌트는 `{cut, frame, durationInFrames}`를 받고, 말풍선 위치 같은 글자 배치 옵션을 함께 내보낼 수 있다 |
| `compositions.tsx` | `FILM-ALL`(10,110프레임)과 `FILM-V00` … `FILM-V24`, `KIT-GALLERY` 등록 묶음 |
| `scenes/V01/…` | **시범 장면 V01 하나**(4초). 기존 `Gyaru` 무대 위에서 분홍 리본 상자가 열리고 큰 `?`가 뒤집히는 컷을 키트 부품으로 구현. 왕관 모양 금지. 마지막 1초는 게임 기본 시점 |
| `gallery/KitGallery.tsx` | 부품 전시: `XGlyph` 나이 0·0.5·1, `XSprite` 감정 5종, `AI`(크게/작게, 이동 중), `Guardian`, `Runner` 4종, 소품 전부, `RingMap` 세 상태(V17·V19·V21), 분필 선 그어지는 중, 효과음 글자 5개, 자막·말풍선 2종. 10초, 이름표는 영어 식별자로 |

### 3. 스크립트 (`video/scripts/`, 작업 디렉터리는 `video/`)

- `render-scene.mjs <장면ID|ALL|GALLERY> [--stills]`
  - 출력: `out/film-v4/<ID>/r<번호>/`. 번호는 자동 증가, 기존 폴더를 덮어쓰지 않는다.
  - mp4(960×600, H.264, 무음)와 컷당 3장(10%·50%·90%)의 정지 화면, 연락시트.
  - 렌더는 한 번에 하나(lock 파일), concurrency 1.
- `verify-scene.mjs <장면ID|ALL> [--run r<번호>]` → 같은 폴더에 `verify.json`
  1. 대본 복사본 SHA-256이 기준 값과 같다.
  2. 프레임 수·해상도·30fps·오디오 없음.
  3. 읽기 시간 규칙: 모든 대사에서 마지막 글자 뒤 45프레임 이상.
  4. `video/src/kit`, `video/src/film`, `video/scripts` 소스에 대본의 대사·화면 설명 문장이 없다.
  5. 그림이 있는 컷에 한해: 20프레임 이상 멈춘 구간 없음(프레임 간 평균 절대차 0.1/255 기준), 평균 밝기 20/255 초과 급변이 1초에 3번 미만.
  6. 소스와 렌더된 글자에 금지 문자열 없음(목록은 스크립트 상단 상수: 여덟 퍼즐의 답과 조건. 기존 `video/src/v00/verify-draft10.mjs`에 같은 검사가 있으면 그 목록을 따른다. 없으면 `TODO(design)`으로 보고하고 이 검사는 건너뛴다).
  7. `npm.cmd run typecheck` 통과.
- `kit-gallery.mjs`는 `render-scene.mjs GALLERY --stills`의 별칭이어도 된다.

## 산출물

| 경로 | 내용 |
|---|---|
| `out/film-v4/GALLERY/r1/` | 전시 mp4, 정지 화면, 연락시트 |
| `out/film-v4/V01/r1/` | 시범 장면 mp4, 정지 화면, `verify.json` |
| `out/film-v4/ALL/r1/` | `FILM-ALL` mp4(337초), 연락시트, `verify.json`. V01만 그림이고 나머지는 밑그림이어야 한다 |

## 완료 조건

- 위 산출물이 있고 `verify.json`이 모두 PASS(건너뛴 검사는 이유와 함께 표시).
- `FILM-ALL`이 10,110프레임이고 V01 구간만 그림으로 나온다.
- 전시 화면에서 모든 부품이 바이블과 맞는다. 맞추지 못한 것은 `TODO(design)`.
- 보고서 `docs/specs/T01_SCENE_KIT.report.md`: 완료 내용 / 변경 파일 / 실행 명령과 결과 / 원본 보존 / 부품별 사용법 한 줄씩 / TODO(design) / 자체 추론 / 명세 이탈 / 알려진 문제. 커밋하지 않는다.

## 판단이 필요할 때

- 디자인이 정해지지 않은 세부(정확한 곡선, 가루 개수 등)는 바이블의 의도에 맞게 정하고 보고서에 적는다.
- 게임 파일에서 모습을 옮길 때 원본과 다르게 그려야 하면 멈추지 말고 가장 가까운 모습으로 만들고 `TODO(design)`에 차이를 적는다.
- 이 명세에 없는 장면(V00, V02 이후)의 그림은 만들지 않는다.

---

## Claude design 검수 (2026-11-11)

- 상태: `reviewed`. Codex 실행 `t01-scene-kit`, gpt-6-astra / max 지정, exit 0, 58.0분, 입력 약 1,250만 토큰.
- 판정: **수락.** 공용 부품과 영화 뼈대를 이후 작업의 기준으로 쓴다.

### Claude가 직접 확인한 것

| 항목 | 결과 |
|---|---|
| Git HEAD | `93f5e9f` 그대로, 커밋 없음 |
| 보호 해시(전달 전후) | Codex가 바꾼 것은 `video/package.json`, `video/src/Root.tsx`(허용)와 새 파일 `video/src/kit/` 9개, `video/src/film/` 6개, `video/scripts/` 3개 |
| 그 밖의 변경 | `docs/design/` 6개, `docs/planning/tools_build-story-v4.mjs`, `docs/specs/T02~T04`는 **Claude가 같은 시간에 쓴 것**이다. Codex도 “외부 추가 10개”로 구분해 보고했다. 실행 중에 보호 폴더에 파일을 추가한 것은 Claude의 절차 실수 |
| `FILM-ALL.mp4` | 10,110프레임, 960×600, 오디오 없음 |
| 부품 전시 | 연락시트를 직접 봄. XGlyph 나이 3단계, XSprite 감정 5종, AI, 파수꾼, 주자 4종, 소품, 고리 지도 3상태, 효과음 글자 5개, 자막·말풍선이 모두 나옴 |
| 시범 장면 V01 | 연락시트를 직접 봄. 실제 게임 무대와 상자, X 하나, 대사 자동 표시 |

### TODO(design) 판단

| # | 내용 | 결정 |
|---|---|---|
| 1 | 금지 문자열 목록이 없어 그 검사를 건너뜀 | 미해결. 다음 작업에서 `verify-scene.mjs`에 목록을 넣는다(`docs/design/00_START_HERE.md` 6절) |
| 2 | 바이블은 “기록판 조각 보호막”, 게임은 타원 보호막 | 게임을 따른다. 바이블 3.4와 콘티 V20_C07을 고쳤다 |
| 3 | V01 마지막 1초에 말풍선이 남음 | 허용. 바이블 7절에 “자막·말풍선은 예외”로 적었다 |

### 다듬을 것 (T05에서)

- V01의 `?`가 작다. 콘티는 “큰 ?”와 1.6배 확대인데 시범 장면은 확대 없이 작은 `?`였다.

### 확인하지 못한 것

- Codex가 실제로 `max` 강도로 돌았는지는 기록에서 확인할 수 없었다(지정은 했고, 시간과 토큰은 이전 실행의 3~4배였다).
- 전시·V01 영상을 실제 속도로 보지는 않았다. 정지 화면으로만 봤다.
