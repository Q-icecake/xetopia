# I-01 / I-01-r3

## 완료 내용

새 고정본 `cp17-r2`에서 다른 창에 포커스가 있어도 보이는 탭의 V00이 재생된다. Edge 두 창으로 검사한 결과, 탐색 시작부터 재생 시간 증가까지 347.4~394.9ms가 걸렸다. 첫 프레임에서 재생 요청이 끝나지 않으면 2010.5ms 뒤에 ‘▶ 오프닝 보기’가 나타났고 클릭으로 재생됐다. 탭을 숨기면 멈추고 돌아오면 이어진다. [실제 검사 주소](http://127.0.0.1:5011/checkpoints/cp17-r2/) · [기본 서버 실행 시 주소](http://127.0.0.1:5173/checkpoints/cp17-r2/)

HUD는 H3를 적용했다. 캔버스가 게임으로 바뀌는 순간부터 입력을 받고, 목표 줄 → 상태 줄 → 나머지 안내 순서로 표시한다. 자연 종료·건너뛰기·실패에서 모두 명세 §8의 판정 기준을 통과했다. CSS의 마지막 페이드 종료 시점은 500ms다. 오버레이 제거부터 실제 전체 불투명도 0.99를 처음 관측하기까지는 529.3~530.0ms가 걸렸다. [실시간 측정](../evidence/cp17-r2/reveal/opacity.json)

## 변경 파일

| 구분 | 경로 |
|---|---|
| 재생·표시 | `game/world/src/film-player.ts`, `game/world/src/film.css` |
| 기존 검사 | `game/world/tests/film-player.test.mjs`, `game/browser-tests/film-opening.mjs`, `game/browser-tests/film-visibility.mjs`, `game/browser-tests/film-campaign.mjs`, `game/verification/film-results.test.mjs` |
| 목록·안내 | `game/checkpoints/index.json`, `game/dev/index.html`, `README.md`, `XETOPIA_HANDOFF.md`, `docs/CP17_VERIFICATION.md`의 새 절 |
| 새 검사 | `game/browser-tests/film-focus.mjs`, `game/browser-tests/film-reveal.mjs` |
| 새 고정본·증거·보고 | `game/checkpoints/cp17-r2/`, `docs/evidence/cp17-r2/`, 이 보고서 |

재생기 SHA-256은 `548bd74e48b88e85704f30886e6c4f060a153499224a011eaa2211518dec3bcf`, CSS는 `16b17ef1f7231a4d91850eca8ac65bc523e31209d6da348cb5fac85cc676bcb8`, 고정본 매니페스트는 `49c6d465c3d21faba28bdab9fa14bbfd45f6fb9ee5e21aad81dd6afc7d3cbbc3`이다. 개별 캡처·빌드·보고서까지의 전체 SHA-256과 바이트 수는 납품 목록에 기록했다. 목록 자신의 SHA-256은 최종 전달에 기록한다. [전체 파일별 해시](../evidence/cp17-r2/delivery-files.json)

## 테스트와 한계

### 시작 기준

Master가 전달 직전에 실제 계정에서 실행한 `node tools/control/cp.mjs check I-01`은 C01(실행 PC 환경 변수)과 C07(이전 라운드 미커밋 파일 12개)이 WARN, 다른 11개 항목이 PASS였다. 보호 대상인 검사 출력은 읽기만 했다. 이 실행에서 `.git/HEAD`와 분기 ref로 기준 커밋 `99139017070ab62bfb198d2440c0d43d185ee0d5`를 확인하고 명세·승인 범위·전달문 해시와 허용 경로를 다시 대조했다. 샌드박스 계정의 `git --no-optional-locks rev-parse HEAD`는 소유권 검사에서 중단됐다. 실제 기록명은 `I-01-r3`다. [승인 범위와 검사 요약](../evidence/cp17-r2/preflight.json)

명세 §5의 재생기·CSS·스토리 코드·월드 HTML·cp17-r1 매니페스트는 구현 전 5/5 일치했다. cp17-r1은 매니페스트가 가리키는 24개 파일도 검증했다. 새 고정본과 분리 빌드 폴더의 부재를 확인한 뒤 생성했다. 쓰기 대상 스냅샷에 있는 `film-reveal.mjs` 해시는 보호 파일 수집 중 새로 작성한 비교 도구의 초안이다. [5개 파일의 기대·실제 SHA-256](../evidence/cp17-r2/preflight.json) · [이전 쓰기 대상](../evidence/cp17-r2/write-before.json)

### 포커스와 첫 시청

Playwright가 기본으로 강제하는 포커스 에뮬레이션을 해당 검사 프로세스에서 끄고, 같은 Edge 컨텍스트의 서로 다른 실제 창 ID를 확인했다. `document.hasFocus()`와 `document.hidden`은 브라우저가 반환한 값을 기록했다. [두 창 원시 기록](../evidence/cp17-r2/focus/focus.json) · [포커스 재검사](../evidence/cp17-r2/focus-recheck/focus.json)

| 조건 | 관측 결과 |
|---|---|
| 다른 창 활성 · 1280×800 | 첫 프레임 384.0ms, 영상 시간 증가 394.9ms. 첫 프레임 기준 10.9ms |
| 다른 창 활성 · 960×600 | 첫 프레임 285.8ms, 영상 시간 증가 347.4ms. 첫 프레임 기준 61.6ms |
| 게임 창 활성 · 960×600 | 첫 프레임 405.6ms, 영상 시간 증가 416.2ms. 첫 프레임 기준 10.6ms |
| 끝나지 않는 재생 요청 | 첫 프레임 뒤 2010.5ms에 버튼 표시. 원래 `play` 복원 후 버튼 클릭으로 진행. 첫 시청 건너뛰기 불가 |
| 포커스 상실·종료 | 다른 창이 활성인 동안 영상 시간 0.0960→0.3557초, 월드 step 0, 패널 닫힘. 끝 부근으로 탐색한 뒤 실제 `ended`에서 캔버스에 포커스가 지정됐다. 창을 다시 활성화한 뒤 X 좌표 70→79→73 |
| 탭 숨김·복귀 | 0.2267초에서 정지, 숨김 상태 500ms 동안 같은 값, 복귀 후 0.3301초. 일시정지 패널·월드 step 0. 단위 검사로 숨기기 전에 소비한 안전장치 시간도 이어서 세는 것을 확인 |
| 자동 재생 거부·파일 실패 | `NotAllowedError`는 버튼으로 재생. 오프닝 회귀에서 404는 탐색 시작 후 279ms, 디코드 실패는 261ms에 게임 복귀. 첫 프레임 8초 제한과 재생 중 10초 정지 제한 통과 |

첫 시청 Esc와 게임 키, 재시청 버튼·Esc, 같은 탭·새 탭의 시청 기록, 저장소 예외를 검사했다. 첫 프레임을 받은 뒤 재생 시간이 이미 늘었으면 `timeupdate`가 늦어도 재생 버튼을 띄우지 않는다. [오프닝 11개 시나리오](../evidence/cp17-r2/opening/report.json) · [탭 가시성](../evidence/cp17-r2/focus/visibility.json) · [재생기 단위 검사를 포함한 기본 회귀](../evidence/cp17-r2/agents-regression.log)

### HUD 비교와 측정

구현 전에 cp17-r1에 Playwright `addStyleTag`로 H1(즉시), H2(전체 250ms), H3(세 묶음)를 비교했다. 0·100·200·350·500·800ms의 같은 게임 시점에 세 방안을 나란히 놓았다. H3에서는 목표 줄이 먼저 읽히고 상태 줄과 말풍선이 차례로 들어온다. 두 해상도에서 기존 DOM 구조로 세 묶음을 나눌 수 있어 채택안을 유지했다. 실제 고정본 열에는 배포 CSS를 사용했다. [세 방안 1280×800](../evidence/cp17-r2/reveal/compare-1280x800.png) · [390×844](../evidence/cp17-r2/reveal/compare-390x844.png) · [기존·H3 주입·배포본 1280×800](../evidence/cp17-r2/reveal/shipped-1280x800.png) · [390×844](../evidence/cp17-r2/reveal/shipped-390x844.png)

비교 시트는 게임 시계와 CSS 애니메이션 위치를 맞춰 캡처했다. 아래 수치는 별도의 조작 없는 실제 브라우저 시계로 오버레이 제거 직후부터 16ms 간격으로 읽었다. ③은 상호작용 영역·하단 안내·X 말풍선을 포함한 길 안내 영역이다. 표에는 종료 경로에서 지정 시점에 가장 가까운 실제 표본을 실었다. [모든 경로의 원시 표본](../evidence/cp17-r2/reveal/opacity.json)

| 컷 뒤 실측 ms | ① 목표 줄 | ② 상태 줄 | ③ 나머지 |
|---:|---:|---:|---:|
| 0.2 | 0 | 0 | 0 |
| 97.1 | 0.334 | 0 | 0 |
| 192.7 | 0.835 | 0.085 | 0 |
| 352.5 | 1 | 0.835 | 0.085 |
| 496.8 | 1 | 1 | 0.836 |
| 529.8 | 1 | 1 | 1 |
| 801.3 | 1 | 1 | 1 |

| 경로 | ① ≥0.9 | 전부 ≥0.99 | 등장 클래스 제거 관측 |
|---|---:|---:|---:|
| 종료 | 209.1ms | 529.8ms | 약 562ms |
| 건너뛰기 | 208.8ms | 529.3ms | 약 561ms |
| 실패 | 209.1ms | 530.0ms | 약 563ms |
| 동작 줄이기 | 첫 표본 0.2ms에 1 | 첫 표본부터 전부 1 | 약 563ms |

종료·건너뛰기·실패의 각 표본에서 ③의 세 요소는 같은 불투명도를 보였다. 일시정지 버튼을 눌러 화면이 바뀐 별도 실행에서는 페이드 중 세 요소 사이의 최대 차이가 0.000055였다.

끝나는 순간 실제 키보드 D 입력은 3.0ms에 도착했고 5.1ms의 첫 프레임에서 X가 70→71.5로 움직였다. 별도 실행에서 아직 투명한 상태 줄의 일시정지 버튼을 마우스로 눌렀고 6.6ms에 클릭을 받아 패널을 열었다. 세 `inspectStage` 주소에서는 목표 줄이 처음부터 1이고 등장 클래스가 한 번도 붙지 않았다. [입력·감소 동작·구간 결과](../evidence/cp17-r2/reveal/opacity.json)

### 화면·결과·전체 캠페인

960×600과 1280×800에서 영상 마지막 표시 프레임과 오버레이 제거 직후의 HUD 아래 캔버스를 비교했다. RGB MAE는 각각 6.3233·7.3750, cp17-r1과의 차이는 두 크기 모두 0이다. 동일 Edge에서 감독판 원본을 대입한 대조값은 6.1438·7.2313이다. 1280×800, 960×600, 390×844, 320×568 모두 영상·캔버스 사각형 차이 0px였고 직접 재생과 건너뛰기 버튼이 영상과 화면 안에 들어왔다. [MAE·해상도 대응](../evidence/cp17-r2/reveal/transition.json) · [마지막 표시 프레임](../evidence/cp17-r2/opening/last-display-1280.png) · [첫 캔버스](../evidence/cp17-r2/opening/first-canvas-1280.png) · [네 화면의 좌표](../evidence/cp17-r2/opening/report.json)

74초를 정상 속도로 끝까지 보고 세 가이드·다섯 퀴즈·보스 2패와 재도전·승리·엔딩·새 게임을 통과했다. 가이드 검사 24개, 화면 상태 60개, 보스 Q 명중 8/8이었다. 새 게임에서 월드 step 0과 건너뛰기 가능 상태를 확인하고 버튼을 눌렀다. 자연 종료 때와 세 묶음의 지연·길이가 같았다. 정상 한 판 콘솔 오류 0, 외부 요청 0이다. [캠페인](../evidence/cp17-r2/campaign/report.json) · [자연 종료와 새 게임](../evidence/cp17-r2/campaign/opening.json)

종료·건너뛰기·디코드 실패·자동 재생 거부 후 버튼·미해결 재생 요청 후 버튼의 다섯 경로에서 다음 월드 step 전에 결과를 비교했다. 월드·캠페인·보스·퍼즐 결과가 영상 전과 같고 solved·victory·열쇠·상자 보상이 생기지 않았다. [게임 결과 회귀](../evidence/cp17-r2/film-results.log)

### 실제 명령과 결과

프로젝트 루트에서 기존 Node 26.12.1, Playwright, Edge 157.0.4341.60을 사용했다. 아래 `$base`는 공통 규칙의 다섯 회귀 파일, `$world`는 신규 film 검사를 제외한 기존 월드 검사 파일이다. 두 회귀 묶음에는 같은 검사가 포함된다.

```powershell
$base = @('game/verification/session.test.mjs','game/verification/guide.test.mjs','game/verification/learning.test.mjs','game/verification/video-proof.test.mjs','game/verification/sudoku-challenge.test.mjs')
$world = (Get-ChildItem game/world/tests/*.test.mjs -Exclude 'film-*.test.mjs').FullName
```

| 명령 | 결과 |
|---|---|
| `python docs/evidence/cp17-r2/verify.py before` · `node game/world/scripts/verify-checkpoint.mjs cp17-r1` | 기준 보호 파일 54,452개, 기존 고정본 페이로드 24/24 |
| `node --test @base game/world/tests/*.test.mjs` | 115/115, 그중 재생기 단위 검사 8개. [로그](../evidence/cp17-r2/agents-regression.log) |
| `node --import ./docs/evidence/cp17-r1/guide-input-path.mjs --test @base @world game/verification/guide-integration.test.mjs` | 124/124. 기존 로더가 예전 바탕화면 인수인계 경로를 E: 백업에 연결했고 원래 검사가 원본 SHA와 사본 바이트를 대조했다. [로그](../evidence/cp17-r2/cp16-regression.log) |
| `node --test game/verification/film-server.test.mjs` | 1/1, GET·HEAD·범위 응답 포함. [로그](../evidence/cp17-r2/film-server.log) |
| `game/world`에서 `node node_modules/typescript/bin/tsc --noEmit` · `node node_modules/vite/bin/vite.js build --configLoader runner --outDir ../../docs/evidence/cp17-r2/build` | 둘 다 종료 코드 0. 기존 퍼즐 청크 크기 경고 1건. [빌드 로그](../evidence/cp17-r2/build.log) |
| `$env:XETOPIA_CHECKPOINT_BUILD='../../docs/evidence/cp17-r2/build'` 후 `node --import ./game/browser-tests/guide-checkpoint-source.mjs game/world/scripts/checkpoint.mjs cp17-r2` · `node game/world/scripts/verify-checkpoint.mjs cp17-r2` · `python docs/evidence/cp17-r2/verify.py bundle` | 새 고정본 1회 생성. 빌드·고정본·매니페스트의 경로·개수·크기·SHA-256 24/24 일치. [번들 목록](../evidence/cp17-r2/bundle.json) |
| `node --test game/verification/film-results.test.mjs` | 다섯 결과 경로와 상위 검사 포함 6/6. [로그](../evidence/cp17-r2/film-results.log) |
| `python docs/evidence/cp17-r2/verify.py after` · `python docs/evidence/cp17-r2/verify.py delivery` | 보호 경로 전후 비교와 허용 범위의 납품 파일별 SHA-256 수집. [보존](../evidence/cp17-r2/preservation.json) · [납품 파일](../evidence/cp17-r2/delivery-files.json) |

브라우저 검사에는 `$env:PORT='0'`으로 시작한 `node game/server.mjs`와 `XETOPIA_URL=http://127.0.0.1:5011/checkpoints/cp17-r2/`를 사용했다. `XETOPIA_EVIDENCE`는 아래에 지정한 `docs/evidence/cp17-r2/`의 하위 폴더다.

| 명령 | 출력 폴더 | 결과 |
|---|---|---|
| `node game/browser-tests/film-reveal.mjs preview` | `reveal` | 구현 전 2개 크기 × 3안 × 6시점. 첫 시트에서 기존 말풍선의 1회 애니메이션까지 되감긴 것을 발견해 비교할 HUD만 시각을 맞춘 시트를 만들었다. |
| `node game/browser-tests/film-campaign.mjs` | `campaign` | 실제 경로와 보스·엔딩 2/2 |
| `node game/browser-tests/film-focus.mjs` | `focus` | 8개 중 7개 통과. 같은 프로세스에서 기존 실제 탭 전환 검사 `film-visibility.mjs`도 실행했다. |
| `node game/browser-tests/film-focus.mjs lose-focus-and-end` | `focus-recheck` | 실패한 검사 1/1 통과. 앞선 실행에서 전경 창도 새 문서 생성 직후 잠시 `hasFocus() === false`를 반환했다. 탐색 직전·실제 첫 프레임·재생 중의 전경 상태를 확인하도록 관측점을 수정했다. |
| `node game/browser-tests/film-opening.mjs` | `opening` | 기존 경로와 확장 레이아웃 11/11 |
| `node game/browser-tests/film-reference.mjs` | `opening` | 원본 응답을 해당 테스트에서만 대입해 두 크기의 감독판 마지막 표시 프레임 캡처, 종료 코드 0 |
| `node game/browser-tests/film-reveal.mjs` | `reveal` | 실제 시트 2개, 실시간 곡선 5건, 구간 3건, 마지막 프레임 MAE 2건 통과 |

## 루브릭 판정

| 항목 | 판정 | 근거 |
|---|---|---|
| R1 목표가 보임 | 통과 | 보이는 비활성 창에서 0.4초 이내 재생 진행. 미해결 요청의 버튼은 첫 프레임 뒤 2.011초로 허용 오차 ±0.25초 이내. 목표 줄 ≥0.9는 최대 209.1ms |
| R2 입력 반응 | 통과 | 컷 기준 3.0ms에 D 입력, 5.1ms에 첫 이동. 컷 기준 6.6ms에 일시정지 클릭 |
| R7 동작 줄이기 | 통과 | 컷 첫 표본부터 모든 HUD 불투명도 1 |
| R8 죽은 시간 | 통과 | 보이는 탭의 재생을 포커스로 대기시키지 않는다. 버튼 대기 중에도 오인 실패 없음. 게임 입력은 컷의 첫 프레임부터 반응 |
| R11 기존 장점 유지 | 통과 | 배포 영상 SHA 동일, 마지막 화면 MAE 차이 0, 첫 시청·하드컷·전체 캠페인 보존 |

## 원본 보존

보호 파일 54,452개의 실행 전후 경로와 SHA-256이 일치했다. cp17-r1 전체 25개, 기존 고정본 파일 892개, dist 98개, 영화 파일과 출처 2개, 스토리 코드·HTML, control 60개를 포함한다. 게임용 영상 SHA-256은 `f1a4680b1d17c622487acce5f38bf8e49b8a2989b1ff6784877829e3c200e825`다. 새 고정본에서 `ffprobe -v error -show_entries stream=index,codec_type,codec_name,width,height,r_frame_rate,nb_frames,duration -of json game/checkpoints/cp17-r2/assets/V00-Qo2ylc16.mp4`로 단일 H.264 영상, 960×600, 30fps, 2,220프레임, 74초, 무음을 확인했다. [보존 비교](../evidence/cp17-r2/preservation.json) · [빌드 전 dist](../evidence/cp17-r2/dist-before.json) · [영상 스트림](../evidence/cp17-r2/ffprobe.json)

기존 검증 문서의 앞 4,615바이트와 목록에서 새 항목만 제외한 원래 바이트의 해시도 시작 전과 일치했다. 새 고정본 항목은 하나다. [이전 내용의 SHA-256](../evidence/cp17-r2/delivery-files.json)

## TODO(design)

학생이 실제 부스에서 목표 줄을 먼저 읽는지와 하드컷의 체감은 사람 검수 대상으로 남는다. 실물 휴대폰·다른 OS와 브라우저는 미검증이다.

## 자체 추론

해상도별 MAE의 대응은 cp17-r1의 실제 `transition.json`을 따랐다. 960×600이 6.3233, 1280×800이 7.3750이다. 비교용 캡처 및 포커스 종료 시험은 끝 부근 탐색이나 같은 탭의 건너뛰기를 사용했고, 전체 캠페인은 실제 74초 자연 종료로 확인했다.

## 명세 이탈·알려진 문제

수치 해석에서 다음 라운드 후보가 하나 있다. 세 묶음 모두 336.7ms 안에 등장을 시작했고 명세 §8의 600ms 상한을 충족했다. §11의 0.5초를 오버레이 제거부터 완전 불투명까지의 엄격한 벽시계 상한으로 적용하면 세 기본 경로가 29.3~30.0ms 늦었다. §8 측정이 H3의 되돌림 기준이므로 H3를 유지했다.

404를 주입한 두 독립 시험에서 Edge가 각각 예상한 HTTP 리소스 오류 1건을 기록했다. 정상 플레이 콘솔 오류와 외부 요청은 0건이다. 서버 콘솔은 cp17-r1을 안내하므로 최신 주소는 이 보고서와 README의 cp17-r2 링크를 사용한다. 로컬 검사 외 인증·외부 연결은 필요하지 않았다.

## Commit 여부

Git stage·commit·push 없음.
