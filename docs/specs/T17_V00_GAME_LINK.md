# 작업 명세 T17 — 확정 오프닝 V00을 게임에 연결 (cp17-r1)

- 상태: `dispatched` (2026-11-13, Claude design)
- 역할: engineering (Codex). 실행 모델 gpt-6-astra / xhigh
- 사용자 요청(원문): “우리의 v00오프닝을 일단 우리 게임에 연결 해줘.” 이 요청이 게임 수정과 새 체크포인트 제작의 승인이다. 범위는 **V00 하나**다. V01~V24 재생 지점, 타이틀 화면(G2), 보스 대사(G3), 게임 소리(A11 합치기)는 이번 범위가 아니다.
- 기준 상태: HEAD `712214efacfa90ed6d9087a73fc39467920691ad` (CP16 커밋). 최신 실행본 `cp16-r2`. 이번 결과는 새 고정본 **`cp17-r1`**이다.

## 먼저 읽기

1. `AGENTS.md`, `docs/roles/engineering.md`, `XETOPIA_HANDOFF.md`(CP16-r2), `docs/CP16_VERIFICATION.md`.
2. `docs/design/04_GAME_INTEGRATION.md` §2(G1) — 재생 규칙 1~7. 이 명세가 V00에 대해 더 구체적으로 정한 부분은 이 명세를 따른다.
3. `docs/planning/XETOPIA_STORY_V5.json`의 `scenes[0]`(V00): `firstViewRequired: true`, `skipBehavior: "첫 시청 완료 후 재진입 시 스킵 허용"`, 74초 / 2220프레임, 마지막 프레임 = 게임 시작 화면.
4. 게임 코드: `game/world/src/story-main.ts`(시작·입력·tick·`#explore` 새 게임 = `location.reload()`), `game/world/index.html`, `game/world/scripts/checkpoint.mjs`, `game/world/vite.config.mjs`, `game/server.mjs`.
5. 영상 원본(읽기만): `video/out/film-v5/V00/DC/r3/V00-DC.mp4` — SHA-256 `28b5f0f31de10308f5fc28eba17d5ced1ae3412ac7bb1118bf032512f80a4d2a`, 960×600, 30fps, 2220프레임, H.264 yuv420p, 무음. 같은 폴더 `last.png`, `delivery-audit.json`.

## 동작 (디자인 결정)

| 항목 | 정한 것 |
|---|---|
| 언제 | 게임 페이지를 열 때마다(= 새 한 판). `#explore` “새 게임”도 페이지를 다시 여므로 같은 경로다. `inspectStage` 개발 구간 점검 주소에서는 재생하지 않는다 |
| 첫 시청 | 끝까지 봐야 한다. 건너뛰기 버튼이 없고 Esc·Space·E도 영상을 넘기지 않는다 |
| “본 적 있음” | 끝까지 다 본 경우에만 `sessionStorage`의 `xetopia.film.V00.seen = "1"`에 기록한다. 같은 탭에서 새 게임을 하면 바로 건너뛸 수 있다. 탭·브라우저를 새로 열면 다시 필수다. 건너뛰기·실패로는 기록하지 않는다. `sessionStorage`를 쓸 수 없으면 항상 첫 시청으로 취급한다 |
| 다시 볼 때 | 영상 시작부터 오른쪽 아래에 `건너뛰기` 버튼이 보인다. Esc도 같다. 버튼은 키보드로 갈 수 있고 포커스 표시가 있다. 글씨는 한국어만 쓴다 |
| 화면 | `<video>`를 게임 캔버스와 **같은 위치·같은 크기**로 덮는다(둘 다 16:10). 늘리거나 자르지 않는다. 창 크기가 바뀌면 다시 맞춘다. 영상 동안에는 페이지의 HUD(제목, 체력, 상자 수, 목표, 상호작용 버튼, 맵 안내 말풍선)를 숨긴다. 영상 밖 여백은 지금 페이지 배경 그대로 둔다 |
| 끝 | 마지막 프레임 다음에 **페이드 없이 바로** 오버레이를 걷는다(마지막 프레임 = 게임 시작 화면). HUD가 나타나고 캔버스에 포커스가 가며 조작이 바로 돌아온다 |
| 게임 정지 | 영상 동안 월드는 한 걸음도 진행하지 않는다(tick이 step을 하지 않음, 누적 시간 0). 키 입력은 게임에 전달되지 않는다. 모델의 `mode`·`pause()`·캠페인 상태는 **건드리지 않는다**. 표시 쪽 지역 변수로만 막는다 |
| 창 전환 | 탭이 숨겨지거나 창이 포커스를 잃으면 영상을 멈추고 일시정지 패널은 띄우지 않는다. 돌아오면 이어서 재생한다 |
| 자동 재생 막힘 | `play()`가 `NotAllowedError`로 거부되면 첫 프레임 위 가운데에 `▶ 오프닝 보기` 버튼 하나를 띄우고, 누르면 재생한다. 이 경우에도 첫 시청 규칙은 같다 |
| 실패 | 파일 없음, 디코드 오류, 8초 안에 첫 프레임이 안 나옴, 재생 중 10초 이상 멈춤 → **조용히 오버레이를 걷고 게임을 시작한다**. 진행이 영상 때문에 막히면 안 된다. seen 기록 안 함 |
| 결과와 무관 | 재생·완료·건너뛰기·실패가 solved/completed/victory, 열쇠, 상자, 캠페인 단계, 체력, 시간 기록을 만들거나 바꾸지 않는다 |
| 점검 정보 | `xetopiaInspect()`에 `film: {V00: {state, seenBefore, skipAllowed, reason}}`만 더한다. state는 `idle·waiting·playing·ended·skipped·failed` 중 하나. 기존 키와 값은 그대로 |

## 영상 파일

- 게임용 파일을 원본에서 **새로 만든다**(원본은 바꾸지 않는다). H.264 High, yuv420p, 960×600, 30fps, 2220프레임, 소리 트랙 없음, `+faststart`. 목표 크기 15~30MB(약 2~3Mbps). 자막 가장자리·분필 글씨·C07 파란 꽃에 눈에 띄는 뭉개짐이 생기면 비트레이트를 올린다. 그래도 안 되면 원본을 다시 인코딩 없이 `-c copy -movflags +faststart`로 옮긴다(58MB).
- 원본 대비 품질 근거를 남긴다: 같은 시점 12장 이상의 나란히 비교 시트(C03 X 근접, C07 꽃, C08 파란 글씨, C10 회색, 각 자막 글자 있는 컷 포함), 프레임 PSNR 또는 SSIM 요약, 마지막 프레임의 원본 대비 RGB 평균 차이.
- 소스 위치: `game/media/film/V00.mp4`와 출처 파일 `game/media/film/provenance.json`(원본 경로·SHA, 변환 명령·ffmpeg 버전, 결과 SHA, 크기, 프레임 수, 확정 근거 = 사용자 2026-11-12 “확정”, T16 r3).
- 고정본 `cp17-r1`은 지금처럼 **혼자 실행되는 묶음**이어야 한다. 영상도 고정본 안에 들어가고 `checkpoint.json` 파일 해시에 포함된다.

## 서버

`game/server.mjs`에 `.mp4 → video/mp4`를 추가하고, `<video>`가 안정적으로 재생되게 `Range` 요청(206, `Accept-Ranges: bytes`, 잘못된 범위 416)을 지원한다. 그 밖의 동작(127.0.0.1만, 루트 밖 차단, `no-store`, `nosniff`, 다른 파일 형식)은 바꾸지 않는다. 서버 테스트를 추가한다. 시작 안내 문구의 주소는 cp17-r1로 바꾼다.

## 허용 파일

- 새 파일: `game/world/src/film-player.ts`(+ 필요하면 `film.css`), `game/media/film/V00.mp4`, `game/media/film/provenance.json`, 새 테스트(`game/world/tests/film-*.test.mjs`, `game/verification/film-*.test.mjs`, `game/browser-tests/film-*.mjs`), 새 고정본 `game/checkpoints/cp17-r1/`, 증거 `docs/evidence/cp17-r1/`, `docs/CP17_VERIFICATION.md`, 보고서 `docs/specs/T17_V00_GAME_LINK.report.md`.
- 고칠 수 있는 파일: `game/world/src/story-main.ts`(재생기 호출과 정지 플래그만), `game/world/index.html`(오버레이 자리만), `game/world/vite.config.mjs`·`game/world/scripts/checkpoint.mjs`(영상 포함에 꼭 필요한 만큼), `game/server.mjs`, `game/checkpoints/index.json`(cp17-r1 추가), `game/dev/index.html`(목록), `XETOPIA_HANDOFF.md`·`README.md`(최신 실행본 주소와 V00 한 단락).
- 그 밖의 파일은 바꾸지 않는다.

## 금지

- 퍼즐·가이드·퀴즈·정답·판정·맵·모델·캠페인·bridge·보스 파일 수정. `game/minigames/`, `game/boss/`, `game/world/src/*-model.ts`, `campaign.ts`, `bridge.ts`, `guidance.ts`는 읽기만.
- 기존 `game/checkpoints/cp*`(cp16-r2 포함) 수정·재생성. `story_handoff_cp15/`, `1차수집/`, `보충자료/`, `xetopia_sudoku_starter/`, `game/reference/`, `video/`(원본 영상 포함), `game-audio-staging/` 수정.
- URL 파라미터·전역 함수 같은 **첫 시청 우회 장치**를 실제 빌드에 넣는 것. 시험은 Playwright의 `addInitScript`로 `sessionStorage`를 미리 채우거나 `video.currentTime`을 시험 안에서 옮겨 처리한다.
- 소리 추가, 타이틀 화면 추가, V00 외 영상 연결.
- 설치·로그인·외부 업로드·Git 쓰기(stage/commit/push). 기존 서버 종료(포트 3100 Studio, 다른 게임 서버). 새 서버는 빈 포트를 쓴다.

## 검사

1. 기존 비덮어쓰기 회귀: `AGENTS.md`의 `node --test …` 명령과 CP16에서 쓰던 회귀 묶음(124개). 결과가 덮어써지는 명령은 출력 위치를 `docs/evidence/cp17-r1/` 아래로 돌리거나 실행 전 기존 결과를 보존한다.
2. TypeScript noEmit과 분리 Vite 빌드. `cp17-r1` 번들이 분리 빌드와 바이트가 같다.
3. 새 단위 검사: 재생기의 상태 전이(첫 시청에서 Esc·버튼 무시, seen 기록은 ended에서만, 다시 볼 때 건너뛰기, 실패 시 걷힘, sessionStorage 예외 처리), 서버 Range.
4. 새 브라우저 검사(실제 `cp17-r1` 주소, 기존 Edge/Playwright):
   - 첫 시청: 건너뛰기 버튼 없음, Esc·E·Space·A/D가 영상과 게임 모두에 효과 없음, 영상 동안 `xetopiaInspect().world`와 `campaign`이 변하지 않음. 시험 안에서 끝 부분으로 옮겨 ended → 오버레이가 걷히고 조작이 돌아옴(실제로 A/D로 움직임 확인).
   - 다시 보기(seen 채움): 버튼과 Esc로 건너뛰기. 건너뛴 뒤 게임 상태가 첫 시청 끝과 같다.
   - 실패: 영상 주소 404, 디코드 실패 파일로 각각 → 8초 안에 게임 시작, seen 없음.
   - 자동 재생 막힘 흉내 → `▶ 오프닝 보기` 버튼 → 재생.
   - 탭 숨김/복귀 → 영상 멈춤/이어짐, 일시정지 패널 안 뜸.
   - **마지막 프레임 일치**: 1280×800과 960×600에서 영상 마지막 표시 프레임과 오버레이를 걷은 직후 캔버스 화면을 같은 영역으로 잡아 비교. 위치 차이 1px 이하, RGB 평균 차이를 수치로 남긴다(기준선: 원본 영상 납품 차이 MAE 2.19). 두 장과 차이 그림을 증거로 남긴다.
   - 네 크기(1280×800, 960×600, 390×844, 320×568)에서 영상이 캔버스와 같은 사각형에 놓이고 건너뛰기 버튼이 잘리지 않는다.
   - 영상 뒤 전체 캠페인 한 판(세 가이드·다섯 퀴즈·보스·엔딩·새 게임)이 CP16과 같이 통과하고, 새 게임 뒤 V00이 건너뛰기 가능 상태로 다시 나온다.
   - 콘솔 오류 0, 외부 요청 0.
5. 결과 판정 회귀: 영상 완료·건너뛰기·실패 각각 뒤 solved/victory/열쇠/상자 수가 생기지 않음(`game/verification/video-proof.test.mjs`를 본뜬 새 검사).
6. 보존: 실행 전후 해시로 금지 목록 파일이 그대로임을 확인하고 `docs/evidence/cp17-r1/preservation.json`에 남긴다.

## 보고 (`docs/specs/T17_V00_GAME_LINK.report.md`)

변경·새 파일과 SHA, 실행한 명령과 결과 수, 영상 인코딩 결정과 품질 수치, 마지막 프레임 수치, 첫 시청·다시 보기·실패의 실제 화면 경로, 검증하지 못한 것, `TODO(design)`. 실행 주소는 `http://127.0.0.1:5173/checkpoints/cp17-r1/`(또는 실제 쓴 포트).

## 완료 조건

위 검사가 모두 통과하고, `cp17-r1`이 열리자마자 V00이 나오며, 끝나면 갸루 시작 화면으로 끊김 없이 넘어가 바로 조작할 수 있다. 다음 단계(V01~ 연결, 타이틀, 소리)는 시작하지 않는다.
