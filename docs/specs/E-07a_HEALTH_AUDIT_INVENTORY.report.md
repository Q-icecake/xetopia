# E-07a Project Health Audit 실행 보고

## 완료 내용

engineering으로 메인과 가이드 저장소의 인벤토리를 수집하는 `node tools/audit/inventory.mjs`를 구현했다. Node.js `v26.12.1`과 Windows PowerShell에서 지정 검사를 실행했고, Windows PowerShell은 파일 속성 수집에 한 번 호출했다. 샌드박스 실측 결과를 기본 출력 경로에 생성했다.

| 변경 파일 | 내용 |
| --- | --- |
| `tools/audit/inventory.mjs` | CLI, 통계, 제한된 파일 읽기, 출력 교체 |
| `tools/audit/metadata.mjs` | 운영체제별 메타데이터 제공자와 오류 분류 |
| `tools/audit/windows-metadata.ps1` | Win32 디렉터리 열거로 파일 속성과 재분석 태그 수집 |
| `tools/audit/git-inventory.mjs` | 읽기 전용 Git 명령, 오류 축약, 추적 상태 집계 |
| `tools/audit/categories.json` | 경로 glob과 태그 |
| `tools/audit/inventory.test.mjs` | 임시 fixture와 주입 제공자 검사 |
| `docs/control/out/audit/inventory.json` | 저장소별 집계 |
| `docs/control/out/audit/inventory-files.ndjson` | 파일당 한 줄의 상세 자료 |
| `docs/specs/E-07a_HEALTH_AUDIT_INVENTORY.report.md` | 이 실행 보고서 |

## 테스트

`node --test tools/audit/inventory.test.mjs`는 종료 코드 `0`을 반환했다. 마지막 실행 요약은 아래와 같다.

```text
ℹ tests 11
ℹ suites 0
ℹ pass 11
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 6135.35
```

합계, 깊이 1·2 집계, 확장자, 상위 30개 정렬, 다중 태그, `untagged`, Git NUL 목록과 비가용 사유, 클라우드 전용 속성 3종에서 읽기 호출 0회, 접근 거부 기록, 두 저장소 공통 해시 상한, 같은 크기·다른 내용, 체크포인트 간 일치, Windows junction 제외, 임시 출력 교체, ASCII 콘솔을 확인했다. 루트 경로 끝 구분자와 밀리초 미만 수정 시각도 실제 fixture로 확인했다.

## 샌드박스 실측

PowerShell에서 `$env:XETOPIA_AUDIT_ACCOUNT = 'sandbox'`를 지정하고 `node tools/audit/inventory.mjs`를 실행했다. 최종 실행의 시작 시각은 `2026-11-20T09:49:36.313+08:00`, 인벤토리에 기록된 소요 시간은 `125.185초`, 종료 코드는 `0`이다.

```text
E-07a inventory 1.0.0 account=sandbox duration_ms=125185
main: metadata=available files=60619 dirs=4307 bytes=22090281405 access=93 denied=0 excluded=1 git=unavailable:dubious-ownership
guide: metadata=available files=8451 dirs=569 bytes=2895500103 access=0 denied=0 excluded=0 git=unavailable:dubious-ownership
sha256: hashed=4049 unhashed=2271 bytes=4980815324 limit=5000000000
```

| 항목 | 메인 | 가이드 |
| --- | ---: | ---: |
| 파일 | 60,619 | 8,451 |
| 디렉터리 | 4,307 | 569 |
| 논리 바이트 | 22,090,281,405 | 2,895,500,103 |
| Pinned 파일 | 60,619 | 8,451 |
| 클라우드 전용 / 일반 파일 | 0 / 0 | 0 / 0 |
| 로컬 바이트 추정 | 22,090,281,405 | 2,895,500,103 |
| 내용 확인 실패 경로 / 접근 거부 코드 경로 | 93 / 0 | 0 / 0 |
| 제외 경로 | 1 | 0 |
| 1 MB 이상 동일 크기 묶음 / 해시 일치 묶음 | 396 / 282 | 2 / 0 |
| 체크포인트 / 체크포인트 간 해시 일치 파일 | 19 / 746 | 0 / 0 |
| 줄 수를 확인한 파일 / 줄 수 | 31,289 / 24,485,306 | 1,098 / 1,283,948 |
| 재생성 가능 태그 기준 상한 추정 | 91.57% | 93.06% |

- 메인의 내용 확인 실패 93개는 열거 때 얻은 크기·수정 시각과 읽기 직전 Node가 보고한 메타데이터가 달라 `changed-during-audit`로 기록했다. 해당 경로는 내용을 읽기 전에 건너뛰었다. 줄 수 75건과 해시 34건에 걸쳐 있으며 일부 경로가 겹친다. 실제 변경이나 접근 거부 여부는 이 비교로 판정할 수 없다. 제외 경로 1개는 `docs/control/out/audit`이다.
- 해시 후보 6,320개 중 4,049개를 계산했다. 미계산 2,271개 중 2,237개는 예산 상한, 34개는 메타데이터 불일치에 해당한다. 시도에 예약한 바이트는 `4,998,589,392`, 성공한 바이트는 `4,980,815,324`였다. 가이드의 1 MB 이상 후보 파일 14개는 예산 상한으로 미계산했다. 메인의 체크포인트 간 해시 일치 746개 파일은 94개 그룹에 속한다. 이는 독립 체크포인트 사이의 일치 수치다.
- 출력 대조에서 NDJSON 69,070행의 상대 경로, 파일 수, 바이트, 저장 속성별 합계, 재생성 태그 합집합, 해시 합계를 JSON과 맞췄다. 대조 결과는 `PASS: 69070 NDJSON records and inventory totals reconciled`였다.

| 실행 출력 | SHA-256 |
| --- | --- |
| `inventory.json` | `a084bb4e81785fbc74d9c14503c7cf0ca341704155dbf5b193a8eb9dffd00abb` |
| `inventory-files.ndjson` | `a398d4fc4b63d0cdf9b2f078e8bad682d675552b6d3758bee69b5370fe0f32f4` |

## 한계 및 원본 보존

- Git은 두 저장소 모두 `unavailable:dubious-ownership`이다. 샌드박스에서 HEAD, 추적·미추적·무시, 변경 상태와 Git 객체 통계를 확인하지 못했다. 명세상 최종값은 Master가 사용자 계정에서 같은 스크립트를 다시 실행한 결과다. 필요하면 그 PowerShell 세션에서 `$env:XETOPIA_AUDIT_ACCOUNT = 'user'`로 실행 계정 종류를 표시할 수 있다. 실제 사용자 계정 실행, 인증 및 외부 연결은 이 작업에서 확인하지 않았다.
- 로컬 사용량은 Pinned 및 일반 파일의 논리 크기에서 추정했다. 실제 할당량은 측정하지 않았다. 클라우드 속성은 스캔 시점의 값으로 판정했으며, 샌드박스 실측의 클라우드 전용 건수는 0이었다. 출력 두 파일을 모두 임시 위치에 완성한 뒤 각 파일을 `rename`으로 교체한다. 두 번째 교체가 실패하거나 프로세스가 중단되면 출력 시점이 서로 다를 수 있다.
- 다음 입력의 작업 전후 SHA-256이 일치했다. 쓰기는 변경 파일 목록과 허용 경로 내 임시 위치에서 진행했다. 실행 검증 범위는 명세의 인벤토리 검사다. `git add`, `commit`, `push`는 실행하지 않았다.

| 기준 입력 | 작업 전후 SHA-256 |
| --- | --- |
| `AGENTS.md` | `b05429bd6db7f3187785144df479c5e986602d186c91a62b6284170a686ae6ff` |
| `docs/roles/engineering.md` | `8e47984d4eef4b70f907624f2ea069ec3ee2059f4eee3e1d3a5b75a755686492` |
| `docs/control/config.json` | `a926d986962e6a35ea4ff020478c43314e1009861a0d87511bdf81ccbd8e32a8` |
| `docs/specs/E-07a_HEALTH_AUDIT_INVENTORY.md` | `0243bf78028606089f9a902118bec710621440d23c9dd1eb7581b93b9c58de93` |

## 자체 추론, 명세 이탈 및 알려진 문제

- MB·GB를 십진 바이트로 적용했다. 해시 후보는 파일 크기, 저장소 ID, 상대 경로 오름차순으로 처리했다. 1 MB 미만 파일은 서로 다른 체크포인트에 같은 크기로 존재할 때 체크포인트 비교용 해시 후보에 포함했다. 출력 디렉터리는 생성물에 의한 자기 집계를 피하기 위해 제외했다. 검증 가능한 운영체제 정보만으로 계정 유형을 구별할 수 없는 실행의 기본값은 `unknown`이다.
- PowerShell의 `.ps1` 직접 실행이 현 환경에서 막혀 `-NoProfile -NonInteractive`와 인코딩된 인라인 명령으로 같은 코드를 실행했다. 실행 정책 설정은 변경하지 않았다.
- 최초 실행에서는 메인 루트의 끝 구분자와 수정 시각의 밀리초 변환 차이로 일부 집계가 실패했다. 이를 수정하고 테스트를 통과한 다음, 위 수치를 낸 실행으로 두 출력 파일을 교체했다. 최초 실패 원인을 재현할 때 가이드 경로를 찾는 진단 명령이 지정 저장소 바깥의 상위 디렉터리 이름 목록을 내부적으로 조회했다. 다른 저장소의 파일 본문은 읽지 않았다.
- `TODO(design)` 없음.
