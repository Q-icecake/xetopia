# 작업 명세 T15_GUIDE_FRAME_QUIZ_POLISH — 게임 속 가이드 틀을 단독본과 같게 + 퀴즈 다듬기, 새 고정본 cp16-r2

- 상태: `reviewed` (2026-11-13, Claude design 검수 완료)
- 역할: engineering (Codex), 모델 gpt-6-astra / xhigh
- 선행: `docs/specs/T13_GUIDE_INTEGRATION.report.md`, `docs/specs/T14_QUIZ_MAP_THEME.report.md` (둘 다 완료, design 검수에서 아래 결함 발견)
- 커밋: 사용자 미승인. stage·commit·push 하지 않는다. 다른 Codex 작업은 실행 중이 아니다.

## design 검수 결과 (고칠 것)

### 1. 게임 속 가이드가 단독본과 다르게 늘어난다 (가장 중요)

증거: `docs/evidence/cp16/campaign/akari-intro-1280.png`, `akari-intro-1280-bottom.png` 대 단독본 같은 장면. 게임에서는 가이드 루트가 iframe 전체 폭(1280)으로 늘어나 배경 틀(기둥·모서리 장식)이 잘리고, 지시문과 판 사이가 크게 벌어지며, `시작`·`건너뛰기` 버튼이 세로로 130px 넘게 늘어나 **1280×800에서도 스크롤해야 보인다.**

원인: 확정 단독본 `run-latest.html`은 fragment를 다음 페이지 틀로 감싼다(인수 패키지 `builds/*/run-latest.html`의 `<head><style>`와 `<main>`):
`html{color-scheme:dark;background:#1f1524} body{box-sizing:border-box;margin:0;padding:16px;font-family:system-ui,sans-serif} body>main{max-width:1080px;margin:auto} button,input,summary{touch-action:manipulation} button:focus-visible,summary:focus-visible{outline:3px solid #fff3b5;outline-offset:3px}` — 호스트 iframe 문서는 이 틀 없이 fragment만 넣었다.

고칠 것: 호스트 iframe 문서를 **단독본과 같은 페이지 틀**로 만든다 — 위 스타일과 `<main>` 래퍼를 단독본에서 그대로 가져오고(하드코딩하지 말고 `game/minigames/guides/*/run-latest.html`에서 fragment 앞뒤를 잘라 쓰거나 바이트 비교 검사를 둔다), **localStorage 포터블 어댑터 스크립트만** 호스트의 `window.openai` 제공으로 대신한다(키 이름 이관 스크립트가 필요하면 그대로 둔다). 가이드 파일 자체는 수정하지 않는다.

검사(필수): 같은 iframe 내부 크기에서 게임 속 가이드와 단독본(`run-latest.html`을 같은 크기 창에 연 것)의 **레이아웃이 같아야 한다**. 세 가이드 × {소개 첫 화면, 첫 규칙, 연습, 실전, 결과} × {1280×800, 960×600, 390×844, 320×568}(게임 창 기준, iframe은 상단 호스트 줄을 뺀 크기)에서 가이드 루트·지시문·판·주 버튼의 `getBoundingClientRect`를 비교해 ±4px 이내. 그리고 1280×800·960×600에서 각 화면의 주 버튼(시작·다음·규칙 해 보기·확인 등)이 **스크롤 없이** 보인다. 단독본 자체가 스크롤을 쓰는 화면(320×568 등)은 같은 스크롤이면 통과.

### 2. 퀴즈 장치 애니메이션이 꺼져 있다

`game/minigames/quiz-theme.css`의 `dialog.story-quiz[data-stage] .choice-toy * … { animation:none!important; transition:none!important; }`(무조건 정지) 때문에 시계바늘 돌기·저울 기울기·왕 넘어지기·온도계 오르기·구슬 표시가 모두 멈췄다. 이 게임은 “클릭과 애니메이션으로 배운다”가 원칙이다. **무조건 정지 규칙을 없애고**, 정지는 `prefers-reduced-motion`과 `data-motion=off`일 때만 한다. 스크린샷 안정화가 필요하면 검사 코드에서 애니메이션 끝을 기다리거나 검사 페이지에서만 동작 줄이기를 켠다(제품 CSS로 끄지 않는다). 테마 배경 위에서 장치 애니메이션이 잘리거나 넘치지 않는지 확인한다.

### 3. 위치 칩 문구 중복

갸루 칩이 “갸루 · 첫 번째 상자 · 첫 번째 상자의 수수께끼”로 같은 말이 반복된다. 표시용 칩에서 **title이 location의 마지막 부분을 이미 포함하면 그 부분을 한 번만** 보여 준다(갸루 → “갸루 · 첫 번째 상자의 수수께끼”). 다른 4개(“무인도 · 첫 번째 상자 · 유적의 저울” 등)는 그대로. 데이터 문자열은 바꾸지 않는다(표시 조합만).

### 4. 넓은 화면에서 퀴즈 내용이 위로 몰린다

1280×800에서 퀴즈 본문 아래 약 250px가 비어 있다(`docs/evidence/t14-quiz-theme/gyaru-1280x800.png`). 651px 이상에서 칩 아래의 질문+본문 묶음을 대화상자 안에서 **세로 가운데**에 둔다(칩·닫기는 위에 고정). 650px 이하는 지금처럼 위에서부터.

## 새 고정본

`cp16-r1`은 그대로 두고 `cp16-r2`를 만든다(T13과 같은 방식: 분리 build를 입력으로 `npm --prefix game/world run checkpoint -- cp16-r2`, `verify-checkpoint.mjs cp16-r2`). 실제 검사 뒤 `game/checkpoints/index.json`(cp16-r2 제목 예: “게임 속 가이드 틀 단독본과 동일 · 퀴즈 장치 애니메이션”), 개발실, 서버 안내, README·`XETOPIA_HANDOFF.md`·`docs/CP16_VERIFICATION.md`의 최신 주소를 cp16-r2로 갱신한다.

## 허용 파일

T13·T14가 만든/수정한 파일(`game/minigames/guide-host.*`, `guide-contract.mjs`, `game/browser-tests/guide-*`, `game/verification/guide-integration.test.mjs`, `game/world/tests/guide-bridge.test.mjs`, `game/minigames/choice.mjs`, `choice.css`, `quiz-theme.css`, `game/browser-tests/quiz-theme*`, `game/world/tests/quiz-theme.test.mjs`), `game/checkpoints/cp16-r2/**`(신규), `game/checkpoints/index.json`, `game/dev/**`, `game/server.mjs`(안내만), `README.md`, `XETOPIA_HANDOFF.md`, `docs/CP16_VERIFICATION.md`, `docs/evidence/cp16-r2/**`(신규), `docs/specs/T15_GUIDE_FRAME_QUIZ_POLISH.report.md`.

## 하지 말 것

`game/minigames/guides/**`의 가이드 사본·데이터 수정(바이트 동일 유지), `cp01-r1`~`cp16-r1` 수정, 문제·정답·힌트·판정·결과 계약 변경, `experience.css`·`toys.mjs` 수정(필요하면 TODO(design)로 보고), 설치·package/lock·네트워크·stage/commit/push, 기존 서버 종료, 기존 dist/evidence 덮어쓰기.

## 검사

1. 기존 회귀(`node --test` 지정 묶음, T13 보고서의 106개) + guide-integration/guide-bridge + quiz-theme 테스트.
2. 위 1번의 레이아웃 동일성 검사(새 검사, 수치 기록) + 스크린샷: 게임 속/단독본 나란히 비교용.
3. 퀴즈 5개 × 4크기 스크린샷(정지·오답 말풍선·정답), 장치 애니메이션이 실제로 재생되는지(`getAnimations()` 또는 계산 스타일 변화) 확인, 동작 줄이기에서는 정지.
4. cp16-r2 실제 캠페인 한 판(T13의 guide-campaign 방식) + `verify-preservation`(cp16-r1 포함 기존 고정본 불변).

## 보고 (`docs/specs/T15_GUIDE_FRAME_QUIZ_POLISH.report.md`)

완료 내용 / 변경·신규 파일(경로·SHA-256) / 실행 명령과 실제 결과 / 레이아웃 비교 수치표 / 스크린샷 경로 / 원본·기존 고정본 보존 / TODO(design) / 자체 추론 / 명세 이탈 / 알려진 문제 / commit 여부(하지 않음).
