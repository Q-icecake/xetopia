# E-18 · 문서 최신성·단일 원본 자동 검사 (`cp.mjs docs`)

- 역할: Codex engineering(검사 도구 구현·테스트). 문서 내용 수정, 커밋, push는 Master가 한다.
- 작성: 2026-12-08, Master.
- 사용자 원문(2026-12-08): “전부 진행”. Master가 제시한 문서 개선안 3단계 중 3단계(자동 검사)에 대한 답이다. 1·2단계는 Master가 D-08로 끝냈다(커밋 `aa2d741`).
- 배경: 저장소 평가에서 최신성이 약하고, 단일 원본·컨텍스트 효율·관리 확장성은 개선이 필요하다고 나왔다. 실제로 `AGENTS.md`는 현재 게임을 cp16-r2, 대본을 V5로 적고 있었고 공개 README는 v0.1.0이었다(실제는 cp24-r3·V6·v0.3.1). D-08은 현재 값을 `docs/INDEX.md` 0절 한 곳으로 모았다. 이 작업은 그 규칙이 다시 깨지면 기계가 잡게 한다.
- 기준 커밋: `aa2d741`(D-08). **기준 확인은 Master가 했다**(실행 직전, HEAD가 위 커밋이고 `git status --porcelain tools/control docs/INDEX.md AGENTS.md README.md CLAUDE.md`가 0줄. `tools/tts-autodl/`의 Git 밖 변경은 이 작업과 무관하니 읽지도 바꾸지도 않는다). Codex는 HEAD ref가 위 커밋인지만 다시 본다. 샌드박스에서 Git CLI를 못 쓰는 것은 중단 사유가 아니다.
- 모델 `gpt-6.2-sol`, 강도 `high`(정책 §10 “일반 구현·테스트”).

## 1. 할 일

`node tools/control/cp.mjs docs [--root <dir>]`를 더한다. 기존 `status`·`check`와 같은 규칙을 따른다.
- 읽기 전용이다. `docs/control/out/docs-check.json`만 쓴다.
- 끝 코드: 0 PASS, 1 WARN, 2 FAIL, 3 도구 오류.
- 표준 출력에는 검사 ID별 한 줄 요약과 발견 목록을 낸다.
- `HELP` 문구와 인자 검사도 고친다.

검사 항목:

| ID | 검사 | 결과 |
|---|---|---|
| D01 크기 | `docs/INDEX.md` 4절의 “크기 상한:” 줄에서 `` `경로` NKB `` 쌍을 읽는다(“이 문서” = `docs/INDEX.md`, 1KB = 1024바이트). 파일 바이트 수가 상한을 넘으면 실패. 줄을 못 읽으면 실패 | FAIL |
| D02 경로 | 대상 문서에서 경로를 찾아 실제로 있는지 확인한다. 찾는 것은 백틱 토큰 중 `/`가 들어간 것과 마크다운 링크 대상이다. 저장소 루트 기준이고, 링크는 문서 위치 기준이다. 다음은 건너뛴다: `http(s):`·`mailto:`·`#`, 드라이브 경로(`E:\…`), `*`·`~`·`<`·`>`·`{`·공백이 든 토큰. 같은 줄에 “가이드 저장소”가 있으면 그 줄의 토큰. | 1군 FAIL, 2군 WARN |
| D03 현재 기준 | `docs/INDEX.md`의 `## 0. 현재 기준` 표를 읽는다. 행 이름은 첫 칸, 값은 둘째 칸의 첫 백틱 토큰이다. 아래 2절의 조건을 확인한다. 표나 필수 행이 없으면 실패 | FAIL(일부 WARN) |
| D04 낡은 ‘현재’ | 대상 문서에서 “현재”나 “current”(대소문자 무시)가 든 줄을 본다. 그 줄의 체크포인트 ID(`cp\d{2}-[a-z]\d+`), 배포판(`v\d+\.\d+\.\d+`), 대본 파일(`STORY_V\d+`)이 D03의 값과 다르면 발견이다. INDEX 3절, 표 밖 인용문(“…”) 안, `docs/archive/`는 보지 않는다 | 1군 FAIL, 2군 WARN |
| D05 STATUS | `docs/control/out/STATUS.md`의 `원본 목록 SHA-256`이 지금 `status`가 계산할 값과 다르거나 파일이 없으면 경고. 다시 만들지는 않는다 | WARN |
| D06 docs 맨 위 | `docs/` 바로 아래 항목이 기준 커밋 시점 목록(코드 상수, 아래 3절)에 없으면 경고 | WARN |
| D07 대체 표시 | 작업 파일의 `supersededBy` 형식을 검사한다. 2절의 조건을 따르고, 하나라도 어기면 실패 | FAIL |

- **1군** 문서: `AGENTS.md`, `CLAUDE.md`, `README.md`, `docs/INDEX.md`, `docs/roles/*.md`, `docs/control/README.md`.
- **2군** 문서: `docs/design/00_START_HERE.md`, `docs/design/PREFERENCES.md`.

## 2. 세부 조건

**D03** 필수 행은 다음 여섯 개다.
- `게임 고정본`
  - `game/checkpoints/index.json`의 `checkpoints[0].id`와 같아야 한다. 이 목록이 최신 순인지 먼저 확인하고, 아니면 보고한다.
  - `game/checkpoints/<id>/index.html`이 있어야 한다.
  - `game/server.mjs` 안내 문구에 `/checkpoints/<id>/`가 없으면 WARN.
- `배포판`
  - `release/<v>/web/index.html`이 있어야 한다.
  - `release/` 안의 `v*` 폴더 중 semver가 가장 높아야 한다.
  - `.github/workflows/pages.yml`의 업로드 `path`가 `release/<v>/web`이어야 한다.
  - `tools/release/build.mjs`의 releases 표에 그 판이 없으면 WARN.
- `영상 대본`
  - 파일이 있어야 하고, JSON `approvedByUser === true`이어야 한다.
  - 같은 폴더의 `XETOPIA_STORY_V<n>.json` 중 번호가 더 크고 `approvedByUser === true`인 파일이 있으면 실패.
- `게임용 영상`: 폴더와 그 안의 `music.json`이 있어야 한다.
- `소리`, `진행 상태`: 경로가 있어야 한다.

**D07** `supersededBy`는 다음 형식의 객체다.
- `{id, at, by, note, quote?}`. `id`는 있는 작업 ID이거나 `"user-decision"`이다.
- `"user-decision"`이면 `quote`가 비어 있지 않은 문자열이어야 한다.
- 자기 자신을 가리키거나 순환하면 안 된다.
- `note`는 비어 있지 않은 문자열이다.
- 같은 검사를 `registry.mjs`에도 넣어 `status`의 “레지스트리·실행 기록 경고”에 `invalid-supersededBy`로 나오게 한다.

**STATUS 바꾸기**(`lib/status.mjs`)
- `## 사용자 확인 대기` 절을 새로 둔다. 상태가 `reviewed`이고 `supersededBy`가 없는 작업을 `- ID: 제목 — 다음` 형식으로 적는다.
- `## 작업` 표에서는 `supersededBy`가 있는 작업을 빼고, 표 아래에 한 줄을 둔다.
  - 형식: `대체됨 N개: A-11→I-09, …`
  - 기존처럼 길면 `(+N more)`로 줄인다.
- 나머지 절과 기존 동작은 그대로 둔다.

## 3. 고정값

D06 기준 목록은 기준 커밋 때 `docs/` 바로 아래 항목 전부다(파일과 폴더, Git 밖 포함). Codex가 실행 시점에 읽어 상수로 적고 보고서에 개수를 적는다. 이후 이 목록에 더하는 것은 Master가 정한다.

## 4. 검사(Codex가 실행)

1. 새 테스트:
   - `--root` 임시 폴더에 작은 가짜 저장소를 만들어 D01~D07의 PASS와 FAIL 경우를 각각 하나 이상 확인한다.
   - STATUS의 새 절과 대체됨 줄도 확인한다.
   - `tools/control/cp.test.mjs`에 더하거나 `tools/control/docs.test.mjs`를 새로 만든다.
2. 기존 `node --test tools/control/cp.test.mjs`가 전부 통과해야 한다. **기존 assertion을 약하게 하거나 빼지 않는다.**
3. 실제 저장소에서 `node tools/control/cp.mjs docs`와 `node tools/control/cp.mjs status`를 실행한다.
   - 결과와 발견 목록을 보고서에 그대로 적는다.
   - **실제 문서에서 나온 발견은 고치지 말고 보고만 한다**(문서는 Master 담당).
   - 오탐으로 보이면 이유와 함께 따로 적는다.
4. AGENTS.md 6절 회귀 명령을 한 번 실행한다. 기존 `quiz-theme.test.mjs` 2건 실패는 알려진 것이다.

## 5. 산출물

- 변경·추가 코드: `tools/control/cp.mjs`, `tools/control/lib/*.mjs`(새 `lib/docs.mjs` 가능), 테스트 파일.
- `docs/evidence/E-18/`: 실제 저장소 `docs-check.json` 사본, 테스트 출력, 회귀 출력.
- 보고서 `docs/specs/E-18_DOCS_CHECK.report.md`. 첫 줄에 작업 ID와 실제 기록명을 쓰고, `docs/roles/engineering.md`의 보고 순서를 따른다.

## 6. 허용 경로와 금지

- 쓰기 허용:
  - `tools/control/cp.mjs`, `tools/control/lib/**`, `tools/control/cp.test.mjs`, `tools/control/docs.test.mjs`
  - `docs/control/out/**`, `docs/evidence/E-18/**`, `docs/specs/E-18_DOCS_CHECK.report.md`
- 그 밖은 읽기만 한다. 특히 다음은 고치지 않는다:
  - `AGENTS.md`·`CLAUDE.md`·`README.md`·`docs/INDEX.md`
  - `docs/design/**`, `docs/control/README.md`·`config.json`·`tasks/**`
  - `game/**`, `release/**`, `video/**`, `story_handoff_cp15/**`, `docs/planning/**`
- 금지:
  - 네트워크, 설치·업데이트, package/lock 수정.
  - git add·commit·push.
  - `.env` 읽기.
  - 퍼즐 답·배치 출력(`game/minigames/data` 출력 금지).
- 검사 도구는 접근 제어가 아니라 보고 도구다. 실패해도 아무것도 막거나 지우지 않는다.

<!-- cp:approval-end -->
