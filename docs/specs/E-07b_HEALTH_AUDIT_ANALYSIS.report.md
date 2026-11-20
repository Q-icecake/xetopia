# E-07b engineering 실행 보고

**완료 내용**　메인·가이드 인벤토리를 검산하고 B–H 분석을 작성했다. 감사 대상 파일 변경 0개. 게임 회귀는 테스트 파일 5개의 로드 실패로 전체 통과하지 않았다.

[분석표](../control/out/audit/analysis.md) · [기계 판독 결과](../control/out/audit/analysis.json)


## 변경 파일

| 경로 | 용도 |
| --- | --- |
| docs/control/out/audit/analysis.json | 경로별 판정·근거·수치·한계 |
| docs/control/out/audit/analysis.md | Master 검토 표 |
| docs/specs/E-07b_HEALTH_AUDIT_ANALYSIS.report.md | engineering 보고 |
| docs/control/out/audit/scripts/assemble.mjs | JSON 조립·해시 대조 |
| docs/control/out/audit/scripts/catalog.mjs | 테스트·에셋·복구 |
| docs/control/out/audit/scripts/inventory.mjs | 입력 및 지정 검사 실측 기록 |
| docs/control/out/audit/scripts/policy.mjs | 문서·역할·운영 |
| docs/control/out/audit/scripts/report.mjs | 두 보고서 작성 |
| docs/control/out/audit/scripts/security.mjs | C11·추가 토큰 모양 검색 |
| docs/control/out/audit/scripts/source.mjs | AST·참조 검색 |
| docs/control/out/audit/scripts/verify.mjs | 산출물 독립 대조 |


## 테스트와 한계

`node --test game/verification/session.test.mjs game/verification/guide.test.mjs game/verification/learning.test.mjs game/verification/video-proof.test.mjs game/verification/sudoku-challenge.test.mjs game/world/tests/*.test.mjs` → 종료 1, 95건 중 90 통과 / 5 실패 / 0 건너뜀. Node 3282.3384 ms, 벽시계 3435 ms.

`node --test tools/control/cp.test.mjs` → 종료 0, 42건 중 42 통과 / 0 실패 / 0 건너뜀. Node 4024.9554 ms, 벽시계 4157 ms.

| 실패 파일 | 모듈 로드 오류 |
| --- | --- |
| game/world/tests/choice.test.mjs | ERR_UNSUPPORTED_DIR_IMPORT → game/minigames/choice.mjs |
| game/world/tests/island.test.mjs | ERR_UNSUPPORTED_DIR_IMPORT → game/minigames/choice.mjs |
| game/world/tests/horror.test.mjs | ERR_MODULE_NOT_FOUND → game/minigames/choice.mjs |
| game/world/tests/guide-bridge.test.mjs | EPERM readlink |
| game/world/tests/quiz-theme.test.mjs | EPERM readlink |

Node v26.12.1과 Python 3.11.5를 사용했다. 두 검사 프로세스의 TEMP·TMP만 허용된 scripts/로 지정했고 Control Plane fixture는 자체 종료 정리 경로를 사용했다. choice.mjs 읽기도 거부됐다. 이 결과에서 사용자 계정의 게임 동작은 확정할 수 없다.

실행 명령은 node docs/control/out/audit/scripts/assemble.mjs, node docs/control/out/audit/scripts/report.mjs, node docs/control/out/audit/scripts/verify.mjs다. security.mjs의 scan()으로 위치만 담은 중간 결과를 analysis.json에 보관한 뒤 같은 파일을 완성했다. 읽기 거부 파일에서 Windows stat이 0 또는 비현실적 크기를 반환해 최종 보안 검사에는 인벤토리의 Win32 바이트와 열람 후 상한을 적용했다.

산출물 대조 결과는 PASS(종료 0)였다. 상세 69,071행, 디렉터리 258개, 문서 310개, 검사 항목 268개, 에셋 매니페스트 166건과 보호 표본 3건을 검증했다. 게임 회귀 결과는 위 표의 실패 5건을 유지한다.


## 분석 방법·읽기 제한

입력은 2026-11-20T09:55:01.698+08:00의 지정 최종본이다. E-07a 작업 파일의 Master 검수 기록, 양쪽 git.available과 HEAD를 대조했다. inventory.account=unknown으로 실행 계정의 신원은 독립 확인할 수 없다. 현재 wrapper 기록 E-07b-r1을 확인했고 새 dispatch는 수행하지 않았다.

인벤토리 깊이 1·2 258개 디렉터리, 문서 310개, 선정 소스·마크업 403개, 검사·보조 268개를 색인했다. 파일·행·AST·해시·지정 검사 시간은 측정값, Git 통계는 입력 스냅샷, 과거 시간은 기존 기록이다. 토큰과 역할·중복·재생성·우선순위는 추정 또는 설계 제안이다.

분석 중 본문 제한 71경로, 보안 검색 접근 제한 84경로, 합집합 85경로다. 전체 파일·사유는 limits.access와 secrets.unreadable에 있다. XETOPIA_HANDOFF.md, README.md, story-main.ts, game/server.mjs, choice.mjs 및 CP16과 가이드 검사 일부가 포함된다. 클라우드 전용은 입력상 두 저장소 모두 0개다.

git --no-optional-locks log --follow --format=%H -- game/world/src/story-main.ts 및 가이드 work/round-14/guide.js 이력 조회가 dubious ownership으로 거부됐다. 핵심 파일별 변경 횟수는 null로 기록했다. Master 측정 필요. 두 저장소의 checkout·설정은 변경하지 않았다.

비밀 패턴 검색 시각 2026-11-20T02:11:59.349Z ~ 2026-11-20T02:12:51.851Z. 988건에 파일·행·종류만 기록했다. 로그는 읽은 시점의 내용이며 실제 유효성·외부 계정 상태는 미확인이다.


## 원본 보존

| 입력 또는 표본 | SHA-256 | 대조 |
| --- | --- | --- |
| inventory.json | 7802d56bfa3171284395248b7e491e21a5b7f7fe79e6aeb21a6f2f889ef42306 | 지정 최종 입력 |
| inventory-files.ndjson | 05bca4f8f1b26d5bb481fd445b68b28157845234ec6a5f63185a36786dbf6813 | 69,071행 / 바이트 합계 일치 |
| story_handoff_cp15/XETOPIA_APPROVED_STORY.json | 19210cfd50db04a0aea5f0f0aaaa92bc0c8acc2d84cf6bde5876c7bd13ec5aa9 | 일치 · docs/PHASE2_OPERATIONS.md 승인 자료 수령 |
| story_handoff_cp15/XETOPIA_GEMINI_PRODUCTION.txt | e8857cd8709dee4c51973c4df17040dc32fc314d852b21e782536a13e8817fee | 일치 · docs/PHASE2_OPERATIONS.md 승인 자료 수령 |
| video/out/film-v5/V00/DC/r3/V00-DC.mp4 | 28b5f0f31de10308f5fc28eba17d5ced1ae3412ac7bb1118bf032512f80a4d2a | 일치 · video/out/film-v5/V00/DC/r3/delivery-audit.json |

게임 아트·원음·가공본 166개 중 166개가 매니페스트 SHA-256과 일치했다. 전체 저장소의 실행 전후 해시 동일성은 미검증이다. 기존 evidence·dist를 덮어쓰는 보존·브라우저 검사, build와 렌더는 미실행이다.


## 인계

| 항목 | 보고 |
| --- | --- |
| TODO(design) | Master가 E-04 백업 단위, 정책 포인터, L11·L12의 화면 비교·사용자 판정 표시를 결정한다. W4·M6·V8 원문 위치는 분석표에 보존했다. |
| 자체 추론 | 독립 체크포인트·라운드·확정 영상과 당시 검수는 보존 후보로 분류했다. 용량을 곧바로 회수 가능량으로 보지 않았다. |
| 명세 이탈 | 쓰기·실행 검사 범위 이탈 0건. 읽기 전용 본체와 §1 허용 감사 산출물을 구분했다. 상태 파일을 쓰는 cp status/check는 호출하지 않았다. |
| 알려진 문제 | 회귀 파일 5개 로드 실패, EPERM과 Git 소유권 제한, 저장소 밖 메모리·실제 백업 복구·런타임 미디어 로드·초보자 이해도 미확인. |
| 인증·연결·commit | 로그인·계정/권한 변경·외부 전송 없음. git add·commit·push 0건. |
