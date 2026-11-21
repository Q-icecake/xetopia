# XETOPIA Control Plane — 운영 규칙

- 작업 레지스트리 운영의 단일 원본. 공통 규칙은 `AGENTS.md`가 원본이며, 충돌하면 `AGENTS.md`와 사용자 직접 지시가 우선한다. 개정 3(2026-11-20). 개정 2 전문은 `docs/archive/rules-2026-11-20/control-README-rev2.md`.
- 협조에 의존하는 규칙이다. `tools/control/cp.mjs check`는 실행 전 검사 도구일 뿐 접근 제어가 아니다.

## 1. 파일

| 경로 | 내용 | 쓰는 쪽 |
|---|---|---|
| `docs/control/config.json` | 저장소 경로, 실행 기록 위치, 항상 보호할 경로, 직렬 실행 정책 | Master |
| `docs/control/tasks/<ID>.json` | 작업 하나에 파일 하나 | 소유 세션 하나 |
| `docs/control/run-resolutions.json` | 불완전한 실행 기록의 해결 근거(§4) | Master, 추가만 |
| `docs/control/LESSONS.md`, `docs/design/PREFERENCES.md` | 교훈, 사용자 선호 | Master 조정, 사용자 확인 |
| `docs/control/out/` | `cp.mjs` 생성물. 손으로 고치지 않는다 | `cp.mjs` |
| `.codex-runs/`, `%APPDATA%\codex-dispatch\runs.jsonl` | DispatchDock 실행 기록. 읽기만 | DispatchDock |

## 2. 작업 ID와 필드

- 접두어: `G` 게임·미니게임·가이드, `V` 영상, `A` 소리, `I` 게임 통합, `E` 환경·도구, `D` 사용자 결정 대기. 형식 `^[GVAIED]-\d{2}[a-z]?$`. 옛 ID는 `legacy`에 남기고 옛 파일 이름·본문은 고치지 않는다. 새 명세 파일은 새 ID를 앞에 둔다.
- 필수 필드: `schema id title area owner state approval acceptance next rev updated log`.
- 주요 선택 필드: `repo`(Codex 실행 시 필수), `after`(선행, 순환 금지), `baseline`/`output`, `spec`, `paths{write,read,protect}`(`alwaysProtect`는 늘 더함), `exec{model,effort,tier,sandbox}`, `dispatch{text,name}`(Codex에 넘길 정확한 문장, 기록명 `<ID>-r<N>`), `design{prefs,keep}`(선호 ID와 유지할 장점, L12), `runs[]{name,repo,startedLocal,runStatus,observedAt,evidence}`, `blockers[]`, `review`/`reviewHistory`, `commit`, `userAction`, `sources`, `unverified`.
- `owner = {role, session, sessionId, machine}`. PC 이름은 적지 않는다. `rev`는 고칠 때마다 +1(잠금 아님).

## 3. 작업 상태

`draft → ready → (awaiting_approval → approved) → running → reviewed → (accepted) → done`. 예외: `rework`, `blocked`, `cancelled`, `unknown`(확인 불가일 때만, 추측 금지). `running`은 전달됐고 검수 전이라는 뜻이다. 차단 조건은 `blockers`에 둔다.

## 4. 실행 상태와 직렬 실행

- `cp.mjs`가 실행 기록·진행 로그·보고서·프로세스로 계산한다. 값: `RUNNING`·`STALE`·`UNKNOWN`·`EXECUTED`·`FAILED`·`INTERRUPTED`. 판정 규칙은 `docs/specs/E-03_CONTROL_PLANE_PHASE1.md` 4절(종료된 실행은 10.1절이 대체). 근거가 충돌하면 더 보수적인 쪽으로 판정한다. 로그가 오래돼도 프로세스가 살아 있으면 `RUNNING`이다. `EXECUTED`는 정상 종료일 뿐 검수 통과가 아니다.
- DispatchDock이 붙이는 `-2`·`-3`이 있으므로 실행 직후 실제 기록명을 `runs[].name`에 적는다.
- 두 저장소를 합쳐 신규 Codex 실행은 한 번에 하나. 어디든 `RUNNING`·`STALE`·미해결 `UNKNOWN`이 있으면 새로 실행하지 않고 자동 재실행도 하지 않는다. 다른 PC·다른 폴더·앱의 Codex는 보지 못하므로 단일 실행 PC(E-05)와 Master 단일 전달을 함께 지킨다.
- 해결 절차(`run-resolutions.json`): 프로세스 확인 → 종료 근거 하나 이상(진행 로그 종료 표시·보고서·커밋·사용자 확인. 오래됐다는 사실만으로는 안 됨) → 진행 로그 크기·SHA-256 fingerprint(바뀌면 무효) → `resolvedAs` `ENDED`·`INTERRUPTED`·`ABANDONED`(사용자 원문 필수). `RUNNING`은 해결할 수 없다.

## 5. 승인

- `approval = {required, kinds, status(none|verified|reconfirm-needed), quote, at, session, scope, scopeSha256, legacy}`.
- 원문은 사용자가 채팅에 쓴 말 그대로만 적는다. 에이전트가 만들거나 다듬지 않는다.
- `scope`: taskId, repo, baseline{commit, checkpoint}, specPath·specSha256, dispatchText·dispatchTextSha256, write·protect·protectExceptions, model·effort·tier·sandbox, costFlags. 실행 직전 하나라도 다르면 FAIL이고 다시 승인받는다. `scopeSha256`은 키 정렬 JSON의 SHA-256.
- 명세 해시는 `<!-- cp:approval-end -->` 앞부분만 계산한다(UTF-8, BOM 제거, CRLF→LF). 실행·검수 기록은 그 뒤에 덧붙인다. 표시 줄이 없으면 파일 전체.
- 경고 무시로 넘길 수 없는 FAIL: 비밀값 발견, 보호 경로 침범(승인된 예외 제외), 확인되지 않은 실행, 승인 범위 불일치, 깨진 작업 파일·순환 의존.
- 옛 명세의 과거 승인은 `legacy`로 옮기고 `reconfirm-needed`로 둔다. 삭제·권한 변경·설치·커밋·외부 전송·유료 작업·`ultra`·Fast는 각각 별도 승인이며, 이전 승인을 넓히지 않는다.

## 6. 검수와 최종 승인

- `review = {verdict(pass|pass-notes|fail), at, by, run, artifact, evidence, notes, keepChecked}`. 디자인 작업은 `design.keep`의 장점이 남았는지 확인한다.
- `acceptance`에는 사용자 원문만 적는다. 재작업으로 새 실행이 생기면 이전 review·acceptance를 `reviewHistory`로 옮기고 재사용하지 않는다.

## 7. Master Claude

- Master = 앱 세션 “게임 개발 환경 종합 진단”(D-03). 필요할 때 사용자가 여는 세션이며 상시 에이전트·예약 작업을 만들지 않는다.
- Master는 레지스트리·의존성·통합 순서, Codex 실행(유일한 신규 전달자), 승인 관리, Git, 검수를 맡는다. 분야 세션의 디자인 판단은 가져오지 않는다. 분야 세션은 명세·설계·검수를 맡고, 실행이 필요하면 작업을 `ready`로 두고 `next`에 “Master 실행 요청”을 적는다. 실행 중인 다른 세션 작업을 임의로 중단하지 않는다.
- 실행 전 `node tools/control/cp.mjs check <ID>`. 명세 경로가 아니라 `dispatch.text`로 넘기고 `--role engineering --name <ID>-r<N>`과 `exec` 값을 쓴다. 표준 문장:

```
작업 ID <ID>. <명세 경로>를 읽고 그 내용을 모두 수행하고, 명세의 검사를 실행한 뒤 보고하라.
git add·commit·push는 하지 않는다(AGENTS.md 우선). 쓰기는 명세의 허용 경로 안에서만 한다.
```

## 8. 공유 파일과 세션

- 작업 파일은 소유 세션만 고친다. 고칠 때 다시 읽고 → 고치고 → `rev`+1·`updated`·`log`. 공유 기억(PREFERENCES·LESSONS)은 Master가 사용자 확인 뒤 반영한다.
- 쓰기·Git은 실행 PC에서만 한다(E-05). OneDrive 충돌 사본이 보이면 멈추고 보고한다. 자동 병렬화하지 않는다.
- 세션 시작은 `docs/INDEX.md` 1절. 종료 때 자기 작업 파일의 `state`·`next`·`runs`·`log`를 갱신하고, 넘길 일은 새 `draft` 작업, 사용자 결정은 `D-` 작업으로 남긴다.

## 9. 커밋·백업·자동화

커밋은 마일스톤마다 사용자 승인 뒤 Master가 정확한 파일만 stage한다(D-02). 백업은 E-04. Hooks·상시 에이전트·예약 작업은 보류. 축제 날짜·영상 범위·통합 우선순위는 사용자가 정한다(D-01, D-04).

## 10. 모델·강도 정책 v2 — 유일한 원본

다른 문서·메모리에는 이 절을 가리키는 포인터만 둔다. 과거 명세·실행 기록·승인 scope의 모델은 당시 기록이라 고치지 않는다.

| 작업 | 설정 |
|---|---|
| 통계·상태 계산 | 일반 스크립트, AI 없음 |
| 단순 조사 | `gpt-6.2-sol` / `medium` (미실행: 첫 사용 때 확인) |
| 일반 구현·테스트 | `gpt-6.2-sol` / `high` (실행 확인) |
| 게임 핵심 개발 | `gpt-6.2-astra` / `high` (미실행: 첫 사용 때 확인) |
| 미니게임 UX·영상·복잡한 구현, 종합 진단·아키텍처·통합 | `gpt-6.2-astra` / `xhigh` (실행 확인) |
| `max` | 승인 없이 사용(사용자 2026-11-21). 어려운 작업에 쓰고 `costFlags`에 `max-effort` 기록 |
| `ultra`·Fast | 작업별 승인, `costFlags`에 기록. Ultrafast는 목록에 없음 |
| 대체 | `gpt-6.1-sol`, `gpt-6-astra` (CLI 0.170.0에서는 미실행) |
| Claude 총괄·검수 / 핵심 판단 | Opus 5.5 `high` / `xhigh`(앱에서 사용자가 선택) |

- CLI: `%APPDATA%\npm\codex.cmd` 0.170.0 유지(되돌리기 `npm install -g @openai/codex@0.164.0`). 확인 기록: E-08a·E-08b(low), E-07a(sol/high), E-07b(astra/xhigh).
- 작업 파일 `exec`에 모델·강도를 반드시 적는다(C04). DispatchDock 기본값(`%APPDATA%\codex-dispatch\config.json`)은 빠뜨렸을 때의 안전망일 뿐 명시를 대신하지 않는다. DispatchDock은 값을 검증 없이 넘기고, 기본값도 비면 Codex 개인 전역 설정(사용자 설정이라 값이 바뀔 수 있다)이 쓰인다. Codex 개인 전역 설정은 바꾸지 않는다. C04가 비용 플래그로 자동 인식하는 것은 `max`·`danger-full-access`뿐이고 `ultra`·Fast는 scope 비교로 잡힌다.
