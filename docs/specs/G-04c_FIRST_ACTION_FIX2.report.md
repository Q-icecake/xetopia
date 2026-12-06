# G-04 · G-04-r3 · 첫 행동 시범 마지막 집중 수정

## 완료 내용

고정본은 `cp23-p3`다. 같은 23단계를 `cp22-r2`와 `cp23-p3` 두 열로 묶었다. 각 단계의 큰 비교 그림은 두 기준판에 대해 따로 제공한다. [최종 한 장](../evidence/cp23-p3/compare-overview.jpg) · [직전 판과 실전 확인 비교](../evidence/cp23-p3/compare-cp23-p2-akari-11-wrong.jpg)

| 명세 | 구현과 확인 |
|---|---|
| 1.1 실전 확인 | **기존 확인 동작 유지, 표시 수정.** 직전 촬영에서 빨간 ‘다시 확인’은 검증 결과를 가리는 촬영용 CSS가 넣은 문구였다. 이번 판은 같은 자리의 ‘확인하기’를 다시 쓴다. 오류 요약은 일반 문장으로 표시한다. 기존 검증기가 표시한 칸에만 느낌표와 짧은 이유를 붙인다. 기본으로 한 칸의 이유가 보이고 같은 시간 동안 다른 표시 칸을 가리키거나 포커스하면 해당 이유를 볼 수 있다. [확인 직후](../evidence/cp23-p3/after/akari-11-wrong.jpg) |
| 1.1 실전 도움 | **고침.** 마지막으로 만진 칸 쪽을 기준으로 도움을 판 위에 겹쳤다. 도움을 열기 전후 판·확인·도구·도움·연습 다시 보기 위치를 브라우저에서 측정했다. [도움 열기](../evidence/cp23-p3/after/akari-12-help.jpg) |
| 1.1 성공과 복귀 | **고침.** 결과 문구, 밝아진 판, 중앙의 ‘돌아가기 ▶’, 보조 버튼 순서다. 중앙 버튼에 포커스가 간다. 위 바에는 ‘닫기’가 보인다. 독립 시범 주소에서 돌아가면 개발용 장치 목록이 열린다. 캠페인의 얼음 동굴에서는 실제 장치로 돌아간다. [결과](../evidence/cp23-p3/after/akari-13-success.jpg) · [게임 안 장치 사용](../evidence/cp23-p3/device-guide-return.jpg) |
| 1.2 도구 선택 | **고침.** 선택한 전구·표시 도구는 밝은 면에 체크를 표시한다. 다른 도구는 어두운 바탕이 비치는 테두리다. 두 도구를 각각 선택해 계산 밝기를 비교했다. [실전 도구](../evidence/cp23-p3/after/akari-10-challenge.jpg) |
| 1.2 퀴즈 | **고침.** 보기를 고르면 분홍 면과 채운 라디오 점, 오답이면 빨간 ✗, 정답이면 초록 ✓가 보인다. ‘정답 확인’은 처음에는 보조 모양으로 누를 수 있고 보기를 고르면 진한 주 버튼이 된다. 실제 키보드 선택에서 보기 바깥 점선 링을 확인했다. [진입](../evidence/cp23-p3/after/quiz-01-entry.jpg) · [선택](../evidence/cp23-p3/after/quiz-04-selected.jpg) · [오답](../evidence/cp23-p3/after/quiz-05-wrong.jpg) · [정답](../evidence/cp23-p3/after/quiz-07b-next.jpg) |
| 1.2 아카리 첫 화면 | **고침.** ‘★ 실전 혼자 풀기’의 채운 배경을 없애고 안내 글자로 표시했다. 첫 주 행동은 ‘시작’이다. [첫 화면](../evidence/cp23-p3/after/akari-01-entry.jpg) |
| 1.3 소개와 숫자벽 | **고침.** 넘친 숫자벽에서는 추천 테두리·놓기 화살표를 끄고, 그 벽에 영향을 준 최근 전구에 ‘하나 빼기’를 붙인다. 소개와 빛 규칙에서는 어두운 칸의 명도를 낮췄다. 소개의 기존 계기판 움직임을 유지하고 빛 규칙의 숫자에도 짧은 움직임을 줬다. 촬영은 첫 전구의 빛이 퍼져 계기판이 바뀐 뒤에 한다. [소개 반응](../evidence/cp23-p3/after/akari-03-first.jpg) · [빛의 길](../evidence/cp23-p3/after/akari-05-light.jpg) · [하나 빼기](../evidence/cp23-p3/after/akari-07-over.jpg) |

## 변경 파일

- `game/minigames/guides/akari/guide-fragment.html`, `run-latest.html`에 동일한 표시·배치 변경을 적용했다. `game/minigames/guide-host.mjs`에서 아카리 성공 시 상단 복귀 버튼의 표시와 포커스를 정리했다.
- `game/world/src/story.css`에서 첫 퀴즈의 선택·오답·정답·확인·포커스 스타일을 지정했다. `game/world/src/story-main.ts`에서 시범 바로가기 주소를 새 고정본에 연결했다.
- `game/verification/first-action-pilot.test.mjs`, `game/browser-tests/first-action-pilot.mjs`, `first-action-observe.mjs`, `first-action-regression.mjs`에서 검사 대상, 측정, 촬영 가림과 게임 안 복귀 촬영을 갱신했다.
- `game/checkpoints/cp23-p3/**`, `game/checkpoints/index.json`, `docs/evidence/cp23-p3/**`와 이 보고서가 산출물이다.

현재 소스에서 도움 배치는 `guide-fragment.html` 428·859행, 도구·배지 표현은 437행 부근, 숫자벽 시범은 831행, 확인 직후의 이유 표시는 959행 부근이다. 상단 복귀는 `guide-host.mjs` 37행, 퀴즈 포커스·선택·확인 스타일은 `story.css` 79행부터, 시범 주소는 `story-main.ts` 46행에서 확인할 수 있다.

## 검사와 한계

| 검사 | 실제 결과 |
|---|---|
| TypeScript·기존 회귀 | TypeScript 통과. 회귀 185/187, 기존 두 실패 위치 일치. [회귀 집계](../evidence/cp23-p3/regression-test.json) |
| 첫 행동 단위 | 11/11 통과. 다음·Enter·Space·Esc·닫기·연타 완료 1회, 하트·중복 오답, 다른 가이드의 기본 타이머, 아카리 검증기 동일 입력을 포함한다. [단위 집계](../evidence/cp23-p3/pilot-test.json) |
| Edge 158.0.4370.45 | 1280×800·960×600·390×844에서 포인터·키보드로 퀴즈와 아카리를 끝까지 진행했다. 12/12, 페이지·콘솔 오류 0건, 외부 요청 0건. [환경별 기록](../evidence/cp23-p3/after/) |
| 퀴즈 피드백 | 세 크기에서 안내·오답·힌트 전후 확인 버튼 이동량 0px. 오답 뒤 검사한 682프레임 중 선택 체크가 남은 프레임 0개. 키보드 세 경로 모두 실제 보기의 바깥 점선과 3px 오프셋을 확인했다. 오답 문구 대비 11.51:1. [모바일 키보드 기록](../evidence/cp23-p3/after/quiz-390-keyboard.json) · [연출 측정](../evidence/cp23-p3/presentation-metrics.json) |
| 아카리 확인·도움 | 여섯 환경 모두 확인 이후 주 버튼 1개, 확인 전후 버튼 이동량 0px, 도움 열기 전후 관련 요소 최대 이동량 0px. 960×600 포인터에서 도움 열기 이동량은 cp22-r2 → cp23-p2 → cp23-p3 순서로 158.4 → 116.7 → 0px였다. 이유가 사라지기까지 1512ms를 관찰했다. [직전 판](../evidence/cp23-p3/previous/akari-960-pointer.json) · [새 판](../evidence/cp23-p3/after/akari-960-pointer.json) |
| 도구·결과 | 두 도구를 번갈아 선택했다. 960×600에서 배경 알파를 합성한 상대 밝기는 선택 0.875, 비선택 0.048이었다. 모든 환경에서 선택 쪽이 밝았다. 결과 화면의 출구는 중앙 복귀 1개와 닫기 1개였고 상단 복귀는 0개였다. 세 판의 녹화 경로에서 실제 결과판의 모든 흰 칸이 밝아졌음을 검증했다. [도구·결과 측정](../evidence/cp23-p3/after/akari-960-pointer.json) |
| 가이드·오디오 | 아카리 재개·복귀 등 4개 검사와 20개 뷰, 호스트·독립판 레이아웃 20개, 규칙 진행 버튼 4개 뷰 통과. 직전 검사에서 도입한 내부 스크롤 기준과 실제 하단 버튼 히트 테스트를 유지했다. 과거 드라이버의 아카리 결과 복귀 대상은 새 중앙 버튼으로 연결했다. 오디오 가이드 검사도 통과했다. [가이드](../evidence/cp23-p3/legacy/guide-browser/report.json) · [레이아웃](../evidence/cp23-p3/legacy/guide-layout/report.json) · [오디오](../evidence/cp23-p3/audio-guide-test.json) |
| 영상·캠페인 | 서버·결과·가이드 시계 93/93. 세 가이드의 영상 시청·생략 대조, 연습 재진입, 재생 정책, 파일 누락, 맵 재시작 통과. 물리 입력으로 캠페인 영상 25편을 재생했고 V22·V23·V24 재생 중 가이드 시간 증가량은 각각 0ms였다. [영상 단위](../evidence/cp23-p3/film-test.json) · [시청·생략 대조](../evidence/cp23-p3/paired-guides.json) · [캠페인](../evidence/cp23-p3/campaign/report.json) |
| 캡처·녹화 | 세 판 × 23단계로 캡처 69장, 단계별 비교 46장, 최종 두 열 요약 한 장과 게임 안 장치 사용 한 장. 입력 사이 대기 1.25초. 긴 아카리 경로는 시간순 분할했다. WebM 18개가 FFmpeg 전체 디코드를 통과했고 최장 20초였다. [녹화 검사](../evidence/cp23-p3/media-check.json) |

## 원본 보존

고정본 빌드 48개 파일이 매니페스트·빌드 입력과 일치했다. 새 매니페스트 SHA-256은 `f40d3a244c97570d10131728924b5ca968594cf8478c5f587f037b38e5a8d267`다. 이전 고정본 32개의 목록·크기·파일별 SHA-256을 검증했다. 이전 고정본·증거, 퍼즐 데이터·모델·다른 가이드, package·lock, dist, Git 인덱스 등 보호 대상 28개 묶음의 전후 해시가 일치했다. 네 고정본의 영상 25편 해시도 일치했다. [무결성 기록](../evidence/cp23-p3/integrity.json)

아카리 내장 문제 데이터·검증기·도움 문구·도움 영역·판 조작/규칙 반응 코드 다섯 부분은 cp23-p2 번들, cp23-p3 번들, 현재 가이드 소스에서 동일했다. 독립 HTML에 같은 가이드 본문이 정확히 한 번 들어 있다. [부분별 SHA-256](../evidence/cp23-p3/guide-source-integrity.json)

| 아카리 파일 | 수정 전 SHA-256 | 수정 후 SHA-256 |
|---|---|---|
| guide-fragment.html | `80c29c6d9b28fbcf4ae601fc96faa24505577830ec35df17429ff84e9f40b4da` | `b1bd45c674005d30e35736c1f25b51d8e94df47ec393a0658d127097d5e077ae` |
| run-latest.html | `0de94808912aeff8d34ad38ec0e9330e33fe0f068d21335f28bc378a22025e66` | `10c77b1630739d2ff477d447ae0ea258fb5b4abea908c85b6076e53e3061cb3a` |

## 재현 명령

저장소 루트의 PowerShell에서 실행했다. 빌드는 증거 폴더를 출력 대상으로 쓰고 Vite 환경 파일 로딩을 끈다. 고정본 생성 명령은 새 이름에 한 번만 쓸 수 있다. 현재 고정본의 재검사에는 검증 명령을 사용한다.

```powershell
node game/world/node_modules/typescript/bin/tsc --noEmit -p game/world/tsconfig.json
node --input-type=module -e "import {build} from './game/world/node_modules/vite/dist/node/index.js';import {resolve} from 'node:path';await build({root:resolve('game/world'),configLoader:'runner',envDir:false,logLevel:'silent',build:{outDir:resolve('docs/evidence/cp23-p3/build'),emptyOutDir:false}})"
$env:XETOPIA_CHECKPOINT_BUILD='../../docs/evidence/cp23-p3/build'
node --import ./game/browser-tests/guide-checkpoint-source.mjs game/world/scripts/checkpoint.mjs cp23-p3
node game/world/scripts/verify-checkpoint.mjs cp23-p3
python -X utf8 docs/evidence/cp23-p3/run-matrix.py
python -X utf8 docs/evidence/cp23-p3/run-checks.py regression pilot film paired practice policy guide layout layout-ready campaign audio-guide opening visibility focus opening-campaign reveal
python -X utf8 docs/evidence/cp23-p3/run-checks.py campaign
python -X utf8 docs/evidence/cp23-p3/run-matrix.py --media
python -X utf8 docs/evidence/cp23-p3/compare.py
python -X utf8 docs/evidence/cp23-p3/verify-evidence.py
```

로컬 서버는 `node game/server.mjs`로 연다. 세 주소 모두 HTTP 200과 고정본 파일 내용 일치를 확인했다. [전체 게임](http://127.0.0.1:5173/checkpoints/cp23-p3/) · [갸루 첫 퀴즈](http://127.0.0.1:5173/checkpoints/cp23-p3/?firstAction=gyaru) · [아카리 독립 시범](http://127.0.0.1:5173/checkpoints/cp23-p3/puzzles.html?puzzle=akari)

## 자체 추론과 검수 한계

- 오류가 여럿일 때 문구가 서로 가리지 않게 최근에 만진 오류 칸 또는 기존 표시 칸 하나에 이유를 먼저 보인다. 나머지 기존 오류 칸에서도 같은 1.5초 동안 포커스·가리키기로 해당 이유를 볼 수 있다. 위치를 추천하는 로직은 소개의 숫자벽 시범에만 쓴다.
- 독립 시범의 ‘돌아가기’는 개발용 목록으로 이어진다. 게임 안 증거는 실제 얼음 동굴 장치 앞 → 가이드 재진입 → 성공 전환 영상 종료 → 열린 장치 앞에서 입력 가능 순서로 찍었다. 복귀 화면은 중앙에서 실제 게임 캔버스가 입력 대상인지 검사한 뒤 촬영했다.
- 소개·규칙의 예제는 명세대로 보인다. 연습·실전의 판은 가리고 위치를 알 수 없는 칸 반응만 발췌했다. 성공 캡처에는 실제로 밝아진 칸 한 개를 발췌하고, 별도로 전체 플레이 가능 칸이 밝아진 상태인지 브라우저에서 검사했다. 퀴즈 보기·풀이·정답 문구와 하트 총량은 촬영면에서 가렸다.
- 첫 시도 기록은 드라이버가 실제 입력을 보낸 시간·대상이다. 녹화용 대기와 브라우저 대기 시간이 포함된다. [첫 시도 기록](../evidence/cp23-p3/first-try.json) · [퀴즈 녹화](../evidence/cp23-p3/after/quiz.webm) · [아카리 녹화](../evidence/cp23-p3/after/akari.webm)

## 명세 이탈과 알려진 문제

1. **출력 가림 이탈.** 소스 조회 중 첫 퀴즈의 보기·정답 정의 일부와 검사 소스의 초기 상태 수치 일부가 도구 실행 기록에 노출됐다. 조회 방식과 촬영 가림을 보강했다. 해당 값을 이 보고서에 전사하지 않았다. 기존 실행 기록은 보존했다.
2. 기존 회귀 실패는 `quiz-theme.test.mjs` 11행과 21행 두 건이다. 과거의 `film-opening`, `film-visibility`, `film-focus`, `film-campaign`, `film-reveal`도 실패했다. 보존된 `cp23-p2` 결과와 오류 종류·원래 소스의 실패 위치를 대조했다. 옛 오프닝의 재생 대기 및 초기 상태 가정이 포함된다. `film-reveal`은 가림을 위한 메모리 선언 한 줄의 위치 차이를 보정해 대조했다. [과거 검사 대조](../evidence/cp23-p3/historical-probes.json)
3. `film-reference`는 `video/out/film-v5/V00/DC/r3/V00-DC.mp4` 마스터를 읽어야 한다. 이번 읽기 범위 밖이며, 게임의 고정본 매니페스트에도 원본 SHA-256과 같은 영상이 없었다. 이 원본 표시 검사는 미실행이다. 현재 배포용 영상의 바이트 동일성과 전체 캠페인 재생은 각각 검사했다.
4. 레지스트리의 `dispatch.name`에는 직전 기록명이 남아 있다. 이번 승인 명세, 레지스트리의 다음 실행, 실제 `.codex-runs` 기록에 따라 실행명을 `G-04-r3`로 보고한다. Master가 실행 직전에 만든 제어 검사에서 C04(승인·기준), C05(실행), C06(경로)은 PASS였다. 기준 HEAD는 `deed7fe0d78f8a689159e8da4a6774cc8f7a99c5`다.

**TODO(design)** 주 행동과 피드백을 처음 보는 이용자가 실제로 구별하는지는 Master와 현장 이용자 검수에 남긴다.

**Commit 여부** 없음. 인증·외부 서비스 연결이나 배포 없이 로컬에서 검사했다. Git stage·commit·push, 설치, package·lock 변경은 없었다.
