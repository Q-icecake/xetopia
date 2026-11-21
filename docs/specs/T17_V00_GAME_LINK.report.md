# I-01 / I-01-r2

## 완료 내용

V00 감독판 r3를 독립 고정본 cp17-r1에 연결했다. 처음 연 탭에서는 74초를 끝까지 보고 갸루에서 시작한다. 같은 탭으로 돌아와 새 게임을 열면 버튼이나 Esc로 건너뛸 수 있다. 월드 step과 입력은 표시 계층에서 막으며, 영상 종료와 오류 복귀 시 캔버스가 포커스를 받는다. `xetopiaInspect().film.V00`에서 상태를 읽을 수 있다.

**기능 검사와 전체 캠페인은 통과했다. 명세의 보호 목록 전체 해시 일치 조건은 실패했다.** 최종 비교에서 운영 기록 5개가 변경되고 3개가 추가됐다. 정상 플레이의 콘솔 오류는 0건이다. 고의로 HTTP 404를 반환한 실패 시험에서는 Edge 자체 리소스 오류 1건을 관측했다. [기본 실행 주소](http://127.0.0.1:5173/checkpoints/cp17-r1/) · [실제 검사 주소](http://127.0.0.1:12724/checkpoints/cp17-r1/)

## 변경 파일

| 구분 | 경로 |
|---|---|
| 기존 파일 7개 수정 | `game/world/src/story-main.ts`, `game/world/index.html`, `game/server.mjs`, `game/checkpoints/index.json`, `game/dev/index.html`, `XETOPIA_HANDOFF.md`, `README.md` |
| 재생기·미디어 | `game/world/src/film-player.ts`, `game/world/src/film.css`, `game/media/film/{V00.mp4,provenance.json}` |
| 새 검사 | `game/world/tests/film-player.test.mjs`, `game/verification/film-{server,results}.test.mjs`, `game/browser-tests/film-{opening,visibility,campaign,reference}.mjs` |
| 고정본·증거·보고 | `game/checkpoints/cp17-r1/`, `docs/evidence/cp17-r1/`, `docs/CP17_VERIFICATION.md`, 이 보고서 |

파일별 바이트 수와 전체 SHA-256은 [납품 파일 목록](../evidence/cp17-r1/delivery-files.json)에 있다. 목록은 자기 자신을 제외하고 이 보고서·분리 빌드·각 화면과 로그까지 포함한다. 고정본 내부의 파일은 [checkpoint.json](../../game/checkpoints/cp17-r1/checkpoint.json)으로도 검증할 수 있다.

## 테스트와 한계

### 실행 기준

전달명은 `.codex-runs/I-01-r2.progress.log`에서 확인했다. Master가 실제 계정에서 전달 직전에 실행한 `node tools/control/cp.mjs check I-01`은 C01 WARN(실행 PC 환경 변수 미설정), C02–C13 PASS였다. 이번 실행에서는 보호 대상인 해당 검사 출력 파일을 읽고, 기준 커밋·승인 scope 및 명세 해시·허용 경로·CP16 고정본 파일의 해시를 독립적으로 재확인했다. 기준 커밋은 `99139017070ab62bfb198d2440c0d43d185ee0d5`, scope SHA-256은 `6f041178415d8be02de5acfd427bb4725a74c85d3bad0bf598a56f7d3e768f14`다. 샌드박스의 `git rev-parse HEAD`는 소유권 오류로 중단됐고, 현재 HEAD는 `.git/HEAD`와 실제 분기 ref로 확인했다.

### 영상

FFmpeg libx264, slow, 평균 목표 2,700 kbps로 인코딩했다. 첫 변환은 28,290,210바이트, 마지막 프레임 원본 대비 RGB MAE 3.9876이었다. 마지막 35프레임의 양자화 강도를 낮춘 최종 파일은 29,860,228바이트, SSIM 0.994055, 마지막 프레임 MAE 1.5213이다. ffprobe로 단일 무음 영상 스트림, H.264 High / yuv420p / 960×600 / 30fps / 2,220프레임 / 74초를 확인했고 `moov`가 `mdat`보다 앞에 있다. [실제 변환 명령·버전·해시](../../game/media/film/provenance.json)

- 원본 r3 SHA-256 `28b5f0f31de10308f5fc28eba17d5ced1ae3412ac7bb1118bf032512f80a4d2a`
- 배포 영상 SHA-256 `f1a4680b1d17c622487acce5f38bf8e49b8a2989b1ff6784877829e3c200e825`
- 16개 컷 모두를 포함한 21시점에서 원본·게임 영상을 대조했다. C03 X와 자막 가장자리, C07 유리꽃, C08 파란 분필선, C10 회색 X를 원래 크기로 별도 확인했다. [동일 프레임 비교](../evidence/cp17-r1/cut-pairs.jpg) · [세부 비교](../evidence/cp17-r1/texture-details.png)

### 실제 명령과 결과

아래의 `$base`는 기본 회귀의 다섯 파일이며, `$oldWorld`는 신규 film 검사를 제외한 기존 월드 검사 목록이다. CP16 회귀는 기본 107개를 포함한다.

```powershell
$base = @('game/verification/session.test.mjs','game/verification/guide.test.mjs','game/verification/learning.test.mjs','game/verification/video-proof.test.mjs','game/verification/sudoku-challenge.test.mjs')
$oldWorld = (Get-ChildItem game/world/tests/*.test.mjs -Exclude 'film-*.test.mjs').FullName
```

| 명령 | 결과 |
|---|---|
| `node --test @base game/world/tests/*.test.mjs` | 신규 테스트 파일 추가 전 107/107. [로그](../evidence/cp17-r1/agents-regression.log) |
| `node --test @base game/world/tests/*.test.mjs game/verification/guide-integration.test.mjs` | 기존 124개 중 122 통과·2 실패. 바탕화면에 인수인계 원본이 없는 ENOENT. OneDrive 인수인계 폴더를 연결한 시도도 122/124, 두 입력 읽기 EPERM. [최초](../evidence/cp17-r1/cp16-regression.log) · [OneDrive](../evidence/cp17-r1/cp16-relocated.log) |
| `node --import ./docs/evidence/cp17-r1/guide-input-path.mjs --test @base @oldWorld game/verification/guide-integration.test.mjs` | 입력 10개의 SHA-256이 일치하는 11월 20일 백업을 연결한 뒤 124/124. 기존 검사의 기대값과 비교 로직을 그대로 실행했다. [로그](../evidence/cp17-r1/cp16-backup.log) |
| `node --test game/world/tests/film-player.test.mjs game/verification/film-server.test.mjs` | 6/6. 첫 시청, 재진입, 중복 종료, 저장소 예외, HTTP GET·HEAD·206·416·바이트 본문. [로그](../evidence/cp17-r1/film-unit.log) |
| `node --test game/verification/film-results.test.mjs` | 실제 Edge 고정본에서 종료·건너뛰기·실패 결과 3/3, 상위 검사 포함 Node 집계 4/4. 월드와 캠페인 스냅샷, 결과 배열을 오버레이 제거 시점에서 비교했다. [로그](../evidence/cp17-r1/film-results.log) |
| `python docs/evidence/cp17-r1/quality.py`, `python docs/evidence/cp17-r1/details.py` | 전 프레임 SSIM 및 원본/배포 RGB 비교, 비교 시트·세부 PNG 생성. [SSIM](../evidence/cp17-r1/ssim.txt) |
| `game/world`에서 `node node_modules/typescript/bin/tsc --noEmit`, `node node_modules/vite/bin/vite.js build --configLoader runner --outDir ../../docs/evidence/cp17-r1/build` | 두 명령 종료 코드 0. 출력 폴더 부재 확인 후 분리 빌드. 기존 퍼즐 청크 크기 경고 1건. [빌드 파일과 크기](../evidence/cp17-r1/build.log) |
| `$env:XETOPIA_CHECKPOINT_BUILD='../../docs/evidence/cp17-r1/build'` 후 `node --import ./game/browser-tests/guide-checkpoint-source.mjs game/world/scripts/checkpoint.mjs cp17-r1` | 새 고정본 생성 1회. 기존 로더와 체크포인트 스크립트를 그대로 사용했다. |
| `node game/world/scripts/verify-checkpoint.mjs cp17-r1`, `python docs/evidence/cp17-r1/verify-delivery.py bundle` | 분리 빌드·고정본·해시 목록 24/24. 배포 MP4와 번들 안 MP4 바이트 일치. [번들 대조](../evidence/cp17-r1/bundle.json) |

브라우저 명령은 프로젝트 루트에서 실행했다. `$env:PORT='0'`으로 `node game/server.mjs`를 실행해 포트 12724를 배정받았다. 환경 변수 `XETOPIA_URL`은 위 실제 검사 주소, `XETOPIA_EVIDENCE`는 표의 각 출력 폴더였다. 기존 서버와 Studio는 그대로 두었다.

| 명령 | 증거 폴더 | 결과 |
|---|---|---|
| `node game/browser-tests/film-opening.mjs` | `opening` | 최초 10개 중 6 통과·4 검사 실패. 404·디코드 실패, 8초 첫 프레임 제한, 10초 재생 정지 제한, 수동 재생, 구간 점검 통과. [원시 결과](../evidence/cp17-r1/opening/report.json) |
| `node game/browser-tests/film-opening.mjs first-960 first-1280 repeat-button repeat-escape` | `opening-recheck` | 앞의 4개 재검사 4/4. Edge에서 마지막 표시 프레임에 멈춘 뒤 바로 play하면 처음으로 돌아가므로, 캡처 후 끝 0.15초 전부터 자연 종료 이벤트를 받았다. 리사이즈는 Phaser와 오버레이가 요청한 창 크기에 도달한 후 측정했다. 게임 빌드는 동일하다. [재검사 결과](../evidence/cp17-r1/opening-recheck/report.json) |
| `node game/browser-tests/film-opening.mjs same-tab-and-fresh-tab` | `tab-scope` | 같은 탭의 재진입과 같은 브라우저 컨텍스트 내 새 탭의 첫 시청 확인. [결과](../evidence/cp17-r1/tab-scope/report.json) |
| `node game/browser-tests/film-visibility.mjs` | `opening` | Playwright의 강제 포커스 에뮬레이션만 해당 검사 프로세스에서 해제하고 두 Edge 탭을 실제 전환. 0.2374초에서 정지, 복귀 후 0.3537초까지 진행. 일시정지 패널과 월드 step은 0. [관측값](../evidence/cp17-r1/opening/visibility.json) |
| `node game/browser-tests/film-reference.mjs`, `python docs/evidence/cp17-r1/transition.py` | `opening-recheck` | 감독판 원본과 게임용 MP4를 같은 브라우저 표시 경로로 측정. 기준 영상 응답에 Range를 제공하고 실제 마지막 프레임 제시 시각을 확인했다. [전환 수치](../evidence/cp17-r1/opening-recheck/transition.json) |
| `node game/browser-tests/film-campaign.mjs` | `campaign` | V00을 74초 정상 속도로 끝까지 본 뒤 CP16의 기존 키보드·포인터 캠페인 검사 통과. 세 가이드, 퀴즈 5개, 보스 2패·재도전·승리, 엔딩, 새 게임. 가이드 점검 24개·화면 상태 60개, Q 명중 8/8. 새 게임에서는 시청 기록이 있고 월드 step이 0인 상태에서 V00 재생. [전체 기록](../evidence/cp17-r1/campaign/report.json) · [새 게임](../evidence/cp17-r1/campaign/opening.json) |

### 화면과 측정값

| 실제 화면 | 근거 |
|---|---|
| 첫 시청 / 재시청 | [첫 시청](../evidence/cp17-r1/opening-recheck/first-view-960.png) · [작은 화면의 건너뛰기](../evidence/cp17-r1/opening-recheck/repeat-320.png) |
| 실패 / 수동 재생 | [404 후 게임](../evidence/cp17-r1/opening/failed-missing.png) · [디코드 실패 후 게임](../evidence/cp17-r1/opening/failed-decode.png) · [자동 재생 차단](../evidence/cp17-r1/opening/autoplay.png) |
| 캠페인 | [엔딩](../evidence/cp17-r1/campaign/campaign-ending.png) · [새 게임의 V00](../evidence/cp17-r1/campaign/new-game-opening.png) |

1280×800, 960×600, 390×844, 320×568에서 영상과 캔버스의 위치·크기 차이는 최대 0px였고 건너뛰기 버튼은 화면 안에 있었다. 960×600과 1280×800에서 영상 마지막 표시 프레임과 첫 캔버스의 RGB MAE는 각각 6.3233·7.3750이다. 같은 Edge에서 감독판 원본을 재생한 대조값은 6.1438·7.2313이다. 원본 납품 기준선 2.1886과 비교 환경이 다르다. 실제 화면 두 장과 4배 차이 이미지를 각 해상도별로 연결했다. [전환 이미지 6장과 측정 조건](../CP17_VERIFICATION.md)

## 원본 보존

`python docs/evidence/cp17-r1/preservation.py before`로 보호 파일 54,193개의 해시를 기록했다. 분리 빌드 전에 dist의 98개 해시를 별도로 저장했다. 최초 수집 프로세스가 이미 존재하는 dist 목록을 중복 생성하려다 종료 코드 1을 냈으며, 두 목록의 98개 경로·해시가 완전히 같음을 독립 비교했다. [보호 파일별 기준](../evidence/cp17-r1/protected-before.json) · [빌드 전 dist](../evidence/cp17-r1/dist-before.json)

`python docs/evidence/cp17-r1/preservation.py after`와 `final`을 실행했다. 최초 비교는 5개 차이, 최종 비교는 8개 차이로 각각 종료 코드 1이다. 최종 54,196개 중 기존 운영 기록 5개가 바뀌고 3개가 추가됐다. `docs/control/out/{STATUS.md,check-A-11.json}`, `docs/control/tasks/{A-11,D-04,D-05,G-02,G-02b,G-02c}.json`이다. 이 실행에서 해당 파일을 쓰거나 되돌린 작업은 없다. 변경 주체는 해시만으로 특정할 수 없다. 기존 고정본 19개의 파일 867개와 이전 dist 98개를 포함해 다른 보호 파일은 일치했다. [전체 비교와 파일별 전후 SHA](../evidence/cp17-r1/preservation.json)

## TODO(design)

마지막 프레임과 첫 캔버스의 화면 쌍을 보고, 실제 게임에서 HUD가 나타나는 순간의 전환 체감을 검수한다. 이번 검증은 engineering 측정이며 사람의 미술·렌더 승인은 미정이다.

## 자체 추론

Vite의 정적 `new URL` 자산 처리가 MP4를 빌드에 포함해 Vite 설정과 기존 체크포인트 스크립트를 수정할 필요가 없었다. 첫 시청 기본 규칙은 본편 주소에 적용하고 기존의 세 유효한 구간 점검 주소에서만 생략했다. 파일 수 집계와 SHA는 [납품 파일 목록](../evidence/cp17-r1/delivery-files.json)에 기록했다.

## 명세 이탈과 알려진 문제

로컬에 없는 CP16 원본 절대경로는 해시가 동일한 E: 백업으로 검사했다. 404 주입 시 Edge 콘솔의 HTTP 리소스 오류 1건을 원시 결과에 보존했다. 정상 플레이와 복귀 과정의 앱 예외, 외부 요청은 0건이다. 보호 파일 전체 일치와 실패 주입까지 포함한 콘솔 0건은 충족하지 않았다. 실제 휴대폰, 다른 OS·브라우저, 사람의 체감, 다른 PC로 옮긴 뒤의 실행은 미검증이다.

## Commit 여부

stage·commit·push 없음. 기존 로컬 Node, FFmpeg, Python, Playwright, Edge를 사용했고 설치·로그인·외부 업로드·전역 설정 변경은 없었다.
