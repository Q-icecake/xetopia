# I-08 · I-08-r1 · 시작 전 소리 확인 화면

## 완료 내용

`cp24-r3`를 만들고 점검 목록에 **시작 전 소리 확인 화면**으로 등록했다. 게임을 열거나 새로고침하면 카드가 먼저 열린다. 플레이어는 승인된 영상·맵 음악·효과음을 듣고 크기를 맞출 수 있다. 시작하기를 누르면 카드를 닫고 V00을 재생한다. 오프닝 첫 프레임에 우선권을 주고 그 뒤 Phaser를 시작한다. [게임 열기](http://127.0.0.1:5173/checkpoints/cp24-r3/) · [체크포인트 검증서](../CP24R3_VERIFICATION.md) · [최종 청음 MP4](../evidence/cp24-r3/listen/soundcheck.mp4)

기준 HEAD는 `14557edda615dfb4c1be6c6e0e17b8cf2c5e0322`다. Git CLI는 샌드박스 계정의 소유권 차이로 조회를 거부했다. 현재 분기 참조에서 같은 SHA를 확인했고 작업 트리 상태에는 명세 0절의 Master 확인을 적용했다. 시작 전과 작업 후 모두 `verify-checkpoint.mjs cp24-r2`가 48개 파일을 통과했다.

## 변경 파일

| 파일과 위치 | 변경 이유 |
|---|---|
| [index.html 19행](../../game/world/index.html#L19) · [sound-check.css 1행](../../game/world/src/sound-check.css#L1) | 뷰포트를 덮는 카드, 포커스, 구간 안내, 막대 7개, 기본 범위 슬라이더, 낮은 화면·움직임 줄이기 스타일 |
| [sound-check.ts 17행](../../game/world/src/sound-check.ts#L17) · [같은 파일 97행](../../game/world/src/sound-check.ts#L97) | Web Audio 시계에 맞춘 12초 반복, 마스터 출력 분석, 0.2초 페이드, 키보드·음소거·취소 처리 |
| [story-main.ts 50행](../../game/world/src/story-main.ts#L50) · [339행](../../game/world/src/story-main.ts#L339) | 기존 두 점검 주소를 유지하면서 일반 시작을 대기시킨다. 시작 입력 뒤 V00을 요청하고, 영상 첫 재생 또는 실패 복귀 시 월드를 준비한다. |
| [film-player.ts 55행](../../game/world/src/film-player.ts#L55) | 원래 영상별 이득에 전체 음량을 한 번 곱한다. 첫 영상은 Phaser 생성 전부터 같은 크기의 캔버스 호스트에 정렬한다. |
| [audio/link.mjs 79행](../../game/audio/link.mjs#L79) · [audio/runtime.mjs 690행](../../game/audio/runtime.mjs#L690) | 탭 음량 기억과 마스터 배율, 기존 디코딩 캐시 및 최종 출력에 들어 보기를 연결한다. 게임의 보상 덕킹 이득과 풀림 시간은 같은 상수를 공유한다. |
| [배경 WebP](../../game/art/soundcheck/soundcheck-bg.webp) · [provenance.json 1행](../../game/art/soundcheck/provenance.json#L1) | 게임용 V00의 3.000초 프레임, 960×600, 67,412바이트. 배포 안내 그림과 원본 프레임의 SSIM 0.999086. 추출 명령과 전후 SHA-256 수록 |
| [sound-check.test.mjs 35행](../../game/world/tests/sound-check.test.mjs#L35) | 시작 대기, Enter·클릭·Space·M, 세션 복원, 전체 이득, 영상 큐 및 점검 주소 검사 6건 |
| [sound-check.mjs 36행](../../game/browser-tests/sound-check.mjs#L36) · [start-cases 1행](../../game/browser-tests/sound-check-start-cases.mjs#L1) | 실제 시작 버튼, 7개 화면, 반복, 자연 재생·맵 인수, 무음 및 디코딩 대기 중 시작 검사 |
| [sound-check-session.mjs 9행](../../game/browser-tests/sound-check-session.mjs#L9) · [sound-check-observe.mjs 3행](../../game/browser-tests/sound-check-observe.mjs#L3) | 루프백 Edge 실행, 기본 오디오 노드 이득과 미디어 이벤트 관찰, 실제 화면과 소리 녹음 |
| [cp24-r3 매니페스트](../../game/checkpoints/cp24-r3/checkpoint.json) · [목록 3행](../../game/checkpoints/index.json#L3) · [서버 69행](../../game/server.mjs#L69) | 새 빌드 49개와 매니페스트, 목록 항목 하나, 기본 안내 주소 한 줄 |
| [검증 자료](../evidence/cp24-r3/) · [검증서](../CP24R3_VERIFICATION.md) · 이 보고서 | 분리 빌드, 재현 스크립트, 수치·해시, 화면 캡처, 청음 파일 및 한계 |

## 테스트와 한계

### 들어 보기와 실제 게임 소리

게임용 V00은 스테레오 AAC 한 트랙에 승인된 게임용 효과음·강조음이 들어 있다. 인코딩 출처는 `V00_game.wav`이며, B09 바탕은 게임이 음악 큐로 따로 재생한다. 들어 보기에서도 B09를 한 번만 겹쳤다. 57–75초 안에서 시작점을 1초씩 옮긴 5초 구간 14개의 게임 믹스 중앙값은 −31.05 LUFS였다. 선택한 **60.000–65.000초**는 −31.0 LUFS였다. [영상 출처](../../game/media/film/s1/provenance.json) · [I-05 적용 근거](I-05_FILM_SOUND_IN_GAME.report.md) · [후보별 측정](../evidence/cp24-r3/film-window.json)

| 들어 보기 구간 | 게임과 맞춘 소리 | Edge 표시 지속 | 게임 기준 / 녹음 LUFS | 차이 |
|---|---|---:|---:|---:|
| 0–5초 · 영상 | V00 −8.36dB. 영상 시각 60초에서 B09 재생 위치 7.5초, 바탕 −10dB | 5.027초 | −30.6 / −30.6 | 0.0 LU |
| 5–9초 · 음악 | 첫 맵의 M01(B09)과 A04, 각각 기본 이득 1 | 3.998초 | −23.0 / −23.0 | 0.0 LU |
| 9–12초 · 효과음 | 같은 맵 소리 위에 W01, W10, X03. 보상 시 음악 이득 0.501187(−6dB) | 3.003초 | −22.7 / −22.8 | −0.1 LU |

실제 오프닝 같은 시각과 첫 맵에서 소스부터 출력까지 Web Audio 이득을 추적했다. 효과음 기준은 첫 맵에서 기존 런타임의 일반 재생 함수로 세 효과와 보상 덕킹을 관측했다. 영상 요소의 볼륨, B09·A04, 세 효과, 보상 덕킹의 배율 차이는 모두 0.001dB 미만이었다. 별도로 최종 MP4의 소리를 승인 자산에 게임 이득을 적용한 기준과 대조했다. 표의 BS.1770 측정 창은 들어 보기 시작 기준 0.40–4.65초, 5.20–8.90초, 9.00–12.00초다. 처음 두 창은 경계 페이드를 제외하고 효과음 창은 보상 덕킹과 꼬리를 포함한다. [실제 오디오 경로](../evidence/cp24-r3/browser.json) · [녹음 음량·파형 대조](../evidence/cp24-r3/listen-check.json)

영상에서 음악으로 넘어간 뒤에도 B09는 같은 재생 위치를 이어 간다. 효과음 구간은 9.20초 점프, 9.65초 상자, 10.65초 하트 순서다. 기존 게임에서 하트보다 150ms 앞서는 P07 보상의 덕킹 곡선만 10.50초에 적용했다. 이 구간에서 들리는 단발 효과는 지정된 세 가지다. 경계와 정지는 0.2초 페이드다. 한 바퀴 뒤 다시 영상 표시가 켜졌고, 출력 분석값으로 막대가 최대 6개까지 켜졌다. 움직임 줄이기에서는 재생 구간 표시를 유지하며 막대는 정지했다. [구간·정지 관측](../evidence/cp24-r3/browser.json)

### 전체 음량과 시작 흐름

전체 이득은 **(슬라이더 값 / 100)²**다. 맵·퍼즐·가이드·보스·엔딩의 게임 소리는 공유 Web Audio 마스터를 거치고, 영상 요소에는 승인된 영상별 볼륨에 같은 비율을 곱한다. `sessionStorage`에 탭의 음량과 음소거를 각각 기억한다. 새로고침 뒤 복원, 들어 보기 도중 변경, M 음소거와 복귀를 확인했다. 전체 경로 중 이번 브라우저 실측은 오프닝과 첫 맵까지다.

| 슬라이더 | 들어 보기 / 게임 마스터 | V00의 video.volume | 시작 입력 → 실제 재생 |
|---|---:|---:|---:|
| 0% | 0 / 0 | 0 | 77.8ms |
| 50% | 0.25 / 0.25 | 0.095486 | 189.9ms |
| 100% | 1 / 1 | 0.381944 | 91.6ms |

50%에서 첫 맵 B09의 최종 이득도 0.25였다. 이 음량 확인에서는 오프닝 끝부분을 탐색했고, 음악 인수 확인은 별도 회차에서 V00을 76초 동안 정상 속도로 끝까지 재생했다. V00의 B09 보이스를 같은 ID로 첫 맵이 인수했고, 0.5초 풀림 뒤 음악·환경음 이득은 모두 1이었다. 인수 후 관측한 재생 위치는 24.400초였다. [볼륨·보이스 추적](../evidence/cp24-r3/browser.json)

처음 열었을 때 오디오 컨텍스트는 생성 전이었고 보이스·맵 소리 요청·영상 요청은 각각 0건이었다. 이동·상호작용·일시정지·Esc 입력 뒤에도 게임 캔버스 없이 카드가 기다렸다. 준비 화면의 첫 포커스는 시작 버튼이었다. 일반 첫 방문에서 들어 보기 없이 시작하면 283.3ms, 무음 시작은 67.5ms, 들어 보기 파일을 읽는 도중 시작하면 65.4ms에 실제 재생됐다. 세 경우 모두 첫 시청 건너뛰기 버튼은 숨겨져 있었다. `inspectStage` 점검과 기존 `cp23-p3` 첫 행동 미리보기도 확인했다. [시작 경계 사례](../evidence/cp24-r3/start-cases.json)

최종 청음 녹음 회차에서 카드 닫힘은 0.3ms, `play()` 호출은 23.6ms, 소리를 켠 V00의 `playing` 이벤트는 **67.1ms**였다. 들어 보기의 남은 소스는 0.2초 페이드 뒤 0개였다. 추가 오프닝 보기 버튼, 콘솔 오류, 페이지 예외, 외부 요청은 모두 0건이었다. 영상의 보기를 통해 퍼즐 풀이·승리 여부를 판정하는 경로는 추가하지 않았다. [최종 녹음 회차](../evidence/cp24-r3/listen-capture.json)

최종 MP4는 화면과 소리가 들어 있는 23.08초 H.264/AAC 파일이다. 파형 정렬로 확인한 오프닝 분량은 10.1695초다. 들어 보기 첫 영상 부분의 기준 파형과 상관은 0.99758, 오프닝 원본과 상관은 0.99266이었다. 전체 디코딩과 오프닝 3초 프레임 대조를 통과했다. SHA-256은 `98144e70e058203c14d1685f025a92d6e49476c4998a033aca306ab5731d179f`다. [청음 MP4](../evidence/cp24-r3/listen/soundcheck.mp4) · [디코딩·파형 결과](../evidence/cp24-r3/listen-check.json)

### 화면 크기별 캡처

모두 소리 확인 화면에서 캡처했다. 일곱 크기에서 카드 너비는 550px, 가장 작은 버튼 높이는 44px였다. 카드·슬라이더·세 칸 표시·단추가 모두 뷰포트 안에 들어왔다. 가장 낮은 가로 화면에서 카드 높이는 334.86px였다. [전체 화면 모음](../evidence/cp24-r3/screens/overview.webp)

| 화면 크기 | 캡처 | 화면 크기 | 캡처 |
|---|---|---|---|
| 1920×1080 | [PNG](../evidence/cp24-r3/screens/1920x1080.png) | 1366×768 | [PNG](../evidence/cp24-r3/screens/1366x768.png) |
| 1280×720 | [PNG](../evidence/cp24-r3/screens/1280x720.png) | 1024×768 | [PNG](../evidence/cp24-r3/screens/1024x768.png) |
| 800×600 | [PNG](../evidence/cp24-r3/screens/800x600.png) | 844×390 | [PNG](../evidence/cp24-r3/screens/844x390.png) |
| 1180×820 | [PNG](../evidence/cp24-r3/screens/1180x820.png) | | |

### 회귀와 재현 명령

| 검사 | I-07 기준 | I-08 결과 |
|---|---|---|
| 공통 회귀와 첫 행동 시범 | 241건 중 239 통과 | 247건 중 245 통과, 같은 2건 실패. 취소·건너뜀 0 |
| 기존 단언 변경 | 기준선 | 기존 테스트와 단언 수정 0건. 새 단위 검사 6건 모두 통과 |
| 정상 첫 화면 | V00 자동 시작 시도 | 사용자 입력까지 대기 → V00 → 첫 맵 B09 이어짐 |

실행 환경은 Node 26.12.1과 로컬 Edge 158.0.4370.45다. 회귀 실행기는 원시 단언 출력을 저장하지 않고 수·종료 코드·실패 위치를 기록한다. G-04 테스트의 임시 경로와 결과 파일 두 곳만 이번 증거 폴더로 돌렸다. 판정·입력·단언은 원래 테스트를 실행했다. [실제 회귀 명령과 결과](../evidence/cp24-r3/regression.json) · [신규 단위 결과](../evidence/cp24-r3/unit.json)

저장소 루트에서 기준을 확인하고 보호 해시를 수집했다.

```powershell
git rev-parse HEAD
node game/world/scripts/verify-checkpoint.mjs cp24-r2
python docs/evidence/cp24-r3/integrity.py baseline
python docs/evidence/cp24-r3/film-window.py
```

`game/world`에서 TypeScript와 분리 빌드를 실행했다. Vite의 환경 파일 읽기는 껐다.

```powershell
.\node_modules\.bin\tsc.cmd --noEmit
node --input-type=module -e "import {build} from 'vite'; await build({configLoader:'runner',envDir:false,cacheDir:'../../docs/evidence/cp24-r3/work/vite',logLevel:'warn',build:{outDir:'../../docs/evidence/cp24-r3/build',emptyOutDir:true}})"
```

저장소 루트에서 기존 체크포인트 도구에 분리 빌드 경로를 연결했다. 검사 서버는 빈 루프백 포트를 사용했다. 기본 서버의 `/checkpoints/cp24-r3/`에도 별도로 접속해 HTTP 200과 카드 마크업을 확인했다.

```powershell
$env:XETOPIA_CHECKPOINT_BUILD='../../docs/evidence/cp24-r3/build'
node --import ./game/browser-tests/guide-checkpoint-source.mjs game/world/scripts/checkpoint.mjs cp24-r3
node game/world/scripts/verify-checkpoint.mjs cp24-r3
node docs/evidence/cp24-r3/checkpoint.mjs register
node docs/evidence/cp24-r3/regression.mjs unit
node docs/evidence/cp24-r3/regression.mjs
node game/browser-tests/sound-check.mjs
node game/browser-tests/sound-check.mjs --listen-only
node game/browser-tests/sound-check-start-cases.mjs
python docs/evidence/cp24-r3/listen-check.py
python docs/evidence/cp24-r3/integrity.py
```

## 원본 보존

보호 파일 2,024개의 경로와 바이트를 작업 전후에 그룹별 SHA-256으로 비교해 일치했다. 기존 체크포인트 1,440파일, 오디오 84파일, 미디어 55파일, 미니게임 59파일, 보스 6파일과 기존 dist·package·lock이 포함된다. 신규 고정본의 영상 25편도 게임용 MP4와 바이트가 같다. G-04 첫 행동 주소와 연결 블록, 가이드 6개를 해당 기준과 대조했다. 스도쿠·격자는 원본 provenance, 아카리는 G-04가 갱신한 두 파일의 확정 후 해시가 일치한다. [보존 해시](../evidence/cp24-r3/integrity.json) · [G-04의 확정 후 해시](../evidence/cp23-p3/integrity.json)

새 고정본 49파일 모두 분리 빌드와 일치한다. 매니페스트 SHA-256은 `1324143630f4d2125effc8e046360eeb25c287073601a9845ed3a4b2f47f518d`다. 목록에서 새 항목을 빼고 서버 안내 한 줄을 역치환했을 때 각각 작업 전 해시가 복원됐다. [고정본과 등록 검증](../evidence/cp24-r3/checkpoint.json)

## TODO(design)

축제 부스의 실제 스피커에서 영상 안내를 따라 음량을 맞추고 청음하는 일은 남아 있다. 다른 PC, Safari, 휴대폰·태블릿 실기기와 화면 읽기 프로그램은 직접 검증하지 않았다. 모바일 크기 결과는 데스크톱 Edge의 뷰포트 실측이다.

## 자체 추론

대표 영상 구간은 승인된 범위의 중앙 음량에 가까운 60–65초로 정했다. 음량 곡선은 명세의 제곱 예시를 선택했다. 하트가 들리는 보상 순간을 재현할 때는 기존 P07의 덕킹 시간만 사용해 승인된 세 효과의 순서를 지켰다. 첫 시도에서 실제 오프닝 재생까지 366.4ms가 걸려 Phaser 준비를 첫 영상 재생 뒤로 옮겼다. 최초 녹음의 오프닝 파형은 9.98초여서, 최종 파일은 인코더 지연을 포함해 10.17초가 들어가도록 청음 구간만 다시 녹음했다.

## 명세 이탈

과거 I-07 배경 명세를 읽는 도구 출력에 가이드의 대상 칸 위치를 설명한 원문 일부가 포함됐다. 해당 위치는 이 보고서에 재수록하지 않았다. 산출물 쓰기는 8절 허용 경로에서 수행했다.

## 알려진 문제

기존 `quiz-theme.test.mjs` 11행과 21행의 두 실패가 남아 회귀 명령 종료 코드는 1이다. Vite가 기존 대형 청크 크기 경고를 냈고 빌드 종료 코드는 0이었다. 아카리 두 파일의 초기 반입 provenance와 현재 파일은 G-04 변경으로 다르며, 이번 전후 해시와 G-04 확정 후 해시는 일치한다.

## 커밋·연결 상태

커밋 없음. stage·push·배포·외부 업로드·설치·계정 설정 변경은 수행하지 않았다. 브라우저 검사는 루프백에서 실행했다.


## I-08-r2 · 배경 자막 수정

게임용 V00의 64.000초에는 X 옆에 말풍선이 남아 있었다. 원본 해상도에서 확인한 **64.400초**에는 분홍 거리, X와 상자가 보이며 화면 전체에 자막·말풍선·글자가 없다. 이 프레임을 960×600 WebP(72,816바이트)로 추출했다. V00 원본 SHA-256은 `ad70643b44349790a07ec5b3e2f0f59ca1ab5cd85750344ccab9887ab84c598c`, 새 WebP는 `5dd1ff3ded0caecdb0f50ca5ef1dd57f6bb2d0f52655159d24b799097bd8e19a`다. [새 배경](../../game/art/soundcheck/soundcheck-bg.webp) · [추출 명령과 해시](../../game/art/soundcheck/provenance.json#L2)

### 변경 파일과 원본 보존

게임 원본에서 교체한 파일은 배경 WebP와 provenance.json 두 개다. 분리 빌드와 고정본을 다시 만들었다. r1과 r2의 빌드 파일 49개 중 46개는 내용이 같다. 게임 JavaScript는 바이트가 같고 파일명만 달라졌다. 나머지 세 파일은 WebP, 새 그림 파일명을 참조한 CSS, 새 CSS·JS 파일명을 참조한 index.html이다. 게임 소스, 소리, 카드 문구와 동작은 r1을 유지했다. [빌드 차이](../evidence/cp24-r3/r2-bundle.json)

체크포인트 도구는 같은 ID가 이미 있으면 생성을 거부하므로, r1 매니페스트를 검증한 뒤 기존 고정본을 증거 폴더에 보관하고 원래 명령으로 재생성했다. 검증 뒤 양쪽에서 경로와 해시가 같은 복사본만 보관 폴더에서 정리했다. 목록·서버 파일은 작업 전과 해시가 같고 `cp24-r3` 목록 항목은 한 개다. 고정본의 49개 파일이 모두 분리 빌드와 일치하고, 매니페스트 SHA-256은 `d0276f2de5b16cc721746a0c5d9576463312bfc2a4c1712514e35654c85e81bb`다. 보호 파일 2,024개와 게임용 영상 25편의 해시도 일치했다. [고정본 검증](../evidence/cp24-r3/checkpoint.json) · [보호 해시](../evidence/cp24-r3/integrity.json)

### 검증 결과

| 검사 | r2 실측 |
|---|---|
| 일곱 화면 | 1920×1080, 1366×768, 1280×720, 1024×768, 800×600, 844×390, 1180×820에서 실제 고정본을 열어 PNG를 촬영했다. 카드 아래와 양옆에 배경 글자가 보이는 화면은 0개였다. 모든 카드와 조작부가 화면 안에 들어왔고 최소 버튼 높이는 44px였다. Edge가 받은 배경의 SHA-256도 새 WebP와 일치했다. |
| 시작하기 → V00 | 들어 보기 한 바퀴 뒤 클릭 1회. 카드 닫힘 0.5ms, play() 요청 25.8ms, 소리를 켠 V00의 playing 이벤트 88.3ms. 추가 시작 버튼과 잔류 미리 듣기 보이스는 0개였다. |
| 청음 MP4 | H.264/AAC 23.08초, 오프닝 10.191초. 전체 디코딩과 원본 영상 프레임 대조를 통과했다. 게임 기준 대비 영상 0.0 LU, 음악 0.0 LU, 효과음 −0.1 LU. 녹화 2초 프레임에서도 새 배경을 확인했다. |
| 회귀 | sound-check 단위 6/6. 공통 회귀와 first-action-pilot 245/247. r1과 같은 quiz-theme.test.mjs 11·21행 두 건 실패, 취소·건너뜀 0건. |
| 브라우저 | 로컬 Edge 158.0.4370.45. 일곱 화면 회차와 녹화 회차 모두 콘솔 오류·페이지 예외·외부 요청 0건. |

각 크기의 PNG는 위 r1 표와 같은 경로에서 r2로 갱신했다. 이전 캡처와 청음 MP4는 별도로 보관했다. r2 MP4 SHA-256은 `7f4d294b12bf545726e2a28e819c9fb7caa0b07e180cc6ca3ca0282d9d84df62`다. [일곱 화면 모음](../evidence/cp24-r3/screens/overview.webp) · [화면별 실측](../evidence/cp24-r3/r2-screens.json) · [r2 청음 MP4](../evidence/cp24-r3/listen/soundcheck.mp4) · [시작 기록](../evidence/cp24-r3/listen-capture.json) · [녹음 검증](../evidence/cp24-r3/listen-check.json) · [r1 증거](../evidence/cp24-r3/r1/)

### 실제 명령과 한계

분리 빌드에는 위 r1의 Vite 명령을 그대로 사용했다(envDir=false). 그 뒤 아래 명령을 실행했다. 기존 목록은 등록 없이 검증했다.

```powershell
$env:XETOPIA_CHECKPOINT_BUILD='../../docs/evidence/cp24-r3/build'
node --import ./game/browser-tests/guide-checkpoint-source.mjs game/world/scripts/checkpoint.mjs cp24-r3
node game/world/scripts/verify-checkpoint.mjs cp24-r3
node docs/evidence/cp24-r3/checkpoint.mjs
node docs/evidence/cp24-r3/regression.mjs unit
node docs/evidence/cp24-r3/regression.mjs
node docs/evidence/cp24-r3/r2-screens.mjs
node game/browser-tests/sound-check.mjs --listen-only
python docs/evidence/cp24-r3/listen-check.py
python docs/evidence/cp24-r3/integrity.py
node game/world/scripts/verify-checkpoint.mjs cp24-r2
```

**작업 기준과 도구 한계.** 공통 규칙의 `node tools/control/cp.mjs check I-08`가 자체 기록 `docs/control/out/check-I-08.json`을 갱신했다. 이 자동 출력은 명세 8절의 산출물 경로 밖이다. 샌드박스에서 Git 소유권과 프로세스 조회 제약으로 C04(baseline-unverified)와 C05(process-unavailable)가 FAIL이었다. 명세 0절에 따라 master 참조에서 기준 HEAD `14557edda615dfb4c1be6c6e0e17b8cf2c5e0322`를 대조했고, cp24-r2 검증은 전후 모두 48/48이었다. 등록된 실행과 진행 로그에서 현재 실행명 I-08-r2를 확인했다. Git 상태와 시스템 프로세스 목록은 이 계정에서 독립 검증하지 못했다.

**TODO(design)·알려진 문제.** 실제 부스 스피커 청음, Safari·모바일 실기기 검수는 남아 있다. 기존 회귀 실패 두 건과 Vite 청크 크기 경고가 재현됐다. 커밋·스테이징·푸시·배포 없음.
