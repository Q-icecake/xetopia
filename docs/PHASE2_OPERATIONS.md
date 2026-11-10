# PHASE 2 운영 준비 및 최초 커밋 검토

작성일: 2026-11-11. 이 문서는 **최초 커밋 승인 전 준비 시점**의 기록이다. PHASE 0·1 문서의 과거 상태를 수정하지 않는다. 현재 차이는 승인 자료 수령 및 프로젝트 규범 추가다.

## 준비된 운영 문서

- 루트 AGENTS.md: 기준/보존/파일 소유권/Git/비용/스킬 호출 정책의 단일 기준.
- 루트 CLAUDE.md: @AGENTS.md 가져오기와 design 역할 문서 안내만 포함.
- docs/roles/design.md: Claude의 기획·예술·분배·검수 책임.
- docs/roles/engineering.md: Codex의 구현·환경·설치·테스트 책임.
- docs/specs/PHASE2_READONLY_DISPATCH.md: 선행 조건 충족 후 사용할 읽기 전용 소형 작업. 현재 prepared.

이 파일들 외에 최초 커밋 파일별 검토 목록 `docs/PHASE2_INITIAL_COMMIT_REVIEW.json`을 만든다. 이 JSON은 승인 절차용 로컬 기록이며 자기 참조 해시를 피하기 위해 최초 커밋에는 포함하지 않는다. 포함 후보의 경로·바이트 수·SHA-256과 첫 커밋 보류 파일 목록을 제공한다. 검토 JSON 자체의 SHA-256을 사용자 승인 질문에 명시한다.

## 최초 커밋 제안

제안 메시지: `[engineering] Establish XETOPIA CP15 baseline and team rules`

| 대상 | 이유 |
|---|---|
| .gitignore, AGENTS.md, CLAUDE.md, 루트 README/실행 CMD/인수인계/수집 문서 | 프로젝트 실행·규범·자료 설명 |
| game/의 ignore되지 않은 파일 | 실제 게임 소스, package/lock, 테스트, 아트, 보스 비교본, 개발실, 전체 기존 checkpoint 포함. 개발실/index.json이 이전 checkpoint도 참조하므로 CP15만 따로 떼지 않음 |
| 1차수집/, 보충자료/, xetopia_sudoku_starter/ | 원본 출처와 검증/기획 기준 보존 |
| story_handoff_cp15/ | 새 승인 JSON/TXT 및 CP15의 시각·참고 코드 기준 |
| docs/ 바로 아래 기존 Markdown, 역할/읽기 전용 명세, PHASE1 해시 기준 | 운영·검수 요약과 원본 보존 근거 |

**첫 커밋 보류(파일은 유지, .gitignore에 추가하지 않음):** story_handoff/ 이전 전달본, docs/archive/, docs/evidence/의 기존 상세 이미지/로그/JSON 대부분, docs/references/, docs/planning/, 문서 생성 스크립트 등. 정확한 파일 목록은 검토 JSON의 deferredFiles에 있다. 필요한 검수 증거/원본을 다음 커밋에 선별할 수 있다. 보류 때문에 첫 커밋만 별도 환경에서 열면 과거 보고서의 일부 이미지/증거 링크는 없을 수 있다. 현재 로컬 게임/문서 파일에는 영향이 없다.

**Git ignore 제외:** 기존 .gitignore를 그대로 유지한다. node_modules/cache/개인 설정·비밀값/실행 기록/개발 dist/중복 ZIP 및 내장 HTML은 승인 후보에 넣지 않는다. .codex-runs는 제외 유지. 원격 생성/Push/LFS 설정을 하지 않는다.

승인 후에만 검토 JSON의 paths를 NUL 구분 literal pathspec으로 전달하여 지정 파일만 stage한다. 먼저 모든 파일의 SHA-256과 Git HEAD/빈 인덱스를 다시 확인한다. 사용자 변경이나 승인 목록 이탈이 있으면 커밋하지 않는다. 자동 git add -A/add .는 사용하지 않는다. stage 결과의 경로 집합과 예상 내용이 일치해야 커밋한다. Git 변환 필터/개행 정규화로 blob 해시가 다르면 실제 변환이 무엇인지 확인하고 사용자 파일 바이트를 보존한다.

## 승인 자료 수령 및 미정 사항

실제 발견:

- `story_handoff_cp15/XETOPIA_APPROVED_STORY.json`: CP15-approved-1.0 / APPROVED_FOR_DRAFTING / approvedByUser=true.
- `story_handoff_cp15/XETOPIA_GEMINI_PRODUCTION.txt`: 장면별 시안·오디오 검수와 납품 규칙.
- JSON SHA-256: `19210cfd50db04a0aea5f0f0aaaa92bc0c8acc2d84cf6bde5876c7bd13ec5aa9`
- TXT SHA-256: `e8857cd8709dee4c51973c4df17040dc32fc314d852b21e782536a13e8817fee`

25개 유일 sceneId, 총150초, 각 장면 컷 합계 일치, 30fps, TTS 없음 확인. 이것은 구조 검증이며 25개 장면의 모든 서술과 코드의 완전한 의미 검증은 아니다.

후속 제작 전에 보고/확인할 차이:

1. TXT 첫 문장은 `04_SCENE_HANDOFF_APPROVED.json`을 지칭하지만 실제 배치명은 `XETOPIA_APPROVED_STORY.json`이다. 실제 파일과 해시를 지침에 명시했으며 원문을 고치거나 다른 파일을 만들어 맞추지 않았다.
2. V00 entryState는 타이틀/새 게임 클릭 직후라고 쓰지만 현재 게임은 접속 즉시 갸루가 열린다. 새 타이틀 UI를 임의로 추가하지 않는다. 기존 첫 진입에 매핑할지 별도 UI를 승인할지 후속 구현 전에 결정해야 한다.
3. 대본은 영상/보스 대사/스킵 정책을 요구하나 해당 영상 이벤트는 아직 구현되지 않았다. 게임 검증 계약을 바꾸는 근거로 해석하지 않는다. 완성 영상/재생 기능이 있다는 뜻이 아니다.
4. TXT의 추가 추천 사운드 스킬 이름은 이번 설치 승인이 아니다. PHASE 2는 도구 설치와 유료 호출을 하지 않는다. 보스 대사/효과음을 TTS 승인으로 확장하지 않는다.

이 차이들은 원본을 변경하지 않고 기록한다. 운영 지침 및 Git 기준점 마련에는 진행 가능하며, 해당 장면 구현은 확인 전 보류한다.

## DispatchDock 상태와 후속 절차

실제 사용자 계정 확인: Codex CLI 0.164.0 ChatGPT 로그인, Claude Code 2.1.310 미로그인. 사용자가 이번 대화에서 **지금은 로그인 보류**를 선택했다. 따라서 실제 dispatch를 하지 않는다. 기존 0.1.8의 codex-dispatch 16개 및 dual-role-workflow 1개 파일은 설치 마커 해시와 모두 일치했다. 전역 스킬/설정/백업은 수정하지 않았다. 이 세션의 프로세스 조회에서는 DispatchDock 실행 프로세스를 확인하지 못했다.

준비 검사는 CODEX_DRY_RUN으로 전달문 생성만 수행한다. 실제 실행·진행 로그·종료·보고서·Claude 검수는 전부 미실행이다. 초기 dry-run에서 파일명 전달 방식은 wrapper가 자동 커밋 문구를 삽입하는 것을 확인했다. 실제 검사는 아래처럼 **직접 작업 텍스트**를 전달해 명세를 읽도록 하며, 커밋 금지를 명시한다. 전역 스킬을 수정하지 않는다.

선행 조건: 사용자 승인 및 최초 커밋 생성 → 사용자 Claude 인증 → DispatchDock 실행/호스트 인수 가능 상태 확인 → 활성 작업 없음 확인 → Claude design이 명세와 기준 HEAD 확인.

사용자 로그인은 일반 사용자 PowerShell의 `claude auth login`으로 진행하고, `claude auth status` 결과에서 loggedIn 여부만 확인한다. 토큰을 프로젝트/대화에 붙이지 않는다.

선행 조건 충족 후 Claude가 실행할 형태(지금 실행하지 않음):

```powershell
node "$env:USERPROFILE/.claude/skills/codex-dispatch/codex-task.mjs" "Read AGENTS.md and docs/specs/PHASE2_READONLY_DISPATCH.md. Complete only that read-only inspection. Do not edit, install, stage, commit, push, use network or launch another agent. Return the final report on stdout." --role engineering --sandbox read-only --name phase2-readonly
```

Claude는 wrapper 출력에서 실제 기록 이름을 확인한다. `.codex-runs/<이름>.progress.log`, raw log, events.jsonl, 최종 .md를 확인한다. `managed:true` 설정만으로 호스트 연결 성공이라 판단하지 말고 실제 인수 출력과 시작/종료 기록을 확인한다. 호스트가 인수하지 않고 직접 실행으로 fallback하면 DispatchDock 호스트 종단 검사는 미통과로 기록한다. 추적하지 않고 다른 작업으로 넘어가지 않는다. 필요하면 공식 `--wait <이름>`/`--stop <이름>`을 사용한다.

검수: 기준 HEAD 유지, 프로젝트 해시 유지, exit=0, 요청한 보고서 항목 포함, 코드 변경 없음. Claude design이 보고서를 읽고 수락 판정을 남겨야 한다. Codex의 이 준비 검토를 Claude 검수로 대체하지 않는다. 로그는 Git 제외 유지.

## 검증과 단계 판정

작성 시점: 비덮어쓰기 단위 테스트 **102 통과, 실패0**. 기존 게임 코드 변경 없음. 문서/명세 참조 경로와 직접 작업 텍스트 dry-run, 보존 해시와 커밋 후보를 별도 확인한다. 전체 캠페인/빌드/렌더는 이번 문서 작업으로 다시 실행하지 않는다.

**PHASE 2A 문서 준비 완료, 최초 커밋 승인 대기. PHASE 2B는 Claude 인증 보류로 실제 연결 검사 미완료. PHASE 3 자동 진입 불가.** 커밋을 승인받아 생성하더라도 Claude 인증·실제 전달·보고 수신·Claude 검수는 별도 남은 조건이다.
