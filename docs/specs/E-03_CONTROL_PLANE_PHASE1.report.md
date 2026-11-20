# E-03 구현 보고서

작업 ID: E-03 / 실제 기록명: E-03-r1 / 역할: engineering — 구현 책임자

## 완료 내용

Node v26.12.1 내장 모듈만으로 `status`와 `check <ID>`를 구현했다. 작업 레지스트리, 두 저장소 실행 기록, 승인 지문을 읽고 C01~C13을 보고한다. 검사 도구이며 접근 제어가 아니다. 실행을 막거나 승인하지 않고 결과만 보고하며 DispatchDock/Codex를 실행하지 않는다. cp.mjs의 쓰기는 `docs/control/out/`의 생성물로 제한한다.

최종 단위·통합 검사 32개 통과, 실패 0, 건너뜀 0. 실제 환경 명령 3개는 모두 실행됐으며 종료 코드 2(FAIL)다. 환경과 기존 작업이 실행 가능한 상태라는 뜻으로 보고하지 않는다. Master 검수와 실제 사용자 계정 재확인은 남아 있다.

## 변경 파일

모두 E-03 허용 경로의 신규 파일이다. 생성물은 다음 실행 시 바뀔 수 있다. 아래 지문은 보고서 작성 시점이다.

| 경로 | 줄 수 | bytes | SHA-256 |
|---|---:|---:|---|
| docs/control/out/STATUS.md | 69 | 5912 | 0ad2e05482f16108f0d7fd6b3d37c5d0e7bb1ff42bf978bd4432decec949e648 |
| docs/control/out/check-E-03.json | 2646 | 74202 | eb8f31bda93fd5d1eb674ec1fb915226b045f0135b8d2c61ef874b76e5593b2b |
| docs/control/out/check-I-01.json | 19302 | 651661 | 7a02292f83954be47bc6399d16e28e43366614331f79a6d74af512d7f72b6bfb |
| tools/control/cp.mjs | 78 | 4878 | d43269593c1b8eee7b61855da1b72217455902e9f1d6c95f5cf9f8e7bc9affc0 |
| tools/control/cp.test.mjs | 314 | 25763 | 1ea67934db4f540784dd4df654fa9ed9f895d33bf7f658024f7f4cdaecbff5fa |
| tools/control/lib/checks.mjs | 195 | 14234 | 9d0e8cfdff8aae8734bef0d2a80236d6f75f31a6a958abef9f31b8c23d4acb9e |
| tools/control/lib/io.mjs | 150 | 7735 | 78973f5fedae9466a53e5edcfa3879b296588acaf826343e4755496d7ea45ffd |
| tools/control/lib/providers.mjs | 88 | 4737 | 575b83aabd5626e1aabb7911a6945a18681f7d713c0fc28782ddff95adde65b8 |
| tools/control/lib/registry.mjs | 49 | 3706 | f67f5a21f70c289888d01c2116431f5ed824fd80e78cc33ae14d31926ccfc586 |
| tools/control/lib/runs.mjs | 113 | 7894 | 0383209ce10515156e7baff6709c62ac720195c7e897a55ebe5427624e3241e0 |
| tools/control/lib/status.mjs | 36 | 3762 | 01ee8e980b19c53638dcee67f1d56259afe0b7d1bd819a599e45576849afc958 |
| tools/control/live-verification.json | 1964 | 72829 | ac179a13f8df657f2916de50e351450ee7d35b434beea66cfa3cded7efd935b9 |
| tools/control/test-results.txt | 40 | 2889 | aec8efc1d9e8e829ad5f89d8ede9347d262fa18e11c716763ba1b526324b5aa0 |
| tools/control/verify-live.mjs | 38 | 3131 | feebdf360f8465dbe92dd1046a133b7564b2c0bdc3f66c4f2e146bdbb254da7a |
| docs/specs/E-03_CONTROL_PLANE_PHASE1.report.md | 231 | 자체 보고서 | 자체 해시 제외 |

`cp.mjs`는 CLI와 수집·출력을 연결한다. `lib/`는 입출력·제공자·레지스트리·실행 판정·C01~C13·상태판으로 분리했다. `cp.test.mjs`는 임시 루트와 가짜 제공자만 사용한다. `verify-live.mjs`는 실제 명령과 보호 대상 전후 해시를 기록한다. 원문 증거는 [live-verification.json](../../tools/control/live-verification.json), [test-results.txt](../../tools/control/test-results.txt)다.

## 테스트와 한계

실행: `node --test tools/control/cp.test.mjs` → 종료 코드 0. 최종 32/32 통과. 테스트는 os.tmpdir() 아래 가짜 저장소 두 개를 만들고 종료 때 그 임시 루트만 제거한다. 실제 저장소와 APPDATA를 테스트가 읽거나 고치지 않는다.

다음은 최종 테스트 목록과 원문 결과다. T01~T15, A1~A9를 모두 포함하고 보강 B01~B08을 추가했다.

```text
✔ T01 damaged JSON and required fields fail target and appear in status (84.9478ms)
✔ T02 duplicate content ID and malformed filename are detected (63.9285ms)
✔ T03 missing predecessors, mutual cycles and self cycles (72.9108ms)
✔ T04 approval marker excludes history but detects approved spec changes (67.6093ms)
✔ T05 missing runs log and incomplete start stay unknown (50.6564ms)
✔ T06 automatic run suffix warns as unlisted and declared missing run warns (28.4446ms)
✔ T07 live managed process stays running with old log; interrupted is distinct (38.6194ms)
✔ T08 failed end, stale orphaned process, and progress-only failed marker (59.3489ms)
✔ T09 protected writes, active overlap and narrow approved exception (92.7261ms)
✔ T10 Windows separator, case folding, boundary and glob semantics (26.2173ms)
✔ T11 another task running blocks the target globally (27.369ms)
✔ T12 secret in log fails with no value or machine name in output (29.8737ms)
✔ T13 OneDrive numbered and uppercase copies and recall bits (29.1537ms)
✔ T14 original hashes stay identical and all new files are under out (51.3946ms)
✔ T15 status restores owner, state, next, blockers, latest run and closed summary (19.4718ms)
✔ A1 guide-only running process blocks main task (25.7598ms)
✔ A2 resolution requires evidence, current fingerprint, process check and abandonment quote (189.306ms)
✔ A3 recent logs, recycled PID, provider failure and progress after end stay unknown (94.4019ms)
✔ A4 approved repo and current HEAD must match; unavailable Git cannot verify baseline (69.1243ms)
✔ A5 scope detects all execution changes and supports DispatchDock defaults (185.3355ms)
✔ A6 design needs known preferences, keep and a spec heading (81.4762ms)
✔ A7 source header, newer output guard and atomic retry failure preserve old bytes (50.0709ms)
✔ A8 corrupt referring record and zero exit without report never become executed (55.3079ms)
✔ A9 console is ASCII including Korean paths and errors; help states inspection limit (26.1458ms)
✔ B01 unavailable providers, missing ACL, lock, staged and dirty writes (42.7447ms)
✔ B02 invalid UTF-8 fails, BOM warns, unrelated registry errors warn target (43.7851ms)
✔ B03 all required secret kinds and multiline key payload are redacted (0.1851ms)
✔ B04 unreadable progress stays unknown and resolution fingerprint is unverified (10.3488ms)
✔ B05 target run logs over 1MB are scanned; source write text retains size cap (32.7719ms)
✔ B06 atomic retry stops if a newer writer wins; status is also guarded (34.1767ms)
✔ B07 exit codes, process-only report-free status, and 8KB status cap (198.6518ms)
✔ B08 malformed ID and null run entries are registry errors without crashing status (49.1429ms)
ℹ tests 32
ℹ suites 0
ℹ pass 32
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 2038.7593
```

개발 중 B07이 한 번 실패했다. 원문 핵심:

```text
AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:
1 !== 0
```

원인: 아직 없는 신규 write glob 디렉터리를 unavailable로 취급해 정상 fixture가 WARN이 됐다. ENOENT는 빈 glob으로, 접근 실패는 unavailable로 구분했다. 수정 후 전체 검사를 통과했다. 추가로 잘못된 ID 타입·null runs에서도 상태판이 죽지 않도록 검증했다.

원자적 교체 오류와 더 새 작성자 경쟁은 주입 실험이다. 실제 OneDrive 잠금 충돌을 재현했다는 뜻은 아니다. 실제 서버·브라우저·전체 게임 회귀는 이 환경 도구 작업에서 실행하지 않았다.

## 실제 환경 실행 결과 (mock 아님)

최종 실행 구간: 2026-11-19T23:46:35.473Z ~ 2026-11-19T23:46:52.256Z. 다음 stdout·종료 코드·시간은 실제 샌드박스 명령의 결과다. stderr는 세 명령 모두 빈 문자열이었다.

`node tools/control/cp.mjs status`

exit=2, elapsed=545ms

```text
FAIL docs/control/out/STATUS.md
```

`node tools/control/cp.mjs check E-03`

exit=2, elapsed=1920ms

```text
C01 WARN items=1
C02 PASS items=1
C03 PASS items=1
C04 FAIL items=1
C05 FAIL items=19
C06 PASS items=1
C07 WARN items=1
C08 WARN items=189
C09 PASS items=1
C10 PASS items=1
C11 PASS items=1
C12 WARN items=1
C13 PASS items=1
FAIL docs/control/out/check-E-03.json
```

`node tools/control/cp.mjs check I-01`

exit=2, elapsed=13805ms

```text
C01 WARN items=1
C02 PASS items=1
C03 FAIL items=1
C04 FAIL items=3
C05 FAIL items=19
C06 FAIL items=3
C07 WARN items=1
C08 PASS items=1660
C09 PASS items=1
C10 PASS items=1
C11 WARN items=2
C12 FAIL items=2
C13 WARN items=2
FAIL docs/control/out/check-I-01.json
```

항목별 이유:

| 작업 | 항목 | 판정 | 이유 (건수) |
|---|---|---|---|
| E-03 | C01 | WARN | unset (1) |
| E-03 | C02 | PASS | ok (1) |
| E-03 | C03 | PASS | ok (1) |
| E-03 | C04 | FAIL | baseline-unverified (1) |
| E-03 | C05 | FAIL | progress-unavailable (4), progress-after-end (14), process-unavailable (1) |
| E-03 | C06 | PASS | ok (1) |
| E-03 | C07 | WARN | git-unavailable (1) |
| E-03 | C08 | WARN | sandbox-entry (185), acl-unverified (4) |
| E-03 | C09 | PASS | ok (1) |
| E-03 | C10 | PASS | ok (1) |
| E-03 | C11 | PASS | ok (1) |
| E-03 | C12 | WARN | dispatch-name-exists (1) |
| E-03 | C13 | PASS | ok (1) |
| I-01 | C01 | WARN | unset (1) |
| I-01 | C02 | PASS | ok (1) |
| I-01 | C03 | FAIL | after-not-complete (1) |
| I-01 | C04 | FAIL | missing-approval-quote (1), approval-not-verified (1), missing-scope (1) |
| I-01 | C05 | FAIL | progress-unavailable (4), progress-after-end (14), process-unavailable (1) |
| I-01 | C06 | FAIL | protected-path (3) |
| I-01 | C07 | WARN | git-unavailable (1) |
| I-01 | C08 | PASS | sandbox-entry (1660) |
| I-01 | C09 | PASS | ok (1) |
| I-01 | C10 | PASS | ok (1) |
| I-01 | C11 | WARN | scan-unavailable (2) |
| I-01 | C12 | FAIL | dispatch-text-missing (1), dispatch-name-format (1) |
| I-01 | C13 | WARN | design-keep-missing (1), keep-heading-missing (1) |

- C01: 현재 프로세스 환경에서 실행 PC 표식이 없어 unset이다. 값을 출력하거나 설정하지 않았다.
- Git: 최초 읽기 명령에서 dubious ownership이 발생했다. 실제 제공자는 Git stderr 원문을 출력하지 않고 unavailable로 보고한다. HEAD를 확인하지 못했으므로 E-03 C04는 baseline-unverified다. 전역/명령별 safe.directory 우회는 하지 않았다.
- 프로세스 제공자는 이 샌드박스에서 unavailable이다. 현재 E-03-r1을 종료로 추측하지 않고 UNKNOWN(process-unavailable)로 남겼다. ACL·파일 속성 제공자는 별도로 동작했다.
- 막는 실행은 17건이다. 읽기 불가인 과거 진행 로그 2건, end 이후 로그 mtime 14건, 현재 E-03 1건이다. 해결 기록 2개는 현재 지문을 읽을 수 없어 fingerprint-unverified이며 자동 해제하지 않았다.
- end 이후 mtime 14건의 차이는 모두 1ms였다. 명세에는 허용 오차가 없으므로 UNKNOWN을 유지했다. 정상 wrapper의 마지막 기록 순서 때문일 가능성은 추론이며 확인하지 않았다.
- E-03 ACL은 CodexSandbox 항목 185개 확인, 4개 미확인이다. I-01은 1660개에서 항목을 확인했다. ACL 항목의 존재는 실제 유효 읽기 권한 증명이 아니다.
- I-01은 E-01 미완료, 승인 원문·scope 미검증, 보호 경로 충돌, dispatch 미정, 디자인 keep/제목 미비를 그대로 보고했다. C11의 텍스트 읽기 불가 경고는 2건이다. 레지스트리나 게임 파일을 고쳐 통과시키지 않았다.
- 실제 검사에서 비밀값 발견 항목은 0이다. 읽기 불가 범위에도 비밀값이 없다는 뜻은 아니다.

## 원본 보존

최종 실행 전후 목록은 191개다. 본문 SHA-256을 읽은 187개 모두 동일했고, 추가/삭제/해시 변경은 0개다. `docs/control/` 아래 out을 제외한 20개 모두 동일하다. 두 저장소 `.codex-runs/`의 읽을 수 있는 167개도 동일하다. 전후 모두 읽지 못한 다음 4개는 해시 보존을 주장하지 않는다.

- `.codex-runs/t13-guide-integration-r2.events.jsonl`
- `.codex-runs/t13-guide-integration-r2.log`
- `.codex-runs/t13-guide-integration-r2.progress.log`
- `.codex-runs/t14-quiz-map-theme-r2.progress.log`

초기 실제 실행에서는 자동 전달 wrapper가 현재 E-03-r1의 events.jsonl·log·progress.log 3개를 기록해 차이가 났다. cp.mjs의 쓰기와 구분했다. 최종 비교 구간에서는 이 파일들도 동일했다. 보고 이후 wrapper가 활성 실행 기록을 추가할 수 있다.

E-03 명세 승인 부분 SHA-256: `7210ec4f05ea25579a81c4be9122842fb756db0a5fbe5a574ad602248b2388f2` (등록 값과 일치: true). scope 정렬 JSON 해시 일치: true. 명세의 기준 커밋은 `712214efacfa90ed6d9087a73fc39467920691ad`이며 현재 HEAD 확인은 실패했다.

게임·영상·승인 이야기 JSON/TXT·package/lock·설정·레지스트리·권한은 쓰지 않았다. 게임 원본 전체에 대한 별도 해시 검증은 이 범위에서 하지 않았다. 생성물 밖 쓰기 금지는 코드 경계와 T14로 검사했다.

## 설계상 판단 / 자체 추론

- 콘솔 ASCII 요구 때문에 --help의 검사 도구/접근 제어 문장은 영어로, JSON limits는 한국어로 넣었다. 최종 세 명령 stdout은 모두 ASCII다.
- status에도 종료 코드 0/1/2/3 매핑을 적용했다. SKIP-NEWER는 기존 결과를 보존하고 현재 계산 판정의 종료 코드를 유지한다.
- 승인 명세 해시는 BOM 제거·CRLF→LF 후 표시 줄 앞부분을 계산한다. scope는 키 정렬 JSON, 배열 순서 유지로 해시한다. 집합 경로 비교는 대소문자·구분자를 정규화한다.
- 프로세스 생성 시각은 started+120초 상한으로 판정한다. 유효한 살아 있는 프로세스와 완료 기록이 충돌하거나 같은 저장소·기록명이 서로 다른 ID에 겹치면 UNKNOWN이다.
- 명세 경로는 메인 레지스트리 루트 기준, paths는 작업 repo 기준이다. %NAME%은 대소문자를 무시해 확장한다. glob은 *, **, ?만 지원하고 교집합은 고정 디렉터리 접두어로 보수적으로 판정한다.
- 범위 파일은 최대 5000개다. 링크를 따라가지 않으며 out/ 경로가 junction/symlink로 다른 곳을 가리키면 쓰기를 거부한다. 교체 직전과 재시도 때 더 새 생성물을 확인하지만 운영상 동시 작성 잠금은 아니다.
- PowerShell은 -NoProfile -NonInteractive, UTF-8 JSON을 사용한다. ACL/속성의 파일 목록은 base64 JSON을 stdin으로 전달해 Windows 인자 길이와 반복 시작 비용을 피한다. 데이터는 PowerShell 코드로 평가하지 않는다. 원문 예외·프로세스 command line을 출력하지 않는다.
- STATUS는 4KB 목표·8KB 상한 중 상한을 강제한다. 실제 최종 크기는 5912bytes다. 현재 레지스트리에서는 모든 활성 작업 행을 유지하고 긴 목록/일부 문구를 줄였다. 출처 목록이 길면 (+N more)와 전체 목록 SHA-256을 표시하며 check JSON에는 전체 관찰 출처를 담는다.
- 비밀값은 파일·줄·종류만 보고하고 파생 출력 문자열도 가린다. 명시 입력·대상 실행 로그에는 1MB 상한을 적용하지 않으며 write 범위의 추가 텍스트 파일에만 적용한다. PC 이름과 비밀값 원문은 생성물과 콘솔에 쓰지 않는다.
- 초기 PowerShell 기본 파일 읽기 출력이 깨져 UTF-8로 다시 읽었다. 보고서 초안도 PowerShell→Node 파이프의 ASCII 변환으로 한글이 물음표가 돼 최종 보고서는 .NET UTF-8 파일 쓰기로 다시 작성하고 내용을 확인했다. 원본 파일의 인코딩은 바꾸지 않았다.

## TODO(design)

새 미술·스토리·사용성 판단은 하지 않았다. 기존 I-01의 prefs/keep·승인·우선순위는 Master와 소유 세션의 후속 검수 대상이다. E-03 작업 파일의 state·runs·log는 쓰기 금지 대상이므로 갱신하지 않았다. 검수 후 소유자가 갱신한다.

## 명세 이탈 / 알려진 문제 / 확인하지 못한 범위

허용 경로 이탈 쓰기·설치·로그인·외부 전송·실제 dispatch·게임 변경은 하지 않았다. 명세가 요구하는 os.tmpdir() fixture는 테스트 동안만 썼다. 실제 환경 판정 FAIL과 원본 4개 미확인은 남아 있다.

다른 PC·다른 폴더 실행, OneDrive 진행률, 실제 사용자 계정의 Git/프로세스/접근 권한, 실제 동시 작성 경쟁은 확인하지 못했다. 인증·연결 상태는 변경하지 않았고 새 로그인을 확인하지 않았다. 검사 도구는 실행을 막거나 승인하지 않는다.

14개의 1ms end/mtime 순서 차이와 읽기 불가 로그의 해결 지문은 Master 재검수 대상이다. 자동 해결·로그 수정·임의 허용 오차를 도입하지 않았다. 실제 환경 실패를 숨기거나 정상 실행 가능 판정으로 바꾸지 않았다.

## commit 여부

git add·commit·push를 실행하지 않았다. Git 인덱스를 조작하지 않았다. Phase 2나 후속 게임 작업으로 진입하지 않았다.

## r2

작업: E-03 재작업 r2 / 역할: engineering — 구현 책임자 / 범위: 명세 §10만 구현, §7·§10.3 테스트와 §8 실제 환경 재실행. 기존 r1 본문은 바꾸지 않고 이 절만 추가했다. 기준 커밋은 명세의 `712214efacfa90ed6d9087a73fc39467920691ad`이며 현재 샌드박스에서 HEAD 검증은 불가하다.

### 완료 내용

- 도구 버전 `1.1.0`. end가 있는 실행은 같은 ID의 단일 end·정수 exit·마지막 진행 로그 종료 표시와 exit 일치·0일 때 보고서·허용 오차·연결된 프로세스를 함께 검사한다. 시간만으로 정상 종료 처리하지 않는다.
- `endGraceSeconds`는 유한한 0 이상 숫자만 사용하고, 누락·null·문자열·음수는 120초로 처리한다. 경계값은 포함한다. 허용 범위 초과는 `UNKNOWN(progress-after-end)`, 종료 표시 불일치/누락은 `UNKNOWN(progress-end-mismatch)`, 0 종료 보고서 누락은 명세 표현 `UNKNOWN(report-missing)`이다.
- 연결된 start pid 또는 spawned codexPid에 이름·생성 시각 조건이 맞는 프로세스가 살아 있으면 `UNKNOWN(pid-alive-after-end)`. 다른 PID나 재사용된 PID만으로 정상 end를 뒤집지 않는다. 프로세스 제공자 불가는 종료 근거를 유지하되 `processUnchecked: true`로 기록한다. check JSON의 `runs.processUnchecked`에 해당 실행을 모두 싣고 STATUS에도 수와 일부 이름을 표시한다.
- 여러 end, 유효하지 않은 end 시각/exit, 다른 ID의 같은 기록명은 계속 UNKNOWN이다. 끝나지 않은 실행·다른 PC의 progress-only·interrupted·손상 기록·두 저장소 직렬 검사와 근거 기반 해결 규칙은 유지했다.
- C04는 작업 exec와 DispatchDock 기본값 모두에서 model/effort를 정할 수 없으면 각각 `implicit-model` / `implicit-effort` FAIL이다. 빈 문자열/공백도 미지정으로 취급하며 DispatchDock에 명시된 기본값이 있으면 비교에 사용한다. 승인 불필요 작업도 이 검사를 생략하지 않는다. Codex 전역 설정은 읽지 않았다.

### 변경 파일과 산출물

| 경로 | r2 변경 | 줄 수 / bytes | SHA-256 |
|---|---|---|---|
| tools/control/lib/runs.mjs | 다중 근거 종료 판정 | 115 / 8428 | 9d4fd7493281f72b691453da7e4793d10df277dacd74f1834087d131750fc214 |
| tools/control/lib/checks.mjs | 암묵 model/effort 실패, 미확인 프로세스 목록 | 197 / 14544 | 55d50c05816836fb0905420b83ec3949b435a3f776d00eef97d9e132c086251b |
| tools/control/lib/status.mjs | processUnchecked 표시 | 38 / 4081 | b1a84435b2fb67d27430d49d44bdb13c1a224e3081172d001046e15092c25016 |
| tools/control/lib/io.mjs | 버전 1.1.0 | 150 / 7735 | 5b6798869c0d5ff3657698291375abb7596f76f05b0bccb283c0662eb4350760 |
| tools/control/cp.test.mjs | 기존 32개 유지·fixture 보완, R01~R10 추가 | 442 / 33599 | ee4a6af1e0813474aa7c2da05ccf652bb16d2116913c138e12299e7c3439d58f |
| tools/control/verify-r2.mjs | r1 관찰 보존, 실제 3개 명령·해시·분포 수집 | 66 / 5030 | a97742a03a4471bc4ebc8f39c8ce1d8662a02a00d0154ec7c84753ee84b99080 |
| docs/control/out/STATUS.md | 실제 재생성 | 61 / 5632 | c91bd57dca59290f66db1f8a414e8475f985480092b42ef5a35893740da24825 |
| docs/control/out/check-E-03.json | 실제 재생성 | 2988 / 84942 | 8485cb5747b48ba2c9f343d32cfd14c98e97642cc5ce7488e8245285f3f45049 |
| docs/control/out/check-I-01.json | 실제 재생성 | 19482 / 657738 | 9450044357f894078974588c21848ebaf843a19e9fc0d9c38df16905f2b22175 |
| tools/control/r2-evidence/** | baseline.json, live.json, test-results.txt, artifact-manifest.json, r1 보존 사본 4개 | 파일별 수치·해시는 manifest | 보고서·manifest 자체 해시는 제외 |
| docs/specs/E-03_CONTROL_PLANE_PHASE1.report.md | 끝에 이 r2 절만 추가 | 자체 보고서 | 자체 해시 제외 |

[r2 증거 폴더](../../tools/control/r2-evidence/)의 `r1-report.md`는 추가 전 보고서의 바이트 사본이다. `r1-STATUS.md`, `r1-check-E-03.json`, `r1-check-I-01.json`은 작업 시작 시 기존 생성물의 사본이며, r1 보고서 당시 이후 Master가 실행한 결과가 반영되어 있을 수 있다. `baseline.json`은 수정 전 r1 코드로 현재 실제 기록을 판정한 분포다. `live.json`은 수정 후 실제 명령과 전후 목록·SHA-256·전체 실행 판정이다. 기존 `live-verification.json`, `test-results.txt`, `verify-live.mjs`는 보존했다. 증거 수집기는 중복 실행 시 기존 증거 파일을 덮어쓰지 않는다.

### 테스트와 한계

수정 전 `node --test tools/control/cp.test.mjs`: exit=0, 32/32 통과. 수정 후 같은 명령: exit=0, 42/42 통과, 실패·취소·건너뜀·todo 모두 0, duration_ms=3324.0759. 원문 출력은 [test-results.txt](../../tools/control/r2-evidence/test-results.txt)에 기록했다.

기존 T01~T15·A1~A9·B01~B08의 이름과 검사 목적은 모두 유지했다. T08에는 비정상 종료 표시를, A8에는 보고서 누락만 검사하도록 일치하는 종료 표시를 넣었다. A3의 종료 후 재작성 fixture는 새 기본 허용 오차를 넘는 121초로 바꿨다. 검사를 삭제하거나 실패를 건너뛰지 않았다.

| 추가 검사 | 검증 결과 |
|---|---|
| R01 | end+1ms → EXECUTED, 차단 없음. 잘못된 설정의 120초 기본값·경계 포함 확인 |
| R02 | 허용 오차+1초 → UNKNOWN(progress-after-end), C05 FAIL |
| R03 | exit 불일치 → progress-end-mismatch. 복수 end·잘못된 exit·시각도 UNKNOWN |
| R04 | 종료 표시 없음/표시 뒤 활동 → progress-end-mismatch. 0 종료 보고서 없음 → report-missing |
| R05 | 해당 실행의 start/spawned 프로세스 생존 → pid-alive-after-end. 다른 PID·이름·재사용 생성 시각은 구분 |
| R06 | 프로세스 제공자 불가, 나머지 근거 일치 → EXECUTED + JSON·STATUS의 processUnchecked 표시 |
| R07 | 동일 end+10초 기록이 grace=5이면 UNKNOWN, 120이면 정상. 0초 설정도 적용 |
| R08 | exit=2와 표시 일치, 보고서 없어도 FAILED·차단 없음. 같은 이름의 다른 ID는 name-reused로 차단 |
| R09 | 메인 종료가 정상이어도 가이드 RUNNING은 메인 C05 FAIL |
| R10 | 양쪽 model/effort 미지정 → implicit-* FAIL. 명시 기본값은 비교, 다르면 scope-mismatch |

모든 fixture는 기존 방식대로 os.tmpdir()의 가짜 두 저장소와 가짜 제공자를 사용한다. 테스트 정리 대상은 생성한 임시 루트뿐이다. 실제 사용자 계정·OneDrive 잠금 경쟁·다른 PC의 프로세스를 검증한 테스트는 아니다. 게임·영상·브라우저 회귀는 이 변경 범위에서 실행하지 않았다.

### 실제 환경 재실행 (§8)

실행: `node tools/control/verify-r2.mjs baseline` → exit=0(수정 전 분포·원본 지문 보존), `node tools/control/verify-r2.mjs live` → 수집기 exit=0. 수집기 성공은 내부 검사 PASS와 다르다. 내부 세 명령은 모두 exit=2다. 실제 구간: 2026-11-20T01:22:40.560Z ~ 2026-11-20T01:22:59.058Z. mock 제공자를 넣지 않았으며 stderr는 세 명령 모두 빈 문자열이다.

`node tools/control/cp.mjs status` — exit=2, 608ms

```text
FAIL docs/control/out/STATUS.md
```

`node tools/control/cp.mjs check E-03` — exit=2, 2155ms

```text
C01 WARN items=1
C02 PASS items=1
C03 PASS items=1
C04 FAIL items=1
C05 FAIL items=6
C06 PASS items=1
C07 WARN items=1
C08 WARN items=205
C09 PASS items=1
C10 PASS items=1
C11 PASS items=1
C12 WARN items=1
C13 PASS items=1
FAIL docs/control/out/check-E-03.json
```

`node tools/control/cp.mjs check I-01` — exit=2, 14820ms

```text
C01 WARN items=1
C02 PASS items=1
C03 FAIL items=1
C04 FAIL items=3
C05 FAIL items=5
C06 FAIL items=3
C07 WARN items=1
C08 PASS items=1660
C09 PASS items=1
C10 PASS items=1
C11 PASS items=1
C12 FAIL items=2
C13 WARN items=2
FAIL docs/control/out/check-I-01.json
```

실제 기록 42개의 상태별 분포를 같은 저장소·같은 실행명 기준으로 비교했다. 왼쪽은 r2 시작 시 r1 코드 관찰이며, 이전 r1 보고서 작성 순간의 분포를 소급해 추정한 값이 아니다.

| 저장소 | r1 코드(수정 전) | r2 코드(수정 후) |
|---|---|---|
| main, 37건 | EXECUTED 18 / UNKNOWN 16 / INTERRUPTED 3 | EXECUTED 31 / UNKNOWN 3 / INTERRUPTED 3 |
| guide, 5건 | EXECUTED 3 / UNKNOWN 2 | EXECUTED 5 |
| 합계, 42건 | EXECUTED 21 / UNKNOWN 18 / INTERRUPTED 3 | EXECUTED 36 / UNKNOWN 3 / INTERRUPTED 3 |

RUNNING·STALE·FAILED·RESOLVED는 두 관찰 모두 0건이다. r1의 progress-after-end 15건이 모두 EXECUTED로 바뀌었다(main 13, guide 2). 초기 r1 보고서에는 당시 실행 중인 E-03-r1을 빼고 14건이 적혔으나, 이번에는 종료된 E-03-r1을 포함해 명세가 기대한 15건이다.

- main: `v00-style-draft4`, `v00-style-draft6`, `v00-style-draft7`, `v00-style-draft8`, `v00-style-draft9`, `v00-style-draft10`, `animatic-v4`, `t02-map-stages`, `t07-wide-styles`, `t10-concept-frames`, `t16-dc-r3`, `g02a-feedback-survey`, `E-03-r1`.
- guide: `g03b-sudoku-composition`, `g03d-sudoku-wonder-first`.

이 15건은 ID·단일 end·정수 exit=0·마지막 종료 표시 일치·보고서·mtime 허용 오차를 만족했다. 프로세스 제공자는 실제 샌드박스에서 unavailable이므로 이 15건을 포함한 end 기록 34건에 processUnchecked=true를 표시했다. 생존 프로세스가 없음을 검증했다는 뜻이 아니며, EXECUTED도 검수 통과나 사용자 승인이 아니다.

남은 차단 3건:

| 저장소·기록 | 판정·사유 | 해결되지 않은 이유 |
|---|---|---|
| main/t13-guide-integration-r2 | UNKNOWN(progress-unavailable) | 로그 본문 읽기 불가, 기존 해결 기록 지문 fingerprint-unverified |
| main/t14-quiz-map-theme-r2 | UNKNOWN(progress-unavailable) | 로그 본문 읽기 불가, 기존 해결 기록 지문 fingerprint-unverified |
| main/E-03-r2 | UNKNOWN(process-unavailable) | 현재 실행은 end가 없고 프로세스 제공자 unavailable. 완료로 추정하지 않음 |

C05의 progress-unavailable 항목 4개는 위 두 실행의 FAIL과 수집 경고가 각각 기록된 수이며 서로 다른 실행 4건이라는 뜻이 아니다. E-03에는 현재 r2가 tasks.runs에 아직 없어 unlisted-run WARN도 1건이다. 작업 레지스트리는 쓰기 금지이므로 소유자가 검수 후 기록한다.

E-03 C04 FAIL은 baseline-unverified다. Git 읽기는 dubious ownership으로 막혔으며 safe.directory·인증·보안 설정을 바꾸지 않았다. C01은 실행 PC 표식 unset WARN이다. E-03 ACL은 201개 sandbox-entry 확인, 4개 acl-unverified WARN이다. I-01 ACL은 1660개 항목을 확인했다. ACL 항목 존재는 실제 유효 권한 보증과 다르다.

I-01은 선행 미완료(C03), 승인 원문·검증 상태·scope 미비(C04), 미해결 실행(C05), 보호 경로 충돌 3건(C06), dispatch 문장·이름 미비(C12)로 FAIL이다. C13 keep·제목 미비는 WARN이다. 두 검사 C09·C10·C11은 PASS였지만 읽기 불가 파일까지 안전하다고 주장하지 않는다. 레지스트리나 게임 파일을 수정해 통과시키지 않았다.

### 원본 보존

실제 세 명령 전후 목록은 204개다. 읽을 수 있는 200개 중 197개는 SHA-256이 동일하다. docs/control/의 out 제외 23개와 명세·공통 규칙·역할 문서·선호·Git 인덱스·runs.jsonl은 동일하다. 추가/삭제는 없다. 바뀐 3개는 현재 외부 DispatchDock wrapper가 갱신한 `.codex-runs/E-03-r2.events.jsonl`, `E-03-r2.log`, `E-03-r2.progress.log`다. 변경 전후 크기·해시를 live.json에 모두 남겼고 전체 원본 보존 성공으로 숨기지 않았다. cp.mjs와 증거 수집기에는 이 로그를 쓰는 코드가 없다.

전후 모두 본문 읽기 불가인 4개는 해시 보존을 주장하지 않는다: `.codex-runs/t13-guide-integration-r2.events.jsonl`, `t13-guide-integration-r2.log`, `t13-guide-integration-r2.progress.log`, `t14-quiz-map-theme-r2.progress.log`.

작업 입력 명세 승인 부분 SHA-256은 `31a728b1ddda8637a6b194250fa7147bd91aeff90fa5b10145bc9778f9e5b462`로 등록값과 일치했고, scope 정렬 JSON 해시도 일치했다. Git HEAD 확인 불가는 별개다. r1 보고서 보존 사본 SHA-256은 `0b3a0698f67f375ce16dd7ce7162d916e98419006cf928c1a57cb7176d7850af`다. r2 추가 전 바이트를 최종 보고서의 접두부와 비교한다.

### TODO(design) / 자체 추론 / 명세 이탈 / 알려진 문제 / commit 여부

새 디자인 판단은 하지 않았다. I-01의 승인·keep·우선순위와 E-03 상태/runs/log 갱신은 Master 소유다. 스토리·게임 규칙·영상·음원·package/lock·설정·권한·사용자 전역 파일은 수정하지 않았다.

명세의 실패 사유 문자열 report-missing을 end 판정에 적용했고 progress-only의 기존 missing-report는 유지했다. 빈 model/effort의 DispatchDock 기본값 적용, 유효하지 않은 grace의 120초 대체, 복수 end·잘못된 end 시각의 보수적 UNKNOWN은 명세를 구현하기 위한 판단이다. 새 의존성·자동 해결·재시도 전달·CLI 업데이트를 도입하지 않았다. 초기 PowerShell 기본 읽기의 한글 깨짐은 UTF-8로 다시 읽었으며 원본 인코딩을 바꾸지 않았다.

허용 경로 밖 쓰기·명세 범위 이탈은 없다(명세가 요구한 os.tmpdir 테스트 fixture는 예외로 사용). 실제 환경 FAIL과 읽기 불가 4개, 현재 프로세스·HEAD 미확인은 남아 있다. 인증·연결 설정은 변경하지 않았고 로그인 성공이나 다른 PC 확인을 주장하지 않는다. 실제 사용자 계정 재실행과 Master 검수는 이 샌드박스 결과를 대체하지 않은 후속 확인이다.

`git add`·commit·push는 실행하지 않았다. Git 인덱스 해시는 전후 동일하다. 후속 Phase로 진입하지 않았다.

최종 증거 검증 결과: r1 보고서 16,844bytes의 접두부가 완전히 동일하고 `## r2` 절은 정확히 1개다. manifest의 산출물 16개 SHA-256을 모두 재계산해 일치시켰다. baseline→live 비교에서도 변경은 활성 wrapper 로그 3개뿐이었다. 실제 세 명령 stdout은 모두 ASCII이며 STATUS는 5,632bytes로 8KB 상한 안이다.
