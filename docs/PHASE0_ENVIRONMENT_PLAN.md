# XETOPIA PHASE 0 — 환경 조사와 설치 계획

조사일: 2026-11-10 (Asia/Shanghai). 상태: **조사 완료, 설치 미실행**. 이 문서는 실행 승인이 아니다. 기존 게임 설명은 [인수인계](../XETOPIA_HANDOFF.md), 과거 검수는 [CP15 검수](CP15_VERIFICATION.md)를 사용한다. 중복 환경 계획 문서는 발견하지 못해 이 파일 하나만 추가한다.

## 1. 핵심 판단과 선행 조건

- 작업 루트는 `C:\Users\q_ice\OneDrive\Main\Codex\수과탐게임`. **현재 Git 저장소가 아니다.** `git status --short --branch`는 `not a git repository`; 하위 `.git` 디렉터리도 발견하지 못했다. 기존 인수인계도 같은 상태를 명시한다. 따라서 브랜치/HEAD/원격/미커밋 diff는 확인 불가이며, 깨끗한 저장소라고 보고하지 않는다.
- 별도 저장소, 복제본, worktree를 만들지 않는다. 현재 폴더에 Git을 초기화하는 것도 이번에는 하지 않았다. 다음 단계에서 사용자가 이 폴더의 Git 초기화를 승인하거나 기존 메타데이터 복원 방법을 정해야 한다. 자동 `git init`, 강제 초기화, 전체 파일 일괄 커밋 금지.
- 승인 대본 JSON은 발견하지 못했다. `story_handoff_cp15/04_SCENE_HANDOFF_TEMPLATE.json`은 `approvedByUser:false`, `status:UNDECIDED`; `08_APPROVED_STORY_TEMPLATE.txt` 역시 미승인 빈 틀이다. 이를 승인 자료로 승격하지 않는다.
- **승인된 실제 JSON과 별도의 Gemini 제작 지시 TXT가 있다면 이 프로젝트 폴더에 넣고 경로를 알려 주어야 한다.** 현재 채팅 첨부가 자동으로 로컬에 존재한다고 가정하지 않았다. 기존 `01_GEMINI_PROMPT.txt`는 발견했지만, 별도 승인 후 제작 프롬프트와 동일한 자료인지는 확인되지 않았다.
- Codex/Claude CLI의 이번 조회는 미로그인, MCP 없음으로 나왔으나 사용자 설정과 불일치한다. 재설치 전에 실제 사용 터미널/설정 로딩/인증을 재확인한다. 토큰 원문은 읽거나 문서에 기록하지 않는다.

## 2. 실제 구조와 실행 환경

전체 파일 경로 검색과 숨김 디렉터리 검색을 실시했다. 아래는 의존성 내부 및 반복 검수 산출물을 접은 구조다.

```text
수과탐게임/
  README.md, START_XETOPIA.cmd, XETOPIA_HANDOFF.md
  XETOPIA_01_INTAKE_AND_SUDOKU.md
  XETOPIA_STORY_BRIEF.html, XETOPIA_STORY_PACKAGE.zip
  game/
    server.mjs, package.json, sudoku.mjs
    world/       src/, tests/, scripts/, dist/, node_modules/, package.json, package-lock.json
    browser-tests/  run.mjs, node_modules/, package.json, package-lock.json
    minigames/   course 및 퍼즐 UI/판정, data/
    logic/, data/, verification/
    art/         reference/, generated/, runtime/, provenance.json, 프롬프트
    boss/, reference/, dev/, checkpoints/, .npm-cache/
  docs/          검수/인수인계, planning/, evidence/, references/, archive/
  story_handoff_cp15/  현재 CP15 자료, images/, art/, reference_code/
  story_handoff/      이전 자료 보존
  1차수집/            소예/승한/유연/초이 원본
  보충자료/, xetopia_sudoku_starter/  보존 원본
  .playwright-mcp/    기존 브라우저 산출물
```

| 항목 | 실제 확인 |
|---|---|
| 월드 | Phaser **3.90.0**, TypeScript **7.0.2**, Vite **8.3.6**; Canvas + DOM HUD/퍼즐 |
| 퍼즐/서버 | JavaScript ES modules, Node HTTP 서버; `game/package.json`에 외부 의존성 없음 |
| 패키지 관리자 | npm **11.20.0**. 월드/브라우저 검사 각각 package-lock.json 존재; 루트 package.json 없음 |
| 브라우저 검사 | Playwright **1.65.0-alpha-2026-10-30**, 설치된 Chrome 사용; node_modules 존재 |
| Remotion/React | 조사한 프로젝트 package.json/lock에 미설치. `video/` 없음 |
| 프로젝트 지침 | 프로젝트 AGENTS.md, CLAUDE.md, .agents/skills, .claude/skills, MCP 설정 발견 안 됨 |
| Git 제외 규칙 | 루트 .gitignore 없음. `game/world/.gitignore`만 존재; .codex-runs/ 없음 |
| 아트 | 기존 캐릭터·배경·프레임 JSON·생성/원본/출처 기록 존재. X는 노란 몸/짙은 윤곽, 보스는 Canvas renderer가 기준 |
| 음원/영상 | `game/` 내 wav/mp3/ogg/mp4/webm 파일 검색 결과 없음. `docs/references/sudoku-video/43090183756-1-192.mp4`는 참고 영상이며 납품 컷신이 아님 |

현재 실행 명령(설치 없이 고정본 실행 가능):

```powershell
node .\game\server.mjs
# http://127.0.0.1:5173/checkpoints/cp15-r1/
npm --prefix game/world run dev  # 127.0.0.1:5174
npm --prefix game test
npm --prefix game/world test
npm --prefix game/world run build
```

`game test`의 수학 검사기는 `game/verification/js-report.json`을 덮어쓴다. build는 dist를 갱신하고 기존 보존/브라우저 검사는 evidence를 갱신할 수 있다. 이번에는 이 명령들을 그대로 실행하지 않았다. 설치 명령과 체크포인트 생성은 PHASE 0 범위 밖이다.

## 3. 도구·인증·연결 조사

| 항목 | 확인 결과 |
|---|---|
| OS | win32, 커널 **10.0.22631**, 레지스트리 DisplayVersion **23H2**. 레지스트리 ProductName은 Windows 10 Pro로 남아 있어 제품명과 빌드 표기가 상이함 |
| RAM | Node os.totalmem 기준 **15.88 GiB**, 조회 당시 가용 **3.13 GiB** |
| 디스크 | C 여유 약 **238.5 GiB**, D 41.8, E 570.4, F 837.6 GiB; 프로젝트는 C의 OneDrive 하위 |
| GPU | CIM 조회 접근 거부, nvidia-smi PATH에서 미발견. GPU 모델/VRAM **미확인**; NVIDIA 부재라고 단정하지 않음 |
| Node/Python | **26.12.1** / **3.11.5**. Node 24+ 요구 충족 |
| uv/uvx | PATH 및 확인한 .local/bin에서 미발견. 현재 Python 패키지에도 없음 |
| FFmpeg/ffprobe | 둘 다 **2025-05-21-git-4099d53759-full_build-www.gyan.dev**, `D:\Program Files\ffmpeg\bin` |
| Codex CLI | **0.164.0**, Roaming/npm shim. `codex login status`: Not logged in |
| Claude Code | **2.1.310**, Roaming/npm shim. `claude auth status`: loggedIn false |
| CLI MCP | `codex mcp list`, `claude mcp list`: 등록 없음으로 응답 |
| CLI 플러그인 | `codex plugin marketplace list`, `codex plugin list`: in-scope marketplace/plugin 없음 |
| 오디오 도구 | 현재 Python 환경에 earshot/elevenlabs-mcp/audio-studio-mcp 없음; 관련 프로젝트 설치도 미발견. 다른 격리 환경 전체를 부재로 단정하지 않음 |

**설정과 조회 결과의 불일치:** `C:\Users\q_ice\.codex\config.toml`에는 `mcp_servers.node_repl`, `mcp_servers.playwright`, openai-bundled/openai-primary-runtime marketplace 및 문서/PDF/스프레드시트/프레젠테이션/브라우저/컴퓨터 사용/visualize 등의 플러그인 설정이 있다. 이번 채팅에도 Remotion **4.0.534**를 포함한 플러그인 스킬이 제공되며 해당 캐시가 존재한다. 이는 CLI의 인증·활성 로딩 성공을 증명하지 않는다. CODEX_HOME/CLAUDE_CONFIG_DIR는 미지정, Node homedir는 사용자 홈이었다. 원인 확정 없이 설정을 덮어쓰지 않는다. 사용자 터미널에서도 조회를 비교하고 필요 시 실행 파일/프로필/권한/설정 범위를 추적한다.

사용자 Codex skills에는 `.system` 스킬이 있고 `.agents/skills`는 발견하지 못했다. Claude 사용자 skills에는 `codex-dispatch`, `dual-role-workflow`가 있다. Claude settings의 enabledPlugins는 비어 있었고 plugin 캐시/저장 디렉터리는 존재한다. 캐시 존재를 활성 설치라고 계산하지 않는다.

셸에서 GitHub 직접 읽기는 DNS 오류(`getaddrinfo failed`)였으나 웹 도구로 공식 README/라이선스를 조회했다. 따라서 향후 npm/uv 설치 네트워크가 정상이라는 보장은 없다.

## 4. DispatchDock 검증

- 설치 실행 파일: `C:\Users\q_ice\AppData\Local\Programs\DispatchDock\DispatchDock.exe`, **0.1.8.0**.
- Claude 스킬: `C:\Users\q_ice\.claude\skills\codex-dispatch`와 `dual-role-workflow`, 설치 마커 버전 **0.1.8**. 각 마커에 기록된 16+1개 파일의 SHA-256이 모두 일치했다.
- `AppData\Roaming\codex-dispatch`에 config.json, viewer.json, runs.jsonl, backups/, managed/, staging/ 존재. 설정은 managed=true, 기본 sandbox=workspace-write. 그대로 보존했다.
- viewer.json은 acceptsManaged=true이나 기록된 PID 12416은 이번 프로세스 조회에서 발견되지 않았다. 따라서 실행 중 연결/호스트 인수 성공을 확인했다고 보고하지 않는다.
- 코드를 확인한 뒤 `CODEX_DRY_RUN=1`로 전달문 생성만 실행했다. 성공, .codex-runs 미생성. 실제 agent 실행·인증·작업 수신·완료 보고까지의 종단 검증은 하지 않았다.
- 기존 스킬은 Git 프로젝트를 요구하며 dual-role 스킬에는 별도 worktree와 Claude의 UI 직접 구현 지침도 있다. **사용자의 동일 폴더/단일 수정 책임자/Claude 감독·Codex 구현 지시가 우선**한다. 전역 스킬을 바꾸지 말고 향후 프로젝트 공통 규칙과 작업별 허용 파일로 제한한다.
- 재설치 불필요. Git/인증/호스트 실행 확인 후 읽기 전용 소형 작업 한 건으로 실제 연결을 검증하는 것이 우선이다. [공식 README](https://github.com/LBEILC/DispatchDock), [MIT 라이선스](https://github.com/LBEILC/DispatchDock/blob/main/LICENSE).

## 5. 게임 동작과 대본의 관계

이번 직접 검사:

- `node --test game/verification/session.test.mjs game/verification/guide.test.mjs game/verification/learning.test.mjs game/verification/video-proof.test.mjs game/verification/sudoku-challenge.test.mjs game/world/tests/*.test.mjs`: **102 통과, 0 실패**.
- 별도 포트 5186에서 기존 서버를 실행하고 설치된 Playwright/Chrome으로 CP15-r1 로드. 1280×800, 오른쪽 키로 x=70→127 이동, Escape로 world→paused 전환 확인. 수집한 console error/pageerror **0**. 실제 스크린샷에서 맵·X·HUD·일시정지 메뉴를 확인했다. 화면은 OS 임시 폴더 `xetopia-phase0-smoke.png`에만 저장했다.
- 이번에는 전체 캠페인, 새 빌드, 수학 검사 18개 군, 25개 영상 재생을 검증하지 않았다. 전체 캠페인 등의 과거 통과 기록은 CP15_VERIFICATION.md와 evidence에 있으며 이번 결과와 구분한다.

기준의 담당 범위:

| 기준 | 적용 | 연결 근거 |
|---|---|---|
| 사용자 승인 결정 | 최상위 | 자료 충돌 시 사용자에게 장면 ID/파일/차이를 보고 |
| 승인 JSON(미확보) | 스토리·대사·연출·길이·스킵/재생 | 원본 읽기 전용, 해시/버전 기록; 빈 템플릿으로 대체 금지 |
| 실제 CP15 코드 | 상태·정답·이벤트·출구 | `game/world/src/campaign.ts`, `bridge.ts`, 각 `*-model.ts`, `game/minigames/course.mjs`, `board-courses.mjs`, `sudoku-course.mjs`, `game/boss/runtime.mjs` |
| 현재 아트/실행 화면 | X/보스/환경의 시각 기준 | `game/art/provenance.json`, runtime 프레임, `game/art/x-motion.mjs`, `game/boss/renderer.mjs` |
| Gemini 제작 프롬프트 | 제작 절차·검수 | 기존 `story_handoff_cp15/01_GEMINI_PROMPT.txt`, `02_CLAUDE_PROMPT.txt`; 별도 자료는 수령 후 대조 |

코드에서 공포 완료·두 정답·finished 상태를 확인해야 보스로 전환하고, boss result와 실제 HP/상태/attempt를 검증해야 엔딩으로 간다. 퍼즐 bridge는 검증된 solved만 월드에 전달한다. 연습 정답은 실전 해제 증거가 아니며, 기존 스도쿠 필수 원리 체험을 영상으로 대체하지 않는다.

V00~V24는 **25개 후보 접점**으로 로컬 템플릿에 있다. V03→V22→V04(스도쿠), V08→V23→V09(전력망), V13→V24→V14(아카리); 뒤의 성공 반응은 실제 실전 정답 뒤에만 허용한다. 현재 영상 이벤트가 구현되었다는 뜻이 아니다. 승인 대본 미확보로 장면별 충돌 판정은 보류한다. 현재 임시 이야기와 향후 승인 대본이 다르면 이야기만 기준에 맞추는 것인지 게임 변경도 필요한지 분리 보고한다.

추후 영상 어댑터는 승인 JSON의 sceneId와 읽기 전용 게임 상태를 매핑해야 한다. 영상 완료/스킵이 정답·문제 데이터·보스 승리·열쇠·출구 조건을 생성해서는 안 된다. `game/server.mjs`는 현재 mp4/webm/wav/ogg MIME도 제공하지 않으므로 실제 게임 영상 연결은 서버 변경까지 포함한 **별도 승인 단계**다.

## 6. 도구별 적합성과 충돌 위험

사용자가 이번 대화에서 Earshot=`Leonxlnx/earshot`, Game Audio Design=`gamedev-skills/awesome-gamedev-agent-skills`의 `audio-design`, Audio Studio MCP=`kanaworksai-hue/audio-studio-mcp`임을 확인했다. 이 세 저장소는 확정 대상이며 설치 자체는 승인하지 않은 상태다.

| 도구 | 검토 결론·설치 경로 | 라이선스/주요 위험 |
|---|---|---|
| Remotion | Phaser에 React를 섞지 않고 같은 루트의 `video/`에 npm 패키지/lock 분리. 문서의 현 버전 후보는 **4.0.542**; remotion 및 @remotion/*를 같은 exact 버전으로 고정. React/ReactDOM/TS는 설치 직전 peerDependencies 대조 후 exact 고정 | 프레임워크 자체 약관 적용. 개인/소규모 자격은 사용자 조직 조건 확인; 유료 여부 임의 단정 금지. [기존 프로젝트 설치](https://www.remotion.dev/docs/brownfield), [라이선스](https://www.remotion.dev/docs/license/pricing) |
| 공식 Remotion skills | `.agents/skills/`에 프로젝트 범위 설치; best-practices를 진입점으로 필요한 전문 스킬만 읽음. 요청한 9개 이름이 공식 README에 있음 | 앱 캐시 4.0.534와 최신 4.0.542 중복 주의. remotion-license는 4.0.540부터 표시됨. 저장소 루트 LICENSE 조회는 404; 설치 전 선택 revision의 라이선스 출처를 추가 확인. [README](https://github.com/remotion-dev/skills), [package](https://github.com/remotion-dev/skills/blob/main/package.json) |
| SFXMint | 우선 추천. Codex plugin marketplace add → plugin add의 사용자 제시 명령이 공식 README와 일치. 플러그인과 수동 MCP 중복 등록 금지 | 저장소 LICENSE 및 오디오 CC0. 무료 검색/미리듣기/다운로드 우선; 무료 다운로드도 일일 제한 존재. 생성 키 없이 운영, 유료 생성 금지. [README](https://github.com/sfxmint/sfxmint-mcp), [LICENSE](https://github.com/sfxmint/sfxmint-mcp/blob/master/LICENSE) |
| Earshot (`Leonxlnx/earshot`) | CPU 로컬 측정/음색 후보 분석. uv와 FFmpeg 필요. `uv tool install`의 고정 commit 또는 프로젝트 전용 venv에 고정 설치; 게임 npm과 분리 | MIT; 모델 약 1.1GB와 캐시/CPU/RAM 소비. 기본 로컬만, Gemini llm/upload 비활성. 점수는 인간의 예술적 판단 대체 불가. [README](https://github.com/Leonxlnx/earshot), [LICENSE](https://github.com/Leonxlnx/earshot/blob/main/LICENSE) |
| Sound (`vibe-motion/sound`) | 보류/보조 후보. 현재 README/SKILL은 Freesound 중심이며 Python 표준 라이브러리 사용. Claude 경로 하드코딩을 Codex에 그대로 설치하면 실패할 수 있음 | 코드 LICENSE 조회 404로 배포 허용 범위 미확인. 기본 검색 any에 BY-NC 포함 가능, CC0 명시 필요; 다운로드는 원본 아닌 MP3 preview. SFXMint와 검색 담당 중복. macOS Clash 설정 수정 스크립트는 제외. [README](https://github.com/vibe-motion/sound), [SKILL](https://github.com/vibe-motion/sound/blob/main/SKILL.md) |
| ElevenLabs 공식 MCP | 음성/대사가 승인된 뒤 선택 도입. uvx 또는 전용 Python 환경; Codex stdio에 연결 가능하나 실제 호환 시험 필요 | 서버 MIT와 서비스/음성 이용 조건은 별개. 크레딧 사용·외부 업로드·키 필요. 무료 계정도 사용 승인 대체 불가. 입출력 base path를 제작 폴더로 제한. [README](https://github.com/elevenlabs/elevenlabs-mcp), [LICENSE](https://github.com/elevenlabs/elevenlabs-mcp/blob/main/LICENSE) |
| Game Audio Design `audio-design` | `.agents/skills/`에 해당 스킬과 필요한 references만 선택. 버스/ducking/음악 레이어 설계 지식; MCP나 생성기가 아님 | Apache-2.0. 77개 전체 스킬/다른 엔진 설치 불필요. 게임 변경 권한을 부여하지 않음. [원본](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/main/skills/disciplines/audio-design/SKILL.md), [LICENSE](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/main/LICENSE) |
| Audio Studio MCP `kanaworksai-hue/audio-studio-mcp` | 후순위 보류. Windows는 NVIDIA VRAM 8GB+, 디스크 약14GB 요구. GPU 미확인으로 적합 판정 불가. 전용 Python 환경 및 로컬 출력 | 서버 MIT, 모델은 Stability AI Community License. Windows 모델은 HF 로그인/약관 동의 필요; 자동 설치 스크립트가 uv·vendor runtime·CUDA PyTorch·모델을 추가하므로 사전 검토 필수. [README](https://github.com/kanaworksai-hue/audio-studio-mcp), [LICENSE](https://github.com/kanaworksai-hue/audio-studio-mcp/blob/main/LICENSE) |

공통 보안 검토: 스킬의 명령·경로·네트워크 목적지와 설치 스크립트를 검토하고 commit/version 및 라이선스를 기록한다. README 확인만으로 코드 보안 감사가 끝났다고 주장하지 않는다. MCP는 필요한 도구만 허용하고, 다운로드 경로는 제작 자산 폴더로 제한한다. 에셋별 source page, author, license, 다운로드 날짜, hash, 수정 내역을 기록하며 만료되는 서명 URL/키는 문서에 저장하지 않는다. 프로젝트 스킬 설치를 명분으로 사용자 전역 스킬을 덮어쓰지 않는다.

## 7. 단계별 설치 계획 — 모두 다음 단계 승인 이후

| 단계 | 선행 조건 | 설치/설정 작업 | 테스트와 통과 기준 | 복구 방법 | 승인 필요 조건 |
|---|---|---|---|---|---|
| 1. 기준 확보 | 현재 폴더 유지, 승인 자료 수령 | Git 부재 해결 방안 확정; 승인 시 현재 폴더만 Git 관리. 원본 해시 기록, 루트 ignore에 .codex-runs/, 비밀값, node_modules/cache/render 임시물 제외. 기존 자료 재사용 | 루트/상태 확인, 승인 JSON 해시/25개 ID 및 상태 매핑 확인, 원본 유지 | 이번에 추가한 설정만 변경 목록으로 되돌림; 사용자 파일/기존 이력 삭제 금지 | PHASE 1 착수, 현재 폴더 Git 초기화/메타데이터 복원 결정. 승인 JSON 없는 제작은 보류 |
| 2. 감독/실행 연결 | 단계1, 실제 CLI 환경 진단 | 기존 DispatchDock 재사용. AGENTS.md에 공통 규칙, 필요한 경우 CLAUDE.md에는 @AGENTS.md만. 역할 문서는 최소한의 design/engineering. 로그인은 사용자 인증 흐름 사용 | 버전/인증/MCP 조회 일치; 실제 read-only 작업 1건의 수신·로그·최종 보고·종료 확인; 동일 파일 소유자 1명 | 새 지침만 이전 내용으로 복구. 전역 DispatchDock 설정/백업 유지; 중단은 공식 --stop 경로 | 로그인/계정 조작, 전역 설정 변경이 필요할 때 별도 승인 |
| 3. 프로젝트 스킬 | 라이선스와 선택 revision 확인 | `npx skills add remotion-dev/skills`를 프로젝트/Codex 대상으로 선택 설치. 지정9개만, 전역 옵션 금지. audio-design은 확인된 해당 저장소에서 선택 | SKILL.md YAML, 상대 참조, Codex 탐색, 중복 이름과 캐시 우선순위 확인 | 이번에 추가한 정확한 스킬 폴더만 회수; 기존 스킬 보존 | PHASE1 승인 및 미확인 라이선스 해소; 전역 설치 요구 시 중단 |
| 4. Remotion 격리 | 단계3, 라이선스 자격/패키지 호환 확인 | 같은 폴더 `video/`에 package.json/lock과 제작 코드; 기존 game lock 변경 없음. remotion/@remotion/* exact 고정; React peer 확인. 새 Git/clone 없음 | npm ls로 단일 버전, Studio 시작, 무대사 테스트 프레임·짧은 무음 파일 렌더/ffprobe 확인. 게임 smoke와 원본 해시 유지 | 새 video 파일과 해당 lock 변경만 복구; 기존 game 의존성 손대지 않음 | 폴더/패키지 설치 승인. 라이선스 구매 필요 시 별도 승인 |
| 5. 무료 음원 탐색 | CLI scope 문제 해소 | SFXMint marketplace/plugin을 한 번만 추가. 키 없이 검색 도구 중심 구성 | 역할별 검색 1건, 후보 preview, 허용된 무료 파일 1개 다운로드·포맷·출처 확인; 생성 호출 0 | 추가한 해당 플러그인/서버만 제거, 기존 config 보존 | 네트워크/설치 승인 범위. 한도 초과 시 결제 자동 전환 금지 |
| 6. 로컬 오디오 분석 | uv 설치 승인, RAM 여유/다운로드 확인 | Earshot 전용 환경 및 고정 revision; 필요할 때만 MCP 등록. CPU 스레드/캐시 경로 제한 | doctor, 로컬 fixture measure, 승인된 모델 다운로드 후 describe; 외부 음원 업로드 없이 성공 | 새 MCP 항목 비활성, 새 환경 제거/캐시는 사용자 선택 보존 | 모델 다운로드/전역 uv 설치; llm 업로드는 별도 승인 |
| 7. 선택 기능 | 무료 경로의 부족이 구체적임 | Sound는 라이선스·경로 수정 해결 뒤 선택. ElevenLabs는 승인 음성/예산/키. Audio Studio는 GPU/HF 조건 충족 후 전용 환경 | 각 도구 단독 연결→최소 샘플→출처/비용/자원 측정; 무료 대체 대비 이점 확인 | 도구별 추가 항목만 제거, 자산과 기존 백업 보존 | 공급원 확정, 외부 업로드, 유료 사용, 모델 약관, GPU/드라이버 변경 각각 승인 |
| 8. 한 장면 검수 | 승인 JSON/제작 TXT/미술 기준 및 도구 검증 | V00~V24 중 승인된 1개 샘플→감독/사용자 검수→나머지 제작. scene manifest와 출처 기록 | JSON 대사·길이·마지막 프레임/게임 복귀 상태 일치, 정답 노출 없음, 영상/음량/자막 확인 | 원본 보존하고 샘플 산출물만 버전별 되돌림 | 실제 제작/렌더 승인. 게임 재생 연결·트리거·서버 MIME 수정은 별도 구현 승인 |

단계4의 짧은 테스트 파일은 환경 확인용이며 승인 스토리 영상으로 간주하지 않는다. 패키지 버전 후보는 설치 시 registry/peer metadata를 다시 확인해 정확히 확정한다. 오래된 앱 스킬 버전에 맞추려고 게임 Node/TS/Vite를 다운그레이드하지 않는다. 렌더와 CPU 모델 분석은 현재 가용 RAM이 적으므로 순차 실행한다. OneDrive 아래 캐시/의존성 충돌을 피하고 다른 PC와 동시에 수정하지 않는다.

## 8. 담당 영역과 호출 정책

우선순위: 사용자 승인 결정 → 프로젝트 공통 규칙 → 작업별 범위 → 전문 스킬 → 자체 판단. 승인 자료 간 충돌은 임의 해소하지 않는다.

| 담당 | 역할/호출 |
|---|---|
| Claude Code | 총괄 기획·미술 판단·작업 명세·분배·검수. codex-dispatch/dual-role-workflow는 Claude 사용자 측에 유지 |
| DispatchDock | 작업 전달/상태/중단/결과 표시. 작업 기록은 .codex-runs/로 Git 제외 |
| Codex CLI | 허용 파일에 한해 설치·구현·테스트. AGENTS.md와 `.agents/skills/`를 사용 |
| remotion-best-practices | Remotion 작업이면 자동 진입. 모든 하위 스킬을 동시에 로드하지 않음 |
| create / markup / studio / docs | 각각 장면 생성/컴포넌트 작성/미리보기/API 조회의 실제 작업에 맞춰 자동 선택 |
| captions / multimedia | 자막·미디어 메타데이터 등 관련 요청일 때만 자동 선택 |
| render / license | 렌더는 명시적 출력 요청 또는 승인된 테스트 범위에서만. license는 설치/배포 자격 확인 시 호출; 구매는 별도 승인 |
| audio-design | 음량·버스·ducking·전투/탐험 사운드 설계에 자동 참고, 게임 변경 허가로 해석 금지 |
| SFXMint | 음원 탐색을 요청한 작업에서 무료 도구 자동 선택 가능. 생성/유료 기능 명시 승인 |
| Earshot | 승인된 로컬 파일의 측정/검수에만 자동. 모델 fetch와 외부 llm 업로드는 명시 범위 |
| Sound | 명시적 Freesound 탐색 대안 요청 때만. SFXMint와 독점 검색 지침 충돌 방지 |
| ElevenLabs / Audio Studio | 명시적 생성 요청과 비용/자원/라이선스 조건 충족 때만 |

한 파일에는 한 명의 활성 수정 책임자를 둔다. 작업 명세에 소유 파일, 입력 자료, 금지 범위, 테스트, 산출물, 완료/인계 조건을 적는다. 다른 작업자가 같은 파일을 필요로 하면 기존 작업 종료 후 인계한다. 여러 agent가 같은 폴더에서 동시에 git add/commit/설치/lock 갱신하지 않는다.

Codex 스킬/MCP 구조는 [공식 스킬 문서](https://developers.openai.com/codex/skills), [공식 MCP 문서](https://developers.openai.com/codex/mcp)를 참고했다. 앱 플러그인 캐시, 프로젝트 스킬, 사용자 CLI 등록은 별도 확인 대상으로 관리한다.

## 9. 자동 진행과 승인 경계

**현재 허용 범위에서 완료:** 읽기 전용 환경/코드/문서 조사, 공식 자료 조회, 출력 덮어쓰기 없는 테스트, 임시 브라우저 smoke, DispatchDock dry-run, 본 계획 문서 작성.

**다음 단계 승인 후 추가 재확인 없이 가능한 범위:** 승인된 파일 목록의 프로젝트 지침/스킬 설치, 정확히 고정된 video 의존성 설치, 로컬 테스트, 무료 음원 후보 조회 등 해당 단계에 명시된 작업. 이는 지금의 실행 권한을 뜻하지 않는다.

**별도 사용자 결정이 필요한 것:** 현재 폴더의 Git 초기화 여부, 승인 대본/제작 TXT 제공, 실제 인증, 전역 설정 변경, 미확인 라이선스 해소, 비용/음성/외부 업로드, 모델 약관 동의, 실제 게임 코드·재생 정책 변경. PHASE 0 끝에서 자동으로 다음 단계에 진입하지 않는다.

이번에 패키지 설치/MCP 등록/전역 스킬 변경/게임 코드 변경/프로젝트 복제/유료 API 호출을 하지 않았다. Git이 없으므로 미커밋 diff 보존을 Git으로 증명할 수는 없다. 기존 파일을 쓰는 명령은 피했고, 문서 작성 직전 2,439개 파일의 SHA-256을 임시 폴더에 기록해 문서 작성 후 대조한 결과 **2,439개 모두 동일, 변경 0개**였다(의존성/cache/기존 브라우저 출력 제외). 검수용 서버와 브라우저는 종료했다.
