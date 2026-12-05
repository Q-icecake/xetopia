# I-03b · 연습→실전 영상 동안 가이드 시간 멈추기 (cp22-r2)

- 역할: Codex engineering(구현·검사). 검수 Claude design(Master).
- 작성: 2026-12-05. 사용자: **“고쳐 줘”** — Master의 질문 “연습→실전 영상 동안 가이드 기록 시간이 늘어나는 걸 고칠까요?”에 대한 답. 이 문장을 아래 수정과 새 체크포인트 `cp22-r2`의 승인으로 기록한다. 커밋·push·배포는 들어 있지 않다.
- 기준: I-03 결과 `cp22-r1`(Master 점검 통과)과 `docs/specs/I-03_FILMS_IN_GAME.md`·보고서. 모델 `gpt-6.2-astra`, 강도 `xhigh`.

## 1. 문제

V22·V23·V24(연습→실전 영상)는 가이드 창이 열린 채 그 위에 재생된다. 월드 시간·입력·배경음은 멈추지만, 가이드 세션의 경과 시계는 계속 흘러 `course.timing.challengeMs`(와 `activeMs`)에 영상 시간이 들어간다(I-03 보고: 180ms 대기 중 181–196ms 누적). 영상 3–5초가 실전 기록 시간에 더해진다.

## 2. 고칠 방향

- `game/minigames/guide-contract.mjs`의 `createGuideSession`은 이미 `clock` 인자를 받는다. `game/minigames/guide-host.mjs`의 `mountGuide`가 이 자리에 `undefined`를 넘기고 있다.
- **최소 변경**: `guide-host.mjs`가 호출자가 준 시계(`options.clock`)를 넘기게 한다. 주지 않으면 지금과 같은 기본 시계(`performance.now`)가 쓰여야 한다. 이 파일의 다른 동작은 바꾸지 않는다.
- `game/world/src/story-main.ts`(필요하면 `film-director.ts`)에서 **영상이 재생 중인 동안 멈추는 시계**를 만들어 세 가이드(스도쿠·전력망·조명)에 넘긴다. `bridge.ts`는 고치지 않고, story-main에서 mount 함수를 감싸 옵션에 시계를 더하는 방식으로 한다.
- 시계는 영상이 시작될 때 멈추고 끝날 때(완료·건너뛰기·실패 모두) 멈춘 값에서 이어 간다(되돌아가거나 건너뛰지 않음).
- 가이드 안의 다른 시간 기반 동작(힌트 등장 시간, 안내 타이머 등)이 영상 동안 흐르는지 조사해 보고한다. 같은 시계를 쓰는 것만 함께 멈추게 하고, 다른 타이머는 고치지 않고 보고만 한다.
- 퍼즐·판정·문제 데이터·힌트 규칙·조작은 바꾸지 않는다.

## 3. 검사

1. **시작 전**: 기존 **회귀 검사**(AGENTS.md 6절 명령, `game/world/tests/**`, `game/verification/**`, `game/browser-tests/**`) 중 `guide-host.mjs`·`guide-contract.mjs`의 바이트·해시를 고정한 검사가 있는지 찾는다. 있으면 **고치기 전에 멈추고 보고**한다(검사를 고치거나 빼지 않는다).
   - `docs/evidence/cp22-r1/integrity.py`와 그 기록은 I-03-r1이 **그 실행에서** 퍼즐 파일을 건드리지 않았음을 남긴 납품 기록이라 이 대상이 아니다(Master 판단 2026-12-05, r2 중단 보고 반영). 그 파일과 기록은 고치거나, 다시 실행해 덮어쓰지 않는다.
   - 이번 실행은 `docs/evidence/cp22-r2/`에 자체 보존 기록을 만든다. `guide-host.mjs`는 의도된 변경으로 전후 해시와 바뀐 줄을 적고, 나머지 보호 파일(퍼즐·판정·보스·모델·`guide-contract.mjs`·영상·이전 체크포인트)은 일치를 확인한다.
2. 단위 검사(새 파일 `game/verification/guide-clock-hold.test.mjs`): 가짜 시계로 (a) 시계를 주지 않으면 기존과 같은 합계, (b) 멈춘 동안 `challengeMs`·`practiceMs`·`guideMs`·`activeMs`가 늘지 않음, (c) 재개 뒤 정상 누적, (d) 완료·건너뛰기·실패 모두에서 재개.
3. 브라우저: `cp22-r2`에서 V22·V23·V24 각각 영상 중 기다린 시간 동안 `challengeMs` 증가가 **20ms 이하**(I-03 측정 방식과 같게), 영상 뒤 실전 시간이 정상적으로 늘어남.
4. 결과 불변: 같은 입력에서 영상이 없을 때와 정답 판정·결과 개수·힌트 수가 같다. `film-results.test.mjs` 전부 통과.
5. 기존 비덮어쓰기 회귀(AGENTS.md 6절 명령): `cp22-r1` 때와 같은 185/187 이상(실패 2건은 이전부터 있던 `quiz-theme.test.mjs`), 새 실패 0.
6. 체크포인트: `docs/evidence/cp22-r2/build`로 빌드 → `checkpoint.mjs cp22-r2` → `verify-checkpoint.mjs cp22-r2` → `index.json` 추가. 영상 파일은 cp22-r1과 같은 25개(해시 일치).
7. 퍼즐 보호: 검사·로그·보고서·캡처에 퍼즐 답·배치·초기 상태 값이 나오지 않게 한다. 브라우저 드라이버의 고정 입력·좌표를 도구 출력으로 찍지 않는다. 검사는 식별자와 통과 여부만 출력한다.
   - **검사 소스를 읽을 때**(`game/verification/**`, `game/world/tests/**`, `game/browser-tests/**`): 파일 전체를 찍지 않는다. 필요한 함수의 줄 범위만 보고, 숫자 배열·좌표·정답 문자열이 든 줄은 값 부분을 가려서 출력한다(예: 출력 전에 숫자 목록을 `<값>`으로 바꾸는 필터). I-03-r1과 r2에서 이 경로로 두 번 노출이 있었다.

## 4. 산출물

- 코드·검사, `game/checkpoints/cp22-r2/**`, `docs/evidence/cp22-r2/**`, 보고 `docs/specs/I-03b_GUIDE_CLOCK_HOLD.report.md`(바꾼 줄과 이유, 2절 조사 결과, 검사 명령과 결과, 확인하지 못한 것).

## 5. 허용 경로

쓰기: `game/minigames/guide-host.mjs`(2절의 시계 전달만), `game/world/src/story-main.ts`, `game/world/src/film-director.ts`, `game/world/src/film-player.ts`, `game/verification/guide-clock-hold.test.mjs`(새 파일), `game/verification/film-*.test.mjs`, `game/world/tests/film-*.test.mjs`, `game/browser-tests/film-*.mjs`, `game/checkpoints/cp22-r2/**`, `game/checkpoints/index.json`, `game/server.mjs`(안내 주소 한 줄), `docs/evidence/cp22-r2/**`, `docs/specs/I-03b_GUIDE_CLOCK_HOLD.report.md`, OneDrive 밖 `C:/Users/q_ice/AppData/Local/XetopiaTools/i03b-work/**`.
읽기: `game/**`(단 `game/minigames/data/**`는 출력하지 않는다), `docs/**`.
금지: `guide-contract.mjs` 등 다른 미니게임 파일 변경, 퍼즐·판정·힌트 규칙·문제 데이터·조작 변경, `bridge.ts`·`campaign.ts`·`*-model.ts`·`game/boss/**` 변경, `game/checkpoints/cp0*`–`cp22-r1` 변경, 영상 파일 변경, `game/world/dist/**` 쓰기, `release/**`·`.github/**`·`tools/**` 변경, `.env` 읽기, 설치, package·lock 변경, git add·commit·push, 배포.

<!-- cp:approval-end -->
