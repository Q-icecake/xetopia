# XETOPIA PHASE 1 — 프로젝트 기준 및 Git 초기화 결과

2026-11-11, Asia/Shanghai. **PHASE 1 완료. PHASE 2는 시작하지 않았다.**
PHASE 0의 역사 기록은 수정하지 않는다. 현재 인증과 Git 상태는 이 문서가 갱신한다.

## 변경 범위

현재 루트 `C:\Users\q_ice\OneDrive\Main\Codex\수과탐게임`만 사용했다.

| 추가 항목 | 목적 |
|---|---|
| `/.gitignore` | 의존성·캐시·인증·임시 출력·재생성 가능한 전달 패키지 제외 |
| `/.git/` | 현재 프로젝트의 Git 메타데이터. 기존 메타데이터가 없음을 확인한 후 생성 |
| `/docs/evidence/phase1-project-baseline.json` | 작업 시작 시 기존 프로젝트 파일 2,440개의 SHA-256 기준 |
| `/docs/PHASE1_GIT_BASELINE.md` | 이번 결과, 미해결 사항, 다음 단계 조건 |

기존 파일 수정·삭제·이동, 프로젝트 복제, worktree, 패키지/스킬 설치, MCP 등록, 로그인, 원격 저장소 생성, push를 하지 않았다. 프로젝트 AGENTS.md/CLAUDE.md 및 역할 문서도 이번 Git 준비 범위에서는 만들지 않았다.

## Git 상태와 안전 처리

- 초기 조사: 루트 및 상위 Git 탐색 실패; 의존성/캐시 등을 제외한 프로젝트 트리에서 `.git` 파일/디렉터리도 발견하지 못했다. 실제 루트에는 `.git`이 없었다.
- `.gitignore` 작성 후 `git init` 실행. 시스템의 기존 `init.defaultBranch=master`를 따랐다.
- 실제 사용자 계정에서 `git rev-parse --show-toplevel`이 정확히 현재 프로젝트 루트를 반환했다.
- 상태: **No commits yet on master**. HEAD는 아직 최초 커밋을 가리키지 않는다. `git ls-files --stage`는 비어 있고 remote도 없다. 모든 관리 후보 파일은 untracked다.
- `git add`, 커밋을 전혀 실행하지 않았다. **Git 초기화는 백업이나 최초 기준 커밋 완료가 아니다.** 이후 명시적으로 승인된 파일만 검토·스테이징해야 한다.
- 기본 실행 계정이 `CodexSandboxOffline`이어서 처음 생성된 `.git`은 해당 계정 소유였다. 실제 사용자의 Git에도 소유권 경고가 발생했다. 이번에 만든 빈 `.git`만 사용자 소유로 복구했고 기존 프로젝트 파일의 ACL/소유권은 변경하지 않았다. Git 메타데이터의 접근 허용 규칙도 변경하지 않았다.
- 전역 `safe.directory`, 프로젝트 신뢰 설정, 인증 설정을 변경하지 않았다. 이후 샌드박스 계정에서 Git을 실행하면 소유권 경고가 날 수 있다. 실제 프로젝트 소유자 계정에서 작업하는 것이 검증된 경로다. 광범위한 safe.directory 예외로 해결하지 않는다.

## 관리 후보와 제외 항목

| 분류 | 처리 |
|---|---|
| 게임 코드·package.json·lock·검사 코드 | 관리 후보 유지 |
| `1차수집/`, `보충자료/`, `xetopia_sudoku_starter/` | 원본으로 보존하고 관리 후보 유지 |
| `game/art/reference`, `generated`, `runtime` | 런타임/시각 기준에 필요한 생성 아트까지 유지 |
| `game/checkpoints/` | 모든 기존 고정 실행본 유지. CP15뿐 아니라 검수 기준도 함부로 제외하지 않음 |
| `story_handoff/`, `story_handoff_cp15/` | 대본 템플릿·이미지·코드 참고 등 분리 자료 유지 |
| `docs/evidence/`, `docs/references/` | 기존 검수 근거·참고 영상 유지. 이미지/영상 확장자 전체 제외 금지 |
| node_modules, .npm-cache, .cache, .vite 계열, Python cache/venv | 모든 깊이에서 제외 |
| `game/world/dist/` | 재빌드 가능한 개발 출력 제외. 기존 하위 .gitignore도 보존 |
| .codex-runs, .playwright-mcp, test-results, playwright-report, coverage | 임시 실행·검사 출력 제외 |
| .env 계열, auth/credentials 파일, 개인 키, .aws/.ssh/.secrets, .npmrc 등 | 인증/개인 설정 제외. .env.example/sample/template는 관리 가능 |
| .mcp.json, .claude/settings.local.json, .codex/config.local.toml | 로컬 연결/개인 설정 제외. 설치나 설정 파일 생성은 하지 않음 |
| 루트 및 `docs/archive/story-brief-cp10/`의 XETOPIA_STORY_PACKAGE.zip / XETOPIA_STORY_BRIEF.html | 중복 전달용 ZIP·이미지 내장 HTML 네 파일만 정확한 경로로 제외; 합계 약99.3MiB. 로컬 파일은 그대로 존재 |

관리 후보 크기는 보고서 추가 직전 약855MiB였다. 이 중 `docs/evidence` 약525MiB, checkpoints 약219MiB는 기존 검증·실행 근거라 유지했다. 원격/LFS 도입은 하지 않았으며 향후 원격 정책은 별도 결정한다. 크기만으로 원본이나 증거를 제외하지 않았다.

`git check-ignore --quiet --no-index`로 실제 생성 없이 가상 경로를 포함한 18개 양성/음성 검증을 실행했다. 의존성·비밀값·실행 기록·전달 패키지는 제외되고 아트/CP15/검수 JSON/프로젝트 스킬/lock/.env.example는 관리 가능함을 확인했다. 실패 0개. 관리 후보 텍스트의 제한된 private-key/API-token 패턴 검사도 파일 경로 기준 0건이었다. 이는 완전한 비밀값 부재 보증이 아니므로 향후 스테이징 시 각 파일을 다시 검토한다. 비밀값 원문은 출력하지 않았다.

## 인증·설정 불일치 조사 결과

| 실행 맥락 | Codex CLI 0.164.0 | Claude Code 2.1.310 |
|---|---|---|
| 기본 샌드박스 계정 `CodexSandboxOffline` | Not logged in, MCP/marketplace 없음 | loggedIn:false |
| 실제 사용자 `q_ice` | **Logged in using ChatGPT**, 기존 MCP와 marketplace 조회됨 | **loggedIn:false**, authMethod:none, MCP 없음 |

`whoami`와 Windows UserProfile 경로로 두 계정을 구분했다. 환경 변수/Node homedir는 사용자 경로처럼 보여도 실제 OS 실행 계정은 달랐다. 따라서 PHASE 0의 “Codex 미로그인”은 사용자 계정 전체에 대한 결론이 아니었다. 사용자 계정에서 같은 npm CLI로 재검증하여 불일치를 해소했다. 재로그인이나 인증 파일 복사는 필요하지 않았다.

사용자 계정의 Codex MCP 목록은 node_repl/playwright/cua_repl enabled, codex_app disabled였다. marketplace는 openai-primary-runtime/openai-bundled/openai-curated가 조회됐다. 이는 등록/조회 확인이며 MCP 도구 전체의 연결 성공 시험은 아니다. 목록의 Auth=Unsupported는 해당 서버의 인증 방식 표시이며 Codex 로그인 실패를 뜻한다고 해석하지 않는다.

CLI PowerShell shim과 DispatchDock adapter 모두 Roaming/npm의 Codex Node 진입점으로 연결됨을 확인했다. PATH에는 앱 번들 codex.exe도 있어 버전/경로를 혼동하지 않아야 한다. 실제 DispatchDock adapter detect는 installed:true, codex-cli 0.164.0을 반환했다.

공식 문서의 사용자 설정/인증 저장 범위도 참고했다: [Codex 설정](https://developers.openai.com/codex/config-basic/), [인증](https://developers.openai.com/codex/auth/). 이번 조사의 핵심 근거는 두 OS 계정에서 직접 얻은 서로 다른 CLI 조회 결과다. 로그인 상태 확인만 했으며 모델 요청이나 유료 API 호출은 하지 않았다.

Claude는 실제 사용자 계정에서도 인증이 필요하다. PHASE 2에서 사용자가 정상 사용자 터미널의 인증 흐름으로 로그인한 뒤 상태만 재확인해야 한다. 토큰을 채팅/프로젝트에 복사하지 않는다.

## DispatchDock 보존과 남은 연결 시험

기존 0.1.8 설치 및 사용자 `codex-dispatch`, `dual-role-workflow`를 재사용한다. 스킬·백업을 포함한 기준 파일과 전역 설정/인증 파일 24개는 작업 전후 SHA-256이 동일했다. 재설치·전역 스킬 편집·설정 덮어쓰기를 하지 않았다.

`CODEX_DRY_RUN=1` 전달문 생성이 성공했으며 실제 agent나 `.codex-runs/` 기록은 만들지 않았다. 이 검사는 Claude→DispatchDock 호스트→Codex 실행→완료 보고의 종단 성공을 증명하지 않는다.

현재 프로젝트에 첫 커밋과 AGENTS.md/CLAUDE.md/역할 문서가 없으며, 기존 DispatchDock 스킬에는 작업 명세를 커밋하고 작업 후 커밋하도록 하는 흐름이 있다. 다음 단계의 구체적인 승인 범위를 작업 명세에 적어야 한다. 이번 사용자의 일괄 커밋 금지가 우선하며, 스킬의 기본 흐름을 이유로 자동 커밋하지 않는다.

## 승인 JSON/TXT 상태와 정확한 배치 위치

프로젝트 파일 재검색 결과 새 승인 JSON/별도 제작 TXT는 발견하지 못했다. 아래 기존 두 JSON은 모두 `approvedByUser:false`, `status:UNDECIDED`다.

- `story_handoff/04_SCENE_HANDOFF_TEMPLATE.json`
- `story_handoff_cp15/04_SCENE_HANDOFF_TEMPLATE.json`

기존 `08_APPROVED_STORY_TEMPLATE.txt`는 빈 미승인 틀이며, `01_GEMINI_PROMPT.txt`는 기존 기획 요청문이다. 사용자가 승인한 최종 자료로 대체 해석하지 않는다.

기존 디렉터리를 그대로 활용해 다음 위치에 **원문 그대로** 배치할 것을 제안한다. 해당 파일은 아직 생성하지 않았다.

```text
C:\Users\q_ice\OneDrive\Main\Codex\수과탐게임\story_handoff_cp15\XETOPIA_APPROVED_STORY.json
C:\Users\q_ice\OneDrive\Main\Codex\수과탐게임\story_handoff_cp15\XETOPIA_GEMINI_PRODUCTION.txt
```

파일을 넣은 뒤 어느 버전이 승인본인지 알려 주어야 한다. 수령 후 원본 해시, 승인 상태, 25개 장면, 게임 트리거와의 충돌을 읽기 전용으로 확인한다. JSON의 스토리/연출과 실제 CP15 상태·정답 조건의 기준은 분리한다.

## 게임/보존 검증

- 작업 시작 시 기존 파일 **2,440개**를 해시로 기록했다. node_modules/.npm-cache/__pycache__/.git/.playwright-mcp는 해시 목록에서 제외했다. 기준에는 게임 코드·원본·아트·체크포인트·문서·기존 생성 결과가 포함된다.
- 작업 후 대조: 기존 파일 **변경 0, 누락 0**. 전역 설정/인증/DispatchDock 기준 **24개 변경 0**. 해시 검사 결과를 이유로 사용자 자료의 의미나 승인 여부까지 확인했다고 주장하지 않는다.
- PHASE 0과 같은 비덮어쓰기 단위 검사 **102 통과 / 0 실패**:

```powershell
node --test game/verification/session.test.mjs game/verification/guide.test.mjs game/verification/learning.test.mjs game/verification/video-proof.test.mjs game/verification/sudoku-challenge.test.mjs game/world/tests/*.test.mjs
```

- 기존 server.mjs를 임시 포트5186에서 실행, 기존 Playwright/Chrome 1280×800으로 CP15-r1 로드. 실제 키 입력으로 x=70→119.5 이동, Escape 일시정지와 재개 확인. console error/pageerror 0. 스크린샷을 직접 확인했다.
- 화면 파일은 OS TEMP의 `xetopia-phase1-smoke.png`; 기존 evidence를 덮어쓰지 않았다. 이번에 실행한 브라우저/서버는 검수 후 종료했다.
- 전체 캠페인/새 빌드/18개 수학 검사군은 재실행하지 않았다. `npm --prefix game test` 및 일부 보존 검사기는 기존 결과 파일을 덮어쓰므로 사용하지 않았다.

## PHASE 2 진입 판단

**Git 기반 준비는 완료되어, 사용자 승인 후 PHASE 2의 프로젝트 지침·역할 정리 및 연결 점검에 진입할 수 있다. 자동으로 시작하지 않는다.**

남은 조건:

1. Claude 사용자 인증 및 실제 DispatchDock 호스트/작업 전달 검증. Codex 사용자 인증은 이미 확인되어 재설치/재로그인을 요구하지 않는다.
2. 프로젝트 지침과 최초 기준 커밋의 파일별 범위 결정. 현재 빈 Git이므로 롤백 가능한 최초 커밋은 아직 없다. 일괄 add/commit 금지는 유지한다.
3. 승인 JSON/제작 TXT 수령 전 최종 영상 제작·재생 정책 구현은 보류한다. 자료 부재는 비콘텐츠 환경 지침 정리 자체를 막지는 않는다.
4. Remotion·오디오 설치, MCP 변경, 게임 코드 변경은 각 후속 단계의 승인 범위로 남긴다.

PHASE 1에서 중단한다.
