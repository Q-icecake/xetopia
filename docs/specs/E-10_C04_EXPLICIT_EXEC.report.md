# E-10 구현·검증 보고서

## 완료 내용과 변경 파일

- `tools/control/lib/checks.mjs:46`의 `checkTask()` C04에서 `implicit-model`과 `implicit-effort`가 작업 파일의 `exec.model`과 `exec.effort`를 직접 검사하도록 바꿨다. 누락, `null`, 빈 문자열, 공백만 있는 문자열은 DispatchDock 기본값이 있어도 각 항목에서 `FAIL`이다.
- `tools/control/cp.test.mjs`에서 A5 fixture와 R10의 두 단언을 수정하고 R11–R13을 추가했다.
- `docs/specs/E-10_C04_EXPLICIT_EXEC.report.md`에 구현과 검사 결과를 기록했다.

## 바꾼 테스트 단언 전체

| 위치 | 이전 | 이후 |
| --- | --- | --- |
| A5 (212–213행) | `exec` 전체 삭제 후 C04 `PASS` | 기존 `PASS` 단언을 유지했다. fixture에 명시된 모델·강도를 남기고 `exec.tier`와 `exec.sandbox`만 삭제해 기본값 비교를 계속 검증한다. |
| R10 (435–437행, 명세의 기존 434행) | `exec` 누락, 두 기본값 존재 → C04 `PASS` | C04 `FAIL`, 사유는 `implicit-model`, `implicit-effort` 두 개로 정확히 일치 |
| R10 (439–441행, 명세의 기존 436행) | `exec.model`은 빈 문자열, `exec.effort`는 공백, 두 기본값 존재 → C04 `PASS` | C04 `FAIL`, 사유는 `implicit-model`, `implicit-effort` 두 개로 정확히 일치 |

R10의 나머지 단언과 다른 기존 테스트의 단언은 보존했다.

## 새 테스트

- R11 (449행)은 명시된 강도와 DispatchDock 기본값이 있는 상태에서 작업 모델의 누락, `null`, 빈 문자열, 공백을 각각 검사한다. 유일한 C04 실패 사유는 `implicit-model`이다.
- R12 (459행)는 명시된 모델·강도가 둘 다 기본값과 달라도 승인 범위와 일치하면 C04가 `PASS`이고 사유가 `ok`임을 확인한다.
- R13 (468행)은 승인 범위와 일치하는 기본 `tier`·`sandbox`를 사용하고 `danger-full-access` 비용 플래그가 빠졌을 때 해당 플래그만 실패하는지 확인한다. 승인 범위에 플래그를 추가하면 C04는 `PASS`다.

## 테스트 결과

`node --test tools/control/cp.test.mjs`를 Node.js `v26.12.1`에서 실행했다. 종료 코드는 `0`이다. 기존 42개와 신규 3개가 모두 통과했다. 테스트는 기존 임시 fixture에서 실행했고 결과 요약은 표준 출력에서 가져왔다.

```text
ℹ tests 45
ℹ pass 45
ℹ fail 0
ℹ skipped 0
```

## B. ACL 복구 파일 실제 읽기

Node.js `fs.readFileSync()`로 `docs/specs/E-01_ACL_TARGETS.json`의 `targets[].path` 112개를 각각 끝까지 읽었다. **성공 112개, 실패 0개**, 합계 497,594,485바이트다. 실패 경로와 오류 코드는 없다.

`../XETOPIA_가이드_원본/XETOPIA_GUIDE_CODEX_WORKSPACE`를 기준으로 `../../수과탐게임/docs/control/README.md`를 해석했다. 메인 저장소의 `docs/control/README.md`가 열렸고 첫 줄과 10절 제목은 다음과 같다.

```text
# XETOPIA Control Plane — 운영 규칙
## 10. 모델·강도 정책 v2 — 유일한 원본
```

가이드 저장소의 `docs/roles/design.md` 13행 원문이다.

```text
2. 객관 검수 가능한 실행 작업은 `docs/specs/NNN-*.md`로 쓰고 `--role engineering`으로 파견한다. 모델·강도는 게임 저장소 `../../수과탐게임/docs/control/README.md` §10(유일한 원본)을 따르고 작업마다 명시한다. 신규 실행 전달은 Master 세션이 맡는다(같은 README §7). (2026-11-12 당시 기록: gpt-6-astra, high/xhigh/max)
```

## 변경하지 않은 것과 원본 보존

- `actualExec`, 모델·강도·tier·sandbox 승인 범위 비교, 비용 플래그 계산, C04의 기타 검사, C01–C03·C05–C13의 코드와 출력 형식을 보존했다. `checks.mjs`의 해당 한 줄만 되돌린 내용이 작업 전 SHA-256과 일치함을 확인했다.
- ACL 대상 전체와 운영·승인 문서, 기존 `tools/control/test-results.txt` 등을 포함한 메인 저장소 파일 123개의 SHA-256이 작업 전후 일치했다. 가이드 `docs/roles/design.md`의 SHA-256도 일치했다.
- 쓰기는 명세의 세 경로로 제한했다. DispatchDock·Codex 설정, ACL, 게임, 영상, 실제 운영 검사 산출물은 수정하지 않았다. Codex 전역 설정 파일은 읽지 않았다. Git 명령, 설치, 네트워크 연결이나 인증 작업은 실행하지 않았다. stage·commit·push 없음.

## 확인하지 못한 것과 자체 판단

- `.git/HEAD`가 가리키는 브랜치 ref는 샌드박스에서 읽기 권한이 거부됐다. 기준 커밋 `712214efacfa90ed6d9087a73fc39467920691ad`, 체크포인트 지정 없음, 명세·승인 범위·전달 문장 해시를 레지스트리에서 확인했다. 실행 전 기록 `docs/control/out/check-E-10.json`의 C04·C05는 `PASS`였고, 현재 실행 기록은 E-10-r1과 일치했다. 실제 HEAD의 근거는 이 실행 전 검사 기록이다.
- 명세에 따라 실제 환경에서 `cp.mjs check`를 실행하지 않았다. 사용자 계정에서의 재검사와 E-09 기본 모델 적용 후 E-02의 `implicit-model` 확인은 Master 검수 단계에 남아 있다.
- 명세 이탈 및 `TODO(design)` 없음. 지정한 검사에서는 새로운 실패가 없었다.
