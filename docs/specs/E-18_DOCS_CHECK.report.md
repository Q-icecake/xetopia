# E-18 · E-18-r1

## 완료 내용

`node tools/control/cp.mjs docs [--root <dir>]`를 추가했다. D01~D07의 검사별 판정과 발견을 표준 출력 및 `docs/control/out/docs-check.json`에 기록한다. 가장 높은 판정에 따라 0(PASS), 1(WARN), 2(FAIL)를 반환하며 사용법과 도구 오류는 3을 반환한다.

D05는 `status`와 동일한 원본 목록 SHA-256 계산을 사용한다. D07과 레지스트리는 대체 표시를 함께 검증한다. STATUS에 `사용자 확인 대기`를 추가하고, 작업 표에서 대체된 항목을 제외한 뒤 표 아래에 축약 목록을 출력한다. D06 상수에는 실행 시작 시 확인한 `docs/` 바로 아래 항목 46개를 기록했다. `__pycache__`도 포함했다.

## 변경 파일

- 명령과 출력 경로 허용 목록을 확장했다. [cp.mjs](../../tools/control/cp.mjs), [io.mjs](../../tools/control/lib/io.mjs)
- D01~D07을 구현하고 STATUS 렌더링과 대체 표시 검증을 연결했다. [docs.mjs](../../tools/control/lib/docs.mjs), [registry.mjs](../../tools/control/lib/registry.mjs), [status.mjs](../../tools/control/lib/status.mjs)
- 임시 저장소를 사용하는 테스트를 추가했다. [docs.test.mjs](../../tools/control/docs.test.mjs)
- 실제 명령의 생성물을 기록했다. [docs-check.json](../control/out/docs-check.json), [STATUS.md](../control/out/STATUS.md)
- 증거와 이 보고서를 작성했다. [E-18 증거](../evidence/E-18/), [보고서](E-18_DOCS_CHECK.report.md)

## 테스트와 한계

| 실제 명령 | 결과 | 증거 |
| --- | --- | --- |
| `node --test tools/control/docs.test.mjs` | exit 0. 7개 통과. D01~D07의 정상·이상 사례, STATUS의 두 출력 변경, 인자와 종료 코드 확인 | [새 테스트](../evidence/E-18/docs-tests.txt) |
| `node --test tools/control/cp.test.mjs` | exit 0. 기존 45개 통과 | [기존 테스트](../evidence/E-18/control-tests.txt) |
| `node tools/control/cp.mjs docs` | exit 2. D02 FAIL, D05 WARN. 나머지 PASS | [표준 출력](../evidence/E-18/docs-cli.txt), [JSON 원본과 동일한 사본](../evidence/E-18/docs-check.json) |
| `node tools/control/cp.mjs status` | exit 2. 실행 기록 판정은 아래 참조. STATUS 생성 및 새 절 확인 | [표준 출력](../evidence/E-18/status-cli.txt) |
| `node --test game/verification/session.test.mjs game/verification/guide.test.mjs game/verification/learning.test.mjs game/verification/video-proof.test.mjs game/verification/sudoku-challenge.test.mjs game/world/tests/*.test.mjs` | exit 1. 236개 중 234개 통과, 명세의 알려진 실패 2개 | [회귀 출력](../evidence/E-18/game-regression.txt) |

실제 `docs` 표준 출력 전문이다.

```text
D01 PASS items=0
D02 FAIL items=4
  {"severity":"FAIL","file":"README.md","reason":"path-missing","line":29,"target":"/dev/"}
  {"severity":"WARN","file":"docs/design/00_START_HERE.md","reason":"path-missing","line":66,"target":"Q-icecake/xetopia"}
  {"severity":"WARN","file":"docs/design/PREFERENCES.md","reason":"path-missing","line":8,"target":"references/approvals.md"}
  {"severity":"WARN","file":"docs/design/PREFERENCES.md","reason":"path-missing","line":26,"target":"references/direction-m3.md"}
D03 PASS items=0
D04 PASS items=0
D05 WARN items=1
  {"severity":"WARN","file":"docs/control/out/STATUS.md","reason":"status-digest-mismatch","expected":"66647a39fb720950107017852ff3b990a59f273cb1767fab90bea7b5c0d3b2fb","actual":"84840e39c1ec6788248ea2a08b827caa63837a6808c472c82c6dabc2d45461c4"}
D06 PASS items=0
D07 PASS items=0
FAIL docs/control/out/docs-check.json
```

실제 `status` 표준 출력 전문이다.

```text
FAIL docs/control/out/STATUS.md
```

생성된 STATUS에는 다음 판정이 기록됐다.

```text
## 막는 실행 (두 저장소)
- E-18-r1 | main | UNKNOWN | process-unavailable
해결된 기록: 2
processUnchecked: 170 (main:phase2-readonly, main:v00-style-draft1, main:v00-style-draft2, +167 more)
```

`사용자 확인 대기`에 D-08·E-11·E-12·G-03·I-09가 표시됐다. 작업 표 아래의 실제 출력은 다음과 같다.

```text
대체됨 49개: A-11→I-09, A-12→A-18a, A-13→A-14, A-14→user-decision, A-15→user-decision, A-17→A-18a, E-06→D-08, E-08a→E-08, E-08b→E-08, E-13→I-09, E-14→V-08, E-15→V-08, E-16→V-08, E-17→V-08, G-02b→I-09, (+34 more)
```

갱신된 STATUS는 5,802바이트이며, 원본 목록의 SHA-256이 D05의 `expected`와 일치했다. D05 결과와 그 JSON 사본은 `status`를 실행하기 직전의 관측값이다. 실행이 진행 중인 동안 로그 자체가 바뀔 수 있어 이후 원본 목록의 최신성은 별도 시점의 판정이다. 인증·외부 연결·브라우저·실행 종료 후 프로세스 상태는 이번 로컬 검사에서 확인하지 않았다.

## 원본 보존

Master의 기준 확인을 적용했다. `.git/HEAD`가 가리키는 `refs/heads/master`에서 `aa2d7419d7d19afdce4cf3f6454b3a7a8cc26224`를 직접 확인했다. 작업 전후의 SHA-256을 비교한 14개 입력은 모두 일치했다. 여기에는 공통 규칙, 공개 README, INDEX, 운영 README 및 config, 명세, 기존 `cp.test.mjs`, 체크포인트 목록과 서버, Pages workflow, 릴리스 빌드 코드, 승인 대본 및 음악표가 포함된다. 실제 문서의 발견은 아래에 기록했다.

## TODO(design)

이번 구현에서 확정할 설계·문구·사용성 결정은 없었다.

## 자체 추론

- D01의 `00_START_HERE.md`는 INDEX가 파일명만 표기한 항목이다. 루트에 해당 이름이 없고 검사 대상에 같은 이름의 문서가 하나면 그 문서에 상한을 적용했다. 실제 검사에서는 `docs/design/00_START_HERE.md`에 8KB 상한을 적용했다.
- D03의 체크포인트 순서는 세대 번호, 계열 문자, 수정 번호를 내림차순으로 비교했다. 배포판은 숫자와 사전 배포판 우선순위를 포함한 SemVer 순으로 비교했다.
- D02의 실제 발견 4건은 경로 후보 추출 규칙에 따른 오탐으로 보인다.
  - `README.md:29`의 `/dev/`는 게임 서버 안내에 나오는 URL 경로다. [서버 안내](../../game/server.mjs#L69)
  - `docs/design/00_START_HERE.md:66`의 `Q-icecake/xetopia`는 문맥상 공개 GitHub 저장소 이름이다. [공개 배포 링크가 있는 README](../../README.md#L4)
  - `docs/design/PREFERENCES.md:8`, `:26`의 두 토큰은 `xetopia-film-style` 스킬 내부 경로다. 두 파일의 존재를 확인했다. [approvals.md](../../.agents/skills/xetopia-film-style/references/approvals.md), [direction-m3.md](../../.agents/skills/xetopia-film-style/references/direction-m3.md)

## 명세 이탈

구현·파일 쓰기 범위의 이탈은 없었다. 명세 4절의 이상 사례는 항목별 판정표를 적용해 D05·D06의 WARN을 검증했다. 게임 회귀 명령은 요청대로 한 번 실행했다. 일부 기존 테스트가 내부에서 퍼즐 fixture를 사용하므로, 증거에는 테스트명과 결과 집계를 저장하고 실패 assertion의 값과 diff는 제외했다.

## 알려진 문제

`quiz-theme.test.mjs`의 11행과 21행 테스트가 명세에 명시된 기존 실패에 해당한다. STATUS는 이 작업 실행 중 프로세스 상태를 확인하지 못한 시점의 레지스트리와 실행 로그를 기록했다.

## 커밋 여부

stage·commit·push 없이 Master에게 넘긴다.
