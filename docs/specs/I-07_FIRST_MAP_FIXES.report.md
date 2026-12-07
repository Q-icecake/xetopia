# I-07 · I-07-r1

## 완료 내용

첫 맵 두 상자의 검증된 복귀 보상음 P06·W10·P07·X03을 영상 풀림 뒤에 재생하도록 수정했다. 스도쿠의 모서리 단계에서는 말풍선이 대상 칸 오른쪽에, 고리 단계에서는 위쪽에 나타난다. 원리 체험의 구역 표지에서 추가로 발견한 가림도 수정했다. [cp24-r2 열기](http://127.0.0.1:5173/checkpoints/cp24-r2/) · [전후 화면 비교](../evidence/cp24-r2/guide/index.html)

기준은 커밋 `ca518be0bdb24519007c1eb6f6a3f755902ff45f`다. Git CLI의 소유권 검사 후 실제 분기 참조에서 HEAD가 일치하는 것을 확인했다. 게임 작업 트리 상태에는 명세 0절에 기록된 Master 확인을 적용했다. 수정 전 `verify-checkpoint.mjs cp24-r1`이 48개 파일을 모두 통과했다.

## 변경 파일

| 파일과 위치 | 변경 이유 |
|---|---|
| `game/audio/runtime.mjs:9`, `:411`, `:474`, `:563` 부근 | 복귀음 식별, 보류·취소, 릴리스 뒤 네이티브 재생 예약과 종료 추적 |
| `game/audio/link.mjs:30`, `:46` | 맵 이동·재시작·퇴장에서 이전 보류 해제 |
| `game/minigames/guide-host.mjs:9`, `:69`, `guide-contract.mjs:12` | 스도쿠 srcdoc의 head에 게임 쪽 스타일 하나 삽입 |
| `game/minigames/guide-fixes.css:2`, `:13`, `:29` | 모서리·고리 말풍선과 꼬리, 원리 체험 구역 표지 위치 |
| `game/world/tests/film-return-sound.test.mjs:25` | 가짜 시계로 최근·예약·영화 중 요청·연속 영상·취소·음소거·포커스·실제 릴리스 경계 검사 |
| `game/verification/guide-integration.test.mjs:17`, `film-results.test.mjs:113` | 원본 파일 및 srcdoc 바이트 비교, 보상 재생 전후 게임 결과 보존 |
| `game/browser-tests/film-local.mjs:9` | r2 고정본과 분리 빌드를 로컬 검사기에서 선택 |
| `game/browser-tests/film-first-map.mjs:17`, `film-first-map-observe.mjs:2` | 기존 첫 맵 조작 경로, 오디오만 녹음, 버스와 음성 이득·종료·상태 측정 |
| `game/browser-tests/guide-first-map.mjs:49` | 실제 진행에서 처음 도달한 단계별 화면을 복원해 사각형·꼬리·구역 표지·도움창 측정 |
| `game/checkpoints/cp24-r2/`, `game/checkpoints/index.json:3`, `game/server.mjs:69` | 새 고정본 48파일과 매니페스트, 점검 목록 한 항목, 안내 주소 한 줄 |
| `docs/evidence/cp24-r2/`, `docs/CP24R2_VERIFICATION.md`, 이 보고서 | 분리 빌드, 체크포인트·원본 대조 도구, 회귀·브라우저 결과, 스크린샷과 청음 파일 |

[오디오 런타임](../../game/audio/runtime.mjs) · [스타일](../../game/minigames/guide-fixes.css) · [검증 안내](../CP24R2_VERIFICATION.md)

### 보류와 재생

복귀 소리마다 오디오 시계의 예정 시각, 요청 순번, 맵 세대를 보관한다. 이미 디코딩된 소리도 현재 게임 콜백이 끝날 때까지 예약으로 두어, 같은 콜백에서 영상을 열면 첫 샘플부터 보류할 수 있다. 영상을 열 때 살아 있는 소리 중 시작 후 300ms 이내인 것, 디코딩 대기, 지연 타이머, 미래 시각에 예약된 소스를 수집한다. 이미 울리던 소리의 이득은 8ms에 걸쳐 0으로 낮춘다. 아직 렌더되지 않은 소스는 즉시 무음으로 둔다.

영상 중과 풀림 중의 요청도 같은 보류에 모은다. 마지막 영상의 `film-restored` 뒤에 필요한 버퍼가 준비되면 오디오 시계 하나를 기준으로 각 소리를 처음부터 예약한다. 실제 시작은 음악 풀림이 끝나는 네이티브 시각 이후다. 같은 보류의 중복 요청은 한 번으로 합치고, 시작 전에 이미 끝난 소리는 제외한다. P07은 실제 재생 시점에 −6dB 보상 덕킹을 건다.

출구·엔딩, 맵 교체, 하트 소진 후 재시작, 페이지 이탈은 이전 보류를 폐기한다. 한 맵에서 영상이 연이어 열리면 중간 풀림의 예약을 취소하고 마지막 풀림을 기다린다. 정지·포커스 상실은 타이머와 오디오 시계를 멈추며, 음소거는 재생 시점의 마스터 버스 설정을 따른다. 상자를 처음 여는 W10과 보스 회피의 X03은 같은 음원을 다른 목적으로 쓰므로 기존 효과음 경로를 따른다. [가짜 시계 검사](../../game/world/tests/film-return-sound.test.mjs)

## 테스트와 한계

| 확인 항목 | 이전 확인 | 이번 확인 |
|---|---|---|
| I-05 일반 효과음 | W06이 199ms까지 존재하고 200ms에 정리됨. 영상 중 새 요청을 억제 | 기존 `film-sound.test.mjs`의 모든 단언을 유지했다. 일반 효과음과 환경음, 퍼즐 열기·보스 회피의 같은 음원도 기존 정책대로 확인했다. |
| 맵 복귀음 | 효과음 버스에서 페이드한 뒤 영상 뒤 재생 없음 | 최근·지연·디코딩 대기·영상 중 요청의 순서, 재생 횟수, 네이티브 간격, 자연 종료를 확인했다. |
| 이미 본 장치 영상 | `present`가 보기를 곧바로 재개 | 실제 `FilmDirector`가 재생을 요청하지 않을 때 P07이 즉시 한 번 나는 것을 단위 검사했다. 한 번 푼 상자를 같은 맵에서 다시 푸는 경로는 없다. |
| 가이드 문서 | CSP와 저장 어댑터를 제외한 호스트·원본 비교 | 스도쿠의 전용 style 하나를 제거하면 기존 호스트 문서 해시가 복원된다. 격자·아카리는 전체 srcdoc가 이전 해시와 같다. |
| 게임 결과 | 25편의 종료·건너뛰기·실패와 필수편 재생 정책 | 기존 검사에 V02·V04 각각 세 종료 경로를 추가했다. 영상과 보상 재생 전후의 하트·열쇠·퀴즈·완료 수·브리지 결과를 비교했다. |

회귀는 **241건 중 239건 통과**였다. 기준선 226건 중 224건과 실패 위치가 같고, 추가한 가짜 시계 검사 15건은 모두 통과했다. 취소·건너뜀은 0건이다. 결과 보존 검사는 **94/94**로, V02·V04의 보상음을 보류한 상태에서 종료·건너뛰기·오류로 각각 닫아도 게임 결과가 같았다. TypeScript와 Vite 분리 빌드도 통과했다. [회귀](../evidence/cp24-r2/regression.json) · [결과 보존 검사](../evidence/cp24-r2/results.json) · [경로별 실제 결과](../evidence/cp24-r2/film-results.json)

### 첫 맵 복귀음

로컬 Edge 158.0.4370.45에서 `?audioTrace=1`로 첫 맵을 시작해 두 상자를 풀고 V05 출구를 지나 무인도에 도착했다. V02·V04를 열기 전 각 브리지에 이미 검증된 풀이가 있었고, 영상을 표시한 동안 하트·열쇠·퀴즈·브리지 결과가 그대로였다. 아래 시간은 각 묶음의 P06을 기준으로 한다. X03의 요청 시간에는 하트 예약 간격이 포함돼 있다. [첫 맵 실측](../evidence/cp24-r2/first-map-after.json)

| 복귀 | 요청 간격 ms, P06 / W10 / P07 / X03 | 네이티브 시작 간격 ms, 같은 순서 | 요청 대비 최대 오차 | P07→X03 |
|---|---|---|---:|---:|
| V02 | 0 / 6.0 / 6.0 / 156.0 | 0 / 10.667 / 10.667 / 160.667 | 4.67ms | 150.0ms |
| V04 | 0 / 0.7 / 0.7 / 150.7 | 0 / 0 / 0 / 150.0 | 0.70ms | 150.0ms |

양쪽 모두 `film-restored` 뒤 각 소스가 정확히 한 번 시작했고 자연 종료 4/4, 조기 정지 0건이었다. 원본 재생 길이는 각각 0.1741·1.1580·1.2094·1.3000초다. 보류한 네이티브 간격과 재생 간격의 차이는 두 영상 모두 0.001ms 미만이었다. 풀림의 오디오 끝점에서 첫 소스 시작까지 V02는 0.000ms, V04는 1.333ms였다. 두 영상 시작 후 0–300ms 구간은 각각 55회·60회 관측했고, 효과음 버스 × 개별 소스의 최대 이득은 모두 0, 새 복귀 소스의 시작도 0건이었다. P07의 −6dB 덕킹을 두 번의 복귀에서 각각 확인했다. [소스별 시작·자연 종료](../evidence/cp24-r2/first-map-after.json)

V05 실제 출구에는 보류할 복귀 요청이 없었고 재생도 0건이었다. 가짜 시계에서는 보류가 있는 채로 V05·V10·V15·V20·V21을 각각 시작해 폐기 여부를 확인했다. 재시작·맵 교체·페이지 이탈·연속 영상·음소거·게임 정지와 포커스 상실, 디코딩 도중 이탈, 풀림 뒤 미래 시각에 예약된 하트의 취소까지 확인했다. [경계 조건 검사](../../game/world/tests/film-return-sound.test.mjs)

### 영상과 맵 소리

| 영상 | 시작 덕킹 | 큐 중심 / 실측 프레임 | 풀림 곡선 s | 복구 이벤트까지 오디오 시계 s | 이어진 곡의 재생 위치 s | 복귀 환경음 |
|---|---|---|---:|---:|---:|---|
| V00 | 무음에서 −10dB 진입 | 1710 / 1711 | 0.500 | 0.5093 | 24.297 | A04 |
| V01 | −10dB | 75 / 76 | 0.500 | 0.4907 | 3.907 | A04 |
| V02 | −10dB | 150 / 151 | 0.500 | 0.4987 | 12.166 | A04 |
| V03 | −10dB | 49 / 50 | 0.500 | 0.5013 | 4.718 | A04 |
| V22 | −10dB | 같은 곡 유지 | 0.500 | 0.5013 | 45.897 | A04 |
| V04 | −10dB | 111 / 112 | 0.500 | 0.5013 | 14.467 | A04 |
| V05 | −10dB | 409 / 410 | 0.500 | 0.5013 | 10.657 | A01 |

일곱 영상의 `film` 정지 사유는 0건, 교차 중심 오차는 최대 1프레임이었다. 영상 프레임과 적용된 소리 프레임의 관측 차이는 최대 2프레임이었다. 각 영상 뒤 같은 음악 소스를 인수했고, 음악·환경음 이득이 1로 돌아왔다. V02·V04 전후 경로와 가이드 비교에서 콘솔 오류, 페이지 예외, 외부 요청은 각각 0건이었다. [측정 원본](../evidence/cp24-r2/first-map-after.json) · [가이드 브라우저 기록](../evidence/cp24-r2/guide/geometry.json)

### 청음용 녹음

‘다음’ 클릭 3초 전부터 V02가 닫힌 뒤 4초까지 실제 게임 마스터 출력과 영상 요소의 오디오를 녹음했다. 두 MP4 모두 AAC 오디오 한 트랙, 영상 트랙 0개이며 FFmpeg로 끝까지 디코딩했다. cp24-r1은 18.029초, −4.6dBFS 피크이고, cp24-r2는 18.021초, −2.5dBFS 피크다. [수정 전 녹음](../evidence/cp24-r2/listen/V02-before.mp4) · [수정 후 녹음](../evidence/cp24-r2/listen/V02-after.mp4)

수정 전에는 `film-restored` 뒤 네 복귀음의 시작 기록이 0건이었다. 이전 런타임은 개별 소스 이득을 공개하지 않아 그 항목은 미측정으로 기록했다. 수정 후 녹음을 원래 OGG와 파형 대조했을 때, 영상이 닫힌 뒤 534.3·545.0·545.0·695.0ms에서 각 효과와의 상관이 가장 높았다. 녹음에서도 보상음과 하트음 사이는 150.0ms였다. [파형 대조](../evidence/cp24-r2/listen/waveforms.json) · [수정 전 런타임·녹음 해시](../evidence/cp24-r2/first-map-before.json) · [수정 후 런타임·녹음 해시](../evidence/cp24-r2/first-map-after.json)

### 스도쿠 가이드

| 화면 | 수정 전 모서리 최대 겹침 px² | 수정 전 고리 최대 겹침 px² | 수정 후 모서리 꼬리 최대 거리 px | 수정 후 고리 꼬리 최대 거리 px |
|---|---:|---:|---:|---:|
| 1920×1080 | 880.97 | 370.95 | 5.34 | 4.98 |
| 1366×768 | 880.97 | 370.95 | 5.34 | 4.98 |
| 1280×720 | 880.97 | 370.95 | 5.34 | 4.98 |
| 1024×768 | 880.97 | 370.95 | 5.34 | 4.98 |
| 800×600 | 617.59 | 455.81 | 5.34 | 4.78 |
| 844×390 | 617.59 | 455.81 | 5.34 | 4.78 |
| 1180×820 | 880.97 | 370.95 | 5.34 | 4.98 |

수정 후 14개 조합 모두에서 말풍선 몸통과 회전한 꼬리의 합집합이 세는 칸 16개, 대상 칸, 제목·안내·개수판·버튼과 겹친 면적은 0px²였다. 말풍선 전체가 iframe 화면 안에 들어왔다. 원래 탭 애니메이션의 양 끝 위치를 각각 측정했다. 전후 28장은 해당 단계에서 아직 누른 칸이 없는 첫 화면에서만 캡처했다. [크기별 전후 비교 14쌍](../evidence/cp24-r2/guide/index.html) · [측정값](../evidence/cp24-r2/guide/geometry.json) · [PNG 해시](../evidence/cp24-r2/guide/screenshots.json)

승인 가이드의 실제 진행으로 방문한 30개 단계에 원리 체험, 새 판, 연습·연결, 실전과 결과가 포함된다. 다른 단계에서는 원리 체험의 `unit-a`, `unit-a-result`, `unit-b`, `unit-b-result`, `units-review`에서 구역 글자 표지가 칸 안으로 들어왔다. 800×600과 844×390에서는 숫자 글자까지 가렸다. 해당 표지를 원래 구역이 닿는 판 가장자리 밖에 붙이고 액자의 여백을 확보했다. 수정 후 다른 단계 28개 × 7크기와 도움말 세 수준을 포함한 259개 검사에서 칸 겹침, 표지끼리 겹침, 표지의 액자 이탈이 모두 0이었다. [단계별 검사](../evidence/cp24-r2/guide/geometry.json)

### 실제 실행

저장소 루트에서 기준 고정본을 먼저 확인했다. 분리 빌드는 `game/world`에서 아래와 같이 실행했다. [빌드 대조](../evidence/cp24-r2/checkpoint.json)

```powershell
git rev-parse HEAD
node game/world/scripts/verify-checkpoint.mjs cp24-r1
# game/world
.\node_modules\.bin\tsc.cmd --noEmit
node --input-type=module -e "import {build} from 'vite'; await build({configLoader:'runner',envDir:false,logLevel:'warn',build:{outDir:'../../docs/evidence/cp24-r2/build',emptyOutDir:true}})"
```

루트에서 기존 체크포인트 명령의 입력에 분리 빌드를 연결했다. 회귀 실행기는 원시 TAP 단언과 브라우저 입력을 출력하지 않고 종료 코드, 건수, 실패 파일·행을 보관한다. [회귀 명령·결과](../evidence/cp24-r2/regression.json) · [가이드 단위](../evidence/cp24-r2/guide.json) · [결과 보존](../evidence/cp24-r2/results.json)

```powershell
$env:XETOPIA_CHECKPOINT_BUILD='../../docs/evidence/cp24-r2/build'
node --import ./game/browser-tests/guide-checkpoint-source.mjs game/world/scripts/checkpoint.mjs cp24-r2
node game/world/scripts/verify-checkpoint.mjs cp24-r2
node docs/evidence/cp24-r2/checkpoint.mjs register
node docs/evidence/cp24-r2/test.mjs regression
node docs/evidence/cp24-r2/test.mjs guide
node docs/evidence/cp24-r2/test.mjs results
node game/browser-tests/guide-first-map.mjs
node game/browser-tests/film-first-map.mjs before
node game/browser-tests/film-first-map.mjs after
python docs/evidence/cp24-r2/listen-check.py
python docs/evidence/cp24-r2/source-check.py
python docs/evidence/cp24-r2/integrity.py
```

## 원본 보존

확정 스도쿠 `guide-fragment.html`의 SHA-256은 `f36b66002b08c3145a0a3e550b65e22ba0e836281b10046978c3e2bfb7654ade`, `run-latest.html`은 `782d4da18706add37963bb9eedbe76320d25151a0bc0f302218cc203c92a86f9`다. 두 파일의 크기와 해시가 provenance에 일치한다. 같은 조각이 원본 페이지에 정확히 한 번 있어야 한다는 검사와 인라인 스타일만 허용하는 CSP도 유지했다. [원본 기록](../../game/minigames/guides/provenance.json) · [실제 호스트 문서 해시](../evidence/cp24-r2/guide/geometry.json)

쓰기 전후 보호 파일 1,968개의 경로와 바이트 해시가 일치했다. 기존 고정본 1,391개 파일, 오디오 84개, 미디어 55개, 보스 6개, 보호 미니게임 56개 및 기존 dist가 포함된다. 게임 소스의 두 호스트와 오디오 연결은 이번 변경을 역치환하면 인덱스의 원래 Git blob과 일치한다. 원래 오디오 런타임 사본도 같은 방식으로 대조했다. G-04 조작·포커스·타이머 줄, 퍼즐 규칙·상태 처리, package와 lock의 보존을 확인했다. [보호 해시](../evidence/cp24-r2/integrity.json) · [원래 blob 대조](../evidence/cp24-r2/source-check.json)

cp24-r2에는 빌드 파일 48개와 매니페스트가 있다. 48개 모두 분리 빌드와 일치하고 영상 25개는 배포 원본 MP4와 바이트가 같다. 매니페스트 SHA-256은 `3a4ed6243f9eaa248339366d691eda04b79a7fe63052943e5aada0447a2563ef`다. 목록 항목과 서버 안내 한 줄을 역치환하면 작업 전 파일의 SHA-256이 각각 복원된다. [체크포인트 매니페스트](../../game/checkpoints/cp24-r2/checkpoint.json) · [등록·빌드 대조](../evidence/cp24-r2/checkpoint.json)

## TODO(design)

부스 PC의 실제 스피커·헤드폰에서 보상음의 체감과 음향 균형을 청음할 수 있다. 이번 녹음은 로컬 Edge의 디지털 출력이다. Safari, 다른 PC, 휴대폰·태블릿 실기에서는 확인하지 않았다.

## 자체 추론

이전 고정본도 공용 `/audio/runtime.mjs`를 요청한다. 수정 전 런타임을 먼저 보존한 뒤 cp24-r1 비교에만 그 바이트를 제공했다. 첫 상자에서 하트가 가득 차면 게임이 증가 이벤트를 발행하지 않아, 두 녹음 모두 실제 오답을 한 번 제출한 뒤 정상 복귀하도록 했다. 말풍선 위치는 가이드가 제공하는 대상 칸의 CSS 변수를 사용했다. [수정 전 기록](../evidence/cp24-r2/first-map-before.json) · [수정 후 기록](../evidence/cp24-r2/first-map-after.json)

## 명세 이탈

초기 명세·기존 검사기 소스 조회 도중 일부 보호 대상 입력 정보가 도구 출력에 포함됐다. 이후에는 기존 드라이버 입력을 프로세스 안에서만 사용하고, 검증 출력은 허용한 측정 필드와 오류 위치로 제한했다. 이 이탈은 게임·증거 파일의 변경과 별도로 기록한다.

## 알려진 문제

회귀 기준선의 `quiz-theme.test.mjs` 11·21행 실패가 남아 있다. 별도로 실행한 전체 가이드 통합 검사는 18건 중 16건이 통과했고, 바탕화면의 예전 전달 원본 경로를 여는 두 검사가 `ENOENT`로 끝났다. 저장소의 확정 스도쿠 두 파일 대 provenance 검사, 세 가이드의 실제 srcdoc 바이트 대조는 통과했다. Vite는 기존 대형 청크가 1,600kB를 넘는다고 경고했고 빌드는 종료 코드 0으로 끝났다. [가이드 통합 검사](../evidence/cp24-r2/guide.json)

## Commit 여부

stage·commit·push·배포 0건. 설치·다운로드·외부 업로드 0건. 브라우저 검사에는 루프백 서버와 설치된 Edge를 사용했다.
