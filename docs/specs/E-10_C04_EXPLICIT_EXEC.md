# E-10 C04 명시 검사 보완 + ACL 복구 파일 실제 읽기 확인

- 역할: engineering (Codex). 명세·검수: Master Claude.
- 저장소: 메인. 기준 커밋 `712214e`.
- 모델: `gpt-6.2-sol` / `high`(정책 §10 “일반 구현·테스트”).
- 목적은 두 가지다.
  - A: 작업마다 모델·강도를 명시하라는 규칙(`AGENTS.md` §1, `docs/control/README.md` §10)을 `cp.mjs` C04가 실제로 검사하게 한다.
  - B: E-01에서 권한을 고친 파일을 Codex 샌드박스가 실제로 읽을 수 있는지 확인한다.

## 배경

- 지금 `tools/control/lib/checks.mjs` 31행의 `actualExec`는 작업 파일 `exec`가 비면 DispatchDock 기본값(`%APPDATA%\codex-dispatch\config.json`)으로 채운다. 46행의 `implicit-model`·`implicit-effort` 검사도 이 값을 쓴다.
- 그 결과 DispatchDock 기본 강도가 `high`인 지금은 `implicit-effort`가 잡히지 않는다. 기본 모델까지 넣으면 `implicit-model`도 잡히지 않는다.
- 이것은 E-03 명세 10.2절(“exec와 DispatchDock 둘 다 비면 FAIL”)대로 구현된 것이다. 이번에 사용자가 규칙을 “작업마다 명시, 기본값은 안전망일 뿐”으로 정했으므로 10.2절을 아래 A로 대체한다.

## A. C04 변경 (`tools/control/lib/checks.mjs`)

1. `implicit-model`·`implicit-effort`는 **작업 파일의 `exec.model`·`exec.effort`만** 본다. 값이 없거나, `null`이거나, 공백뿐인 문자열이면 FAIL이다. DispatchDock 기본값이 있어도 FAIL이다.
2. 승인 범위 비교(`scope-mismatch:model|effort|tier|sandbox`)와 비용 플래그 계산은 지금처럼 실제 적용값(`exec` 값, 없으면 DispatchDock 기본값)으로 한다. 이 부분은 바꾸지 않는다.
3. 다른 검사 항목(C01~C13)의 판정·이유 문자열·출력 형식은 바꾸지 않는다. Codex 전역 설정 파일은 계속 읽지 않는다.

## A의 테스트 (`tools/control/cp.test.mjs`)

- 기존 테스트 42개는 모두 남기고 다시 실행한다. 다만 R10의 두 단언은 옛 규칙을 적은 것이므로 **새 규칙에 맞게 더 엄격하게** 바꾼다.
  - 434행: exec 없음 + 기본값 있음 → PASS를 **`implicit-model`·`implicit-effort` FAIL**로 바꾼다.
  - 436행: exec 빈 문자열 + 기본값 있음 → PASS를 **FAIL**로 바꾼다.
- R10의 나머지 단언과 다른 테스트는 약하게 만들지 않는다. 다른 테스트가 “exec 없이 PASS”에 기대고 있으면, 단언을 고치지 말고 그 테스트의 fixture에 `exec`를 명시한다. 바꾼 곳은 전부 보고서에 적는다.
- 새 테스트 3개(R11~R13)를 더한다.
  - R11: `exec.model`만 비고 기본값이 있으면 `implicit-model`만 FAIL이고, `implicit-effort`는 없다.
  - R12: `exec`에 모델·강도가 다 있고 기본값과 달라도 implicit FAIL이 없으며, 승인 범위 비교는 `exec` 값으로 한다(scope와 같으면 C04 PASS).
  - R13: `exec`에 모델·강도는 있고 `tier`·`sandbox`가 없으면 기본값으로 비교한다. 기본 sandbox가 `danger-full-access`이면 비용 플래그로 잡힌다.
- 실행: `node --test tools/control/cp.test.mjs`. 결과 요약(tests/pass/fail)을 보고서에 붙인다. **파일로 따로 저장하지 않는다**(`tools/control/test-results.txt`는 그대로 둔다).

## B. ACL 복구 파일 실제 읽기 (읽기만, 파일을 만들지 않는다)

1. `docs/specs/E-01_ACL_TARGETS.json`의 `targets[].path` 112개를 하나씩 읽는다. 내용 전체를 읽어 바이트 수만 센다(예: `node -e`로 `fs.readFileSync`). 성공 개수, 실패 개수, 실패한 경로와 오류 코드를 보고한다.
2. 가이드 저장소 폴더 `../XETOPIA_가이드_원본/XETOPIA_GUIDE_CODEX_WORKSPACE`를 기준으로 상대 경로 `../../수과탐게임/docs/control/README.md`를 해석해 읽는다. 첫 줄과 `## 10.` 제목 줄을 보고한다.
3. 가이드 저장소 `docs/roles/design.md` 13행을 그대로 보고한다.
4. 출력은 표준 출력과 보고서에만 남긴다.

## 허용·금지

- 쓰기 허용: `tools/control/lib/checks.mjs`, `tools/control/cp.test.mjs`, `docs/specs/E-10_C04_EXPLICIT_EXEC.report.md`.
- 읽기: 메인 저장소 전체, 가이드 저장소.
- 금지:
  - 그 밖의 파일 쓰기·삭제·이동. 특히 `docs/control/**`, `tools/env/**`, `docs/specs/E-01_ACL_TARGETS.json`, `AGENTS.md`, `CLAUDE.md`, `docs/INDEX.md`, `game/**`, `video/**`, 가이드 저장소 전체
  - DispatchDock 설정과 Codex 설정 변경
  - 설치, 네트워크, git 명령(stage·commit·push 포함)
  - 권한 변경
- 실제 환경 `cp.mjs check`는 샌드박스에서 git을 읽지 못하므로 하지 않는다. Master가 사용자 계정에서 다시 확인한다.

## 보고서 (`docs/specs/E-10_C04_EXPLICIT_EXEC.report.md`)

다음 항목을 나눠 적는다.

- 바꾼 코드: 함수와 행
- 바꾼 테스트 단언 전체: 이전 → 이후
- 새 테스트
- 테스트 결과 요약
- B의 결과: 112개 성공·실패, 저장소 사이 경로 읽기, 가이드 13행
- 변경하지 않은 것
- 확인하지 못한 것

<!-- cp:approval-end -->

## 실행 기록 (승인 대상 아님)

- 2026-11-20 작성: Master Claude.
- 검수가 끝나면 E-09에서 승인된 DispatchDock 기본 모델(`gpt-6.2-sol`)을 적용한다. 그다음 사용자 계정에서 `exec`가 빈 작업(E-02)이 `implicit-model`로 FAIL인지 확인한다.
