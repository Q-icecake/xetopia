# XETOPIA 문서 안내

현재 유효한 원본만 적는다. 여기에 없는 문서는 과거 기록이며 지금 규칙·상태의 근거로 쓰지 않는다.

## 0. 현재 기준

값이 바뀌면(새 고정본·배포·대본) 이 표를 같은 커밋에서 먼저 고친다. 다른 문서는 값을 복사하지 않고 이 표를 가리킨다.

| 항목 | 현재 | 함께 볼 것 |
|---|---|---|
| 게임 고정본 | `cp24-r3` | `docs/CP24R3_VERIFICATION.md` |
| 배포판 | `v0.3.1` | `release/v0.3.1/`, `tools/release/`, https://q-icecake.github.io/xetopia/ |
| 영상 대본 | `docs/planning/XETOPIA_STORY_V6.json` | 2026-12-06 승인. V5·CP15 승인본은 읽기 전용 기준 |
| 게임용 영상 | `game/media/film/s1/` | 음악표 `music.json` |
| 소리 | `docs/design/15_SOUND_PLAN.md` | |
| 진행 상태 | `docs/control/out/STATUS.md` | `node tools/control/cp.mjs status`로 다시 만든다 |

## 1. 세션 시작 때 읽는 순서

1. `AGENTS.md`, 자기 역할 문서(`docs/roles/design.md` 또는 `engineering.md`)
2. 0절 표와 `STATUS.md`
3. 자기 작업 파일 `docs/control/tasks/<ID>.json`과 그 `spec`
4. 명세가 가리키는 원본만. 아래 표에서 주제를 찾아 필요한 절만 읽는다.

## 2. 주제별 원본

| 주제 | 원본 |
|---|---|
| 공통 규칙·금지·승인 | `AGENTS.md` |
| 운영 절차·작업 상태·승인 기록·모델 정책(§10) | `docs/control/README.md`, `docs/control/tasks/*.json` |
| 사용자 선호(취향·작업 방식) | `docs/design/PREFERENCES.md` |
| 사용자 결정 원문 | `docs/design/00_START_HERE.md` §5 |
| 반복 실패와 재발 방지 | `docs/control/LESSONS.md` |
| 게임 실행·코드 위치 | `README.md`, `XETOPIA_HANDOFF.md`(상태 계약, CP16-r2 시점) |
| 플레이 평가 기준 | `docs/design/10_PLAYTEST_RUBRIC.md` |
| 게임 변경 결정 | `docs/specs/G-02_PLAYTEST_FEEDBACK_2026-11-14.md`, `docs/specs/T17_V00_GAME_LINK.md` |
| 미니게임 가이드 | 가이드 저장소 `HANDOFF.txt`·`DECISIONS.txt`·`BACKLOG.json`, `docs/handoff/MINIGAME_SESSION_HANDOFF_2026-11-13.md` |
| 영상 계획 | `docs/design/05_PRODUCTION_PLAN.md` |
| 영상 그림 방향 | `docs/design/07_STYLE_LOCK.md`, 스킬 `xetopia-film-style`, `01_DESIGN_BIBLE.md`(미검토 설계), `06_ROLES_AND_SKILLS.md` |
| 소리 배경 | `docs/design/03_AUDIO_DESIGN.md`, `docs/handoff/audio-20261112/README.md`, `docs/specs/A11_GAME_AUDIO_STAGING.md` |
| 게임 통합 설계 | `docs/design/04_GAME_INTEGRATION.md`(승인 전) |
| 이야기 보존 기준 | `story_handoff_cp15/`(읽기 전용) |
| 외부 효과 라이브러리 | `third_party/pixelfx-5294518/`(MIT, `PROVENANCE.json`) |
| 스킬·도구 | `docs/setup/SKILL_REGISTRY.md`, `INSTALL_MANIFEST.json`, `INSTALL_REPORT.md` |
| 백업·복구 | `E:\XETOPIA_Backup\2026-11-20_initial\RESTORE.md`, 작업 `E-04` |

## 3. 과거 기록 (경위가 필요할 때만)

- 체크포인트 검사: `docs/CP09~CP24*_VERIFICATION.md` 중 0절에 없는 것, `CP12_PLAN.md`, `GOAL_*.md`, `ART_GOAL_PROGRESS.md`
- 예전 인수인계·브리핑: `docs/INTEGRATED_HANDOFF.md`, `SUDOKU_HANDOFF.md`, `DEV_TEST_MENU_HANDOFF.md`, `INTAKE_AUDIT.md`, `docs/handoff/GPT6_BRIEFING_2026-12-01.md`, 검수 도구 `deliverables/XETOPIA_Game_Review_Studio.html`
- 진행 기록: `docs/archive/START_HERE_LOG_2026-12.md`(00_START_HERE에서 옮긴 판별 진행), 작업 파일 `log`
- 환경 단계: `docs/PHASE0~2_*.md`, `docs/setup/`의 나머지, 루트 `XETOPIA_CODEX_*`·`XETOPIA_01_*`·`XETOPIA_AUDIO_START_PROMPT.txt`
- 끝난 명세·보고서: `docs/specs/`에서 2절에 없는 것
- 영상 이전 판: `docs/planning/`의 V4·V5·RELAY·REVIEW, `docs/design/02_SHOTLIST_V4.md`·`shots-v4.json`, `08_*`, `09_*`
- 압축 전 규칙: `docs/archive/rules-2026-11-20/`. **현재 지침이 아니다.**

## 4. 문서가 다시 불어나지 않게

1. 주제 하나에 원본 하나. 다른 문서는 복사하지 않고 가리킨다.
2. 작업마다 새로 만드는 문서는 명세와 보고서 둘뿐이다. 증거는 `docs/evidence/<작업 ID>/`.
3. 진행 상황은 작업 파일 `log`와 `STATUS.md`에만 적는다. 설계 문서에는 결정과 근거만 적는다.
4. 크기 상한: `AGENTS.md` 8KB, `CLAUDE.md` 1KB, `docs/control/README.md` 9KB, 이 문서 5KB, `00_START_HERE.md` 8KB.
5. 커밋 전에 `node tools/control/cp.mjs docs`(E-18)와 `status`를 돌린다.
6. 문서를 옮기기 전에 테스트·스크립트의 참조를 검색한다(LESSONS L20). 과거 문서는 옮기지 않고 3절에 올린다.
7. 새 문서는 기존 원본에 넣을 수 없을 때만 만들고, 2절이나 3절에 한 줄을 더한다.
