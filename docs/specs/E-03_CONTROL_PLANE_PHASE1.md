# E-03 Control Plane Phase 1 — `tools/control/cp.mjs` (status, check)

- 역할: engineering (Codex). 명세·검수: Master Claude(design).
- 대상 저장소: 메인(`수과탐게임`). 기준 커밋 `712214efacfa90ed6d9087a73fc39467920691ad`.
- 먼저 읽기: `AGENTS.md`, `docs/roles/engineering.md`, `docs/control/README.md`(규칙 원본, 특히 3·4·5·7·8절), `docs/control/config.json`, `docs/control/run-resolutions.json`, `docs/control/tasks/*.json`.
- 이 작업은 Control Plane을 처음 만드는 작업이라 `cp.mjs`로 자신을 검사할 수 없다. Master가 실행 전 수동 사전 검사를 했다(작업 파일 `E-03.json`의 `log`).

## 1. 목표

작업 레지스트리와 DispatchDock 실행 기록을 **읽기만** 해서 (a) 상태판 `docs/control/out/STATUS.md`를 만들고 (b) 작업 하나의 실행 전 점검 결과 `docs/control/out/check-<ID>.json`을 만드는 명령 하나를 구현한다.

```
node tools/control/cp.mjs status
node tools/control/cp.mjs check <TASK_ID>
```

`check`는 **검사 도구이지 접근 제어가 아니다.** 실행을 막거나 승인하지 않고, 결과만 보고한다. 이 문장을 `--help`와 JSON의 `limits`에 넣는다.

## 2. 허용·금지

- 쓰기 허용: `tools/control/**`(`cp.mjs`, `cp.test.mjs`, 필요하면 `tools/control/lib/*.mjs`, 최소 fixture `tools/control/fixtures/**`), `docs/control/out/**`(cp.mjs 실행 결과만), 보고서 `docs/specs/E-03_CONTROL_PLANE_PHASE1.report.md`.
- 그 밖의 모든 파일은 쓰지 않는다. 특히 `docs/control/`의 README·config·tasks·run-resolutions·LESSONS·MIGRATION_PROMPTS, `docs/design/PREFERENCES.md`, `AGENTS.md`, `CLAUDE.md`, `.gitignore`, `package.json`류, `game/**`, `video/**`, 체크포인트, 음원, 가이드 저장소, DispatchDock 스킬 폴더와 `%APPDATA%\codex-dispatch\**`.
- 의존성 0: Node 26 내장 모듈만(`node:fs`, `node:path`, `node:crypto`, `node:child_process`, `node:os`, `node:test`, `node:assert`). `npm install`, `package.json` 생성 금지.
- `cp.mjs`는 실행 중 **`docs/control/out/` 밖에 쓰지 않는다.** 원본 작업 파일·설정·로그·게임 파일을 고치지 않고, Codex·DispatchDock을 실행하지 않으며(드라이런 포함), 재시도·자동 해결을 하지 않는다.
- git add·commit·push 금지.

## 3. 공통 동작

- 루트: 기본은 `tools/control/`의 두 단계 위(메인 저장소). `--root <dir>`로 바꿀 수 있다(테스트용).
- 설정: `<root>/docs/control/config.json`. `%APPDATA%`, `%USERPROFILE%` 같은 `%NAME%`은 환경변수로 펼친다. 저장소 경로는 루트 기준.
- 외부 정보는 **주입 가능한 제공자(provider)** 로 읽는다: `env`, `now`, `processes`(PID·이름·생성 시각), `acl`(경로별 CodexSandbox 항목 유무·상속 여부), `attributes`(파일 속성 비트), `git`(HEAD, stage 수, 변경 파일). 실제 구현은 PowerShell(`-NoProfile -NonInteractive`, 결과는 `ConvertTo-Json` UTF-8)과 `git -C <repo>` 읽기 명령. 테스트는 가짜 제공자를 넘긴다. 제공자가 실패하면 예외로 죽지 않고 그 항목을 `unavailable`로 표시한다.
- 콘솔 출력은 **ASCII만**(코드와 경로 정도). 한글은 UTF-8 파일에만. 종료 코드: 0 = PASS, 1 = WARN, 2 = FAIL, 3 = 도구 오류.
- 원자적 쓰기: 같은 폴더의 임시 파일에 다 쓴 뒤 `renameSync`로 교체. EPERM·EBUSY면 200ms 간격 5회까지 재시도, 끝내 실패하면 임시 파일을 지우고 종료 코드 3, 원래 파일은 그대로.
- 생성물 머리에 `generatedAt`(ISO, 시간대 포함), 도구 버전, 읽은 원본 목록(경로·mtime·크기, 작업 파일은 SHA-256)을 적는다. **이미 있는 생성물의 `generatedAt`이 이번 실행 시작 시각보다 늦으면 덮어쓰지 않고** `SKIP-NEWER`를 출력한다.
- 경로 비교: `\`→`/`, 앞의 `./` 제거, 대소문자 무시. glob은 `*`, `**`, `?`만. 두 패턴의 겹침은 보수적으로 판정한다(와일드카드 앞 고정 부분이 디렉터리 경계 기준으로 한쪽이 다른 쪽의 접두어이면 겹침).
- PC 이름, 비밀값의 원문은 어떤 출력에도 쓰지 않는다.

## 4. 실행 상태 계산

README 4.2 표를 그대로 구현한다. 보충:

- 실행 기록 수집: `runs.jsonl`에서 `repo`가 config의 두 저장소 중 하나인 것만(경로 정규화·대소문자 무시). 사건은 `id`로 묶고, 이름은 start의 `name`. 두 저장소의 `.codex-runs/*.progress.log`도 모은다(runs.jsonl에 없는 다른 PC 실행 포함).
- 진행 로그 종료 표시: 마지막 비어 있지 않은 줄이 `=== Codex 结束：exit=<정수>`로 시작.
- 손상 기록: JSON으로 읽히지 않는 줄은 건너뛰되 개수를 센다. 그 줄 안에 어떤 실행의 `id`나 이름이 문자열로 들어 있으면 그 실행은 `UNKNOWN(corrupt-record)`. 손상 줄이 있으면 상태판에 경고.
- 프로세스 판정: start의 `pid`, spawned의 `codexPid` 중 하나라도 살아 있고 이름이 `node`/`codex`(`.exe` 포함)이며 생성 시각 ≤ `started`+120초이면 `RUNNING`. 살아 있지만 조건이 안 맞으면 `UNKNOWN(pid-conflict)`. 프로세스 제공자를 쓸 수 없으면 끝나지 않은 실행은 모두 `UNKNOWN(process-unavailable)`.
- 미해결 판정: `RUNNING`, `STALE`, `UNKNOWN`은 막는 상태다. 단 `run-resolutions.json`에 저장소·이름이 같은 항목이 있고, 상태가 `RUNNING`이 아니며, `evidence`가 1개 이상, `processCheck`가 있고, 현재 진행 로그의 크기·SHA-256이 `fingerprint`와 같고, `ABANDONED`이면 `userQuote`가 있을 때만 `RESOLVED(<resolvedAs>)`로 보고 막지 않는다. 하나라도 어긋나면 해결 무효 사유와 함께 막는다.
- 실행과 작업 연결: 작업 파일 `runs[].name`이 실제 기록과 같으면 연결. 기록 이름이 `<ID>-r<N>` 또는 `<ID>-r<N>-<k>`(DispatchDock 자동 접미사)인데 작업 `runs`에 없으면 `unlisted-run` 경고. 작업 `runs`에 적힌 이름이 실제 기록에 없으면 `missing-run` 경고. 옛 이름(예: `t17-v00-game-link`)은 `runs[].name`으로만 연결한다.

## 5. `check <ID>` 항목

| 코드 | 내용 | 판정 |
|---|---|---|
| C01 executor | 환경변수 `XETOPIA_EXECUTOR`와 `COMPUTERNAME` 비교(대소문자 무시). 값은 출력하지 않고 `match`/`mismatch`/`unset`만 | mismatch FAIL, unset WARN |
| C02 registry | 모든 작업 파일: JSON 파싱, 필수 필드(README 3절), 파일 이름 형식, ID = 파일 이름, 중복 ID, 유효한 `state`·`approval.status`, `after` 대상 존재, **순환 의존**, `tasks/`의 형식 밖 파일(충돌 사본 가능성) | 대상 작업이 깨졌거나 대상이 낀 순환·중복이면 FAIL, 다른 작업의 문제는 WARN |
| C03 after | 선행 작업이 모두 `accepted` 또는 `done` | 아니면 FAIL |
| C04 approval | README 5절. `required`인데 원문 없음, `status`가 `verified`가 아님, `scope` 없음, `scopeSha256` 재계산 불일치, 실제 조건과 `scope` 불일치(필드마다: repo, baseline.commit = 대상 저장소 현재 HEAD, specSha256(표시 줄 앞부분), dispatchText·해시, write·protect·protectExceptions 집합, model·effort·tier·sandbox의 실제값 = 작업 `exec` 값 또는 DispatchDock `config.json` 기본값, 실제 조건에서 나온 비용 플래그(`effort=max`→`max-effort`, sandbox `danger-full-access`→같은 이름)가 `scope.costFlags`에 포함). git을 읽을 수 없어 기준 커밋을 확인할 수 없으면 FAIL(`baseline-unverified`) | FAIL |
| C05 runs | 두 저장소 전체에 막는 실행이 있으면(4절) 목록과 함께 FAIL. 대상 작업의 `unlisted-run`·`missing-run`은 WARN | FAIL / WARN |
| C06 paths | write가 protect ∪ config `alwaysProtect`와 겹침(`scope.protectExceptions`에 있는 경로 제외), write가 다른 활성 작업(`ready`,`approved`,`running`,`rework`)의 write와 겹침, read의 고정 경로가 없음 | 앞 둘 FAIL, 마지막 WARN |
| C07 git | 대상 저장소 `.git/index.lock` 존재(파일 검사), stage된 변경 수, write 경로 안의 미커밋 변경 | lock FAIL, 나머지 WARN, git 불가 WARN |
| C08 acl | 범위: 명세, `AGENTS.md`, `docs/roles/engineering.md`, read·write 경로의 실제 파일(glob 펼침, 최대 5000개). CodexSandbox 이름을 포함한 ACL 항목이 없는 파일 목록과 상속 on/off | 누락 FAIL, 5000개 초과 WARN, 제공자 불가 WARN(`acl-unverified`) |
| C09 onedrive | 범위 파일 속성에 Offline(0x1000)·RecallOnOpen(0x40000)·RecallOnDataAccess(0x400000) 비트, 같은 폴더에 `이름.확장자`와 `이름-<대문자·숫자·하이픈>.확장자` 또는 `이름 (<숫자>).확장자`가 함께 있음 | 속성 FAIL, 사본 의심 WARN. 동기화 진행률은 읽지 못한다는 한계를 `limits`에 |
| C10 encoding | 명세·작업 파일·역할 문서가 유효한 UTF-8인지, BOM | 깨짐 FAIL, BOM WARN |
| C11 secrets | 명세, 작업 파일, `docs/control/**`(out 제외), write 경로의 텍스트 파일(1MB 이하), 대상 저장소 `.codex-runs/<ID>-r*.{progress.log,md}`에서 토큰 모양 검색: `sk-…`(20자 이상), `gh[pousr]_…`, `xox[abprs]-…`, `AKIA…`, `-----BEGIN … PRIVATE KEY-----`, `Bearer <20자 이상>`, `api_key/token/secret/password/authorization = <16자 이상>` | 발견 FAIL. 출력은 파일·줄·종류만, 값의 어떤 부분도 쓰지 않는다 |
| C12 dispatch | `dispatch.text` 있음, 커밋 금지 문장 포함, `dispatch.name`이 `^<ID>-r\d+$`. 실제 명령 미리보기(`node "<skillDir>/codex-task.mjs" "<text>" --role engineering --name <name> --model … --effort …`)를 JSON에 넣는다. DispatchDock은 실행하지 않는다. 같은 이름 기록이 있으면 DispatchDock이 `-2`를 붙일 것이라고 표시 | 누락 FAIL, 이름 형식 WARN |
| C13 design | `area`가 game·video·audio·integration(ID 접두어 G·V·A·I)이면 `design.prefs`가 비어 있지 않고 모든 ID가 `docs/design/PREFERENCES.md` 표의 행 ID(`| W1 |` 꼴)에 있는지, `design.keep`가 비어 있지 않은지, 명세에 “유지할 장점” 제목이 있는지 | WARN |

최종 판정: FAIL 하나라도 있으면 FAIL, 아니면 WARN이 있으면 WARN, 아니면 PASS. 결과 `docs/control/out/check-<ID>.json`: `{tool, version, generatedAt, root, task, verdict, checks:[{code, verdict, items}], runs:{blocking, resolved}, dispatchPreview, sources, limits}`. 콘솔은 항목별 한 줄 + 판정 + JSON 경로.

## 6. `status`

`docs/control/out/STATUS.md`(4KB 목표, 8KB 상한, 넘치면 목록을 줄이고 `(+N more)`):

1. 머리: 생성 시각, 도구 버전, 원본 수와 가장 최근 원본 mtime, “생성물 — 손으로 고치지 말 것”.
2. 막는 실행(두 저장소): 이름, 저장소, 상태, 사유. 없으면 “없음”. 해결된 기록 수.
3. 사용자 승인·결정 대기: `awaiting_approval` 작업과 열린 `D-` 작업.
4. 작업 표: ID | 상태 | 소유 세션 | 다음 | 차단 | 최근 실행(이름:상태). `done`·`cancelled`는 한 줄 요약.
5. 레지스트리 오류(C02 수준 문제 전체).
6. 한계: 협조 규칙, 다른 PC·다른 폴더 실행은 보지 못함, ACL·OneDrive는 check에서만.

새 Claude 세션이 이 파일과 자기 작업 파일만 읽고 각 작업의 소유 세션·상태·다음 할 일·차단·최근 실행을 알 수 있어야 한다.

## 7. 테스트 (`node --test tools/control/cp.test.mjs`)

모든 테스트는 `os.tmpdir()`의 임시 루트에 가짜 저장소 두 개·작업 파일·실행 기록을 만들고 가짜 제공자를 넘긴다. 테스트 이름은 코드로 시작한다. 실제 저장소·`%APPDATA%`를 건드리지 않는다.

| 코드 | 검증 |
|---|---|
| T01 | 손상된 작업 JSON, 필수 필드 누락 → 대상 FAIL, status에 오류 표시 |
| T02 | 같은 ID 중복(내용 ID 중복 포함) |
| T03 | 없는 선행 작업, 순환 의존(A→B→A, 자기 자신) |
| T04 | 승인 후 명세 앞부분 변경 → FAIL; 표시 줄 뒤에 실행 기록만 덧붙임 → 해시 동일, 재승인 불필요 |
| T05 | runs.jsonl 누락, 불완전 기록(start만, 진행 로그 없음) → UNKNOWN |
| T06 | 기록 이름 자동 변경(`E-09-r1-2`) → 연결 경고와 unlisted-run |
| T07 | 세션 종료 후에도 관리 모드 실행이 살아 있음 → RUNNING(로그가 오래돼도); interrupted 사건 → INTERRUPTED |
| T08 | STALE과 FAILED 구분(exit≠0 → FAILED, 끝 없음+프로세스 없음+오래됨 → STALE) |
| T09 | write 경로 충돌, 보호 경로 침범, protectExceptions 예외 |
| T10 | Windows 경로 대소문자·구분자(`Game\World\src\X.ts` vs `game/world/src/x.ts`) |
| T11 | 다른 실행이 있을 때 차단 |
| T12 | 비밀값이 든 로그 → FAIL, 출력 파일과 콘솔 어디에도 값의 일부가 없음 |
| T13 | OneDrive 충돌 사본·클라우드 전용 속성 |
| T14 | status·check 실행 전후로 원본(작업 파일, config, runs.jsonl, 진행 로그) SHA-256 동일, 쓴 파일은 out/ 안에만 |
| T15 | STATUS.md만으로 각 작업의 소유 세션·상태·다음·차단·최근 실행을 찾을 수 있음(맥락 복원 자료) |
| A1 | 두 저장소 중 **가이드 저장소에만** RUNNING이 있어도 메인 작업 check가 FAIL |
| A2 | 오래된 UNKNOWN: 해결 기록이 유효하면 RESOLVED·비차단; 지문 불일치·근거 없음·ABANDONED에 원문 없음이면 차단 유지; 로그가 오래됐다는 이유만으로는 해결되지 않음 |
| A3 | 기록·프로세스 충돌: end 없음+프로세스 없음+로그 최근 → UNKNOWN; PID 살아 있으나 생성 시각이 늦음 → UNKNOWN; 프로세스 제공자 불가 → UNKNOWN; end 뒤 로그 변경 → UNKNOWN |
| A4 | 승인 당시와 대상 저장소 또는 기준 커밋(HEAD)이 다름 → FAIL; git 불가 → FAIL(baseline-unverified) |
| A5 | 승인 뒤 실행 조건 변경(model, effort, max, sandbox, dispatch 문장, write 경로) → FAIL; exec 비어 있고 DispatchDock 기본값이 scope와 같으면 PASS |
| A6 | 디자인 작업에 prefs·keep 없음 → WARN; 없는 선호 ID → WARN; 갖추면 C13 PASS |
| A7 | STATUS.md 머리의 생성 시각·원본 목록; 더 최근 생성물이 있으면 덮어쓰지 않음; 원자적 교체 실패 시 원본 유지 |
| A8 | 손상된 기록: runs.jsonl 깨진 줄이 가리키는 실행, end exit=0인데 보고서 없음 → EXECUTED로 판정하지 않음 |
| A9 | 콘솔 출력이 ASCII뿐 |

## 8. 실제 환경 확인 (테스트와 구분해서 보고)

샌드박스 안에서 다음을 실행하고 출력·종료 코드를 그대로 보고서에 적는다. `%APPDATA%`, git, PowerShell이 샌드박스에서 막혀 `unavailable`이 나오면 **숨기지 말고 그대로** 적는다(Master가 사용자 계정에서 다시 실행한다).

```
node tools/control/cp.mjs status
node tools/control/cp.mjs check E-03
node tools/control/cp.mjs check I-01
```

실행 전후 `docs/control/` 아래(out 제외) 모든 파일과 두 저장소 `.codex-runs/` 목록의 SHA-256 목록을 비교해 같음을 보인다. 실행 시간도 적는다.

## 9. 보고서

`docs/specs/E-03_CONTROL_PLANE_PHASE1.report.md`: 만든 파일과 줄 수, 설계상 판단(명세에 없어 정한 것), 테스트 목록과 결과(통과/실패 수, 실패 원문), 실제 환경 실행 결과(mock과 구분), 해시 비교, 확인하지 못한 것, 알려진 한계. 성공을 부풀리지 않는다.

## 10. 재작업 r2 (2026-11-20, r1 검수 결과 · 사용자 검토 의견 반영 개정)

r1은 이 명세대로 구현됐다. 사용자 계정에서 실제 기록으로 다시 실행해 보니 정상 종료한 실행 15건이 `UNKNOWN(progress-after-end)`로 판정돼 모든 새 실행을 막았다. DispatchDock은 runs.jsonl에 end를 쓴 뒤 약 1ms 후 진행 로그 끝 줄을 쓴다. 4절이 “end 뒤 로그 변경”을 시각 하나로만 판정한 명세 결함이다. r2는 **종료된 실행의 판정 규칙**과 아래 C04 보충만 고친다. C05의 차단 기능(RUNNING·STALE·미해결 UNKNOWN 차단, 두 저장소 합산, 해결 기록 검증)은 약하게 만들지 않는다.

### 10.1 종료된 실행의 판정 (R에 end가 있는 경우, 4절 해당 부분을 대체)

여러 근거를 함께 본다. 시각 허용 오차 하나로 통과시키지 않는다.

| 근거 | 정상 종료로 보는 조건 |
|---|---|
| 실행 ID | runs.jsonl의 start·end가 같은 `id`. 같은 저장소의 같은 기록명이 다른 `id`에도 있으면 `UNKNOWN(name-reused)`(r1 규칙 유지) |
| 종료 사건·exit | end 사건이 정확히 하나이고 `exit`가 정수 |
| 진행 로그 마지막 사건 | 마지막 비어 있지 않은 줄이 종료 표시이고 그 `exit=N`이 end의 `exit`와 같음. 종료 표시가 없거나 값이 다르면 `UNKNOWN(progress-end-mismatch)` |
| 보고서 | `exit=0`이면 `<name>.md`가 있어야 한다(없으면 `UNKNOWN(report-missing)`, r1 유지). `exit≠0`은 보고서 없이도 `FAILED` |
| 시각 허용 오차 | 진행 로그 mtime ≤ `end.at` + `config.endGraceSeconds`(값이 없거나 잘못되면 120초). 넘으면 `UNKNOWN(progress-after-end)` — 종료 뒤 다시 쓰였을 수 있음 |
| 프로세스 | start `pid`·spawned `codexPid` 중 4절의 “그럴듯한” 살아 있는 프로세스가 있으면 `UNKNOWN(pid-alive-after-end)`. 프로세스 제공자를 쓸 수 없으면 판정은 그대로 두되 `processUnchecked: true`를 기록·표시한다(종료 사건은 DispatchDock이 자식 종료 뒤에 쓴다) |
| 재실행·기록 변경 | 위 시각 조건과 실행 ID 조건으로 잡는다. 같은 이름의 새 실행은 DispatchDock이 `-2`를 붙이므로 다른 기록명이 된다 |

모든 조건을 만족하면 `exit=0` → `EXECUTED`, `exit≠0` → `FAILED`. 하나라도 어긋나면 `UNKNOWN(<사유>)`이고 지금처럼 막는다(해결 기록으로만 풀린다). end가 없는 실행, interrupted, runs.jsonl이 없는 다른 PC 기록, 손상 기록의 판정은 r1 그대로다.

### 10.2 C04 보충: 암묵적 모델 금지

작업 `exec`와 DispatchDock `config.json` 둘 다 `model`(또는 `effort`)이 비어 있으면 실제 값은 Codex 전역 설정이 정하므로 `cp.mjs`가 알 수 없다. 이때 `FAIL(implicit-model)` 또는 `FAIL(implicit-effort)`. Codex 전역 설정 파일은 읽지 않는다.

### 10.3 테스트 (기존 32개는 모두 유지·재실행)

| 코드 | 검증 |
|---|---|
| R01 | 실제 기록 모양: end `at`=T, 진행 로그 mtime T+1ms, 종료 표시 exit=0, 보고서 있음 → `EXECUTED`, 막지 않음 |
| R02 | mtime T + 허용 오차 + 1초 → `UNKNOWN(progress-after-end)`, 막음 |
| R03 | 종료 표시 exit=1, end exit=0 → `UNKNOWN(progress-end-mismatch)` |
| R04 | end는 있으나 진행 로그에 종료 표시 없음 → `UNKNOWN(progress-end-mismatch)` |
| R05 | end 뒤에도 그럴듯한 프로세스가 살아 있음 → `UNKNOWN(pid-alive-after-end)` |
| R06 | 프로세스 제공자 불가 + 나머지 근거 정상 → `EXECUTED` + `processUnchecked` 표시 |
| R07 | `config.endGraceSeconds`=5일 때 mtime T+10초 → UNKNOWN, 120일 때 → EXECUTED |
| R08 | end exit=2 + 종료 표시 exit=2 + 보고서 없음 → `FAILED`, 막지 않음 |
| R09 | 다른 저장소의 RUNNING은 r2 뒤에도 여전히 메인 작업을 막음(A1 회귀) |
| R10 | exec·DispatchDock 모두 model 없음 → C04 `implicit-model` FAIL; DispatchDock 기본값이 있으면 기존 A5대로 비교 |

### 10.4 실제 기록 검증과 보고

- 8절 명령을 다시 실행하고 결과를 그대로 적는다(샌드박스 제한도 그대로).
- 보고서에 실제 두 저장소 기록의 판정 분포(상태별 개수)를 r1 결과와 나란히 적는다. 기대: r1의 `progress-after-end` 15건이 근거 모두 일치하면 `EXECUTED`가 된다. 일치하지 않는 기록이 있으면 숨기지 말고 사유와 함께 남긴다.
- 쓰기 범위는 r1과 같다(`tools/control/**`, `docs/control/out/**`, 보고서 끝의 `## r2` 절).

<!-- cp:approval-end -->

## 실행 기록 (승인 대상 아님)

- 2026-11-20 명세 작성: Master Claude.
- 2026-11-20 r1 실행(E-03-r1) 종료, Master 검수 pass-notes. r2 제안 후 사용자 검토 의견(다중 근거 판정)으로 §10 개정.
