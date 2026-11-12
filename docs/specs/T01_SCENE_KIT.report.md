# T01 공용 장면 키트 구현 보고서

- 역할: engineering — 구현 책임자
- 범위: `T01_SCENE_KIT.md`의 공용 키트, 영화 뼈대, V01 시범 컷, 갤러리, 매개변수 렌더·검증 도구.
- 결과: **구현·렌더 완료. 최종 ALL/V01 검증 각각 13 PASS / 1 SKIP.** SKIP은 명세가 허용한 금지 문자열 목록 부재 검사다.
- Git 명령, stage, commit, 설치, 외부 서비스 호출·다운로드, 다른 에이전트 실행 없음. 모든 렌더는 순차 실행했다.

## 완료 내용과 최종 산출물

`FILM-ALL`, `FILM-V00`~`FILM-V24`, `KIT-GALLERY` 총 27개 composition을 추가했다. 영화는 JSON의 25장면·76컷을 순서대로 배치한다. 등록된 그림은 `V01_C01` 하나이며 나머지 75컷은 기존 `Animatic`을 import해 재사용한다. 다른 장면의 그림은 제작하지 않았다.

| 최종 산출물 | 내용 | 검증 |
|---|---|---|
| [ALL/r3/FILM-ALL.mp4](../../video/out/film-v4/ALL/r3/FILM-ALL.mp4) | 337초, 10,110프레임 | [verify.json](../../video/out/film-v4/ALL/r3/verify.json): PASS, 1 SKIP |
| [V01/r4/FILM-V01.mp4](../../video/out/film-v4/V01/r4/FILM-V01.mp4) | 4초, 120프레임 | [verify.json](../../video/out/film-v4/V01/r4/verify.json): PASS, 1 SKIP |
| [GALLERY/r4/KIT-GALLERY.mp4](../../video/out/film-v4/GALLERY/r4/KIT-GALLERY.mp4) | 10초, 300프레임, 두 전시 화면 | [gallery-review.json](../../video/out/film-v4/GALLERY/r4/gallery-review.json): PASS |

세 영상 모두 960×600, H.264, 30fps, 오디오 스트림 0개다. 각 컷의 10%·50%·90% PNG와 연락시트를 함께 만들었다. 최종본 기준 정지 화면은 ALL 228장, V01 3장, GALLERY 6장이다. 연락시트는 각각 13장·1장·1장이다. V01의 첫 글자, 팝업 완료, 완독, 기본 시점 복귀, 마지막 프레임을 확인하는 추가 QA PNG도 저장했다.

- [최종 파일 목록과 MP4 해시](../../video/out/film-v4/final-deliverables.json)
- [전체 영화의 V01 전후 연락시트](../../video/out/film-v4/ALL/r3/contact-03.png)
- [갤러리 연락시트](../../video/out/film-v4/GALLERY/r4/contact-01.png)
- [보존·잠금·표본 일치 추가 검사](../../video/out/film-v4/supplemental-checks.json)

V01은 기존 `Gyaru` 무대와 실제 게임의 상자·열린 상자·리본 스프라이트를 사용한다. 큰 물음표가 튀어나와 회전하고, 90~119프레임에는 확대 1배와 장식 덧그림 없는 기본 게임 시점으로 돌아온다. X는 하나이며 문·판정·퍼즐 상태를 변경하지 않는다. 말풍선 유지에 대한 규칙 해석은 아래에 기록했다.

## 입력과 기준 해시

| 입력 | SHA-256 |
|---|---|
| `video/src/story/story-v4.json` 및 `docs/planning/XETOPIA_STORY_V4.json` | `55bea42b9c73bfb15fe1c5b30c0d64fbfd75de2337599c9b57a2f0c790fd447e` |
| `docs/design/01_DESIGN_BIBLE.md` | `403d9a5e2c8fc00bf4464de62fcebb48adca3489d1db49455d161eb55a6e7eb5` |
| `docs/specs/T01_SCENE_KIT.md` | `6281717c1fe378957f044a92e1177578a8d3f22d24d1996d898353a5666caa65` |
| 기존 승인 이야기 JSON | `19210cfd50db04a0aea5f0f0aaaa92bc0c8acc2d84cf6bde5876c7bd13ec5aa9` |
| 기존 제작 TXT | `e8857cd8709dee4c51973c4df17040dc32fc314d852b21e782536a13e8817fee` |
| `video/package-lock.json` | `e2d33c2102cda16223326d1942b929a8292f029df7f21569124807c28c0d7f79` |

HEAD `93f5e9feec69dc9066000d43fe975b0ba82daf01`은 명세의 제공값이며 Git으로 재확인하지 않았다. 기존 설치된 Remotion 4.0.542, React 19.3.1, TypeScript 7.0.2, Node 26.12.1, Chrome 및 FFmpeg를 사용했다. `.codex-runs/`에서 이전 작업의 종료와 현재 T01 wrapper 실행을 확인했으며 새 dispatch를 실행하지 않았다.

V4 파일의 `DRAFT_NOT_APPROVED` 메타데이터와 기존 승인본은 그대로 보존했다. 이번 T01 제작은 337초 V4 뼈대 검증이며 기존 150초 승인본을 교체하거나 25장면의 최종 미술 승인을 선언하는 작업이 아니다.

## 변경 파일

기존 파일 수정 2개, 신규 구현 파일 18개, 신규 보고서 1개다. 생성물은 모두 `video/out/film-v4/` 아래에 있다.

| 경로 | 변경 |
|---|---|
| `video/src/kit/tokens.ts`, `story.ts`, `motion.ts` | 색·글자·수치, JSON 조회·시간 계산, 순수 움직임 함수 |
| `video/src/kit/text.tsx`, `sfx.tsx` | JSON 대사 자동 배치, 고정 줄바꿈 타자기, 효과음 단어 타입 |
| `video/src/kit/chalk.tsx`, `chars.tsx`, `props.tsx`, `camera.tsx` | 분필·인물·소품·카메라 부품 |
| `video/src/film/registry.ts`, `Film.tsx`, `compositions.tsx` | 컷 등록, 밑그림 대체, 27개 composition |
| `video/src/film/FrameEvidence.tsx` | 실제 렌더 표면의 컷·글자·위치 검증 자료 수집 |
| `video/src/film/scenes/V01/V01.tsx` | 유일한 시범 그림 컷과 글자 배치 옵션 |
| `video/src/film/gallery/KitGallery.tsx` | 10초 부품 전시 |
| `video/scripts/render-scene.mjs`, `verify-scene.mjs`, `kit-gallery.mjs` | 공용 렌더·검증·갤러리 명령 |
| `video/src/Root.tsx` | import 1줄과 등록 1줄 추가만 |
| `video/package.json` | `render:scene`, `verify:scene`, `kit:gallery` scripts 추가만 |
| `docs/specs/T01_SCENE_KIT.report.md` | 이 보고서 |

새 아트 복사는 필요하지 않았다. 기존 `video/public/art/v00/` 파일을 그대로 재사용했다.

## 실행 명령과 결과·테스트 한계

아래 npm 명령의 작업 디렉터리는 모두 `video/`였으며 PowerShell에서 `npm.cmd`를 사용했다.

| 실제 실행 명령 | 최종 결과 |
|---|---|
| `npm.cmd run typecheck` | PASS. 각 최종 verify에서도 실행 |
| `node --check scripts/render-scene.mjs` / `node --check scripts/verify-scene.mjs` | 구문 검사 PASS |
| `npm.cmd run render:scene -- ALL --stills` | 최종 `ALL/r3`, 10,110프레임·228 PNG·13 연락시트 |
| `npm.cmd run verify:scene -- ALL --run r3` | 13 PASS / 1 SKIP, exit 0 |
| `npm.cmd run kit:gallery` | 최종 `GALLERY/r4`, 300프레임·6 PNG·연락시트 |
| `npm.cmd run render:scene -- V01 --stills` | 최종 `V01/r4`, 120프레임·3 PNG·연락시트·QA PNG |
| `npm.cmd run verify:scene -- V01 --run r4` | 13 PASS / 1 SKIP, exit 0 |
| `npm.cmd run render:scene -- V24 --stills` 및 `npm.cmd run verify:scene -- V24 --run r1` | 밑그림 어댑터의 추가 소규모 확인: 11 PASS / 2 SKIP. 이후 계측 보강 전의 보존 기록이며 최종 동일 소스 검증은 ALL/r3으로 확인 |

FFprobe는 `-count_frames -show_streams -show_format -of json`으로 실제 MP4를 검사했다. FFmpeg로 그림 컷의 모든 인접 프레임을 960×600 회색조로 디코딩해 평균 절대차와 평균 밝기 변화를 계산했다. 파일 전체를 보지 않은 메타데이터 추정치로 움직임 검사를 대신하지 않았다.

- 전체 76컷의 읽기 시간: 최소 완독 유지 **46프레임**. 첫 글자 0프레임, 글자당 2.5프레임.
- 그림 컷 V01: 최대 연속 정지 구간 **3프레임**. 기준은 평균 절대차 ≤0.1/255, 19개 연속 차분이면 20프레임 정지다.
- 전체 영화 안 V01의 밝기 급변: 30프레임 이동 구간에서 **0회**, 최고 단일 평균 밝기 변화 약 **0.968/255**. 상승·하강 모두 검사했다.
- JSON 대사·화면 설명의 소스 직접 복사 검사: `kit`, `film`, `scripts`의 21개 소스에서 검출 0건.
- 렌더 입력 112개 파일의 현재 해시와 렌더 시점 해시 일치.
- ALL의 233개 표본에서 컷 선택·타자기·글자 영역 검사 PASS. V01은 글자 좌표가 타자 중 바뀌지 않는 것과 X 하나, 마지막 기본 시점도 검사했다.
- V01 단독과 전체 영화의 10%·50%·90% PNG 3쌍은 바이트 해시가 같다. 영화 내 대응 프레임은 1827·1875·1923이다.
- 활성 렌더 중 두 번째 잠금 획득은 거부됐고 기존 lock 내용은 유지됐다. 잘못된 장면 ID 5종도 거부됐다. 종료 후 lock은 남지 않았다.
- 최종·중간 출력의 PNG/MP4 해시 **571개**를 확인했다.

**검증하지 않은 범위:** 그림이 없는 75컷의 움직임/번쩍임은 명세대로 검사 대상에서 제외했다. 금지 문자열 목록 검사는 아래 사유로 SKIP했다. OCR에 의한 모든 픽셀의 문자 인식, 전체 영화의 최종 예술적 승인, 게임 실행·상태 연동·캠페인 회귀 검사는 수행하지 않았다. TTS·음원·외부 인증 검증도 이 무음 제작 범위에 없다.

## 원본 보존

작업 전 10,368개 기존 파일, 3,190,827,103바이트의 SHA-256을 [preservation-before.json](../../video/out/film-v4/preservation-before.json)에 기록했다. 종료 시 기존 파일 중 **10,366개는 동일**, 나머지 2개는 허용된 Root 등록과 package scripts 추가만임을 원문 비교로 확인했다. Root의 기존 줄과 줄바꿈도 유지했다.

`game/`, 승인 JSON/TXT, `docs/planning/`, `docs/design/`, 원본 자료, 기존 영상 코드·대본·렌더 스크립트·아트·출력과 lock 파일은 보존됐다. 조사에서 `.git`, `node_modules`, `.codex-runs`는 제외했으며 이들을 해시 검증했다고 주장하지 않는다. 현재 wrapper의 실행 로그는 wrapper가 기록하는 별도 운영 기록이다.

최종 신규 경로 조사에서는 이번 실행의 19개 신규 구현/보고서 외에 **외부 추가 문서 10개**도 발견했다. 작업 전에는 없었고 이번 도구 기록에 작성·수정 명령이 없는 파일들이며 작성 주체는 확인하지 않았다. `docs/design/02_SHOTLIST_V4.md`, `03_AUDIO_DESIGN.md`, `04_GAME_INTEGRATION.md`, `05_PRODUCTION_PLAN.md`, `shots-v4.json`, `tools_build-shots-v4.mjs`, `docs/planning/tools_build-story-v4.mjs`, `docs/specs/T02_MAP_STAGES.md`, `T03_V00_ART.md`, `T04_V04_ART.md`다. 삭제·이동·수정하지 않았으며 T01의 112개 렌더 입력에는 포함되지 않는다. 작업 공간 전체가 독점 상태였다고 주장하지 않는다. [scope-audit.json](../../video/out/film-v4/scope-audit.json)에 이번 변경과 외부 추가를 구분한다.

## 부품별 사용법

제작자는 컷 컴포넌트에서 대사를 쓰지 않는다. `{cut, frame, durationInFrames}`로 그림만 만들고 `registry.ts`에 등록하면 `Film`이 `StoryText`를 자동으로 올린다. 말풍선 좌표는 해당 컷의 `textLayout`으로 제공한다.

| 부품·함수 | 사용법 한 줄 |
|---|---|
| `COLORS`, `TYPE`, `MOTION` | 공통 색·글자 크기·프레임·안전 수치를 import한다. |
| `getScene`, `getCut` | 장면 또는 컷 ID로 읽기 전용 JSON 데이터를 찾는다. |
| `sceneStartFrame`, `cutStartInScene`, `cutStartInFilm` | 영화/장면의 시작 프레임을 계산한다. |
| `lineTiming`, `glyphFrame` | 실제 Unicode 글자 수로 타자·완독 유지 시간을 계산한다. |
| `Subtitle` | JSON에서 가져온 `text`와 로컬 `frame`으로 28px 자막을 표시한다. |
| `XBubble` | JSON `text`, `x/y/width/tailX`, `frame`으로 24px X 말풍선을 표시한다. |
| `BossBubble` | 같은 API로 짙은 보라 바탕의 보스 말풍선을 표시한다. |
| `StoryText` | `cut`과 선택적 `layout`을 주면 화자별 대사를 자동 배치한다. |
| `SfxWord` | `word`는 `탁!`, `휙—!`, `쨍!`, `퐁`, `쏙` 중 하나만 허용한다. |
| `ChalkStroke` | SVG 안에서 `d`, `frame/start/duration` 또는 `progress`로 선과 끝의 가루를 그린다. |
| `ChalkLabel` | JSON에서 가져온 이름이나 갤러리 식별자를 `text`, `x/y`로 표시한다. |
| `ChalkBoard` | `x/y/width/height`에 분필 판을 놓고 children으로 설명 그림을 넣는다. |
| `ChalkPath` | `d` 경로를 노란 점선에서 실선으로 진행시킨다. |
| `Dust` | `frame/count/width/height/color`로 결정적인 부유 가루를 만든다. |
| `XGlyph` | `age` 0~1로 크기·두께·끝 모양·색·움직임을 바꾼다. |
| `XSprite` | 기존 X를 감싸 `emotion`, 정수 `size`, `frame`, 선택적 `angle/jump/land`를 적용한다. |
| `xPose` | joy/curious/wavering/resolve/flustered의 몸짓 값을 얻는다. |
| `Emote` | `kind`에 물음표·느낌표·말줄임·sweat·sparkle을 선택한다. |
| `AI` | `size`, `frame`, 직선 `velocity` 또는 `positionAt`으로 이동과 8프레임 빛 꼬리를 만든다. |
| `Guardian` | `frame`, `scale`, `silhouette`, `recover`로 게임 원형의 파수꾼을 표시한다. |
| `Runner` | question/equals/infinity/bubble 4종을 `frame`으로 뛰게 한다. 영화에서는 엔딩 전용이다. |
| `ChalkStick` | `pieces` 0~4로 분필 조각을 표시한다. |
| `Blank` | `width/height/frame`으로 빛나는 빈칸을 표시한다. |
| `ProofBlock` | `size/frame`으로 AI의 파란 증명 블록을 표시한다. |
| `Podium` | 한 단과 이름판 하나를 만들며 이름은 JSON 조회 결과를 `name`으로 넘긴다. |
| `ThoughtIcons` | spark/coin/nameplate/doorplate 중 한 아이콘을 표시한다. |
| `RingMap` | 4개 `cells`에 밝기·이름·표시 여부를 넘긴다. 숫자·바늘은 없다. |
| `Camera` | `background`, children, `foreground`의 세 겹과 `focus/zoom/move`를 설정한다. |
| `Shake` | children을 최대 6px, 8프레임 감쇠 범위로 흔든다. |
| `hop`, `landing`, `breathing`, `linear`, `dampedShake` | 프레임을 넣어 재사용 가능한 순수 움직임 값을 얻는다. |

`render-scene.mjs <ID|ALL|GALLERY> [--stills]`는 기존 폴더를 건드리지 않고 다음 `rN`을 만든다. 두 호출 형태 모두 명세의 MP4와 정지 화면을 생성한다. `--stills`는 검수 이미지를 명시적으로 요청하는 호환 플래그다. `verify-scene.mjs <ID|ALL> [--run rN]`은 실행 번호 생략 시 가장 최근 실행을 선택한다. 이미 있는 `verify.json`은 덮어쓰지 않으므로 수정 후에는 새 렌더 실행을 검증한다.

## TODO(design)

1. **여덟 퍼즐의 금지 문자열 목록:** 지정된 `video/src/v00/verify-draft10.mjs`에 해당 목록·검사가 없다. `verify-scene.mjs` 상단의 `BANNED_STRINGS = null`과 SKIP 사유로 명시했다. 목록을 추측하거나 답을 새로 작성하지 않았다.
2. **파수꾼 보호막의 자료 차이:** 바이블 §3.4는 기록판 조각을 말하지만 `game/boss/renderer.mjs`의 실제 파수꾼은 타원 보호막을 그린다. 망토 곡선·색·얼굴 표시·타원·촛불을 게임 코드에서 옮겼다. 새 기록판 조각 미술은 확정하지 않았다. V20/V21 제작 전에 design 검수가 필요하다.
3. **V01 마지막 1초의 말풍선 예외:** 28글자의 마지막 글자는 68프레임이다. 90프레임에 말풍선을 없애면 완독 유지가 21프레임에 불과하다. T01의 기본 시점 복귀와 확정 읽기 규칙을 함께 만족시키려고 장식은 없애되 말풍선은 119프레임까지 유지했다(51프레임 유지). 바이블의 “덧그림 없음”에 대한 이 예외를 미술 검수 항목으로 남긴다.

## 자체 추론과 구현 선택

- 기존 `Animatic`의 내부 Cut은 export되지 않는다. 금지된 기존 파일을 수정하지 않고 공개 `Animatic`을 `Freeze`로 감쌌다. 원래 6프레임 타자 지연만 보정하고 현재 컷 끝에 clamp해 다음 컷을 조기에 노출하지 않는다. 기존 밑그림의 글꼴·배치는 그대로다.
- 갤러리는 읽을 수 있도록 150프레임씩 두 화면으로 구성했다. 여러 X는 각각 테두리가 있는 전시 칸에 놓았다. 고리 이름은 갤러리 전용 영어 식별자이며 실제 V17/V19/V21의 대사를 추가 제작하지 않았다.
- 정확한 분필 곡선·가루 수·리본 움직임 등 미정 세부는 바이블의 프레임·색·위치 제한 안에서 결정했다. AI의 반복 이동은 순간 위치 이동 없이 직선 왕복으로 만들었다.
- 말풍선은 처음부터 전체 문장의 공간을 확보하고 글자 visibility만 바꾼다. 4프레임 크기 변화 중에도 첫 글자는 0프레임에 보인다.
- 현재 TypeScript 7 패키지는 이전 `createSourceFile` API를 제공하지 않아 이미 설치된 Babel TypeScript parser로 등록 표를 읽었다. 패키지 추가는 없다.
- Remotion은 화면 밖 준비 DOM을 사용하므로 실제 960×600 표면 배치 후 계측한다. 말풍선 꼬리와 줄 끝의 보이지 않는 공백은 글자 넘침으로 세지 않는다. 원문 공백과 타자기 글자 수는 보존한다.
- 외부 접속 없이 설치된 도구와 로컬 렌더 서버만 사용했다. Studio·전역 설정·인증 상태는 바꾸지 않았다.

## 명세 이탈과 보존한 중간 기록

명세 표의 `r1`에 고정해서 덮어쓰지 않았다. 검수 수정과 입력 해시 일치를 위해 새 실행 번호를 사용했으므로 **최종본은 ALL/r3, V01/r4, GALLERY/r4**다.

- V01/r1의 추가 글자 검사는 말풍선 꼬리를 넘침으로 잘못 세어 FAIL이었다. 수정 후 V01/r2~r4는 각각 검증 시점에 PASS였다. 현재 소스의 최종본은 r4다.
- ALL/r1은 준비 DOM 좌표 때문에 추가 글자 검사가 FAIL이었다. ALL/r2는 줄 끝 공백의 사각형을 실제 글자로 세어 사전 검사에서 중단됐다. 두 기록을 보존했고 ALL/r3은 전 항목 PASS 또는 명시적 SKIP이다.
- 초기 갤러리의 이름표 겹침과 AI 반복 이동을 수정했다. 초기 TypeScript 구문·타입 오류 및 parser API 불일치도 수정 후 검사했다.
- V24는 일반 장면 선택과 밑그림 어댑터를 확인하기 위한 추가 렌더이며 새 장면 그림을 만든 것이 아니다.

## 알려진 문제와 commit 여부

최종 필수 검증에 FAIL은 없다. 금지 문자열 검사는 미실시이며 예술적 승인 및 위 자료 차이는 남아 있다. 작은 갤러리 고리 이름은 전시용 축소 표기이므로 실제 장면에서 바이블의 18~22px 이름표 크기로 배치해야 한다.

게임 연동·실제 dispatch·로그인·외부 배포는 수행하지 않았다. Git 명령, stage, commit, push는 모두 **실행하지 않았다**. T01을 끝으로 다음 제작 단계에는 진입하지 않았다.
