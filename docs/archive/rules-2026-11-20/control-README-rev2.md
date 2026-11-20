# XETOPIA Control Plane — 운영 규칙

- 버전: schema 1 / 2026-11-20 개정 2(Phase 0 보완). Master Claude 작성. 근거: 사용자 지시 “XETOPIA Control Plane 최종 설계 확정 및 단계별 구현”, “Phase 0 검수 및 Phase 1 구현 승인”(둘 다 2026-11-20).
- 이 파일은 작업 레지스트리 운영 규칙의 **단일 원본**이다. 공통 규칙의 원본은 여전히 루트 `AGENTS.md`이며, 충돌하면 `AGENTS.md`와 사용자 직접 지시가 우선한다.
- **한계:** 아래 규칙은 모두 **에이전트와 사용자의 협조에 의존하는 운영 규칙**이다. 기술적 잠금은 없다. `tools/control/cp.mjs check`(Phase 1)는 **실행 전 검사 도구일 뿐 접근 제어 시스템이 아니다.** 다른 세션이 DispatchDock을 직접 실행하는 것을 막지 못한다.
- `AGENTS.md`, 역할 문서, 기존 명세·보고서, DispatchDock, Codex 설정, auto memory는 바꾸지 않았다. 다른 세션은 이 규칙을 자동으로 알지 못한다. 전환 프롬프트는 `MIGRATION_PROMPTS.md`.

## 1. 파일 지도

| 경로 | 내용 | 쓰는 주체 |
|---|---|---|
| `docs/control/README.md` | 이 규칙 | Master (사용자 승인 후 변경) |
| `docs/control/config.json` | 저장소 경로, 실행 기록 위치, 항상 보호할 경로, 직렬 실행 정책 | Master |
| `docs/control/tasks/<ID>.json` | 작업 하나당 파일 하나. 파일 이름 = ID | 그 작업의 소유 세션 하나 |
| `docs/control/run-resolutions.json` | 확인되지 않은 실행 기록의 근거 기반 해결 기록(4.3) | Master (끝에 추가만) |
| `docs/control/LESSONS.md` | 반복 실패와 재발 방지 4단계 | Master가 조정 |
| `docs/design/PREFERENCES.md` | 사용자 선호 (확정/추론/미결) | Master가 조정, 사용자 확인 |
| `docs/control/MIGRATION_PROMPTS.md` | 기존 세션 전환용 프롬프트 | Master |
| `docs/control/out/` | `cp.mjs` 생성물(`STATUS.md`, `check-<ID>.json`). 손으로 고치지 않는다 | `cp.mjs` |
| `tools/control/` | `cp.mjs`, 테스트 | E-03 (Codex) |
| `docs/specs/`, 가이드 저장소 `docs/codex/` | 명세·보고서 원본 | 기존 방식 |
| 두 저장소의 `.codex-runs/`, `%APPDATA%\codex-dispatch\runs.jsonl` | DispatchDock 실행 기록. 읽기만 한다 | DispatchDock |

## 2. 작업 ID

- 접두어: `G-` 게임·미니게임·가이드, `V-` 영상, `A-` 소리, `I-` 게임 통합(영상·소리를 게임에 연결, 새 체크포인트), `E-` 환경·도구·Control Plane, `D-` 사용자 결정 대기.
- 형식: 접두어 + 두 자리 번호, 하위 작업은 소문자(`G-02a`). 영역마다 번호를 따로 센다. 파일 이름은 `^[GVAIED]-\d{2}[a-z]?\.json$`.
- 옛 ID(T17, A11, 가이드 저장소의 G-01·G-03d 등)는 `legacy` 배열에 그대로 남긴다. 옛 명세 파일 이름과 본문은 고치지 않는다.
- 새 명세 파일은 새 ID를 파일 이름 앞에 둔다(예: `docs/specs/E-03_CONTROL_PLANE_PHASE1.md`).

## 3. 작업 파일 필드 (schema 1)

필수: `schema`, `id`, `title`, `area`, `owner`, `state`, `approval`, `acceptance`, `next`, `rev`, `updated`, `log`.
상황에 따라: `legacy`, `repo`, `from`, `after`, `baseline`, `output`, `spec`, `paths`, `exec`, `dispatch`, `design`, `runs`, `blockers`, `review`, `reviewHistory`, `commit`, `handoff`, `userAction`, `sources`, `unverified`.

| 필드 | 뜻 |
|---|---|
| `owner` | `{role, session, sessionId, machine}`. `session`은 앱의 세션 제목, `sessionId`는 `local_…` ID. 작업 하나에 소유 세션 하나. `machine`은 `executor`(실행 PC) 또는 `remote`. PC 이름은 적지 않는다 |
| `repo` | `main` 또는 `guide`(`config.json`의 이름). Codex 실행이 있는 작업은 필수 |
| `state` | 작업 상태(4.1) |
| `after` | 선행 작업 ID 배열. 순환 금지 |
| `baseline` / `output` | `{commit, checkpoint}` 기준 / 결과로 만들 체크포인트 |
| `paths` | `{write: [], read: [], protect: []}`. 저장소 루트 기준, `/` 구분자, glob 허용. 비교는 대소문자 무시. `config.json`의 `alwaysProtect`는 언제나 보호 경로로 더한다 |
| `exec` | `{model, effort, tier, sandbox}`. 비어 있으면 DispatchDock 기본 설정값이 실제로 쓰인다(`check`가 실제값으로 계산) |
| `dispatch` | `{text, name}`. Codex에 넘길 **정확한 문장**과 기록명 접두어(`<ID>-r<N>`). 실제 실행은 이 값 그대로 한다 |
| `design` | `{prefs: [], keep: []}`. 디자인 작업(G·V·A·I)의 관련 선호 ID(`PREFERENCES.md`)와 **유지할 장점** 목록(LESSONS L12) |
| `runs` | DispatchDock 실제 기록명 목록: `{name, repo, startedLocal, runStatus, observedAt, evidence}`. 관찰값이며 관찰 시각을 함께 적는다 |
| `blockers` | 상태와 별도의 차단 조건: `{kind, note, unblock, since}`. kind = `env-acl`, `env-sync`, `dependency`, `decision`, `quota`, `interrupted`, `unknown`, `other` |
| `approval` | 5절 |
| `review` / `reviewHistory` | Claude 검수. 6절 |
| `acceptance` | 사용자 최종 승인. 6절 |
| `commit` | 커밋 SHA와 파일 목록. 커밋은 별도 승인이며 `done`과 같은 뜻이 아니다 |
| `userAction` | 사용자가 직접 할 조치의 정확한 범위·명령(에이전트는 실행하지 않음) |
| `sources` / `unverified` | 근거 경로 / 확인하지 못한 사항(추측으로 채우지 않음) |
| `rev` | 고칠 때마다 1 올린다. **충돌 감지 보조 수단일 뿐 잠금이 아니다** |
| `log` | 상태 전이 기록 `{at, to, by, note}` |

## 4. 작업 상태와 실행 상태

### 4.1 작업 상태 `state`

`draft` → `ready` → (`awaiting_approval` → `approved`) → `running` → `reviewed` → (`accepted`) → `done`
예외: `rework`(→ `ready`), `blocked`, `cancelled`, `unknown`.

- `unknown`: 현재 단계를 확인할 수 없는 작업에만 쓴다. 확인되면 바로 바꾼다. 추측으로 다른 상태를 넣지 않는다.
- `running`: Codex 실행이 전달되었고 Claude 검수가 아직 없다는 뜻이다. 실제 실행 여부는 4.2로 판단한다.
- 차단 조건은 `blockers`에 따로 둔다.

### 4.2 실행 상태 `runStatus` (기록에서 계산, 저장하지 않음)

근거: R = `runs.jsonl` 사건(start·spawned·end·interrupted, `id`로 묶음), P = `.codex-runs/<name>.progress.log`(마지막 줄 `=== Codex 结束：exit=N` 이 종료 표시), M = 보고서 `<name>.md`, X = 실행 PC의 프로세스 정보.

| 값 | 판정 |
|---|---|
| `RUNNING` | R에 start만 있고, start의 `pid` 또는 spawned의 `codexPid`가 살아 있으며 그 프로세스가 node/codex이고 start 이전(+2분)에 생성됨. **로그가 오래돼도 RUNNING이다** |
| `STALE` | R에 start만 있고, X 확인 결과 해당 프로세스가 없으며, P가 `staleMinutes` 이상 멈춤. **실패로 판정하지 않는다** |
| `UNKNOWN` | 기록 불완전·충돌: X를 확인할 수 없음, PID는 살아 있으나 다른 프로세스로 보임, 프로세스는 없는데 P가 최근 갱신, R은 끝났는데 P가 그 뒤에 바뀜(허용 오차 `endGraceSeconds` 초과, E-03-r2부터), end exit=0인데 M 없음, R 없이 P에 종료 표시도 없음, 손상된 R 줄이 이 실행을 가리킴 |
| `EXECUTED` | R end `exit=0` + M 있음. 또는 R이 없을 때(다른 PC) P 종료 표시 `exit=0` + M 있음(`source: progress-only`) |
| `FAILED` | R end `exit≠0`, 또는 R이 없을 때 P 종료 표시 `exit≠0` |
| `INTERRUPTED` | R의 `interrupted` 사건(`--stop` 포함) |

- `EXECUTED`는 “Codex가 정상 종료했다”는 뜻일 뿐이다. 검수 통과나 사용자 승인과 같지 않다.
- 기록과 프로세스 정보가 충돌하면 **언제나 더 보수적인 쪽**(RUNNING 또는 UNKNOWN)으로 판정한다.
- DispatchDock은 같은 기록명이 있으면 `-2`, `-3`을 붙인다. 실행 직후 “记录名：” 줄의 **실제 이름**을 `runs[].name`에 적는다. 접두어 일치는 보조 단서로만 쓴다.

### 4.3 직렬 실행과 미해결 기록

- Phase 0~1에서는 **메인 저장소와 가이드 저장소를 합쳐** 신규 Codex 실행을 동시에 하나만 한다. 두 저장소 중 어디든 `RUNNING`·`STALE`·미해결 `UNKNOWN`이 있으면 새 실행을 하지 않고 자동 재실행도 하지 않는다. 사용자에게 보고하고 결정을 받는다.
- 이 검사는 실행 PC의 `runs.jsonl`과 두 저장소의 `.codex-runs`만 본다. 다른 PC에서 막 시작한 실행, 다른 폴더의 Codex, ChatGPT 앱의 Codex는 보지 못한다. 그래서 단일 실행 PC 규칙(E-05)과 Master 단일 전달 규칙(7절)을 함께 지킨다.
- **해결 절차:** 과거의 불완전한 기록이 영원히 막지 않도록, Master가 `run-resolutions.json`에 근거와 함께 해결을 적는다.
  1. 실행 PC에서 프로세스와 `managed` 폴더를 확인한다(`processCheck`).
  2. 종료를 보여 주는 근거를 하나 이상 적는다: 진행 로그 종료 표시, 보고서, 그 결과를 담은 커밋, 사용자 확인. **로그가 오래됐다는 사실만으로는 근거가 아니다.**
  3. 진행 로그의 크기와 SHA-256을 `fingerprint`로 적는다. 나중에 로그가 바뀌면 해결은 무효가 되고 다시 막는다.
  4. `resolvedAs`: `ENDED`(종료 근거 있음), `INTERRUPTED`(중단 근거 있음), `ABANDONED`(근거는 없지만 포기하기로 함 — **사용자 원문 `userQuote` 필수**).
  5. `RUNNING`은 해결할 수 없다. 자동 해결·자동 차단 해제는 없다.

## 5. 승인 (Approval Gate)

```json
"approval": {
  "required": true,
  "kinds": ["codex-run", "game-code", "checkpoint", "max-effort", "protected-override"],
  "status": "none | verified | reconfirm-needed",
  "quote": "사용자가 채팅에 쓴 말 그대로",
  "at": "날짜", "session": "세션 제목",
  "scope": {
    "taskId": "", "repo": "main|guide",
    "baseline": { "commit": "", "checkpoint": null },
    "specPath": "", "specSha256": "", "dispatchText": "", "dispatchTextSha256": "",
    "write": [], "protect": [], "protectExceptions": [],
    "model": "", "effort": "", "tier": null, "sandbox": "", "costFlags": []
  },
  "scopeSha256": "",
  "legacy": "옛 명세에 적힌 과거 승인 (검증 전)"
}
```

1. 승인 원문은 사용자가 채팅에 쓴 말만 그대로 적는다. **에이전트가 만들거나 다듬지 않는다.**
2. `scope`는 승인 당시의 실행 조건 전체다: 대상 저장소, 기준 커밋·체크포인트, 명세 경로와 해시, Codex에 넘길 정확한 문장과 해시, 쓰기·보호 경로, 보호 경로 예외, 모델·강도·tier·sandbox, 비용·권한에 영향을 주는 조건(`costFlags`, 예: `max-effort`, `network`, `paid-api`, `danger-full-access`).
3. 실행 직전 실제 조건이 하나라도 `scope`와 다르면 **FAIL**이다. 비교 대상: 작업 파일의 `repo`·`baseline`·`spec`·`dispatch.text`·`paths`·`exec`(비어 있으면 DispatchDock 기본값), 대상 저장소의 현재 HEAD, 명세의 현재 해시. 다시 사용자 승인을 받는다.
4. **승인 대상과 실행 후 기록의 분리:** 명세 해시는 명세 파일에서 `<!-- cp:approval-end -->` 줄 **앞부분**만 계산한다(UTF-8, BOM 제거, CRLF→LF). 실행 상태·검수 기록·보고 링크는 이 줄 **뒤에** 덧붙인다. 그러면 기록을 덧붙여도 재승인이 필요 없고, 실행 범위가 담긴 앞부분을 고치면 재승인이 필요하다. 표시 줄이 없는 옛 명세는 파일 전체를 계산한다.
5. `scopeSha256` = `scope`를 키 정렬 JSON(공백 없음, 배열 순서 유지, UTF-8)으로 만든 SHA-256.
6. 옛 명세에 적힌 과거 승인은 `approval.legacy`에 옮기고 `status: reconfirm-needed`, `state: awaiting_approval`로 둔다.
7. 다음은 **경고 무시 승인으로 우회할 수 없는 FAIL**이다: 비밀값 발견, 보호 경로 침범(`protectExceptions`에 사용자가 승인한 경로 제외), 두 저장소의 확인되지 않은 실행, 승인 범위 불일치, 깨진 작업 파일·순환 의존.
8. 파일 삭제, 권한 변경, 설치, 커밋, 외부 전송, 유료 작업, `max` 강도는 `AGENTS.md`대로 각각 별도 사용자 승인이다. 이전 승인을 다음 작업으로 넓히지 않는다.

## 6. 검수와 최종 승인

- `review = {verdict: pass | pass-notes | fail, at, by, run, artifact, evidence, notes, keepChecked}`. `run`은 검수한 실행의 실제 기록명, `artifact`는 산출물 버전(커밋 SHA, 파일 SHA-256, round 이름). 디자인 작업은 `design.keep`의 장점이 남아 있는지 확인하고 `keepChecked`에 적는다(LESSONS L12).
- `acceptance = {required, quote, at, session, run, artifact}`. 사용자 원문만 적는다.
- 재작업(rework)으로 새 실행이 생기면 이전 `review`·`acceptance`는 `reviewHistory`로 옮기고 **재사용하지 않는다.**

## 7. 실행 담당 — Master Claude

- **Master Claude = 앱 세션 “게임 개발 환경 종합 진단”** (`D-03`, 사용자 지정 2026-11-20). 필요할 때 사용자가 여는 총괄 세션이다. 상시 실행 에이전트나 예약 작업을 만들지 않는다.
- Master의 일: 전체 진행 파악, 레지스트리 관리, 의존성·통합 순서 관리, 분야 세션의 요청 확인, **Codex 실행(유일한 신규 전달자)**, 사용자 승인 관리, 통합·Git 작업, 시스템 개선과 검수.
- Master가 하지 않는 일: 분야별 Claude의 디자인·전문 판단(영상 연출, 가이드 상호작용, 소리 방향)을 가져오지 않는다.
- 분야 세션은 명세 작성, 설계, 검수, 작업 요청을 맡는다. 실행이 필요하면 작업 파일을 `ready`로 만들고 `next`에 “Master 실행 요청”을 적는다.
- 이것은 **협조 규칙**이다. 기존 세션은 기술적으로 여전히 DispatchDock을 직접 실행할 수 있다. 차단했다고 보지 않는다. 이미 실행 중인 다른 세션의 작업을 Master가 임의로 중단하지 않는다.
- 실행 전 확인: `node tools/control/cp.mjs check <ID>` (E-03 자신은 cp.mjs가 아직 없으므로 명세에 적힌 수동 사전 검사).
- 전달 형식: 명세 경로를 첫 인자로 넘기면 DispatchDock 지시문에 “제출(커밋)”이 들어가므로 작업 파일 `dispatch.text`의 문장으로 넘긴다. `--role engineering --name <ID>-r<N>`과 `exec` 값을 쓴다. 표준 문장:

```
작업 ID <ID>. <명세 경로>를 읽고 그 내용을 모두 수행하고, 명세의 검사를 실행한 뒤 보고하라.
git add·commit·push는 하지 않는다(AGENTS.md 우선). 쓰기는 명세의 허용 경로 안에서만 한다.
```

- 실제 병렬 실행이 필요해지면, 그때 OneDrive 밖 실행 PC 로컬 폴더의 원자적 실행 잠금을 검토한다. 지금은 만들지 않는다.

## 8. 공유 파일 갱신

- 작업 파일 하나에 소유 세션 하나. 다른 세션은 읽기만 하고, 바꿀 일이 있으면 소유 세션이나 Master에 요청한다. 소유권 이전은 `owner`를 바꾸고 `log`에 남긴다.
- 고칠 때: 파일을 다시 읽고 → 고치고 → `rev` +1, `updated` 갱신, `log` 추가. 읽은 뒤 `rev`가 바뀌어 있으면 다른 쪽 변경을 먼저 확인한다.
- **공유 기억(`PREFERENCES.md`, `LESSONS.md`)은 Master가 조정한다.** 분야 세션은 직접 고치지 않고, 새 선호·교훈을 자기 작업 파일 `next`나 Master 요청으로 남긴다. Master가 사용자 확인 뒤 반영한다. 여러 세션의 동시 수정 충돌을 막기 위해서다.
- `cp.mjs` 생성물은 임시 파일에 완성한 뒤 원자적으로 교체하고, 생성 시각과 출처를 적는다. 더 최근에 생성된 결과는 덮어쓰지 않는다.
- 동시에 쓰기 작업이 필요해 보여도 자동으로 병렬화하지 않는다.
- 쓰기 작업과 Git 조작은 실행 PC에서만 한다(`E-05`). OneDrive 충돌 사본(“파일명-PC이름” 형태)이 보이면 작업을 멈추고 보고한다.

## 9. 세션 시작·종료

- 시작: ① `node tools/control/cp.mjs status` ② `docs/control/out/STATUS.md` ③ 자기 소유 작업 파일과 그 명세만 읽는다.
- 디자인 명세를 쓸 때: 관련 선호 ID를 `PREFERENCES.md`에서 찾아 명세와 작업 파일 `design.prefs`에 적고, 바꾸면 안 되는 기존 장점을 “유지할 장점”으로 명세와 `design.keep`에 적는다.
- 종료: ① 자기 작업 파일의 `state`·`next`·`runs`·`log` 갱신(`rev` +1) ② 다른 분야에 넘길 일은 새 작업 파일 `draft`로 만들고 `owner.role`을 받을 분야로 둔다 ③ 사용자 결정이 필요하면 `D-` 작업으로 남긴다.

## 10. 모델·강도 정책 v2 — 단일 원본 (사용자 지시 2026-11-20)

**이 절이 XETOPIA 모델 정책의 유일한 현재 원본이다.** 다른 문서·메모리·설정에 적힌 모델 정책은 과거 기록이거나 이 절을 가리키는 포인터여야 한다. 과거 명세·실행 기록·승인된 scope에 적힌 모델은 그 당시 기록이므로 고치지 않는다.

| 작업 | 설정 |
|---|---|
| 단순 통계·상태 계산 | 일반 스크립트(`cp.mjs`, 인벤토리 스크립트). AI 사용 안 함 |
| 단순 조사 | Codex `gpt-6.2-sol` / `medium` |
| 일반 구현·테스트 | Codex `gpt-6.2-sol` / `high` |
| 게임 핵심 개발 | Codex `gpt-6.2-astra` / `high` |
| 미니게임 UX, 영상, 복잡한 구현 | Codex `gpt-6.2-astra` / `xhigh` |
| 종합 진단, 아키텍처, 게임 통합 | Codex `gpt-6.2-astra` / `xhigh` |
| `max`, `ultra`, Fast(`service_tier=priority`), Ultrafast 등 추가 자원 설정 | 작업별 별도 사용자 승인. `scope.costFlags`에 이름을 적는다 |
| 대체(호환성) | `gpt-6.1-sol`, `gpt-6-astra`. 새 모델이 실패하거나 사용자가 지정할 때 |
| Claude 총괄·설계 검수 | Opus 5.5 / `high` |
| 핵심 디자인·아키텍처 판단 | Opus 5.5 / `xhigh` (강도는 앱에서 사용자가 고른다) |

지원 확인 상태 (2026-11-20, 확인 방법을 구분):

| 항목 | 상태 |
|---|---|
| DispatchDock이 쓰는 CLI | `%APPDATA%\npm\codex.cmd` → codex-cli **0.170.0** (E-08, runs.jsonl `agentVersion`). 되돌리기 `npm install -g @openai/codex@0.164.0` |
| `gpt-6.2-sol` / `low`, `gpt-6.2-astra` / `low` | **실제 실행 확인**(E-08a, E-08b, read-only, exit 0). 응답에 모델 이름은 없어 “서버가 인자를 받아 정상 처리”까지 확인 |
| `gpt-6.2-sol` / `high`, `gpt-6.2-astra` / `xhigh` | **실제 작업으로 확인**: E-07a-r1(17.3분), E-07b-r1(27.3분), 둘 다 exit 0, Master 검수 통과 |
| 6.2의 `medium`, astra `high` | 로그인 계정의 모델 목록(`~/.codex/models_cache.json`, 2026-11-20 갱신)에 있음. 실행은 아직 안 함. 첫 사용 작업에서 확인 |
| `max`·`ultra`, Fast | 모델 목록에 있음. 사용하지 않음(승인 필요). Ultrafast는 Codex 모델 목록에 없음 |
| `gpt-6.1-sol`·`gpt-6-astra` | CLI 0.164.0에서 다수 실행 확인. 0.170.0에서는 미실행 |

- DispatchDock은 모델 목록을 검증하지 않고 `-m`, `model_reasoning_effort`, `service_tier`를 그대로 넘긴다. DispatchDock 기본 모델이 비어 있으면 Codex 전역 설정(현재 `gpt-6-astra` / `max`)이 쓰이므로, 작업 파일 `exec`에 모델과 강도를 **반드시 명시**한다(`cp.mjs` C04가 `implicit-model`·`implicit-effort`로 막는다).
- `cp.mjs` C04가 자동으로 비용 플래그로 보는 것은 `effort=max`와 sandbox `danger-full-access`뿐이다. `ultra`·Fast는 승인 scope 비교로만 잡힌다(승인된 값과 다르면 FAIL).
- 기본 dispatch 설정(`--config`)과 Codex 전역 설정은 바꾸지 않았다. 실행마다 `--model`·`--effort`를 넘긴다.

## 11. 커밋·백업·자동화

- 커밋은 마일스톤마다 사용자 승인 뒤 Master가 정확한 파일만 stage해서 한다(`D-02`).
- 백업 범위와 방법은 `E-04`.
- Hooks, 상시 실행 에이전트, 예약 작업은 보류한다.
- 축제 날짜, 영상 제작 범위, 게임 통합 우선순위는 사용자가 정한다(`D-01`, `D-04`). 에이전트가 임의로 정하지 않는다.
