# I-03 / I-03-r1

## 완료 내용

승인된 셀 영상 V00–V24를 G1의 재생 시점에 연결하고 로컬 고정본 `cp22-r1`을 만들었다. 영상 25편의 합계는 **47,376,525바이트**다. 고정본의 페이로드 48개는 분리 빌드와 경로·바이트·SHA-256이 모두 같다. 전체 인수 조건은 부분 충족이다. 기존 회귀 실패 두 건, 연습→실전 영상 중 가이드 내부 시간 누적, 도구 출력의 퍼즐 정보 노출을 아래에 기록했다. [고정본](../../game/checkpoints/cp22-r1/checkpoint.json) · [번들 대조](../evidence/cp22-r1/bundle.json)

## 변경 파일

| 파일 | 변경 이유 |
|---|---|
| `game/world/src/film-catalog.ts` | 25개 파일과 순서, 필수 6편, 장치별 시점, 다음 파일 하나의 경로를 관리한다. `fileOverrides.V00` 한 항목으로 이전 감독판을 선택할 수 있다. |
| `game/world/src/film-director.ts` | 한 판에서 요청한 영상과 끝까지 본 영상을 따로 기억한다. 가이드가 이미 공개한 읽기 전용 인터페이스에서 연습 통과와 실전 진입을 관찰한다. |
| `game/world/src/film-player.ts`, `game/world/src/film.css`, `game/world/index.html` | 캔버스에 맞춘 모달 영상, 소리 있는 수동·자동 재생, 건너뛰기, 첫 프레임 8초·재생 정체 10초 감시, 한 편 미리 불러오기와 280ms 화면 전환을 구현했다. 동작 줄이기 설정에서는 잔상을 생략한다. |
| `game/world/src/story-main.ts`, `game/audio/link.mjs` | 기존 판정이 끝나는 위치와 E 입력에 재생 요청을 붙였다. 월드 입력·step을 막고, 기존 Web Audio 컨텍스트를 `film` 사유로 정지·재개한다. |
| `game/media/film/v5cel/` | 게임용 MP4 25개와 편별 출처·명령·품질 측정값을 담은 `provenance.json`을 추가했다. |
| `game/world/tests/film-player.test.mjs`, `game/verification/film-results.test.mjs` | 새 게임, 재시청 정책, 감시 시간과 결과 불변성을 검사한다. 이전 고정본의 V00 결과 회귀도 보존했다. |
| `game/browser-tests/film-local.mjs`, `film-cel-campaign.mjs`, `film-cel-policy.mjs`, `film-cel-practice.mjs`, `film-result-fixture.mjs` | 실제 Edge 캠페인, 자동 재생 차단, 맵 사망, 연습 복습, 75가지 종료 경로를 검사한다. 시험용 재생 호출은 메모리 빌드에만 추가한다. |
| `game/checkpoints/cp22-r1/`, `game/checkpoints/index.json`, `game/server.mjs` | 새 고정본, 목록 한 항목, 로컬 서버 시작 안내 주소 한 줄을 추가·갱신했다. |
| `docs/evidence/cp22-r1/`, `docs/CP22_VERIFICATION.md`, 이 보고서 | 변환·무결성·프레임 비교 스크립트, 분리 빌드, 결과 수치와 비교 그림을 담았다. |

## 재생 시점

아래 줄 번호는 이번 납품 소스 기준이다. 장치별 편 번호는 [영상 목록](../../game/world/src/film-catalog.ts)에 있다.

| 편 | 실제 조건과 코드 위치 |
|---|---|
| V00 | `story-main.ts:49,323`에서 한 판의 재생기를 새로 만들고 게임 부팅 후 재생한다. 새 게임은 같은 탭에서도 첫 시청이다. |
| V01 · V03 | 갸루의 첫 상자·둘째 장치에서 E를 누르고 열쇠와 거리가 맞을 때 `story-main.ts:195,227`이 요청한다. 기존 열쇠 연출과 퍼즐 열기는 영상 뒤에 이어진다. |
| V02 · V04 | V02는 현재 시도의 선택 결과 검증과 월드 수락 뒤 `story-main.ts:191`에서 요청한다. V04는 스도쿠 bridge 검증 뒤 `story-main.ts:76,79`에서 요청한다. |
| V05 · V10 · V15 | 각 맵의 실제 출구 E에서 `world.useExit()`와 `campaign.advance()`가 모두 성공한 뒤 `story-main.ts:233,242`가 요청한다. |
| V06 · V08 / V11 · V13 | 무인도 / 아이스 첫 상자·둘째 장치 진입. `story-main.ts:227`에서 요청한다. |
| V07 · V09 / V12 · V14 | 무인도 / 아이스 첫 상자·실전 정답의 기존 bridge 검증 및 월드 수락 뒤 `story-main.ts:76,80,81,83,84`에서 요청한다. |
| V16 · V18 / V17 · V19 | 공포의 두 상자 진입은 `story-main.ts:227`, 각 시도의 실제 정답은 `story-main.ts:76,82`에서 요청한다. |
| V20 | 공포 출구에서 두 기존 조건 함수가 성공한 뒤 `story-main.ts:233,242`에서 요청한다. 첫 재생이 끝나면 기존 `enterBoss`가 전투를 연다. 같은 한 판의 재도전은 바로 전투로 들어간다. |
| V21 | `story-main.ts:171,177`에서 실제 전투 스냅샷과 결과를 캠페인이 수락하고 엔딩 단계로 바뀐 뒤에만 요청한다. |
| V22 · V23 · V24 | `story-main.ts:220,221`에서 가이드 관찰을 연결한다. `film-director.ts:24`에서 연습→실전 단계 전환과 기존 검증기의 연습 통과를 함께 확인한다. |

미니게임에 알림을 추가한 줄은 0개다. 기존 가이드 인터페이스로 세 전환을 확인할 수 있었다. 세 가이드와 스도쿠 필수 원리 체험은 원본 해시 대조 대상에 포함했다. [보호 파일 대조](../evidence/cp22-r1/protected-after.json)

## 테스트와 한계

| 실행한 명령 | 결과 |
|---|---|
| `node game/world/scripts/verify-checkpoint.mjs cp21-r3` | 기존 파일 24/24 통과. 실제 Git HEAD의 분기 ref가 승인 SHA `64e5c7741819e9d9ec4b34833e4a00aab20849ed`와 일치했다. |
| `python -B docs/evidence/cp22-r1/media.py` | 25/25 통과. 10,515프레임, 350.5초. H.264 High yuv420p 960×600 30fps, AAC-LC 48kHz 스테레오, 실제 최저 189,361bps, 전 파일 faststart. 납품 파일을 다시 디코딩한 읽기 전용 검사에서도 기록된 provenance 전체와 일치했다. |
| `node --test --test-reporter=tap game/verification/session.test.mjs game/verification/guide.test.mjs game/verification/learning.test.mjs game/verification/video-proof.test.mjs game/verification/sudoku-challenge.test.mjs 'game/world/tests/*.test.mjs'` | 185/187. `quiz-theme.test.mjs` 11·21행의 기존 실패 두 건. `cp21-r3` 보고에도 같은 두 실패가 있다. |
| `node game/world/node_modules/typescript/bin/tsc --project game/world/tsconfig.json --noEmit` | 종료 코드 0. |
| `game/world`에서 `node --input-type=module -e "import {build} from 'vite';await build({configLoader:'runner',envFile:false,build:{outDir:'../../docs/evidence/cp22-r1/build',emptyOutDir:true}});"` | 종료 코드 0. 새 증거 경로의 자체 후보 빌드만 갱신했다. 가이드 청크 크기 경고와 기존 Vite의 `envFile` 옵션 이름 경고가 있었다. |
| `XETOPIA_CHECKPOINT_BUILD=../../docs/evidence/cp22-r1/build` 설정 후 `node --import ./game/browser-tests/guide-checkpoint-source.mjs game/world/scripts/checkpoint.mjs cp22-r1`, `node game/world/scripts/verify-checkpoint.mjs cp22-r1`, `python -B docs/evidence/cp22-r1/bundle.py` | 고정본 생성 1회. 빌드·고정본·매니페스트 48/48, 페이로드 70,058,395바이트. 원본과 V-02 승인 믹스의 해시를 재대조했다. |
| `node game/browser-tests/film-cel-campaign.mjs` | Edge 158.0.4370.45에서 고정본을 정상 URL로 실행했다. 실제 키보드 이동, 게임 UI 검증, 보스 패배·재도전·승리와 새 게임을 거쳐 시점 25/25를 순서대로 확인했다. 영상 중 월드 step·입력·메뉴가 멈췄고, 세 가이드의 닫기·재진입·힌트·오답과 보스 재도전에서는 추가 영상이 나오지 않았다. 페이지 오류 0건. [캠페인 기록](../evidence/cp22-r1/campaign/report.json) |
| `node game/browser-tests/film-cel-policy.mjs` | Edge의 사용자 활성화 필요 정책에서 실제 `NotAllowedError`와 재생 버튼을 확인했다. 클릭 후 음소거 해제 상태의 AAC 디코딩, 404 후 월드 진행, 실제 지형 피해에 의한 맵 재시작에서 추가 영상 0편. [정책 검사](../evidence/cp22-r1/browser-policy.json) |
| `node game/browser-tests/film-cel-practice.mjs` | 기존 세 가이드와 운영 재생기를 연결한 메모리 시험 진입점에서 연습 복습을 조작했다. 세 편 모두 첫 실전 진입에 1회, 복습 뒤 실전 복귀에 추가 0회였다. 같은 한 판에서 저장 상태가 없는 별도 시도를 열어 세 연습을 처음부터 다시 통과했을 때도 추가 0회였다. [복습 기록](../evidence/cp22-r1/practice-replay.json) |
| `node --test --test-reporter=tap game/verification/film-results.test.mjs` | 88/88. 기존 오프닝 회귀, 25편 × 완료·건너뛰기·실패에서 월드·캠페인·보스·bridge 결과 불변, 필수 6편 각각 첫 재생 Esc 차단과 같은 한 판의 두 번째 버튼/Esc를 검사했다. [실행 집계](../evidence/cp22-r1/results-test.txt) · [세부 결과](../evidence/cp22-r1/film-results.json) |
| `node --test game/verification/film-server.test.mjs` | GET·HEAD·Range·416 검사 1/1. |
| `python -B docs/evidence/cp22-r1/integrity.py before` 및 `after` | 이전 고정본 1,097개, 기존 dist 98개, 이전 V00·출처 2개, 모델·보스 14개, 퍼즐 관련 64개, 스토리 62개, package/lock 5개가 각각 일치했다. |
| `python -B docs/evidence/cp22-r1/compare.py` | 9편의 마지막 프레임을 절대 프레임 번호로 디코딩하고 가이드가 닫힌 게임 화면과 짝지었다. |

SSIM 범위는 0.980380–0.996923, 편별 원본과의 소리 상관 최솟값은 0.99927751, 시간차는 모두 0샘플, 최대 음량 차이는 0.04 LU였다. 가장 큰 파일은 V00의 10,202,761바이트다. V-02 승인 믹스의 해당 구간과 비교한 상관은 V00 0.99908747, V20 0.99926847, V21 0.99993877이고 세 편 모두 시간차는 0샘플이다. [편별 해시·명령·측정값](../../game/media/film/v5cel/provenance.json)

캠페인 검사에서는 25편 모두 실제 소리와 그림 디코딩을 확인했다. 마지막 그림을 비교한 9편은 끝 부근으로 탐색한 뒤 실제 종료 이벤트를 받았고, 나머지는 버튼 또는 Esc로 넘겼다. 매 재생 입·출구에서 판정 결과가 같은지 페이지 안에서 비교했다. V01에서는 Web Audio 샘플 시계가 멈췄다가 같은 루프 음원이 살아 있는 상태로 다시 진행하는 것도 확인했다. 75가지 종료 조합은 입력 경로를 메모리에 추가한 시험 빌드와 DOM 종료 이벤트로 전수 검사했다. 별도로 필수 6편의 디코딩·자연 종료 이벤트와 재시청을 브라우저에서 확인했다.

## 끝 그림 비교

왼쪽은 게임용 MP4의 정확한 마지막 영상 프레임, 오른쪽은 재생기가 닫힌 뒤 게임 화면이다. 실전 문제 화면을 캡처하는 경로는 사용하지 않았다. [9쌍 모아 보기](../evidence/cp22-r1/comparisons/overview.jpg)

| 편 | 화면에서 확인한 차이 |
|---|---|
| V00 | 갸루의 층 구조와 왼쪽 아래 X가 이어진다. 게임에서 목표·잠금 표시·적 체력·HUD가 나타나며 배경 선명도가 다르다. [비교](../evidence/cp22-r1/comparisons/V00.jpg) |
| V04 | 영상은 하트 문과 문으로 향하는 선을 크게 잡는다. 게임은 상자·문·캐릭터가 흩어진 맵 전체와 출구 안내를 보여 준다. [비교](../evidence/cp22-r1/comparisons/V04.jpg) |
| V05 | 영상의 녹색 유적과 크게 잡은 X에서 무인도 맵의 작은 X, 층별 발판과 HUD로 넘어간다. [비교](../evidence/cp22-r1/comparisons/V05.jpg) |
| V09 | 영상은 수면 위 아치형 돌다리를 건넌다. 게임은 유적 벽과 장치, 오른쪽 출구 쪽 길이 열리는 상태를 같은 화면에 담는다. [비교](../evidence/cp22-r1/comparisons/V09.jpg) |
| V10 | 영상은 글씨가 새겨진 옅은 동굴 입구를 근접 촬영했다. 게임은 짙은 청색 아이스 맵 전체에서 시작한다. [비교](../evidence/cp22-r1/comparisons/V10.jpg) |
| V14 | 승인 영상의 실제 끝은 서랍 모양 표식에 글씨를 쓰는 X와 뒤쪽 균열이다. 게임은 파란 맵의 장치와 출구를 보여 준다. 설계 표의 ‘얼음벽’ 요약과 실제 마지막 구도가 다르다. [비교](../evidence/cp22-r1/comparisons/V14.jpg) |
| V15 | 시계 앞 X의 근경에서 공포 맵의 작은 X와 성당 내부·HUD로 바뀐다. [비교](../evidence/cp22-r1/comparisons/V15.jpg) |
| V20 | 영상은 수호자와 X가 마주한 근경이다. 게임은 투기장 바닥 양끝의 두 캐릭터와 전투 HUD를 보여 준다. [비교](../evidence/cp22-r1/comparisons/V20.jpg) |
| V21 | 영상은 따뜻한 색의 X와 바통으로 끝난다. 게임은 성당 배경 위 엔딩 패널과 ‘새 게임’ 버튼을 보여 준다. [비교](../evidence/cp22-r1/comparisons/V21.jpg) |

## 원본 보존

기존 감독판 V00 SHA-256은 `f1a4680b1d17c622487acce5f38bf8e49b8a2989b1ff6784877829e3c200e825`로 전후가 같다. 새 목록 항목과 서버 안내 주소 교체만 역산하면 수정 전 파일 SHA-256이 그대로 복원된다. 퍼즐·보스·판정·데이터·조작 파일과 승인 대본은 보호 해시가 일치했다. [실행 전](../evidence/cp22-r1/protected-before.json) · [실행 후](../evidence/cp22-r1/protected-after.json)

## TODO(design)

V04·V09·V14의 출구 표현과 실제 상태, V00의 HUD 등장, 나머지 전환의 구도 차이는 Master의 연출 검수 대상이다. 실제 축제 PC와 스피커에서의 시작 지연·청감은 확인하지 않았다.

## 자체 추론

960×600 변환에 Lanczos 축소를 사용했다. 이미 조건을 충족한 AAC는 그대로 복사하고 세 WAV만 AAC로 인코딩했다. 합본 소리 비교는 원본을 순서대로 이어 붙인 실제 샘플 경계를 사용했다. 초기 상관 검사에서 음량이 더 큰 이웃 구간을 최고점으로 잘못 고르는 현상을 확인해, 같은 창의 신호 에너지로 정규화한 상호상관으로 바로잡았다. 미디어 비트레이트는 이 과정에서 바꾸지 않았다.

## 명세 이탈과 알려진 문제

전체 회귀 통과 조건은 미충족이다. 이전 고정본의 퀴즈 원문 및 파일 해시 대조 두 건을 이번 작업에서 수정할 권한은 없다. [이번 회귀](../evidence/cp22-r1/regression.txt) · [cp21-r3 보고](G-02e-r2_HORROR_QUIZ_BACKDROP_B.report.md)

가이드 내부 실전 소요 시간에는 연습→실전 영상 대기가 포함된다. 고정본에서 영상 중 180ms를 기다렸을 때 V22·V23·V24의 `challengeMs`가 각각 181·196·191ms 증가했다. 같은 구간의 월드 시간·입력·판정 결과는 정지했다. 75조합 시험은 활성 가이드가 없는 실제 월드에서 수행했고, 이 차이는 전체 캠페인에서 가이드가 열린 채로 측정했다. 기존 `createGuideSession`은 자체 경과 시계를 쓰고 `guide-host.mjs`가 기본 시계를 전달한다. 이 시계 연결을 바꾸는 작업은 §7에서 미니게임에 허용한 판정 후 알림 한두 줄을 넘어간다. [브라우저 측정](../evidence/cp22-r1/campaign/report.json)

조회 중 기존 브라우저 드라이버의 일부 고정 입력·좌표가 도구 출력에 노출됐다. 해당 값은 이 보고서에 재기재하지 않았다. 이후 검사는 식별자·통과 여부만 출력하고 브라우저 결과 비교는 페이지 안에서 수행했다. 산출 이미지에는 퍼즐 가이드나 풀이 화면이 없다.

실행 기준은 Master의 전달 직전 `cp check I-03` 결과에서 확인했다. C11은 PASS, C01·C08·C13은 WARN이다. 이 세 경고는 각각 실행 PC 식별 설정, 점검 항목 수 상한, 설계 선호·보존 항목 표제에 해당한다. 샌드박스에서 시작한 동일 검사는 보호된 `docs/control/out`을 다시 쓰기 전에 중단했다. 기존 검사 파일의 크기·수정 시각이 유지됐고 명세 SHA와 실제 HEAD를 별도로 대조했다. 샌드박스 Git CLI는 소유권 차이로 전체 status를 반환하지 않았다.

## Commit 여부

Git stage·commit·push·배포 0회. 설치·계정 로그인·외부 업로드 없이 기존 로컬 도구와 루프백 서버를 사용했다.
