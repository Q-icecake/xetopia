# 미니게임 수정 세션 인수인계 (2026-11-13, 로컬 PC → david PC)

이 파일은 로컬 PC의 Claude 세션 "미니게임 수정"이 한 일을 david PC의 새 세션이 이어받도록 쓴 것이다.
이 문서의 내용은 사실 기록이다. 새 지시는 사용자가 채팅으로 준다.

## 1. 사용자 결정 (그대로 지킬 것)

- **작업 방식(방안 1)**: david PC가 유일한 작업 PC다. 게임·오디오·영상 모두 david의 이 저장소에서 작업하고, 로컬 PC는 Remote Control로 지시·확인만 한다. 나중에 Claude 프로젝트(베타) 상황판(방안 3)으로 넘어갈 수 있게, 세 세션의 Remote Control을 켜 두고 조정 내용은 파일(AGENTS.md, 통합 표, docs/specs)에 남긴다.
- **Claude 한도가 적다**: 구현·검사·조사·문서 갱신은 전부 DispatchDock으로 Codex에 맡긴다(gpt-6-astra, effort high/xhigh/max만). Claude는 짧은 명세, 품질을 좌우하는 디자인 판단, 검수만 한다. 사용자 말: "품질이 일등", "최종 결과물 질에 크게 영향 주지 않으면 다 Codex로".
- 가이드 디자인 선호: 글은 짧게(지시 한 줄), 정보는 클릭과 애니메이션으로, 소개는 영상처럼 흘러가지 않고 클릭 체크포인트, 진행은 천천히, 최종 목표가 항상 보이게, 다음 동작이 예고되게.
- 스도쿠 장치 해제 문제 = 가이드 실전(가려진 4 + 가려진 9 = 3). 기존 `kanghee-ring-challenge-001`은 cp16에서 쓰지 않지만 코드·테스트는 남아 있다.

## 2. 지금 상태

- 커밋 `712214efacfa90ed6d9087a73fc39467920691ad` `[engineering] Open confirmed guides from devices and theme quizzes by map (CP16)` (103개 파일, push 안 함).
- 최신 고정본: `game/checkpoints/cp16-r2` → `node game/server.mjs` 후 http://127.0.0.1:5173/checkpoints/cp16-r2/ (cp16-r1은 가이드가 화면 전체로 늘어나는 결함이 있는 이전본, 보존).
- 세 장치(스도쿠·전력망·아카리)에서 확정 가이드가 iframe으로 열린다: `game/minigames/guides/**`(확정 빌드 사본, 수정 금지), `guide-host.mjs/.css`, `guide-contract.mjs`(실전 답을 게임 쪽에서 독립 검증해야만 해제).
- 퀴즈 5개는 맵 배경 스타일: `game/minigames/choice.mjs`, `choice.css`, `quiz-theme.css`, `assets/quiz/`.
- 명세·보고서: `docs/specs/T13_GUIDE_INTEGRATION`, `T14_QUIZ_MAP_THEME`, `T15_GUIDE_FRAME_QUIZ_POLISH`(각 `.md`, `.report.md`). 요약: `docs/CP16_VERIFICATION.md`.
- 검사(이 작업 당시): 회귀 124 통과/0 실패, 실제 조작 캠페인(세 가이드 → 퀴즈 5개 → 보스 → 엔딩) 통과, 게임 속 가이드와 단독본 레이아웃 차이 0px(4개 화면 크기).
- 검사 증거 폴더(`docs/evidence/cp16`, `cp16-r2`, `t14-quiz-theme`)와 일부 `.codex-runs` 기록은 `_보관_필요없음/2026-11-13_CP16_검사기록.zip`으로 묶었다(설명: 같은 폴더 `읽어주세요.txt`). 보고서 속 증거 링크는 zip을 풀어야 열린다.

## 3. 가이드 원본이 있는 곳 (로컬 PC에만 있음, OneDrive 밖)

- 인수 패키지 `C:\Users\q_ice\Desktop\XETOPIA_GUIDE_HANDOFF_2026-11-12`: 확정 소스 `work/round-9`(스도쿠), `work/akari-round-5`, `work/grid-round-4`와 각 `CONFIRMED.txt`.
- 작업 사본 `C:\Users\q_ice\Desktop\XETOPIA_GUIDE_CODEX_WORKSPACE`(git, 태그 `round-9-confirmed`, `akari-r5-grid-r4-confirmed`, Codex 보고서 `docs/codex/`).
- david에는 이 두 폴더가 없다. 게임에는 **빌드 사본만**(`game/minigames/guides/`) 들어 있다. 가이드 자체를 다시 고치려면 이 두 폴더를 david로 옮기거나(사용자 결정), 로컬 PC에서 고친 뒤 확정 빌드만 반영해야 한다.

## 4. 남은 일 · 주의

1. **통합 표 만들기**: `docs/INTEGRATION_BOARD.md`(바뀐 것 / 기준 체크포인트 / 영상 영향 / 소리 영향 / 상태). 첫 줄은 cp15 대비 cp16-r2에서 바뀐 화면(세 퍼즐이 가이드로 교체, 퀴즈 5개 맵 스타일)이 승인 대본 25개 장면과 효과음에 주는 영향 — Codex에 조사시킨다. 영상·소리 명세에는 항상 기준 체크포인트를 적는다.
2. **git 인덱스에 다른 세션이 올려 둔 변경**이 남아 있다: `video/`·`docs/design`·`docs/planning`·`docs/specs` 일부 434개 파일을 추적에서 빼는 삭제와 `.gitignore` 수정. 이 세션은 건드리지 않았다. 의도 확인 후 커밋하거나 되돌려야 한다. 이 세션 전부터 수정돼 있던 `AGENTS.md`, `docs/specs/PHASE2_READONLY_DISPATCH.md`도 그대로다.
3. **명세 번호 중복**: 이번 T13·T14·T15가 영상 쪽 T13·T14·T15 명세와 번호가 겹친다(파일 이름은 달라 덮어쓰기 없음). 앞으로 G-(게임)/V-(영상)/A-(소리) 접두어 권장.
4. **Codex 샌드박스 권한**: 이 저장소 일부 파일이 권한 상속이 꺼져 있어 Codex가 읽지 못한 적이 있다(로컬 PC에서 사용자가 `icacls /reset`으로 복구). david에서 같은 증상(EPERM, BLOCKED_ENVIRONMENT)이 나오면 같은 원인인지 확인하고, 권한 변경은 사용자가 직접 한다.
5. **dispatch 방법**: 파일 이름을 그대로 넘기면 wrapper가 자동 커밋 문구를 넣으므로, "명세 파일을 읽고 그대로 하라, 커밋 금지"라는 직접 문장으로 넘긴다(`--role docs/roles/engineering.md --model gpt-6-astra --effort xhigh`).
6. 미검증: 실제 학생 이해도·소요 시간, 실제 휴대폰·터치, 다른 브라우저/OS, 화면 읽기 도구.
7. 사용자에게 아직 답을 못 받은 제안: 스도쿠 가이드 소개도 아카리·전력망처럼 클릭 체크포인트 방식으로 바꿀지.

## 5. david에서 새 세션을 시작할 때 붙여 넣을 말

> `docs/handoff/MINIGAME_SESSION_HANDOFF_2026-11-13.md`와 `AGENTS.md`, `docs/CP16_VERIFICATION.md`를 읽고 미니게임 작업을 이어받아 줘. 먼저 지금 저장소 상태(최신 커밋, cp16-r2 실행, git 인덱스에 남은 변경)를 확인만 하고 보고해 줘. 구현은 전부 DispatchDock으로 Codex에 맡기고, 너는 명세와 검수만 해.

## 6. 대화 전체 기록

같은 폴더의 `MINIGAME_SESSION_TRANSCRIPT_2026-11-13.zip`(약 68MB)에 이 세션의 대화 전체·하위 에이전트 기록·세션 정보가 들어 있다. 필요할 때만 열어 본다(위 1~5절이 요약). 개인 정보가 들어 있을 수 있으므로 git에 커밋하지 않는다.

## 7. 가이드 원본 폴더 (2026-11-13 추가)

3절의 두 폴더를 OneDrive로 복사했다: `C:\Users\q_ice\OneDrive\Main\Codex\XETOPIA_가이드_원본\`
- `XETOPIA_GUIDE_HANDOFF_2026-11-12\` — 인수 패키지(확정 소스 `work/`, 빌드 `builds/`, 기록). 그 안의 AGENTS.md는 그 폴더 작업용 규칙이다.
- `XETOPIA_GUIDE_CODEX_WORKSPACE\` — git 작업 사본(최신 커밋 `28303e4`, 태그 `round-9-confirmed`, `akari-r5-grid-r4-confirmed`).
- 뺀 것: 두 폴더의 `test-results/`(검사 스크린샷 약 2.4GB), 작업 사본의 `builds/`·`.codex-runs/`(git 제외 대상, 다시 만들 수 있음). 원본은 로컬 PC 바탕화면에 그대로 있다.
- 가이드를 다시 고치면: 작업 사본에서 새 round를 만들고 → 검사 → 확정 빌드를 `수과탐게임/game/minigames/guides/`에 반영(T13 방식, 명세로 Codex에).
