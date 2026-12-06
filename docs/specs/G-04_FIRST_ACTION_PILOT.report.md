# G-04 · G-04-r1 · 첫 행동 시범

## 실행과 비교

저장소 루트에서 `node game/server.mjs`를 실행한다. 갸루 바로가기는 이 시범 고정본에서만 첫 열쇠를 가진 상태로 첫 상자 앞에서 시작한다. 실제 상자 진입 함수가 하트·판정·영상 복귀를 처리한다. 아카리는 기존 독립 점검 화면을 사용한다.

- [캠페인](http://127.0.0.1:5173/checkpoints/cp23-p1/) · [갸루 첫 퀴즈](http://127.0.0.1:5173/checkpoints/cp23-p1/?firstAction=gyaru) · [아카리 가이드](http://127.0.0.1:5173/checkpoints/cp23-p1/puzzles.html?puzzle=akari)
- [전후 비교 한 장](../evidence/cp23-p1/compare-overview.jpg) · [변경 전 캡처](../evidence/cp23-p1/before/) · [시범판 캡처](../evidence/cp23-p1/after/)
- 갸루 영상 [변경 전](../evidence/cp23-p1/before/quiz.webm) · [시범판](../evidence/cp23-p1/after/quiz.webm). 아카리 영상 [변경 전](../evidence/cp23-p1/before/akari.webm) · [시범판](../evidence/cp23-p1/after/akari.webm).

## 변경 전 조사와 구현

`cp22-r2`의 캠페인에서 키보드로 첫 열쇠를 얻고 상자를 열었다. 아카리는 고정본의 점검 메뉴에서 소개, 세 규칙, 연습, 실전 검증, 복귀까지 조작했다. 개선 묶음의 실행 요약 6절과 화면 자료 4장을 참고했다.

| 장면 | 기준판에서 관찰한 동작 | 시범판 |
|---|---|---|
| 갸루 진입 | 첫 보기에는 포커스가 있었고 실제 선택 표시는 비어 있었다. | 왕관이 첫 포커스를 받고 두 번 움직인다. 왕관을 건너뛰고 보기를 골라도 즉시 선택된다. 포커스는 점선, 선택은 채운 표시·테두리·체크로 구별한다. |
| 미선택 확인, 도움, 장식 | 확인 근처의 기존 안내와 요청형 힌트가 작동했다. 사슬·리본과 왕관 장식이 있었다. | **기존 유지.** 장식 뒤 배경의 밝기만 낮췄다. |
| 갸루 오답 | 고른 보기에 오답 표시와 하트 반응이 나왔다. | 고른 보기가 짧게 흔들리고 왕관에 재시도 표시가 뜬다. 동일한 오답의 중복 차감 방지는 기존 유지. |
| 갸루 정답 | 700ms 뒤 자동으로 상자가 닫혔다. | 왕관에서 고른 보기로 음표가 1.1초 동안 이동한 뒤 **다음 ▶**이 포커스를 받는다. 동작 줄이기에서는 바로 버튼이 나온다. 닫기와 Esc도 같은 검증 완료를 전달한다. |
| 아카리 소개·첫 조작 | 눌러 볼 칸에 이미 움직이는 표식이 있었다. 전구에서 칸별로 빛이 퍼지고 벽 뒤는 어두웠다. | **기존 유지.** 소개·규칙·연습·실전 순서와 빛의 이동을 그대로 사용한다. |
| 충돌·숫자벽 | 충돌한 전구에 경고가 떴다. 숫자벽 규칙 예제는 개수도 표시했다. | 실제 충돌 쌍 사이에만 줄무늬를 그리고 양쪽 전구를 함께 흔든다. 부족한 개수는 빈 점, 채운 개수는 찬 점, 넘친 개수는 ×로 해당 벽에 표시한다. |
| 요청형 도움 | 기존 도움은 판 옆 조작 패널에서 펼쳐졌다. | 같은 도움 내용을 마지막으로 만진 칸과 가까운 판 가장자리로 옮긴다. 아직 만진 칸이 없으면 판 아래에 붙는다. |
| 실전 복귀 | 결과를 열면 공통 타이머가 800ms 뒤 복귀시켰다. | 아카리의 검증된 실전 결과에서 **돌아가기 ▶**을 직접 누른다. 스도쿠와 전력망은 기본 타이머를 사용한다. |

## 변경 파일과 근거

| 파일 | 변경 위치와 이유 |
|---|---|
| `game/minigames/choice.mjs` | 48행부터 첫 퀴즈의 표시 상태를 관리한다. 69행부터 결과 연결과 다음 버튼을 처리한다. 기존 제출·하트 코드와 완료 1회 보장을 사용한다. |
| `game/world/src/story.css` | 67행부터 첫 퀴즈의 포커스·선택·움직임·대비를 지정한다. |
| `game/world/src/story-main.ts` | 46행과 336행 부근에서 고정본 전용 점검 URL을 기존 첫 상자에 연결한다. |
| `game/minigames/guide-contract.mjs` | 97행의 타이머에 기본값이 켜진 선택 인자를 추가했다. |
| `game/minigames/guide-host.mjs` | 17행부터 아카리에만 자동 복귀를 끄고 결과 버튼을 표시한다. 결과를 다시 열 때도 복귀 버튼으로 포커스를 준다. |
| `game/minigames/guides/akari/guide-fragment.html`, `run-latest.html` | fragment 423·627·644·824행, 독립판 442·646·663·843행에 충돌 흔들림·줄무늬·숫자벽 점·도움 위치를 구현했다. 표시에는 기존 검증기 결과를 사용한다. 독립판에 같은 fragment가 정확히 한 번 포함된다. |
| `game/checkpoints/index.json`, `game/checkpoints/cp23-p1/` | 시범 항목, 실행 파일, 자산 해시 목록. |
| `game/verification/first-action-pilot.test.mjs`, `game/browser-tests/first-action-*.mjs` | 완료·판정 계약, 접근성 입력, 전후 재현, 민감한 출력 보호, 기존 검사 연결. |
| `docs/evidence/cp23-p1/`, 본 보고서 | 증거, 재현 스크립트, 검사 결과. |

## 사전 확인과 명세 이탈

작업 승인 상태는 `verified`였다. `node tools/control/cp.mjs check G-04`는 C04에서 Git 소유자 차이로 기준 커밋 확인에 실패했고, C05에서 프로세스를 조회하지 못해 현재 작업을 UNKNOWN으로 분류했다. HEAD가 가리킨 master 참조는 승인 커밋 `deed7fe0d78f8a689159e8da4a6774cc8f7a99c5`와 일치했다. 실행 로그에 이 세션의 첫 진행 메시지가 있고 G-04 실행 기록이 한 개임을 확인했다. `verify-checkpoint.mjs cp22-r2`도 48개 파일을 검증했다. Git 설정이나 사용자 인증 상태는 변경하지 않았다.

- 공통 규칙이 지정한 사전 검사를 직접 실행하면서 도구가 `docs/control/out/check-G-04.json`을 기록했다. 명세 7절의 허용 경로 밖에 발생한 쓰기다.
- 최초 Edge 기동 확인은 임시 폴더를 명시하기 전에 실행해 그 한 번의 임시 쓰기 위치는 확인하지 못했다. 이후 검사 프로필과 임시 출력은 시범 증거 폴더로 지정했다.
- 초기 기존 검사 소스 조회에서 가림 필터가 일부 보호 값을 걸러내지 못해 도구 출력에 노출됐다. 해당 값은 이 보고서에 재기재하지 않았다. 이후 조회는 식별자와 집계값 위주로 제한했다.
- 기존 브라우저 검사는 원래 고정본·출력 경로가 고정돼 있거나 실패 시 판을 저장한다. `first-action-regression.mjs`는 검사 프로세스 안에서만 대상과 출력 경로를 바꾸고, 민감한 화면·덤프 출력을 끈다. 가이드 레이아웃의 크기·스크롤·버튼 접근성 검사는 실행한다. 영상 테스트용 빌드는 같은 메모리 빌드에서 생성된 공유 청크를 함께 제공한다.
- 자동 승인 검토가 중간 생성물과 검사 프로필의 삭제를 정책상 차단했다. 매니페스트 해시가 일치한 중간 빌드 파일만 대상으로 한 정리도 차단됐다. `docs/evidence/cp23-p1/work/`에 중간 후보·임시 프로필이 남아 있다. 최종 실행본은 `game/checkpoints/cp23-p1/`, 검수용 미디어는 `before/`, `after/`, `compare-*.jpg`에 있다.

## 자체 추론과 검수 범위

아카리 도움의 기준으로 플레이어가 직접 만진 칸을 사용했다. 갸루의 시선 이동에는 기존 왕관과 음표를 사용했다. 이 두 표현과 전후의 강조 정도는 Master 디자인 검수 항목이다. 확인된 스토리·영상 연출 승인은 별도 단계다.

전후 기록의 발견 시간·다음 행동·도움 사용은 Edge 자동 입력의 관찰값이다. 사람의 첫 플레이나 축제 현장 사용성은 측정하지 않았다. [첫 시도 기록](../evidence/cp23-p1/first-try.json)

영상 검증에는 현행 `film-*.test.mjs`와 I-03/I-03b의 캠페인·가이드 비교·연습 재진입·재생 정책 드라이버를 사용했다. CP17 전용 오프닝 분석과 `video/out`의 옛 마스터를 읽는 프레임 비교 도구는 이번 시범에서 재실행하지 않았다.

960×600 포인터 실행에서 갸루는 장난감, 아카리는 소개 시작 버튼을 먼저 눌렀다. 아카리의 발견 시간은 그 뒤 조작할 소개 전구가 나타난 시점부터 쟀다. 캡처 준비와 Playwright의 움직이는 대상 안정 대기도 포함된다.

| 흐름 | 대상 표시 후 첫 조작까지, 변경 전 → 시범판 | 반응 없는 클릭 | 오답 뒤 다음 행동 | 도움·전이 |
|---|---:|---:|---|---|
| 갸루 | 589 → 2,073ms | 두 판 모두 0 | 왕관 다시 누르기 | 두 판 모두 도움 요청 |
| 아카리 | 126 → 162ms | 두 판 모두 0 | 실전 도움 요청 | 두 판 모두 기존 도움 카운터 2회. 연습과 실전에서 직접 전구를 놓고 검증 완료 |

## 원본 보존

| 아카리 파일 | 수정 전 SHA-256 | 시범판 SHA-256 |
|---|---|---|
| guide-fragment.html | `a0784ccff9d86d016d75b84592810182c1cc7c8739dda158c674bc479f0d5b5b` | `4018ad8fc63743c598a01f1e91ba6802c123d1c61e4cf9aeaba795ddd1c14422` |
| run-latest.html | `7228b0950100201a27d10543e078127420d25b48da5aa36cac40aa88c663f684` | `2efe6e9442e836a7112f806cbda6363ffa34859700108e8c37a5ee32c854dcd3` |

문제 데이터, 다른 두 가이드, 모델·브리지·캠페인, 보스·미디어, 기존 dist, 패키지·lock, Git 인덱스를 포함한 21개 보호 묶음의 전후 해시가 일치했다. 이전 고정본 30개는 각각의 파일 목록·크기·해시를 확인했다. 기준판과 시범판에 들어간 영상 25편의 파일명과 SHA-256이 모두 일치했다. [무결성 기록](../evidence/cp23-p1/integrity.json)

## 수정 과정에서 확인한 문제

- 첫 개발용 바로가기는 일시정지 상태에서 퀴즈를 열어 오답 하트 반응이 캠페인과 달랐다. 첫 상자 앞에서 기존 `openRiddle`을 호출하도록 고쳤다.
- 새로 놓은 전구에서는 점등 CSS가 충돌 흔들림보다 우선하는 경우가 있었다. 두 전구의 계산된 애니메이션을 검사하고, 충돌 표시가 우선하도록 고쳤다. 줄무늬의 양 끝도 전구 중심에서 멈춘다.
- 검사용 화면은 아카리의 현재 위치를 추적할 수 없도록 실제 칸 한두 개의 반응만 같은 자리에 보여 준다. 실전 결과의 판 전체를 덮고, 퀴즈 정답을 고르기 전부터 보기 영역을 흐리게 가린다.

## 검사 재현

아래 명령은 저장소 루트 기준이다. `run-checks.py`는 각 명령을 순서대로 실행하고 TAP 원문 대신 건수·실패 파일 위치만 저장한다. 기존 고정본과 과거 증거 경로를 보호하기 위해 G-04 검사용 로더를 사용한다.

```powershell
node game/world/node_modules/typescript/bin/tsc --noEmit -p game/world/tsconfig.json
node --test game/verification/session.test.mjs game/verification/guide.test.mjs game/verification/learning.test.mjs game/verification/video-proof.test.mjs game/verification/sudoku-challenge.test.mjs 'game/world/tests/*.test.mjs'
node --test game/verification/first-action-pilot.test.mjs
python -X utf8 docs/evidence/cp23-p1/run-checks.py film paired practice campaign policy guide layout layout-ready
node game/browser-tests/first-action-pilot.mjs before quiz 960 pointer
node game/browser-tests/first-action-pilot.mjs before akari 960 pointer
foreach ($w in 1280,960,390) {
  foreach ($flow in 'quiz','akari') {
    foreach ($inputMode in 'pointer','keyboard') {
      node game/browser-tests/first-action-pilot.mjs after $flow $w $inputMode
    }
  }
}
python -X utf8 docs/evidence/cp23-p1/compare.py
```

Vite는 기존 설치본과 설정을 사용했다. `envDir:false`, `configLoader:'runner'`로 실행하고 빌드 디렉터리를 시범 증거 경로로 지정했다. 새 고정본을 만들 때는 기존 입력 경로 전환 로더를 사용했다. 이미 생성된 고정본의 재검증에는 마지막 명령 하나만 필요하다.

```powershell
node --input-type=module -e "import {build} from './game/world/node_modules/vite/dist/node/index.js';import {resolve} from 'node:path';await build({root:resolve('game/world'),configLoader:'runner',envDir:false,logLevel:'error',build:{outDir:resolve('docs/evidence/cp23-p1/build'),emptyOutDir:false}})"
$env:XETOPIA_CHECKPOINT_BUILD='../../docs/evidence/cp23-p1/build'
node --import ./game/browser-tests/guide-checkpoint-source.mjs game/world/scripts/checkpoint.mjs cp23-p1
node game/world/scripts/verify-checkpoint.mjs cp23-p1
```

미공개 후보는 별도 생성 경로에서 상호작용을 확인한 뒤 증거의 `build/`에서 고정했다. 같은 소스를 `build/`에 직접 다시 빌드해도 48개 파일의 개수·크기·SHA-256이 최종 고정본과 일치했다. 최종 `checkpoint.json`의 SHA-256은 `f2dc2b87010b6602c8b12a150f01c3f8cca6f4e152f74d435da41f561978786c`이다.

## 검사 결과

| 검사 | 실제 결과 |
|---|---|
| TypeScript·빌드·고정본 검증 | 타입 검사 통과. 빌드와 고정본 48개 파일 일치. 로컬 5173의 캠페인·두 바로가기 모두 HTTP 200. |
| 비덮어쓰기 회귀 | 변경 전·후 모두 187건 중 185건 통과. 기존 `quiz-theme.test.mjs` 11행·21행 두 건만 실패했다. 새 실패 0건. [실행 결과](../evidence/cp23-p1/regression-test.json) |
| 새 단위 검사 | 10/10 통과. 다음 클릭·Enter·Space·Esc·닫기·연타, 애니메이션 중 조기 닫기, 제출·하트 전후 비교, 공통·수동 타이머, 기준판과 시범판의 아카리 검증기 대조. [실행 결과](../evidence/cp23-p1/pilot-test.json) |
| Edge 158.0.4370.45 | 1280×800, 960×600, 390×844 각각 두 흐름을 포인터와 키보드로 끝까지 실행했다. 12/12 통과, 페이지 오류·콘솔 오류와 외부 요청 모두 0건. 캠페인과 바로가기 모두 오답 −1, 같은 오답 재확인 0, 정답 +1이었다. |
| 기존 아카리 가이드 | 실제 조작·재개·실전 복귀와 20개 뷰 검사 통과. 호스트와 독립판 20개 레이아웃 및 규칙 진행 버튼 4개 뷰 비교 통과. [브라우저](../evidence/cp23-p1/legacy/guide-browser/report.json) · [레이아웃](../evidence/cp23-p1/legacy/guide-layout/report.json) · [진행 버튼](../evidence/cp23-p1/legacy/guide-layout-rules-ready/report.json) |
| 영상 결과·서버·가이드 시계 | 93/93 통과. 결과 경로 75건과 필수 재생 6건을 포함한다. [실행 결과](../evidence/cp23-p1/film-test.json) · [결과 계약](../evidence/cp23-p1/film-results.json) |
| 가이드 전환 영상·재시도 | 세 가이드 모두 전환 영상을 보거나 생략한 경우의 검증 결과·완료 횟수·도움 횟수가 일치했다. 실전에서 연습으로 돌아와 재진입하는 흐름과 자동재생·수동 재생·파일 누락·맵 재시작 검사도 통과했다. [가이드 비교](../evidence/cp23-p1/paired-guides.json) · [연습 재진입](../evidence/cp23-p1/practice-replay.json) · [재생 정책](../evidence/cp23-p1/browser-policy.json) |
| 최종 고정본 전체 캠페인 | 실제 이동·퀴즈·장치·보스·새 게임을 거치며 영상 25편이 지정 순서로 실행됐다. 페이지 오류 0건. V22·V23·V24 재생 중 가이드 기록 증가량은 세 건 모두 0ms였다. 재개 뒤 기록 증가량은 각각 191·191·190ms로 경과 시간과 일치했다. [캠페인 기록](../evidence/cp23-p1/campaign/report.json) |
| 캡처·녹화 | 960×600 JPG 46장, 단계별 나란히 비교 23장, 요약 1장. 갸루 WebM은 전후 2.5초·5.5초, 아카리는 19.833초·20.666초다. 4개 모두 FFmpeg 전체 디코딩 통과. [미디어 검사](../evidence/cp23-p1/media-check.json) |

**인계 상태** — 로컬 시범판, 전후 증거와 engineering 검증 완료. Master의 시각·사용성 검수와 실제 첫 이용자 관찰은 남아 있다. Git 인덱스의 해시는 작업 전과 일치하며 커밋·푸시·배포는 없었다.
