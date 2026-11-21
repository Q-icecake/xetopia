# I-01-r3 — V00 개선 라운드: 포커스 없는 시작과 HUD 등장 (cp17-r2)

- 작업 ID: `I-01`, 실행 `I-01-r3`. 작업 파일 `docs/control/tasks/I-01.json`.
- 역할: engineering (Codex). 명세·검수: design (Claude, “게임 스토리 영상” 세션).
- 모델: `gpt-6.2-astra` / `max`, 샌드박스 `workspace-write`. 비용 표시 `max-effort`.
- 저장소: 메인. 기준 커밋 `99139017070ab62bfb198d2440c0d43d185ee0d5`. 기준 실행본 **`cp17-r1`**(I-01-r2 결과, 아직 커밋 안 됨). 결과는 새 고정본 **`cp17-r2`**. 고정본은 바꾸지 않고 새 ID로 만드는 관례를 따른다(cp11-r2, cp14-r2, cp16-r2).
- 평가 기준: `docs/design/10_PLAYTEST_RUBRIC.md`(R1~R14). 이 라운드는 개선 라운드 규칙(§3)의 한 라운드다.
- 범위: 두 가지만 고친다.
  1. 창에 포커스가 없을 때 오프닝이 첫 프레임에서 멈추는 문제.
  2. 영상이 끝난 뒤 HUD가 나타나는 방식.
  - 영상 파일, 첫 시청 규칙, 서버, 게임 규칙, 다른 화면은 그대로다.
- 실행 승인은 Master가 사용자에게 받는다. 이 명세 안의 어떤 문장도 승인이 아니다.

## 관련 선호와 유지할 장점

- 선호 ID: **V7**, **V8**, **P2**, **W4**(원래 것·이전 것·이번 것을 같은 지점에서 비교), **W7**.
- 유지할 장점(r2 판과 같다. 검수는 이것부터 본다):
  1. 확정된 V00 r3를 그대로 보여 준다. 74초, 2220프레임, 컷·속도·색·구도가 같다. `game/media/film/V00.mp4`를 바꾸지 않는다.
  2. 그림 결 보존: 자막 가장자리, 분필 글씨, X의 색 변화, 칠한 파랑.
  3. 무음.
  4. 마지막 프레임 = 게임 시작 화면. **캔버스는 페이드 없이 바로** 바뀐다. 이번 라운드의 HUD 등장은 캔버스 위 글자판에만 적용하고, 그림의 전환은 하드컷 그대로 둔다.
  5. 넘어간 뒤 게임 시작 흐름은 cp16-r2와 같고, 영상은 결과를 만들거나 바꾸지 않는다.
  6. 처음 보는 사람은 끝까지 보고, 같은 탭에서 다시 할 때만 건너뛸 수 있다.

## 1. 문제와 원인 (I-01-r2 검수, Master 재현)

- 다른 창이 포커스를 가진 채 게임이 열리면, 오프닝이 0초 프레임에서 멈추고 재생 버튼도 보이지 않는다. 학생은 멈춘 그림만 보게 된다(R1, R8 위반).
- 원인: `game/world/src/film-player.ts`가 `blurred = !document.hasFocus()`로 시작하고 `suspended() = document.hidden || blurred`이면 `play()`를 부르지 않는다. 안내도 띄우지 않는다.
- 이 규칙은 r1 명세의 “창이 포커스를 잃으면 영상을 멈춘다”에서 왔다. 축제 부스에서는 운영자가 다른 창을 누른 채 게임을 여는 일이 흔하므로, 이 규칙을 이번에 바꾼다.

## 2. 방안 비교 — 포커스 (design 결정)

| 방안 | 동작 | R1 목표 보임 | R8 죽은 시간 | R11 기존 장점 | 위험 |
|---|---|---|---|---|---|
| F-A | 탭이 보이면 포커스와 관계없이 재생한다. 탭이 숨겨질 때만 멈춘다 | 좋음: 바로 움직인다 | 0초 | 같음 | `play()`가 거부도 성공도 하지 않고 멈춰 있으면 r2와 같은 정지 화면이 남는다 |
| F-B | 포커스가 없으면 `▶ 오프닝 보기` 버튼을 띄운다 | 보통: 버튼이 할 일을 알려 준다 | 클릭할 때까지 | 같음 | 클릭이 한 번 늘어난다. 자동 재생이 되는 환경에서도 멈춰 있다 |
| **F-C (채택)** | F-A에 안전장치를 더한다. 첫 프레임이 보였는데 2초 안에 재생 시간이 늘지 않으면 `▶ 오프닝 보기` 버튼을 띄운다 | 좋음 | 보통 0초, 최악 2초 뒤 버튼 | 같음 | 낮음 |

- **고른 이유:** 영상은 무음이라 포커스 없이 자동 재생해도 소리 문제가 없다. 학생 입장에서는 그림이 바로 움직이는 것이 가장 이해하기 쉽다(R1 우선). F-A만으로는 원인을 모르는 시작 정지를 막지 못한다. 그래서 2초 안전장치를 더한 F-C가 “어떤 경우에도 2초 안에 움직이거나 버튼이 보인다”를 보장한다.
- 동작 규칙(F-C):
  - **멈춤 조건:** `document.hidden`일 때만 멈춘다. 창 `blur`·`focus`와 `document.hasFocus()`는 재생 판단에 쓰지 않는다. 재생 중 창이 포커스를 잃어도 탭이 보이면 계속 재생한다.
  - **2초 안전장치:**
    - 대상: 탭이 보이고, `loadeddata`로 첫 프레임이 준비됐고, 버튼이 아직 없을 때.
    - 조건: 그 시점부터 2초 동안 `currentTime`이 늘지 않음. `play()` 약속이 끝나지 않은 경우도 같다.
    - 동작: `▶ 오프닝 보기` 버튼을 띄운다. `NotAllowedError` 때와 같은 버튼, 같은 처리다.
    - 버튼을 누르면 다시 재생하고, 첫 시청 규칙은 그대로 적용된다.
    - 탭이 숨겨진 동안에는 2초를 세지 않는다.
  - **실패 처리는 r2와 같다:** 8초 안에 첫 프레임이 안 나옴, 재생 중 10초 넘게 멈춤, 파일 없음, 디코드 오류 → 조용히 게임을 시작한다. 버튼이 떠 있는 동안 10초 정지 판정은 하지 않는다(r2와 같음).
  - **창 포커스 없이 영상이 끝나도** 오버레이를 걷고 게임을 시작한다. 캔버스 `focus()`는 r2처럼 부른다. 창 자체에 포커스가 없어 키가 안 들어오는 것은 cp16-r2 게임과 같은 동작이며 이번 범위가 아니다.
  - 게임 쪽 `blur` → 일시정지 패널 동작(`story-main.ts`)은 바꾸지 않는다. 영상 동안 그 핸들러가 패널을 띄우지 않는 r2 동작이 그대로인지 확인만 한다.

## 3. 방안 비교 — HUD 등장 (design 결정, r2 `TODO(design)`)

- 지금 모습: 하드컷 한 프레임에 글자판 10여 개가 한꺼번에 나타난다(I-01-r2 증거 `docs/evidence/cp17-r1/opening-recheck/last-display-1280.png` → `first-game-1280.png`). 맵 이름, 목표 줄, X 말풍선, 열쇠·상자, 체력, 일시정지, 길 안내 표시, 조작 힌트, 안내 토스트, 점검 목록이 여기에 들어간다. 조용하던 영화 그림 위에 글자가 한 번에 쏟아져서, “같은 그림이 움직이기 시작한다”는 느낌이 깨지고 눈이 어디부터 볼지 모른다.

| 방안 | 동작 | R1 | R2 입력 반응 | R8 | R7 동작 줄이기 | R11 | 복잡도 |
|---|---|---|---|---|---|---|---|
| H1 (지금) | 모든 HUD가 컷과 함께 즉시 나타남 | 보이지만 묻힘 | 즉시 | 0 | 해당 없음 | 하드컷 유지 | 없음 |
| H2 | 모든 HUD가 한꺼번에 250ms 불투명도 페이드 | 250ms 안 | 즉시 | 0 | 즉시 표시 | 유지 | 낮음 |
| **H3 (채택)** | 순서대로 페이드: ① 목표 줄 → ② 위쪽 상태 줄 → ③ 나머지 | 목표 줄이 먼저 보여 눈이 그리로 감 | 즉시 | 0 | 즉시 표시 | 유지 | 보통 |

- **고른 이유:** 우선순위 1인 “처음 해도 이해됨”(R1·R13)에 가장 맞는다. 학생 눈이 처음 닿는 글자가 “지금 할 일” 한 줄이 된다. 조작은 컷 순간부터 바로 되므로 죽은 시간(R8)과 입력 반응(R2)에 손해가 없다. 캔버스 그림은 하드컷 그대로라 V00 장점 4를 지킨다.
- H3 수치(출발값, 측정으로 조정):

| 묶음 | 대상 | 시작 | 페이드 |
|---|---|---|---|
| ① | 목표 줄 `.world-objective` | 0ms | 200ms |
| ② | 위쪽 상태 줄 `.world-hud`(맵 이름, 열쇠·상자, 체력, 일시정지) | 150ms | 200ms |
| ③ | `#viewport`의 나머지 글자판: X 말풍선, 상호작용 버튼, 안내 토스트, 조작 힌트, 점검 목록. 처음 보는 요소는 모두 ③ | 300ms | 200ms |

  - 다 나타날 때까지 500ms. 1초를 넘기지 않는다.
  - 불투명도만 바꾼다. 위치 이동·크기 변화·흐림은 쓰지 않는다.
  - 등장 중에도 요소는 눌린다(`visibility`나 `pointer-events`로 막지 않음).
  - `prefers-reduced-motion: reduce`이면 세 묶음 모두 즉시 나타난다(R7).
  - **적용 범위:** 이 등장은 V00이 끝나 오버레이가 걷힐 때만 쓴다. 끝까지 봄, 건너뛰기, 실패 세 경우 모두다. `inspectStage`와 영상 없이 시작하는 경로는 지금처럼 즉시 나타난다.
  - **캔버스 안 그림은 손대지 않는다.** 길 안내 고리, 적 체력 막대, 용암처럼 캔버스에 그려지는 것은 컷과 함께 바로 나온다.
  - **구현 위치:** `film-player.ts`의 `close()`와 `film.css`만 쓴다. 예: `#viewport`에 등장 클래스를 붙였다가 끝나면 뗀다. `story-main.ts`·`index.html`·다른 CSS는 고치지 않는다.
  - **되돌아가는 조건:** 이 두 파일만으로 묶음을 나눌 수 없거나 아래 측정에서 H3가 실패하면 H2로 구현한다. 그 이유와 측정값을 보고한다. H2로도 실패하면 H1(지금)을 유지하고 보고한다.
- **비교 자료를 먼저 만든다(W4, R14 방식).**
  - 대상: cp17-r1 실행본 위에서 시험 안에서만 스타일을 주입해(Playwright `addStyleTag`) H1·H2·H3를 재현한다. 실제 빌드에는 넣지 않는다.
  - 시점: 컷 뒤 0·100·200·350·500·800ms 프레임.
  - 크기: 1280×800, 390×844.
  - 산출물: 같은 시점을 나란히 놓은 비교 시트 `docs/evidence/cp17-r2/reveal/compare-<크기>.png`.
  - 구현 뒤에는 cp17-r2 실제 화면으로 같은 시트를 하나 더 만든다. H1(cp17-r1 원래 것), 고른 방안의 주입판(이전 것), cp17-r2(이번 것)를 같은 시점으로 놓는다.

## 4. 먼저 읽기

1. `AGENTS.md`, `docs/roles/engineering.md`, `docs/design/10_PLAYTEST_RUBRIC.md`.
2. 이전 판: `docs/specs/T17_V00_GAME_LINK.md`(r1 명세), `docs/specs/T17_V00_GAME_LINK.report.md`(r2 보고), `docs/CP17_VERIFICATION.md`.
3. 코드: `game/world/src/film-player.ts`, `game/world/src/film.css`, `game/world/src/story-main.ts`(읽기만: `opening`·`showOpening`·`returned`, `blur` → `pause()`), `game/world/index.html`(읽기만: HUD 구조).
4. 기존 검사: `game/world/tests/film-player.test.mjs`, `game/browser-tests/film-opening.mjs`, `film-visibility.mjs`(Playwright 포커스 에뮬레이션을 끄고 실제 창을 바꾸는 방법), `film-campaign.mjs`, `film-reference.mjs`, `game/verification/film-results.test.mjs`.

## 5. 시작 전 확인

- r2 결과물은 아직 커밋되지 않았다. 시작할 때 아래 해시가 같은지 확인하고, 다르면 아무것도 고치지 말고 멈춰 보고한다.
  - `game/world/src/film-player.ts` `9480c34b585b3a891f34665906324254798a257789f10459f8b375962ca43293`
  - `game/world/src/film.css` `a14151d428db89948cc26c9b43d6047d35290083a11c5c149b25c174adf3be07`
  - `game/world/src/story-main.ts` `a9e00afcf5a09de7a01fd1d85b6f1e9c21a3e8b2f1623a83726263db84d04f92`
  - `game/world/index.html` `db10c89a2f4d95bd28df0562f9a6f40e52504d318b43f65e1f4fbfeb639b02cb`
  - `game/checkpoints/cp17-r1/checkpoint.json` `0622d19ae980ed4cd14daf40d00623dce7ad947a46e7195252e2985b1fd307b5`
- 빌드는 r2와 같은 방식으로 한다.
  - Vite 출력은 새 빈 폴더 `docs/evidence/cp17-r2/build/`로 보낸다. 폴더가 이미 있으면 멈춘다.
  - 고정본은 `game/browser-tests/guide-checkpoint-source.mjs`에 `XETOPIA_CHECKPOINT_BUILD`를 넘겨 만든다.
  - `game/world/dist`는 쓰지 않는다. 빌드 전후 목록과 해시가 같은지 확인한다.

## 6. 허용 파일 (작업 파일 `paths.write`와 같다)

- 고칠 수 있는 파일:
  - `game/world/src/film-player.ts`, `game/world/src/film.css`
  - `game/world/tests/film-player.test.mjs`
  - `game/browser-tests/film-opening.mjs`, `film-visibility.mjs`, `film-campaign.mjs`
  - `game/verification/film-results.test.mjs`
  - `game/checkpoints/index.json`: cp17-r2 추가만
  - `game/dev/index.html`: 목록만
  - `XETOPIA_HANDOFF.md`, `README.md`: 최신 실행본 주소를 cp17-r2로, V00 단락에 한두 줄
  - `docs/CP17_VERIFICATION.md`: 맨 뒤에 “cp17-r2” 절만 덧붙이고, 기존 내용은 고치지 않는다
- 새 파일:
  - 새 브라우저 검사 `game/browser-tests/film-focus.mjs`, `game/browser-tests/film-reveal.mjs`
  - 새 고정본 `game/checkpoints/cp17-r2/`
  - 증거 `docs/evidence/cp17-r2/`
  - 보고서 `docs/specs/I-01-r3_V00_FOCUS_HUD.report.md`
- 그 밖의 파일은 바꾸지 않는다.

## 7. 금지

- 다음은 고치지 않는다.
  - `game/world/src/story-main.ts`, `game/world/index.html`, 다른 CSS·TS 파일
  - `game/server.mjs`, `game/world/scripts/checkpoint.mjs`, `game/world/vite.config.mjs`
  - `game/media/film/**`(영상과 출처 파일)
- 다음은 읽기만 한다.
  - `game/minigames/`, `game/boss/`
  - `game/world/src/`의 `gyaru-model.ts`, `horror-model.ts`, `ice-model.ts`, `island-model.ts`, `terrace-model.ts`, `campaign.ts`, `bridge.ts`, `guidance.ts`
- 다음도 고치지 않는다.
  - 기존 `game/checkpoints/cp*`(cp17-r1 포함). 다시 만들지도 않는다.
  - `docs/evidence/cp17-r1/`, `docs/specs/T17_*`
  - `story_handoff_cp15/`, `1차수집/`, `보충자료/`, `xetopia_sudoku_starter/`, `game/reference/`
  - `video/`, `game-audio-staging/`, `game/world/dist/`, `game/browser-tests/guide-checkpoint-source.mjs`
  - `docs/control/**`, `AGENTS.md`, `CLAUDE.md`, `docs/roles/**`, `docs/design/**`
- 첫 시청 우회 장치(URL 파라미터, 전역 함수)나 방안 전환 스위치를 실제 빌드에 넣지 않는다. 비교와 시험용 조작은 Playwright 안에서만 한다.
- 소리, 타이틀 화면, V00 외 영상, 첫 시청 규칙 변경.
- 다음은 하지 않는다.
  - 설치, 로그인, 외부 업로드, Git 쓰기(stage, commit, push)
  - 기존 서버 종료(포트 3100 Studio, 다른 게임 서버). 새 서버는 빈 포트를 쓴다.
  - 파일 삭제·이동

## 8. 검사

1. **기존 회귀.** `AGENTS.md`의 결과를 덮어쓰지 않는 `node --test …` 명령, CP16 회귀 묶음(124개), r2의 film 검사를 돌린다. 결과를 덮어쓰는 명령은 출력을 `docs/evidence/cp17-r2/` 아래로 돌린다.
2. **빌드.** TypeScript noEmit과 Vite 빌드를 통과한다. `cp17-r2` 묶음이 `docs/evidence/cp17-r2/build/`와 개수·경로·해시까지 같다. `game/world/dist`는 그대로다.
3. **단위 검사**(`film-player.test.mjs`). 재생 판단 함수는 `document.hidden`만 본다. 2초 안전장치는 다음을 확인한다.
   - 첫 프레임 뒤 시간이 늘지 않으면 2초에 버튼이 뜬다.
   - 시간이 늘면 버튼이 뜨지 않는다.
   - 탭이 숨겨진 동안에는 세지 않는다.
   - 버튼을 누르면 재생한다.
   - r2의 상태 전이 검사(첫 시청 Esc 무시, seen은 ended에서만, 다시 볼 때 건너뛰기, 실패, sessionStorage 예외)는 모두 그대로 통과한다.
4. **포커스 브라우저 검사**(`film-focus.mjs`, 실제 cp17-r2 주소, Edge). r2 `film-visibility.mjs`처럼 Playwright 포커스 에뮬레이션을 끄고, 다른 창이 실제로 포커스를 가진 상태를 만든다.
   - **포커스 없이 로드:** 2초 안에 `currentTime`이 늘거나 `▶ 오프닝 보기`가 보인다. 걸린 시간을 남긴다. F-C에서는 재생이 기대값이다. 1280×800과 960×600에서 각각 확인한다.
   - **재생이 시작되지 않는 경우 흉내:** `addInitScript`로 `HTMLMediaElement.prototype.play`가 끝나지 않는 약속을 돌려주게 한다. 첫 프레임 뒤 2.0초 안에(오차 0.25초) 버튼이 보이고, 원래 `play`로 되돌린 뒤 누르면 재생된다.
   - **재생 중 포커스 잃음(탭은 보임):** 계속 재생된다. 일시정지 패널이 뜨지 않고 월드 step은 0이다.
   - **탭 숨김과 복귀:** 멈췄다가 이어진다(r2와 같음).
   - **포커스 없는 채 영상 끝:** 오버레이가 걷히고 HUD가 나타나며, 일시정지 패널이 뜨지 않는다. 그 뒤 창에 포커스를 주면 A/D로 실제로 움직인다.
   - **포커스 있는 정상 로드:** r2와 같이 바로 재생된다.
   - 자동 재생 막힘(`NotAllowedError`)과 실패(404, 디코드 오류)는 r2와 같이 동작한다.
5. **HUD 등장 브라우저 검사**(`film-reveal.mjs`).
   - 비교 시트(§3)를 만든다.
   - 구현 뒤 ①②③ 묶음의 불투명도를 컷 뒤 0~1000ms 동안 16ms 간격으로 잰다. 판정:
     - ① 목표 줄은 250ms 안에 0.9 이상.
     - 전부 600ms 안에 0.99 이상.
     - 1초 뒤 등장 클래스가 남아 있지 않다.
   - **입력 반응(R2):** 컷 직후 첫 프레임에 D를 누르면 100ms 안에 X가 움직인다. 일시정지 버튼은 등장 중에도 눌린다.
   - **동작 줄이기(R7):** `reducedMotion: 'reduce'`에서는 컷 프레임에 이미 모두 불투명도 1이다.
   - 끝까지 봄, 건너뛰기, 실패 세 경로 모두에서 등장이 같다. `inspectStage` 주소에서는 등장 클래스가 붙지 않는다.
   - **마지막 프레임 일치(유지할 장점 4):** 1280×800과 960×600에서 영상 마지막 표시 프레임과 컷 직후 캔버스 영역의 RGB MAE가 r2 수치(6.3233, 7.3750)와 ±0.5 안이다. 비교는 HUD를 뺀 캔버스 영역으로 한다.
6. **레이아웃.** 1280×800, 960×600, 390×844, 320×568에서 영상이 캔버스와 같은 사각형에 놓이고, 버튼(`건너뛰기`, `▶ 오프닝 보기`)이 잘리지 않는다.
7. **전체 캠페인.** 영상 뒤 캠페인 한 판(세 가이드, 다섯 퀴즈, 보스, 엔딩, 새 게임)이 cp17-r1처럼 통과한다. 새 게임 뒤 V00이 건너뛸 수 있는 상태로 다시 나오고, 같은 등장이 쓰인다. 콘솔 오류 0, 외부 요청 0.
8. **결과 판정 회귀.** 완료, 건너뛰기, 실패, 버튼 경로 각각의 뒤에 solved, victory, 열쇠, 상자 수가 생기지 않는다.
9. **보존.** 실행 전후 해시로 금지 목록 파일이 그대로인지 확인한다. 특히 cp17-r1 전체, `story-main.ts`, `index.html`, `game/media/film/**`를 본다. 결과는 `docs/evidence/cp17-r2/preservation.json`에 남긴다.

## 9. 루브릭 판정표 (보고서에 채움)

| 항목 | 이번 라운드 기준 | 측정 근거 |
|---|---|---|
| R1 | 포커스와 관계없이 2초 안에 그림이 움직이거나 할 일(버튼)이 보인다. 컷 뒤 목표 줄이 250ms 안에 보인다 | 검사 4·5 |
| R2 | 컷 직후 입력이 100ms 안에 반응한다 | 검사 5 |
| R7 | 동작 줄이기에서 페이드가 없다 | 검사 5 |
| R8 | 영상 시작 정지 0초(최악 2초 뒤 버튼). 컷 뒤 조작이 막히는 시간 0초 | 검사 4·5 |
| R11 | V00 그림, 하드컷, 첫 시청 규칙, 캠페인 흐름이 같다 | 검사 5·7·9 |

- 통과하지 못한 항목은 고치려 하지 말고, 수치와 함께 보고서에 “다음 라운드 후보”로 적는다.

## 10. 보고 (`docs/specs/I-01-r3_V00_FOCUS_HUD.report.md`)

- 바뀐 파일과 새 파일, 각각의 SHA. 시작 전 해시 확인 결과.
- 실행한 명령과 통과·실패 수.
- 포커스 검사의 실제 걸린 시간.
- HUD 방안 비교 시트 경로, 고른 방안(H3 또는 되돌아간 방안과 이유), 불투명도 곡선 수치.
- 루브릭 판정표(§9).
- 검증하지 못한 것과 `TODO(design)`.
- 실행 주소: `http://127.0.0.1:5173/checkpoints/cp17-r2/`(또는 실제로 쓴 포트).

## 11. 완료 조건

- 위 검사가 모두 통과한다.
- 다른 창이 포커스를 가진 채 `cp17-r2`를 열어도, 2초 안에 V00이 움직이거나 `▶ 오프닝 보기`가 보인다.
- 영상이 끝나면 그림은 하드컷으로 바뀌고, 목표 줄부터 HUD가 0.5초 안에 차례로 나타나며, 조작은 컷 순간부터 된다.
- 다음 단계(V01~ 연결, 타이틀, 소리, G-02)는 시작하지 않는다.

<!-- cp:approval-end -->

## 실행·검수 기록 (승인 대상 아님)

- 2026-11-21 명세 작성(design): Master의 I-01-r2 검수(pass-notes, 포커스 정지 발견)와 r3 요청에 따라 썼다.
  - 사용자 야간 자율 진행 승인과 `max` 강도 원문은 Master가 작업 파일 approval에 기록한다.
  - 포커스는 F-C, HUD 등장은 H3로 정했다. 사용자가 다시 정하지 않아도 되는 세부 연출이라 이 세션이 정했다. 비교 시트는 아침 보고에 붙인다.
