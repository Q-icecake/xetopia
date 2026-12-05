# I-03 / I-03-r3

r2는 §3.1에서 cp22-r1 납품용 보존 검사까지 중단 대상으로 해석해 구현 전에 중단했다.

## 완료 내용

세 가이드에서 연습→실전 영상 동안 기록 시계를 멈췄다. 실제 `cp22-r2`에서 180ms 동안 기다렸을 때 세 편 모두 `challengeMs` 증가가 0ms였다. 종료 직후 같은 방식으로 한 번 더 기다리자 실전 시간이 다시 누적됐다. 측정값은 반올림한 밀리초다. [Edge 캠페인 기록](../evidence/cp22-r2/campaign/report.json)

| 전환 | cp22-r1 영상 중 증가 | cp22-r2 영상 중 증가 | cp22-r2 종료 뒤 증가 | 종료 뒤 실제 측정 구간 |
|---|---:|---:|---:|---:|
| V22 스도쿠 | 181ms | 0ms | 186ms | 185ms |
| V23 전력망 | 196ms | 0ms | 193ms | 193ms |
| V24 조명 | 191ms | 0ms | 185ms | 185ms |

## 변경 파일

| 위치 | 바꾼 줄과 이유 |
|---|---|
| `game/minigames/guide-host.mjs:16` | `createGuideSession`의 다섯째 인자를 `undefined`에서 `options.clock`으로 바꿨다. 다른 바이트가 동일한지 역치환 해시로 확인했다. 시계를 생략하는 기존 호출자는 기본 `performance.now()`를 사용한다. |
| `game/world/src/film-director.ts:45,64,73–89` | 영상 요청을 수락하면 시작 시각을 보관한다. 가이드가 읽는 시계는 그 시각에서 멈추고, 최초의 유효한 완료·건너뛰기·실패 시 전체 정지 시간을 차감한다. 재생 대기, 재생, 사용자 재생 입력 대기를 포함한다. 거절된 건너뛰기나 중복 종료는 시계에 영향을 주지 않는다. |
| `game/world/src/story-main.ts:21–28,49–58` | 세 가이드 마운트에 같은 시계를 전달한다. 시계는 시도별 옵션의 비열거 속성으로 추가해 bridge가 넣은 오디오 핸들과 직렬화 동작을 보존했다. |
| `game/verification/guide-clock-hold.test.mjs` | 가짜 시계로 기본 합계, 세 시간 구간과 `activeMs`의 정지, 세 종료 경로별 재개, 연속 재생과 중복 종료를 검사한다. |
| `game/browser-tests/film-local.mjs`, `film-cel-campaign.mjs` | 검사 대상과 증거 폴더를 함께 선택한다. r3 캠페인은 새 고정본에서 기존 180ms 측정에 재개 측정을 추가하고 화면 캡처를 생략한다. |
| `game/browser-tests/film-result-fixture.mjs`, `film-guide-comparison.mjs` | 메모리 시험 진입점에서 동일한 기존 UI 드라이버를 영상 유무 두 조건으로 실행한다. 비교 결과만 저장한다. |
| `game/checkpoints/cp22-r2/`, `game/checkpoints/index.json`, `game/server.mjs:69` | 고정본을 만들고 검증 후 목록에 한 항목을 추가했다. 로컬 서버의 안내 주소 한 줄을 갱신했다. |
| `docs/evidence/cp22-r2/`, 이 보고서 | 분리 빌드와 매니페스트 대조, 보호 파일 전후 해시, 브라우저 측정과 검사별 집계를 기록했다. |

## 가이드 안의 다른 타이머

- `guide-contract.mjs:119,136`의 세 구간 합계와 결과의 `activeMs`가 주입한 시계를 사용한다. `activeMs`는 이번 시도의 세 구간 합에서 복원 당시 합을 뺀 값이다.
- 호스트의 힌트 안내는 오답 횟수가 문턱에 도달하면 표시된다. 오답 설명 갱신(250ms 또는 1200ms), 힌트 화살표 숨김(1500ms), 정답 결과 후 자동 복귀(800ms)는 브라우저 타이머를 쓴다. 이미 예약됐다면 영상 중에도 실행될 수 있다. 세 전환 영상은 연습을 통과하고 실전에 진입할 때 시작한다. [호스트](../../game/minigames/guide-host.mjs#L43) · [자동 복귀](../../game/minigames/guide-contract.mjs#L97)
- iframe 안의 전력망·조명 도입 장면 순차 재생, 스도쿠의 도입·풀이 효과와 중간 단계 자동 진행, CSS 애니메이션도 자체 타이머나 화면 갱신 시계를 사용한다. 이 조사 결과는 코드 경로에서 확인했다. 각 효과를 영상에 일부러 겹쳐 남은 시간을 측정하지는 않았다.

## 테스트와 한계

시작 전 Master의 `cp check I-03` 기록에서 C11 PASS와 FAIL 0개를 확인했다. C01·C07·C08·C13은 WARN이었다. 현재 명세의 승인 영역 SHA-256은 `0d457dd14ac8200e662d61d2c39810aafff1704193e8d3389e8f0f23af91b525`로 승인 범위와 일치했다. 실제 분기 ref는 `64e5c7741819e9d9ec4b34833e4a00aab20849ed`였다. 레지스트리에 유지된 I-03의 출발점 `cp21-r3`와 이번 수정의 입력 `cp22-r1`을 각각 검증했다. [승인 검사 기록](../control/out/check-I-03.json) · [r1 보고서](I-03_FILMS_IN_GAME.report.md)

§3.1은 지정한 세 검사 디렉터리에서 파일명·해시·바이트 비교와 간접 매니페스트 대상을 조사했다. `guide-integration.test.mjs`는 가이드 원본·사본을 대조한다. `guide-report.mjs`는 납품 파일을 집계하고 `guide-audit.mjs`는 과거 매니페스트를 비교한다. 퀴즈 테마와 G-02e 검사가 대조하는 기준 목록에도 두 가이드 모듈은 없었다. 현재 두 모듈의 바이트를 고정하는 회귀 검사는 발견되지 않았다. 이전 보존 검사는 실행하지 않았고 cp22-r1 증거 전체의 전후 해시를 대조했다.

| 실제 명령 | 결과 |
|---|---|
| `node game/world/scripts/verify-checkpoint.mjs cp22-r1`, 이어서 `cp21-r3`를 같은 명령으로 검증 | 각각 48/48, 24/24 |
| `python -B docs/evidence/cp22-r2/integrity.py before` 및 `after` | 두 단계 통과. r1 퍼즐·판정 기준 일치, 의도한 한 줄과 나머지 보호 파일, 새 빌드·고정본·영상 해시 대조 |
| `node game/world/node_modules/typescript/bin/tsc --project game/world/tsconfig.json --noEmit` | 종료 코드 0 |
| `game/world`에서 `node --input-type=module -e "import {build} from 'vite'; await build({configLoader:'runner',envDir:false,logLevel:'error',build:{outDir:'../../docs/evidence/cp22-r2/build',emptyOutDir:false}})"` | 분리 빌드 성공. 페이로드 48개, 70,058,788바이트 |
| `XETOPIA_CHECKPOINT_BUILD=../../docs/evidence/cp22-r2/build` 설정 후 `node --import ./game/browser-tests/guide-checkpoint-source.mjs game/world/scripts/checkpoint.mjs cp22-r2`, 이어서 `node game/world/scripts/verify-checkpoint.mjs cp22-r2` | 생성 1회, 48/48 통과. 영상 25개 경로와 SHA-256이 r1과 일치. 목록에 r2 한 항목 확인 |
| `node --test --test-reporter=tap game/verification/guide-clock-hold.test.mjs` | 4/4 통과. [집계](../evidence/cp22-r2/unit-test.json) |
| `node game/browser-tests/film-cel-campaign.mjs` | Edge 158.0.4370.45 실제 고정본 캠페인 25편, 페이지 오류 0건. 세 전환 모두 영상 중 증가 허용치 20ms 충족, 종료 뒤 실시간 누적 재개. [측정](../evidence/cp22-r2/campaign/report.json) |
| `node game/browser-tests/film-guide-comparison.mjs` | 세 가이드 × 영상 유무, 총 6회. 각 쌍에서 기존 검증기가 정답을 수락하고 결과가 각각 1회 전달됐다. 실제 사용한 힌트 수도 각 쌍에서 일치했다. 이 검사는 메모리 시험 진입점을 사용했다. [비교](../evidence/cp22-r2/paired-guides.json) |
| `node --test --test-reporter=tap game/verification/film-results.test.mjs` | 88/88 통과. 25편 × 세 종료 경로의 결과 불변과 필수 영상 재시청을 포함한다. [집계](../evidence/cp22-r2/results-test.json) |
| `node --test --test-reporter=tap game/verification/session.test.mjs game/verification/guide.test.mjs game/verification/learning.test.mjs game/verification/video-proof.test.mjs game/verification/sudoku-challenge.test.mjs 'game/world/tests/*.test.mjs'` | 185/187. r1과 같은 `quiz-theme.test.mjs` 11행·21행만 실패했다. 새 실패 0건. [집계](../evidence/cp22-r2/regression-test.json) |

브라우저·Node 검사 실행에는 `python -B docs/evidence/cp22-r2/check.py <suite>`를 사용했다. `suite`는 `campaign`, `unit`, `regression`, `results`, `paired`다. 실행기는 `XETOPIA_FILM_CHECKPOINT=cp22-r2`와 새 임시 경로를 지정하고 원시 TAP·브라우저 출력을 메모리에서 집계한다. 축제 PC와 다른 브라우저에서의 동작은 미검증이다.

## 원본 보존

`guide-host.mjs` SHA-256은 `30b3ba9db56ea896cf63a3d4eedb3cb695b530340d97cc3ab3932a7fb56e0db0`에서 `028afb307400d72306d65f8a9ef7b6ae9520fb761991bf8846fa79dd70a6bfa5`로 바뀌었다. 16행 인자 하나를 되돌린 바이트의 SHA-256이 수정 전과 일치했다. `guide-contract.mjs`는 전후 모두 `34333c226489d35d529aa391b580496e11769298dc272f72ef2fc5e35fee3acb`다.

호스트 이외 퍼즐 관련 파일 63개, 판정·모델·보스 14개, 영상·출처 28개, 이전 체크포인트 파일 1,146개, cp22-r1 증거 82개, 기존 dist 98개, package·lock 5개의 집계 해시가 일치했다. [수정 전](../evidence/cp22-r2/protected-before.json) · [수정 후](../evidence/cp22-r2/protected-after.json)

## TODO(design)

추가 연출 결정 사항은 없다.

## 자체 추론

시계의 경계를 재생기의 영상 요청 수락과 유효한 종료에 맞췄다. 이 경계는 세 종료 경로가 공유하며, 영상이 닫히면 가이드로 포커스가 돌아오기 전에 시계가 재개된다. 호스트와 iframe의 독립 타이머는 §2의 조사 대상으로 유지했다.

## 명세 이탈

구현·검사 범위 이탈 없음. 실행 중 쓰기가 §5 밖으로 나가는 `cp check` 재호출은 생략하고 Master가 전달 직전에 만든 기록과 실제 명세 해시·분기 ref·체크포인트로 승인 범위를 확인했다.

## 알려진 문제

기존 퀴즈 테마 회귀 2건이 남아 있다. 샌드박스 계정과 저장소 소유자가 달라 Git CLI가 소유권 검사를 거부했다. 분기 ref로 기준 커밋을 확인했고 전체 Git 상태는 확인하지 못했다.

## Commit 여부

Git stage·commit·push·배포·설치 0회. 브라우저 검사는 루프백 서버에서 실행했다. 계정 인증·외부 업로드는 사용하지 않았다.
