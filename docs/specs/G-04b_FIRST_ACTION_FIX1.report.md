# G-04 · G-04-r2 · 첫 행동 시범 첫 번째 집중 수정

## 완료 내용

로컬 고정본은 `cp23-p2`다. 세 가지 진입 URL에서 HTTP 200을 확인했다. 서버를 다시 열 때는 저장소 루트에서 `node game/server.mjs`를 실행한다.

[갸루 첫 퀴즈](http://127.0.0.1:5173/checkpoints/cp23-p2/?firstAction=gyaru) · [아카리 가이드](http://127.0.0.1:5173/checkpoints/cp23-p2/puzzles.html?puzzle=akari) · [전체 게임](http://127.0.0.1:5173/checkpoints/cp23-p2/) · [세 판 비교 한 장](../evidence/cp23-p2/compare-overview.jpg)

| 명세 항목 | 결과와 검수 근거 |
|---|---|
| 1.1 퀴즈 진입 | **고침.** 왕관에 첫 포커스와 손 표시를 주고 1.2초 주기로 세 번 튀게 했다. 보기 불투명도는 0.55다. 왕관을 누르면 0.3초 동안 보기가 밝아지고 첫 보기에 한 번 반짝임이 생긴다. 왕관을 건너뛰어도 보기를 고를 수 있다. [진입](../evidence/cp23-p2/after/quiz-01-entry.jpg) · [첫 조작](../evidence/cp23-p2/after/quiz-02-first.jpg) |
| 1.1 퀴즈 정답 | **고침.** 왕관에서 고른 보기까지 큰 음표 말풍선이 날아가고 보기 테두리가 빛난다. 1.2초 동안 중앙에 다음 버튼 자리가 보인다. 연출이 끝나면 버튼이 활성화되고 포커스를 받는다. 각 크기에서 문제 영역 너비의 약 55%, 높이 50px였다. [이동 중](../evidence/cp23-p2/after/quiz-07-success.jpg) · [다음 버튼](../evidence/cp23-p2/after/quiz-07b-next.jpg) |
| 1.1 아카리 실전 | **고침.** 확인하기를 채운 주 버튼으로, 도움과 연습 다시 보기를 작은 테두리 버튼으로 표시했다. 확인하기 높이는 48~50.6px였다. [실전 진입](../evidence/cp23-p2/after/akari-10-challenge.jpg) |
| 1.1 아카리 성공 | **고침.** 결과 문구 바로 아래에 돌아가기 주 버튼을 놓고 포커스를 옮겼다. 다시 보기와 다시 풀기는 그 아래, 호스트 상단에는 작은 보조 복귀 버튼이 있다. 중앙 버튼 너비는 측정한 기기에서 247.7~380px였다. [결과](../evidence/cp23-p2/after/akari-13-success.jpg) · [복귀](../evidence/cp23-p2/after/akari-14-return.jpg) |
| 1.2 퀴즈 오답 | **고침.** 제출과 동시에 선택을 풀고 그 보기에 ✗와 흔들림을 표시한다. 새로 차감한 하트만 보기에서 하트 줄까지 0.6초 동안 이동한다. 0.8초 뒤 보기는 평소 모습으로 돌아온다. 왕관은 한 번 튄다. 오답 문구는 불투명한 배경을 쓴다. [오답](../evidence/cp23-p2/after/quiz-05-wrong.jpg) · [같은 속도의 녹화](../evidence/cp23-p2/after/quiz.webm) |
| 1.2 아카리 충돌 | **고침.** 기존 충돌 쌍에 빨강·흰 사선 띠를 그리고 두 전구의 테두리를 함께 점멸·흔들림 두 번으로 표시한다. 띠의 실측 두께는 칸의 43.9~44.4%다. [충돌 시범](../evidence/cp23-p2/after/akari-08-conflict.jpg) |
| 1.2 아카리 오답 | **고침.** 기존 실전 코드는 확인 뒤 어두운 칸에 표식을 붙이고, 숫자벽 상태와 충돌 전구도 판에 표시했다. 이 속성이 이미 붙은 칸에만 1.5초 동안 느낌표를 보인다. 도움 메시지와 검증기의 결과를 그대로 사용한다. [확인 직후의 익명 칸 발췌](../evidence/cp23-p2/after/akari-11-wrong.jpg) |
| 1.3 버튼 위치 | **고침.** 퀴즈 문구 자리는 버튼 아래로 확보하고, 아카리 확인 결과에는 별도 칸을 확보했다. 세 크기와 두 입력 방식 모두 미선택·오답·힌트 전후 정답 확인, 실전 오답 전후 확인하기의 화면 이동량은 0px였다. [퀴즈 힌트](../evidence/cp23-p2/after/quiz-06-help.jpg) · [실전 도움](../evidence/cp23-p2/after/akari-12-help.jpg) |
| 1.3 화면 틀과 장식 | **고침.** 아카리 바깥 틀을 뷰포트 높이로 고정하고 긴 내용은 안에서 스크롤한다. 단계가 바뀌면 맨 위로 돌아간다. 6회 경로에서 단계별 틀 높이 편차는 0px였다. [충돌](../evidence/cp23-p2/after/akari-08-conflict.jpg) · [도움](../evidence/cp23-p2/after/akari-12-help.jpg) |
| 1.3 포커스·선택·주 행동 | **고침.** 키보드 포커스에는 바깥 점선 링, 선택된 도구·보기에는 채운 표시와 체크, 주 행동에는 채운 버튼을 사용한다. 키보드 경로에서 링의 점선과 양수 오프셋을, 실전에서는 주·보조·선택의 서로 다른 계산 배경색을 확인했다. [보기 선택](../evidence/cp23-p2/after/quiz-04-selected.jpg) · [실전 도구](../evidence/cp23-p2/after/akari-10-challenge.jpg) |
| 1.3 진행 점 | **기존 유지, 촬영 시점 수정.** 이전 드라이버는 연습에 진입한 뒤 숫자벽 초과를 촬영해 파일 순서와 실제 단계가 어긋났다. 새 촬영은 숫자벽 규칙 안에서 초과와 복구를 거친 뒤 충돌로 넘어간다. [숫자벽](../evidence/cp23-p2/after/akari-07-over.jpg) · [다음 단계](../evidence/cp23-p2/after/akari-08-conflict.jpg) |

## 변경 파일

| 경로 | 변경 내용 |
|---|---|
| `game/minigames/choice.mjs` | 첫 상자의 일시적 오답 상태, 하트·음표 이동과 결과 버튼 활성화. 기존 제출·하트·완료 함수를 사용한다. |
| `game/minigames/guide-host.mjs` | 아카리 결과 버튼을 기존 수동 복귀와 연결하고 포커스를 전달한다. |
| `game/minigames/guides/akari/guide-fragment.html`, `run-latest.html` | 같은 가이드 본문에 표시·배치·포커스·단기 표식을 적용했다. |
| `game/world/src/story-main.ts`, `story.css`, `style.css` | 고정본 전용 바로가기, 첫 퀴즈 표현, 키보드 포커스. |
| `game/verification/first-action-pilot.test.mjs`, `game/browser-tests/first-action-pilot.mjs`, `first-action-observe.mjs`, `first-action-regression.mjs` | 계약 검사, 기존 검사 연결, 시간·위치·스타일 측정과 증거 보호. |
| `game/checkpoints/cp23-p2/**`, `game/checkpoints/index.json` | 검증한 고정본과 목록 항목. |
| `docs/evidence/cp23-p2/**`, 본 보고서 | 같은 단계의 캡처·녹화·비교, 검사 집계, 재현 스크립트. `build/`는 고정본의 입력이고 `work/`에는 검사용 중간 빌드와 임시 작업물이 있다. |

## 테스트와 원본 보존

| 검사 | 실측 결과 |
|---|---|
| 회귀·단위 검사 | TypeScript 통과. 기존 회귀 185/187, 기존 실패 위치 두 곳과 일치. 첫 행동 단위 검사 11/11 통과. 다음·Enter·Space·Esc·닫기·연타의 완료 1회, 하트·중복 오답, 다른 가이드의 800ms 타이머, 아카리 검증기 동일 입력을 포함한다. [회귀](../evidence/cp23-p2/regression-test.json) · [단위 검사](../evidence/cp23-p2/pilot-test.json) |
| Edge 158.0.4370.45 | 1280×800·960×600·390×844에서 포인터·키보드로 퀴즈와 아카리를 끝까지 조작했다. 12/12 통과, 페이지·콘솔 오류 0건, 외부 요청 0건. 퀴즈 오답 뒤 검사한 708프레임 중 선택 체크가 남은 프레임은 0개였다. [6개 환경의 두 흐름](../evidence/cp23-p2/after/) |
| 오답·성공 연출 | 실제 계산 스타일의 오답 문구 대비는 11.51:1이었다. 음표 말풍선은 왕관 그림 너비의 약 67%였고 도착 시 선택 보기 중심과의 차이는 0.001px 미만이었다. 깨진 하트의 도착 오차는 0px였다. [측정값](../evidence/cp23-p2/presentation-metrics.json) |
| 아카리 레이아웃 | 호스트와 독립판 20개 뷰 및 규칙 진행 버튼 4개 뷰 검사를 통과했다. 데스크톱 스크롤 예외는 0건이었다. [레이아웃](../evidence/cp23-p2/legacy/guide-layout/report.json) · [진행 버튼](../evidence/cp23-p2/legacy/guide-layout-rules-ready/report.json) |
| 기존 가이드 조작 | 재개·실전 복귀 등 4개 검사와 20개 뷰를 통과했다. 고정 틀에서 실제 스크롤한 뒤 끝 버튼에 대한 히트 테스트도 20/20 통과했다. 기존 검사 그대로의 결과와 측정 기준 변경은 아래에 따로 기록했다. [최종 가이드 검사](../evidence/cp23-p2/legacy/guide-browser/report.json) |
| 영상 결과와 캠페인 | 서버·결과·시계 검사 93/93, 결과 경로 75개와 필수 재생 6개. 최종 고정본에서 실제 이동·퍼즐·보스·새 게임을 거쳐 영상 25편을 재생했다. 세 전환 영상 V22·V23·V24 재생 중 가이드 시간 증가량은 모두 0ms였다. [영상 검사](../evidence/cp23-p2/film-test.json) · [전체 캠페인](../evidence/cp23-p2/campaign/report.json) |
| 가이드와 영상 전환 | 세 가이드에서 전환 영상을 보거나 생략한 뒤 검증 결과·완료 횟수·도움이 일치했다. 연습 재진입과 자동·수동 재생·파일 누락·맵 재시작도 통과했다. [전환 대조](../evidence/cp23-p2/paired-guides.json) · [연습 재진입](../evidence/cp23-p2/practice-replay.json) · [재생 정책](../evidence/cp23-p2/browser-policy.json) |
| 이전 가이드 오디오 검사 | 과거 고정본에 묶였던 입력 URL과 증거 경로를 새 고정본으로 지정했다. 전력망·아카리의 입력음·도움·완료 시점과 종료 후 소리 정리 검사를 통과했다. [오디오 검사](../evidence/cp23-p2/audio-guide-test.json) |

실행 경로는 저장소 루트 기준이다. `run-checks.py`는 프로세스 출력을 메모리에서 집계하고 안전한 검사 이름과 건수만 기록한다. 기존 브라우저 검사 로더는 대상과 출력 경로를 이 고정본으로 지정하고 민감한 캡처·상태 덤프를 차단한다.

```powershell
node game/world/node_modules/typescript/bin/tsc --noEmit -p game/world/tsconfig.json
node --input-type=module -e "import {build} from './game/world/node_modules/vite/dist/node/index.js';import {resolve} from 'node:path';await build({root:resolve('game/world'),configLoader:'runner',envDir:false,logLevel:'silent',build:{outDir:resolve('docs/evidence/cp23-p2/build'),emptyOutDir:false}})"
$env:XETOPIA_CHECKPOINT_BUILD='../../docs/evidence/cp23-p2/build'
node --import ./game/browser-tests/guide-checkpoint-source.mjs game/world/scripts/checkpoint.mjs cp23-p2
node game/world/scripts/verify-checkpoint.mjs cp23-p2
python -X utf8 docs/evidence/cp23-p2/run-checks.py regression pilot film paired practice policy guide layout layout-ready campaign
python -X utf8 docs/evidence/cp23-p2/run-checks.py audio-guide opening visibility focus opening-campaign reveal
foreach($w in 960,1280,390){foreach($mode in 'pointer','keyboard'){foreach($flow in 'quiz','akari'){
  node game/browser-tests/first-action-pilot.mjs after $flow $w $mode
}}}
foreach($side in 'before','previous'){foreach($flow in 'quiz','akari'){
  node game/browser-tests/first-action-pilot.mjs $side $flow 960 pointer
}}
python -X utf8 docs/evidence/cp23-p2/compare.py
python -X utf8 docs/evidence/cp23-p2/verify-evidence.py
```

고정본 생성 명령은 같은 이름으로 두 번 실행할 수 없다. 이미 고정된 판은 `verify-checkpoint.mjs cp23-p2`로 검사한다. 체크포인트 매니페스트 SHA-256은 `794053f8ee8f8d5d54b1f9b36b2c725279bb2c85c0960b6e33fe004c7ea1318e`다.

이전 고정본 31개의 파일 목록·크기·SHA-256을 검증했다. 최종 빌드 48개 파일이 고정본과 일치했고 세 판의 영상 25편 해시도 일치했다. 기존 증거 폴더와 고정본 `cp23-p1`, 퍼즐 데이터·판정 관련 파일·다른 가이드·패키지·lock·dist·Git 인덱스를 포함한 보호 대상 25개 묶음의 전후 해시가 일치했다. [무결성 기록](../evidence/cp23-p2/integrity.json)

| 아카리 파일 | 수정 전 SHA-256 | 수정 후 SHA-256 |
|---|---|---|
| guide-fragment.html | `4018ad8fc63743c598a01f1e91ba6802c123d1c61e4cf9aeaba795ddd1c14422` | `80c29c6d9b28fbcf4ae601fc96faa24505577830ec35df17429ff84e9f40b4da` |
| run-latest.html | `2efe6e9442e836a7112f806cbda6363ffa34859700108e8c37a5ee32c854dcd3` | `0de94808912aeff8d34ad38ec0e9330e33fe0f068d21335f28bc378a22025e66` |

## 자체 추론과 검수 범위

세 판을 각각 다시 실행해 같은 23개 단계에서 69장의 캡처를 만들었다. 두 기준판에 대해 단계별 비교 23장씩과 세 판 요약 한 장을 만들었다. 규칙 시범은 보이고 연습·실전은 익명 칸 반응만 발췌되며 결과판 전체는 가려진다. 원래 검증기와 호스트 출력에는 가림을 적용하지 않고, 검수용 촬영면에서만 보호한다. [cp22-r2와 비교](../evidence/cp23-p2/compare-cp22-r2-quiz-07b-next.jpg) · [cp23-p1과 비교](../evidence/cp23-p2/compare-cp23-p1-quiz-07b-next.jpg)

녹화 입력 간 대기는 1.25초다. 실전까지의 아카리 전체 녹화는 `akari-part-*.webm`에 시간순으로 나눴고 `akari.webm`은 같은 속도의 18초 발췌다. 새 퀴즈 녹화는 18.75초다. 세 판에서 만든 WebM 18개를 모두 FFmpeg로 끝까지 디코딩했고, 가장 긴 파일은 20초였다. [퀴즈](../evidence/cp23-p2/after/quiz.webm) · [아카리](../evidence/cp23-p2/after/akari.webm) · [길이·디코드 확인](../evidence/cp23-p2/media-check.json)

960×600 포인터에서 대상이 표시된 뒤 첫 입력까지, cp22-r2 → cp23-p1 → cp23-p2 순서로 퀴즈는 1,907 → 1,996 → 3,755ms, 아카리는 1,394 → 1,401 → 1,391ms였다. 자동 대기와 움직이는 대상의 안정화 시간이 포함된다. 여섯 경로에서 감지한 무반응 클릭은 0건이었다. 퀴즈 오답 뒤에는 왕관을 다시 눌렀고, 아카리 오답 뒤에는 도움을 요청했다. [첫 시도 기록](../evidence/cp23-p2/first-try.json)

같은 조건에서 직전 시범판의 정답 확인은 미선택 안내 직후 66.4px, 힌트를 펼쳤을 때 41px 움직였다. 실전 확인하기는 52.5px 움직였다. 새 판의 세 수치는 모두 0px였다. 아카리 단계별 틀 높이 편차도 247.7px에서 0px로 줄었다. [퀴즈 전](../evidence/cp23-p2/previous/quiz-960-pointer.json) · [퀴즈 후](../evidence/cp23-p2/after/quiz-960-pointer.json) · [아카리 전](../evidence/cp23-p2/previous/akari-960-pointer.json) · [아카리 후](../evidence/cp23-p2/after/akari-960-pointer.json)

실전 오답 표식에는 기존 판이 표시하던 상태만 사용했다. 독립 실행 HTML에서는 결과의 돌아가기 버튼이 가이드 개요로 복귀하고 완료 기록을 보존한다. 게임에 삽입된 가이드에서는 같은 버튼이 기존 완료 경로로 장치에 복귀한다.

**TODO(design)** 왕관 동작이 첫 시선을 끄는지, 오답·성공 뒤 다음 행동이 처음 보는 사람에게 분명한지는 Master의 시각 검수와 실제 첫 이용자 관찰에 남긴다. 자동 드라이버의 발견 시간에는 입력 전 대기와 브라우저 조작 시간이 포함된다.

## 명세 이탈과 알려진 문제

- **출력 가림에 이탈이 있었다.** 초기 조회에서 퀴즈 보기 목록과 규칙 예제의 기호 배열·식별자 일부가 도구 출력에 남았다. 과거 영상 검사의 실패 위치를 확인할 때에도 화면 크기 배열과 게임 시작 하트 단언이 출력됐다. 기존 실행 기록은 보존했다. 해당 소스의 값을 이 보고서에 전사하지 않았다.
- 사전 제어 검사는 기본 출력 경로가 허용 범위 밖이어서 `runControl(['check','G-04'])`의 검사를 실행하고 출력 파일 쓰기만 메모리에서 소거했다. C04는 샌드박스 Git 소유자 차이, C05는 제어 도구의 프로세스 조회 제한으로 FAIL이었다. 승인된 HEAD 참조와 실제 해시 `deed7fe0d78f8a689159e8da4a6774cc8f7a99c5`, 두 입력 고정본의 48개 파일씩을 따로 확인했다. 앞선 V-04-r1의 종료 이벤트·exit=0, 현재 G-04-r2의 단일 시작 기록·실행 중 PID·이번 진행 로그도 확인했다. Git 보안 설정은 원래대로다.
- 가이드 원검사는 320px 소개 화면에서 고정 틀 아래의 컨트롤 두 개를 잘림으로 판정했다. 이전 기준은 루트의 화면상 하단과 버튼 하단을 비교한다. 새 레이아웃에서는 루트가 스크롤을 소유하므로 검사용 로더에서 스크롤 가능한 콘텐츠 하단과 비교하고, 실제 스크롤 뒤 맨 아래 버튼 중심의 클릭 대상을 확인했다. 원검사의 실패와 보정 후 20개 뷰 통과를 모두 보존했다. [원검사 결과](../evidence/cp23-p2/legacy/original-scroll-detail.json) · [보정 후 결과](../evidence/cp23-p2/legacy/guide-browser/report.json)
- 과거 오프닝 검사 `film-opening`, `film-focus`, `film-visibility`는 cp23-p2와 cp23-p1 양쪽에서 실패했다. 세 검사 모두 실패한 소스 위치와 오류 종류가 두 고정본에서 일치했다. 재생을 기다리는 시간 초과와 예전 도입부의 초기 하트 단언이 포함된다. 창 포커스·가시성에 대한 과거 검사 통과를 인정하지 않았다. 기준판 대조에는 `G04_PROBE_BASELINE=cp23-p1`을 사용했다. [오프닝](../evidence/cp23-p2/opening-test.json) · [포커스](../evidence/cp23-p2/focus-test.json) · [가시성](../evidence/cp23-p2/visibility-test.json) · [이전 판 오프닝](../evidence/cp23-p2/cp23-p1-opening-test.json) · [이전 판 포커스](../evidence/cp23-p2/cp23-p1-focus-test.json) · [이전 판 가시성](../evidence/cp23-p2/cp23-p1-visibility-test.json)
- 과거 전체 캠페인 드라이버 `film-campaign`도 V00 재생을 기다리는 같은 위치에서 두 판 모두 실패했다. 현행 `film-cel-campaign`의 캠페인 25편 완료와 따로 집계했다. [새 판](../evidence/cp23-p2/opening-campaign-test.json) · [이전 판](../evidence/cp23-p2/cp23-p1-opening-campaign-test.json)
- `film-reveal`은 cp17-r1/r2 연출 후보와 과거 오프닝 프레임을 비교하는 제작 도구다. 새 판과 직전 시범판에서 모두 같은 캡처 준비 단계가 시간 초과로 끝나 프레임 비교를 완료하지 못했다. `film-reference`는 이번 명세의 읽기 범위 밖인 `video/out/`의 과거 마스터를 요구해 실행하지 않았다. 이번 고정본의 영상 파일 동일성은 25편 모두 바이트 해시로 검증했다. [과거 연출 검사](../evidence/cp23-p2/reveal-test.json) · [이전 판 대조](../evidence/cp23-p2/cp23-p1-reveal-test.json)
- 기존 회귀 실패는 `quiz-theme.test.mjs` 11행과 21행의 두 건이다. 실제 사용자 계정의 Git 인증, 외부 서비스, 현장 첫 이용자 평가는 검사 범위 밖이다.

**Commit 여부** 로컬 작업이다. Git stage·commit·push와 배포는 수행하지 않았다.
