# XETOPIA 문서 안내

현재 유효한 원본만 적는다. 여기에 없는 문서는 과거 기록이며, 지금 규칙이나 상태의 근거로 쓰지 않는다. 과거 기록은 옮기지 않고 제자리에 둔다(참조가 깨지지 않게).

## 1. 세션 시작 때 읽는 순서

1. 공통 규칙: `AGENTS.md`, 자기 역할 문서(`docs/roles/design.md` 또는 `engineering.md`)
2. 현재 상태: `node tools/control/cp.mjs status` 실행 뒤 `docs/control/out/STATUS.md`
3. 자기 작업 파일 `docs/control/tasks/<ID>.json`
4. 그 작업의 명세(작업 파일의 `spec`)
5. 명세가 가리키는 원본만. 아래 표에서 주제를 찾아 필요한 절만 읽는다.

## 2. 주제별 현재 원본

| 주제 | 원본 |
|---|---|
| 공통 규칙·금지·승인 | `AGENTS.md` |
| 운영 절차·작업 상태·승인 기록 | `docs/control/README.md`, `docs/control/tasks/*.json` |
| 모델·강도 정책 | `docs/control/README.md` §10 (유일한 원본) |
| 사용자 선호 | `docs/design/PREFERENCES.md` |
| 반복 실패와 재발 방지 | `docs/control/LESSONS.md` |
| 게임 실행·상태 계약·코드 위치 | `README.md`, `XETOPIA_HANDOFF.md`(CP16-r2), `docs/CP16_VERIFICATION.md` |
| 플레이 평가 기준 | `docs/design/10_PLAYTEST_RUBRIC.md` (변경 명세의 평가·개선 라운드 기준) |
| 사용자 검수(변경 이력·체험·평가) | `deliverables/XETOPIA_Game_Review_Studio.html` (E-13, 원본 `docs/evidence/E-13/studio.src.html`) |
| GPT-6용 전체 브리핑(2026-12-01 시점) | `docs/handoff/GPT6_BRIEFING_2026-12-01.md`, 묶음 `deliverables/XETOPIA_GPT6_BRIEF_2026-12-01.zip` |
| 게임 변경 결정 | `docs/specs/G-02_PLAYTEST_FEEDBACK_2026-11-14.md`, 영상 연결 `docs/specs/T17_V00_GAME_LINK.md` |
| 미니게임 가이드 | 가이드 저장소 `HANDOFF.txt`·`DECISIONS.txt`·`BACKLOG.json`, `docs/handoff/MINIGAME_SESSION_HANDOFF_2026-11-13.md` |
| 영상 진행·결정 | `docs/design/00_START_HERE.md` §5(사용자 결정)·§7(교훈), `05_PRODUCTION_PLAN.md` |
| 현재 영상 제작 기준(대본) | `docs/planning/XETOPIA_STORY_V5.json`(대사는 여기서만 읽음), 근거 `XETOPIA_DIALOGUE_V5_DRAFT.md` |
| 영상 그림 방향 | `docs/design/07_STYLE_LOCK.md`, `01_DESIGN_BIBLE.md`(사용자 미검토 설계), `06_ROLES_AND_SKILLS.md` |
| 소리 | `docs/design/03_AUDIO_DESIGN.md`, `docs/handoff/audio-20261112/README.md`, `docs/specs/A11_GAME_AUDIO_STAGING.md` |
| 게임 통합 설계 | `docs/design/04_GAME_INTEGRATION.md`(승인 전 설계) |
| 이야기 보존 기준 | `story_handoff_cp15/` (CP15 승인본, 읽기 전용) |
| 외부 효과 라이브러리 | `third_party/pixelfx-5294518/` (MIT, 고정 커밋, `PROVENANCE.json`) |
| 스킬·도구 상태 | `docs/setup/SKILL_REGISTRY.md`, `INSTALL_MANIFEST.json`, `INSTALL_REPORT.md` |
| 백업·복구 | `E:\XETOPIA_Backup\2026-11-20_initial\RESTORE.md`, 작업 `E-04` |

## 3. 과거 기록 (근거·경위가 필요할 때만, 현재 규칙·상태로 쓰지 않음)

- 체크포인트 검사: `docs/CP09~CP15_VERIFICATION.md`, `CP12_PLAN.md`, `GOAL_*.md`, `ART_GOAL_PROGRESS.md`
- 예전 인수인계: `docs/INTEGRATED_HANDOFF.md`, `SUDOKU_HANDOFF.md`, `DEV_TEST_MENU_HANDOFF.md`, `INTAKE_AUDIT.md`, `docs/archive/`
- 환경 단계: `docs/PHASE0~2_*.md`, `docs/setup/`의 나머지, 루트 `XETOPIA_CODEX_*`·`XETOPIA_01_*`·`XETOPIA_AUDIO_START_PROMPT.txt`
- 끝난 작업 명세와 보고서: `docs/specs/`에서 2절에 없는 것(T01~T16 등). 가이드 저장소 `docs/codex/`, `docs/specs/`
- 영상 이전 판: `docs/planning/`의 V4·RELAY·REVIEW, `docs/design/02_SHOTLIST_V4.md`·`shots-v4.json`, `08_CONCEPT_DIVERGENCE.md`, `09_V00_EIGHT_WORLDS.md`
- 압축 전 규칙 전문: `docs/archive/rules-2026-11-20/`(2026-11-20 E-09 이전의 AGENTS·CLAUDE·Control README, E-06 이전의 역할 문서 2개). **현재 지침이 아니다.** 지금 규칙은 루트 `AGENTS.md`, `CLAUDE.md`, `docs/control/README.md`뿐이다.

## 4. 문서가 다시 불어나지 않게

1. 주제 하나에 원본 하나. 다른 문서는 내용을 복사하지 않고 원본을 가리킨다.
2. 작업마다 새로 만드는 문서는 명세와 보고서 둘뿐이다. 증거 파일은 `docs/evidence/<작업 ID>/`에 두고 작업 파일 `runs[].evidence`에서 가리킨다.
3. “지금 상태”는 작업 파일과 `STATUS.md`에만 적는다. 다른 문서에 상태 표를 새로 만들지 않는다.
4. 크기 상한: `AGENTS.md` 8KB, `CLAUDE.md` 1KB, `docs/control/README.md` 9KB, 이 문서 5KB, 메모리 색인은 항목당 한 줄. 넘치면 내용을 원본 문서로 옮기고 포인터를 남긴다. 마일스톤마다 `tools/audit/inventory.mjs`로 확인한다.
5. 문서를 옮기거나 압축하기 전에 참조를 검색한다(LESSONS L20). 과거가 된 문서는 옮기지 않고 3절에 올린다.
6. 새 문서는 기존 원본에 넣을 수 없을 때만 만들고, 만들면 2절이나 3절에 한 줄을 더한다.
