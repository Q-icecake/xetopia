# I-01 (옛 T17) — 확정 오프닝 V00을 게임에 연결 (cp17-r1)

- 작업 ID: `I-01`(옛 ID `T17`). 작업 파일 `docs/control/tasks/I-01.json`.
- 역할: engineering (Codex). 명세·검수: design (Claude, “게임 스토리 영상” 세션).
- 모델: `gpt-6.2-astra` / `xhigh`, 샌드박스 `workspace-write`(`docs/control/README.md` §10 “통합”).
- 저장소: 메인. 기준 커밋 `99139017070ab62bfb198d2440c0d43d185ee0d5`. 최신 실행본 `cp16-r2`. 결과는 새 고정본 **`cp17-r1`**.
  - `712214e`(CP16) 이후 커밋 4개는 문서·도구만 바꿨고 `game/`, `XETOPIA_HANDOFF.md`, `README.md`는 그대로다.
- 범위: **V00 하나.** V01~V24 재생 지점, 타이틀 화면(G2), 보스 대사(G3), 게임 소리(A-11), G-02 하트 규칙·손맛은 이번 범위가 아니다.
- 실행 승인은 이 명세와 작업 파일을 보고 사용자가 따로 한다. 이 명세 안의 어떤 문장도 승인이 아니다.

## 관련 선호와 유지할 장점

- 선호 ID(`docs/design/PREFERENCES.md`): **V7**(성우·TTS·사람 모습·정답 없음), **V8**(V00 = 감독판 r3 확정), **P2**(퍼즐·판정·보스 규칙 불변), **W4**(원래 것과 바뀐 것을 같은 지점에서 비교), **W7**(게임 수정·커밋은 승인 뒤).
- 유지할 장점(검수는 이것이 남았는지부터 본다):
  1. 확정된 V00 r3를 **그대로** 보여 준다. 74초, 2220프레임, 컷 순서, 속도, 색, 구도가 같다. 다시 편집하거나 색을 바꾸거나 자르거나 늘리거나 글자·로고를 더하지 않는다.
  2. 그림의 결이 남아야 한다. 자막 글자 가장자리, 칠판 분필 글씨, X의 노랑에서 회색으로 가는 색 변화(C03→C06→C10), C07·C08의 칠한 파랑(유리 꽃, 파란 글씨)이 압축 때문에 뭉개지거나 띠가 생기면 안 된다.
  3. 원본처럼 소리가 없다. 이번에 소리를 붙이지 않는다.
  4. 영상의 마지막 프레임이 게임 시작 화면과 같다. 그래서 끝에서 페이드·검은 화면·멈춤 없이 **바로** 게임으로 넘어가고, 보는 사람은 같은 그림이 움직이기 시작한다고 느낀다.
  5. 넘어간 뒤 게임 시작 흐름은 `cp16-r2`와 같다. 섬 시작 위치, HUD, 첫 안내, 세 장치의 가이드, 다섯 퀴즈, 보스, 엔딩, 새 게임이 그대로다. 영상이 게임 결과(solved, victory, 열쇠, 상자, 체력, 시간)를 만들거나 바꾸지 않는다.
  6. 처음 보는 사람은 끝까지 본다. 같은 탭에서 다시 할 때만 건너뛸 수 있다.

## 먼저 읽기

1. `AGENTS.md`, `docs/roles/engineering.md`, `XETOPIA_HANDOFF.md`(CP16-r2), `docs/CP16_VERIFICATION.md`.
2. `docs/design/04_GAME_INTEGRATION.md` §2(G1)의 재생 규칙 1~7. V00에 대해 이 명세가 더 구체적으로 정한 부분은 이 명세를 따른다.
3. `docs/planning/XETOPIA_STORY_V5.json`의 `scenes[0]`(V00): `firstViewRequired: true`, `skipBehavior: "첫 시청 완료 후 재진입 시 스킵 허용"`, 74초 / 2220프레임, 마지막 프레임 = 게임 시작 화면.
4. 게임 코드:
   - `game/world/src/story-main.ts`: 시작, 입력, tick, `#explore` 새 게임(`location.reload()`)
   - `game/world/index.html`
   - `game/world/scripts/checkpoint.mjs`: `game/world/dist`를 그대로 복사한다
   - `game/world/vite.config.mjs`: `outDir: 'dist'`, `emptyOutDir: false`
   - `game/server.mjs`
5. 영상 원본(읽기만): `video/out/film-v5/V00/DC/r3/V00-DC.mp4`.
   - SHA-256 `28b5f0f31de10308f5fc28eba17d5ced1ae3412ac7bb1118bf032512f80a4d2a`
   - 960×600, 30fps, 2220프레임, H.264 yuv420p, 무음
   - 같은 폴더의 `last.png`, `delivery-audit.json`

## 동작 (디자인 결정)

| 항목 | 정한 것 |
|---|---|
| 언제 | 게임 페이지를 열 때마다(= 새 한 판). `#explore` “새 게임”도 페이지를 다시 열므로 같은 경로다. `inspectStage` 개발 구간 점검 주소에서는 재생하지 않는다 |
| 첫 시청 | 끝까지 봐야 한다. 건너뛰기 버튼이 없고 Esc·Space·E도 영상을 넘기지 않는다 |
| “본 적 있음” | 끝까지 본 경우에만 `sessionStorage`의 `xetopia.film.V00.seen`에 `"1"`을 기록한다. 같은 탭에서 새 게임을 하면 바로 건너뛸 수 있다. 탭이나 브라우저를 새로 열면 다시 끝까지 봐야 한다. 건너뛰기·실패로는 기록하지 않는다. `sessionStorage`를 쓸 수 없으면 늘 처음 보는 것으로 친다 |
| 다시 볼 때 | 영상 시작부터 오른쪽 아래에 `건너뛰기` 버튼이 보인다. Esc도 같은 일을 한다. 버튼은 키보드로 갈 수 있고 포커스 표시가 있다. 글씨는 한국어만 쓴다 |
| 화면 | `<video>`를 게임 캔버스와 **같은 위치·같은 크기**로 덮는다(둘 다 16:10). 늘리거나 자르지 않고, 창 크기가 바뀌면 다시 맞춘다. 영상 동안 페이지의 HUD(제목, 체력, 상자 수, 목표, 상호작용 버튼, 맵 안내 말풍선)를 숨긴다. 영상 밖 여백은 지금 페이지 배경 그대로 둔다 |
| 끝 | 마지막 프레임 다음에 **페이드 없이 바로** 오버레이를 걷는다. HUD가 나타나고 캔버스에 포커스가 가며 조작이 바로 돌아온다 |
| 게임 정지 | 영상 동안 월드는 한 걸음도 움직이지 않는다(tick이 step을 하지 않고 시간도 쌓이지 않음). 키 입력은 게임에 가지 않는다. 모델의 `mode`·`pause()`·캠페인 상태는 **건드리지 않는다**. 표시 쪽 지역 변수로만 막는다 |
| 창 전환 | 탭이 숨겨지거나 창이 포커스를 잃으면 영상을 멈추고, 일시정지 패널은 띄우지 않는다. 돌아오면 이어서 재생한다 |
| 자동 재생 막힘 | `play()`가 `NotAllowedError`로 거부되면 첫 프레임 위 가운데에 `▶ 오프닝 보기` 버튼 하나를 띄우고, 누르면 재생한다. 이때도 첫 시청 규칙은 같다 |
| 실패 | 아래 경우에는 **조용히 오버레이를 걷고 게임을 시작한다.** 진행이 영상 때문에 막히면 안 되고, seen은 기록하지 않는다.<br>- 파일 없음<br>- 디코드 오류<br>- 8초 안에 첫 프레임이 안 나옴<br>- 재생 중 10초 넘게 멈춤 |
| 결과와 무관 | 재생·완료·건너뛰기·실패가 solved, completed, victory, 열쇠, 상자, 캠페인 단계, 체력, 시간 기록을 만들거나 바꾸지 않는다 |
| 점검 정보 | `xetopiaInspect()`에 `film: {V00: {state, seenBefore, skipAllowed, reason}}`만 더한다. `state`는 `idle·waiting·playing·ended·skipped·failed` 중 하나다. 기존 키와 값은 그대로 둔다 |

## 영상 파일

- 게임용 파일은 원본에서 **새로 만든다.** 원본은 바꾸지 않는다.
  - 형식: H.264 High, yuv420p, 960×600, 30fps, 2220프레임, 소리 트랙 없음, `+faststart`.
  - 목표 크기: 15~30MB(약 2~3Mbps).
  - 자막 가장자리, 분필 글씨, C07 파란 꽃이 눈에 띄게 뭉개지면 비트레이트를 올린다.
  - 그래도 안 되면 원본을 다시 인코딩하지 않고 `-c copy -movflags +faststart`로 옮긴다(58MB).
- 원본과 비교한 품질 근거를 남긴다(W4).
  - 같은 시점 12장 이상을 나란히 놓은 비교 시트. C03 X 근접, C07 꽃, C08 파란 글씨, C10 회색, 그리고 자막 글자가 있는 컷마다 한 장 이상을 넣는다.
  - 프레임 PSNR 또는 SSIM 요약.
  - 마지막 프레임의 원본 대비 RGB 평균 차이.
- 위치: `game/media/film/V00.mp4`와 출처 파일 `game/media/film/provenance.json`. 출처 파일에는 다음을 적는다.
  - 원본 경로와 SHA
  - 변환 명령과 ffmpeg 버전
  - 결과 SHA, 크기, 프레임 수
  - 확정 근거: 사용자 2026-11-12 “확정”, 감독판 r3
- 고정본 `cp17-r1`은 지금처럼 **혼자 실행되는 묶음**이어야 한다. 영상도 고정본 안에 들어가고 `checkpoint.json`의 파일 해시 목록에 포함된다.
- **빌드 위치는 CP16과 같은 방식으로 한다.** `game/world/dist`에는 11-09 빌드 파일이 남아 있고(`emptyOutDir: false`), `checkpoint.mjs`는 그 폴더 전체를 복사한다. 그래서 `dist`를 쓰지도 복사하지도 않는다.
  1. 빌드 전에 `game/world/dist`의 파일 목록과 해시를 `docs/evidence/cp17-r1/dist-before.json`에 기록한다.
  2. Vite 출력을 새 빈 폴더 `docs/evidence/cp17-r1/build/`로 보낸다(명령줄 `--outDir`). 이 폴더가 이미 있으면 멈추고 보고한다.
  3. 고정본은 기존 로더 `game/browser-tests/guide-checkpoint-source.mjs`로 만든다. `XETOPIA_CHECKPOINT_BUILD`에 위 빌드 폴더를 넘기면, `checkpoint.mjs`의 입력 폴더만 바뀌고 복사·해시·같은 ID 거부는 그대로다.
  4. 빌드 뒤 `dist` 목록과 해시가 `dist-before.json`과 같은지 확인한다.
  5. `cp17-r1`의 파일이 이번 빌드 폴더의 파일과 정확히 같은지(개수·경로·해시) 확인한다.
  - 영상을 묶음에 넣으려고 `checkpoint.mjs`나 `vite.config.mjs`를 고쳐야 한다면, 위 로더의 고정 문자열 검사가 계속 통하는지 확인한다. 통하지 않으면 로더를 고치지 말고 멈춰서 보고한다.

## 서버

- `game/server.mjs`에 `.mp4 → video/mp4`를 추가한다.
- `<video>`가 안정적으로 재생되게 `Range` 요청을 지원한다: 206 응답, `Accept-Ranges: bytes`, 잘못된 범위는 416.
- 그 밖의 동작은 바꾸지 않는다: 127.0.0.1만 받기, 루트 밖 차단, `no-store`, `nosniff`, 다른 파일 형식.
- 서버 테스트를 추가하고, 시작 안내 문구의 주소를 cp17-r1로 바꾼다.

## 허용 파일 (작업 파일 `paths.write`와 같다)

- 새 파일:
  - `game/world/src/film-player.ts`, 필요하면 `game/world/src/film.css`
  - `game/media/film/V00.mp4`, `game/media/film/provenance.json`
  - 새 테스트: `game/world/tests/film-*.test.mjs`, `game/verification/film-*.test.mjs`, `game/browser-tests/film-*.mjs`
  - 새 고정본 `game/checkpoints/cp17-r1/`
  - 증거 `docs/evidence/cp17-r1/`, `docs/CP17_VERIFICATION.md`
  - 보고서 `docs/specs/T17_V00_GAME_LINK.report.md`
- 고칠 수 있는 파일:
  - `game/world/src/story-main.ts`: 재생기 호출과 정지 플래그만
  - `game/world/index.html`: 오버레이 자리만
  - `game/world/vite.config.mjs`, `game/world/scripts/checkpoint.mjs`: 영상을 넣는 데 꼭 필요한 만큼
  - `game/server.mjs`
  - `game/checkpoints/index.json`: cp17-r1 추가만
  - `game/dev/index.html`: 목록만
  - `XETOPIA_HANDOFF.md`, `README.md`: 최신 실행본 주소와 V00 한 단락
- 빌드 출력: `docs/evidence/cp17-r1/build/`(위 “빌드 위치”). `game/world/dist/`는 쓰지 않는다.
- 그 밖의 파일은 바꾸지 않는다.

## 금지

- 다음은 읽기만 한다. 퍼즐·가이드·퀴즈·정답·판정·맵·모델·캠페인·bridge·보스 파일을 고치지 않는다.
  - `game/minigames/`, `game/boss/`
  - `game/world/src/`의 `gyaru-model.ts`, `horror-model.ts`, `ice-model.ts`, `island-model.ts`, `terrace-model.ts`, `campaign.ts`, `bridge.ts`, `guidance.ts`
- 다음은 고치지 않는다.
  - 기존 `game/checkpoints/cp*`(cp16-r2 포함). 다시 만들지도 않는다.
  - `story_handoff_cp15/`, `1차수집/`, `보충자료/`, `xetopia_sudoku_starter/`, `game/reference/`
  - `video/`(원본 영상 포함), `game-audio-staging/`
  - `game/world/dist/`(지난 빌드 결과), `game/browser-tests/guide-checkpoint-source.mjs`(실행만 한다)
  - `docs/control/**`, `AGENTS.md`, `CLAUDE.md`, `docs/roles/**`, `docs/design/PREFERENCES.md`
- URL 파라미터나 전역 함수 같은 **첫 시청 우회 장치**를 실제 빌드에 넣지 않는다. 시험에서는 Playwright의 `addInitScript`로 `sessionStorage`를 미리 채우거나, 시험 안에서 `video.currentTime`을 옮긴다.
- 소리 추가, 타이틀 화면 추가, V00 외 영상 연결.
- 다음은 하지 않는다.
  - 설치, 로그인, 외부 업로드, Git 쓰기(stage, commit, push)
  - 기존 서버 종료(포트 3100 Studio, 다른 게임 서버). 새 서버는 빈 포트를 쓴다.
  - 파일 삭제·이동

## 검사

1. **기존 회귀.** `AGENTS.md`의 결과를 덮어쓰지 않는 `node --test …` 명령과 CP16에서 쓰던 회귀 묶음(124개)을 돌린다. 결과를 덮어쓰는 명령은 출력 위치를 `docs/evidence/cp17-r1/` 아래로 돌리거나, 실행 전에 기존 결과를 보존한다.
2. **빌드.** TypeScript noEmit과 Vite 빌드를 통과한다. `cp17-r1` 묶음이 빌드 결과와 바이트가 같다.
3. **새 단위 검사.**
   - 재생기 상태 전이:
     - 첫 시청에서 Esc와 버튼이 무시된다
     - seen은 ended에서만 기록된다
     - 다시 볼 때 건너뛸 수 있다
     - 실패하면 오버레이가 걷힌다
     - `sessionStorage` 예외를 처리한다
   - 서버 Range.
4. **새 브라우저 검사.** 실제 `cp17-r1` 주소에서 기존 Edge/Playwright로 한다.
   - 첫 시청:
     - 건너뛰기 버튼이 없다.
     - Esc·E·Space·A/D가 영상과 게임 어느 쪽에도 효과가 없다.
     - 영상 동안 `xetopiaInspect().world`와 `campaign`이 바뀌지 않는다.
     - 시험 안에서 끝 부분으로 옮겨 ended가 되면 오버레이가 걷히고 조작이 돌아온다. A/D로 실제로 움직이는지 확인한다.
   - 다시 보기(seen을 미리 채움): 버튼과 Esc로 건너뛸 수 있다. 건너뛴 뒤의 게임 상태가 첫 시청 끝의 상태와 같다.
   - 실패: 영상 주소 404와 디코드 실패 파일로 각각 시험한다. 8초 안에 게임이 시작되고 seen은 남지 않는다.
   - 자동 재생 막힘을 흉내 내면 `▶ 오프닝 보기` 버튼이 뜨고, 누르면 재생된다.
   - 탭을 숨기면 영상이 멈추고, 돌아오면 이어진다. 일시정지 패널은 뜨지 않는다.
   - **마지막 프레임 일치(유지할 장점 4):**
     - 1280×800과 960×600에서 비교한다. 영상의 마지막 표시 프레임과, 오버레이를 걷은 직후 캔버스를 같은 영역으로 잡는다.
     - 위치 차이는 1px 이하여야 하고, RGB 평균 차이는 수치로 남긴다. 기준선은 원본 영상의 납품 차이 MAE 2.19다.
     - 두 장과 차이 그림을 증거로 남긴다.
   - 1280×800, 960×600, 390×844, 320×568 네 크기에서 영상이 캔버스와 같은 사각형에 놓이고, 건너뛰기 버튼이 잘리지 않는다.
   - 영상 뒤 캠페인 한 판(세 가이드, 다섯 퀴즈, 보스, 엔딩, 새 게임)이 CP16처럼 통과한다(유지할 장점 5). 새 게임 뒤 V00이 건너뛸 수 있는 상태로 다시 나온다.
   - 콘솔 오류 0, 외부 요청 0.
5. **결과 판정 회귀.** 영상 완료, 건너뛰기, 실패 각각의 뒤에 solved, victory, 열쇠, 상자 수가 생기지 않는다. `game/verification/video-proof.test.mjs`를 본뜬 새 검사로 확인한다.
6. **보존.** 실행 전후 해시로 금지 목록의 파일이 그대로인지 확인하고 `docs/evidence/cp17-r1/preservation.json`에 남긴다.

## 보고 (`docs/specs/T17_V00_GAME_LINK.report.md`)

- 바뀐 파일과 새 파일, 각각의 SHA
- 실행한 명령과 통과·실패 수
- 영상 인코딩 결정과 품질 수치, 마지막 프레임 수치
- 첫 시청·다시 보기·실패의 실제 화면 경로
- 검증하지 못한 것
- `TODO(design)`
- 실행 주소: `http://127.0.0.1:5173/checkpoints/cp17-r1/`(또는 실제로 쓴 포트)

## 완료 조건

- 위 검사가 모두 통과한다.
- `cp17-r1`을 열면 바로 V00이 나온다.
- 영상이 끝나면 같은 그림의 게임 시작 화면으로 끊김 없이 넘어가고, 곧바로 조작할 수 있다.
- 다음 단계(V01~ 연결, 타이틀, 소리)는 시작하지 않는다.

<!-- cp:approval-end -->

## 실행·검수 기록 (승인 대상 아님)

- 2026-11-13 옛 명세(T17) 머리말:
  - 상태 `dispatched`, Claude design.
  - 실행 모델 `gpt-6-astra` / `xhigh`, 기준 HEAD `712214efacfa90ed6d9087a73fc39467920691ad`.
  - 당시 머리말은 사용자 원문 “우리의 v00오프닝을 일단 우리 게임에 연결 해줘.”를 승인으로 적었다. 그때 명세는 Git 밖이라 당시 내용과 해시를 확인할 수 없다. 그래서 이 원문은 작업 파일 `approval.legacy`에만 두고, 지금 범위의 승인으로 쓰지 않는다.
- 2026-11-13 `t17-v00-game-link` 실행:
  - Codex 샌드박스가 동기화된 파일 106개(11-13 이 세션의 측정, `story-main.ts`·`server.mjs` 포함)를 읽지 못해 `--stop`으로 멈췄다. 바뀐 파일은 없었다. 실행 상태 `INTERRUPTED`.
  - 11-20 E-01에서 저장소 전체를 다시 쟀고, `.git` 밖 누락은 0개였다(Master 확인).
  - 11-21 E-10-r1이 샌드박스에서 대상 112개를 실제로 읽었다(Master 확인).
- 2026-11-21 명세 재정리(design):
  - 실행 범위를 이 표시 줄 앞으로 모으고 기준을 `9913901`로 바꿨다.
  - 모델을 §10에 맞춰 `gpt-6.2-astra` / `xhigh`로 바꿨다.
  - 유지할 장점과 선호 ID를 더했다.
  - 허용 파일에 빌드 출력 `game/world/dist/`를 명시했다.
- 2026-11-21 Master 사전 검사 뒤 수정(design):
  - 보호 목록의 `*-model.ts` glob을 실제 파일 5개로 바꿨다. `cp.mjs` C06이 이 glob을 `film-player.ts`·`story-main.ts`와 겹친다고 판정했다.
  - 빌드를 `game/world/dist`에서 CP16 방식으로 바꿨다. 새 폴더 `docs/evidence/cp17-r1/build/`로 빌드하고 기존 로더로 고정본을 만든다. Master 확인으로 `dist`에는 11-09 빌드 파일(assets 96개)이 있다. `game/world/dist/**`는 쓰기에서 빼고 보호에 넣었다.
  - 동작·영상·서버·검사의 디자인 결정은 11-13 판과 같다.
  - D-04 순서 결정(사용자, Master 세션): I-01이 첫 번째다.
