# I-03 · 셀 영상 25편을 게임에 연결 (cp22-r1)

- 역할: Codex engineering(구현·검사). 연출 판단과 검수 Claude design(Master).
- 작성: 2026-12-05. 사용자: **“영상이 너가 검토해서 문제가 없으면 게임에 넣어줘. 미리 명세를 쓰자. 밤동안에는 너가 알아서 다해줘.”** Master가 V-03 22편(c5c까지)과 V-02 c9·a6을 점검해 통과시켰다. 이 문장을 게임 파일 수정과 새 체크포인트 `cp22-r1`의 승인으로 기록한다. 커밋·push·배포는 이 승인에 들어 있지 않다.
- 설계 원본: `docs/design/04_GAME_INTEGRATION.md`의 **G1(영상 재생기와 25개 재생 시점)**. 이번 범위는 G1만이다. G2(타이틀 화면)와 G3(보스 대사)는 하지 않는다.
- 기준: 커밋 `64e5c77`, 체크포인트 `cp21-r3`. 앞선 연결 작업: I-01(V00, cp17-r1·r2) — `docs/specs/T17_V00_GAME_LINK.md`, `docs/specs/I-01-r3_V00_FOCUS_HUD.md`와 보고서.
- 모델 `gpt-6.2-astra`, 강도 `max`(README 10절: 통합 작업, `costFlags: max-effort`).

## 1. 넣을 영상과 원본

| 편 | 원본 그림·소리 | 비고 |
|---|---|---|
| V01 V02 V04 V06 V07 V08 V09 V22 V23 | `video/out/film-v5/candidates/V-03/a4b/<편>.mp4` | 그림과 소리가 한 파일 |
| V03 V05 V12 | `…/V-03/a3/<편>.mp4` | a3의 V07·V17은 옛 판이라 쓰지 않는다 |
| V10 V16 | `…/V-03/a5b/<편>.mp4` | |
| V11 V13 V17 V19 V24 | `…/V-03/a5/<편>.mp4` | |
| V14 V15 V18 | `…/V-03/a5c/<편>.mp4` | |
| V00 V20 V21 | 그림 `…/V-02/c9/<편>.mp4`(무음) + 소리 `…/V-02/a6/mix-work/<편>-master.wav` | 합칠 때 `…/V-02/a6/V-02_MIX.mp4`의 같은 구간과 소리 상관 0.99 이상·시간차 0을 확인 |

- **V00은 바꾼다**: 지금 게임의 V00(감독판 r3, `game/media/film/V00.mp4`, 무음)은 사용자가 뒤에 받아들인 셀 V00(V-02 c9·a6)으로 교체한다. 옛 파일은 지우거나 덮어쓰지 않고 그대로 두며, 새 파일은 새 폴더에 둔다. 재생기 목록 한 줄로 옛 V00으로 되돌릴 수 있게 한다.
- 각 원본의 SHA-256을 기록하고, 표와 다른 판을 쓰지 않는다.

## 2. 게임용 파일

- 위치: `game/media/film/v5cel/<편>.mp4`(새 폴더, 25개)와 `game/media/film/v5cel/provenance.json`.
- 형식: 960×600, 30fps, H.264 High yuv420p, AAC-LC 48kHz 스테레오 128kbps 이상, `+faststart`. 그림을 다시 그리거나 합성하지 않는다. **크기 변환·인코딩·(V00·V20·V21만) 그림과 소리 묶기**만 한다. 도구는 I-01과 같은 로컬 ffmpeg(새 설치 금지).
- 크기: 편마다 12MB 이하, 25편 합계 60MB 이하. 셀 그림이라 이 안에 들어가야 한다. 넘으면 비트레이트를 낮추기 전에 보고한다.
- provenance: 편마다 원본 경로·해시, 명령, 결과 해시·바이트·프레임 수·길이, 원본 대비 SSIM(원본을 같은 크기로 줄여 비교, 0.97 이상), 소리 상관(0.99 이상)·시간차(0), AAC 통합 음량(원본과 ±0.5 LU 이내).

## 3. 재생 시점과 규칙

재생 시점은 `docs/planning/XETOPIA_STORY_V5.json`의 `gameTransition`·`runtimeTriggerReference`·`firstViewRequired`·`skipBehavior`와 `04_GAME_INTEGRATION.md` 2절 표를 그대로 따른다. 요약:

| 편 | 재생되는 때 | 건너뛰기 |
|---|---|---|
| V00 | 새 한 판 첫 진입(지금 게임 시작 지점) | 첫 시청 필수 |
| V01 V03 V06 V08 V11 V13 V16 V18 | 조건을 채운 상자·장치에서 E를 누른 직후, 퍼즐 화면이 뜨기 전 | 바로 가능 |
| V02 V07 V12 V17 V19 | 그 시도의 실제 정답 검증 뒤 | 바로 가능 |
| V04 V09 V14 | 연습 통과 뒤 실전의 실제 정답 검증 뒤 | 바로 가능 |
| V22 V23 V24 | 연습 정답이 실제로 검증되고 실전으로 넘어갈 때 | 바로 가능 |
| V05 V10 V15 | 맵 출구 조건을 모두 채우고 출구에서 E | 첫 시청 필수 |
| V20 | 꼭대기 게이트에서 E, 보스전 시작 전 | 첫 시청 필수 |
| V21 | 그 전투에서 보스 체력이 실제로 0이 된 승리 뒤 | 첫 시청 필수 |

반드시 지킬 것:

1. **영상은 결과가 아니라 연출이다.** 재생·완료·건너뛰기·실패가 `solved`·`completed`·`victory`·열쇠·퀴즈·보스 결과를 만들거나 바꾸지 않는다. 영상은 판정이 끝난 뒤에만 붙는다.
2. 재생 중에는 게임 시간·입력·일시정지 메뉴가 멈추고, 게임 배경음과 효과음은 멈췄다가 끝나면 그 자리에서 다시 이어진다. 끝나면 조작이 바로 돌아온다.
3. 다시 보기: 상자를 닫았다 다시 열 때, 연습을 다시 할 때는 영상을 생략한다. 오답·힌트·일반 사망(맵 재시작) 때는 재생하지 않는다. 보스에게 진 뒤 재도전할 때는 V20을 생략한다(D05 대사는 G3 범위라 이번에 만들지 않는다).
4. 본 적이 있는지는 **그 한 판 안에서만** 기억한다. “새 게임”을 누르면 필수 영상은 다시 필수다. (지금 V00은 탭 단위로 기억해 새 게임 뒤에도 건너뛸 수 있다. 이 규칙으로 바꾼다. 축제에서 다음 사람이 V00을 보게 하려는 것이다.)
5. 영상 파일이 없거나 재생에 실패하면 조용히 건너뛰고 게임을 계속한다(지금 V00의 8초·10초 감시를 모든 편에 적용).
6. 건너뛰기: 화면 오른쪽 아래 버튼과 Esc 둘 다. 필수 영상은 그 한 판에서 끝까지 본 뒤(두 번째부터)에만 나타난다. 나머지는 바로 나타난다.
7. 소리: 영상 소리는 그대로 낸다. 브라우저가 소리 있는 자동 재생을 막으면 지금 V00처럼 “▶ 오프닝 보기” 같은 재생 버튼을 보여 주고, 사용자가 누르면 소리와 함께 재생한다(무음으로 몰래 재생하지 않는다). 상자·출구 영상은 E 입력 직후라 보통 막히지 않는다.
8. 화면: 캔버스와 같은 위치·크기로 덮는다(늘리거나 자르지 않는다). 끝나면 0.3초 안팎으로 게임 화면으로 부드럽게 넘어간다.
9. 미리 불러오기는 다음에 나올 가능성이 큰 영상 하나만 한다.
10. 스도쿠 필수 원리 체험(L01)은 영상으로 대신하지 않는다.

## 4. 코드 변경 원칙

- 재생기는 별도 모듈로 둔다(`game/world/src/film-player.ts`를 여러 편용으로 일반화하거나 `film-catalog.ts`·`film-director.ts` 새 파일). 영상 목록(편 → 파일·필수 여부·건너뛰기 규칙)은 한 곳에 둔다.
- 게임 쪽은 **재생 요청만** 보낸다. 요청 지점은 가능한 한 `game/world/src/story-main.ts`에 둔다(지금 V00과 상자 열기·출구·보스 진입·승리가 연결된 곳).
- `bridge.ts`·`campaign.ts`·`*-model.ts`·`guidance.ts`·`game/boss/**`·`game/minigames/**`의 판정·상태·문제 데이터·조작은 바꾸지 않는다. V22–V24처럼 연습→실전 전환을 바깥에서 알 길이 없을 때만, 판정이 끝난 지점에서 **알림만 보내는 한두 줄**(이벤트 발신, 반환값·상태 변화 없음)을 넣을 수 있다. 넣었다면 파일·줄·이유를 보고서에 적고, 그 줄이 있어도 없어도 같은 입력에 같은 결과가 나온다는 검사를 추가한다.
- 맵 완성 영상의 끝 그림(V04 문 열림, V09 돌다리, V14 얼음벽)과 출구 영상(V05·V10·V15) 뒤 실제 게임 화면을 캡처해 나란히 비교하고 다른 점을 적는다. 영상은 고치지 않는다(Master가 판단). V00 마지막 프레임과 게임 시작 화면도 같은 방식으로 비교한다.

## 5. 검사

1. 기존 비덮어쓰기 회귀 검사(AGENTS.md 6절 명령) 전부 통과. `game/world` 테스트 전부 통과.
2. 단위·결과 검사: 25편 각각 완료·건너뛰기·실패에서 `solved`·`victory`·열쇠·퀴즈·보스·bridge 결과가 바뀌지 않는다(`game/verification/film-results.test.mjs` 확장). 재생기 상태 전이, 필수/선택 건너뛰기, 한 판 기억과 새 게임 초기화, 감시 시간, 다시 보기 정책.
3. 브라우저 검사(새 파일, 결과는 `docs/evidence/cp22-r1/`): 25개 시점에서 각각 한 번 재생, 다시 열기·연습 반복·오답·힌트·사망·보스 재도전에서 재생 안 함, 필수 영상의 첫 시청 건너뛰기 불가와 두 번째 가능, 새 게임 뒤 다시 필수, 재생 중 입력·시간 정지와 배경음 정지·재개, 파일 없음에서 게임 계속, 소리 있는 재생(자동 재생 막힘 → 버튼 → 소리 재생).
4. 파일 검사: 2절 provenance 수치 전부, 합계 크기.
5. 끝 그림 비교 그림: V00·V04·V05·V09·V10·V14·V15·V20·V21의 마지막 프레임 | 이어지는 게임 화면.
6. 체크포인트: `docs/evidence/cp22-r1/build`로 빌드(`dist`에 쓰지 않음) → `game/world/scripts/checkpoint.mjs cp22-r1` → `verify-checkpoint.mjs cp22-r1` → `game/checkpoints/index.json`에 추가. 빌드 산출물 크기와 영상 25개 포함 여부.
7. 퍼즐 보호: 검사·로그·보고서·캡처에 퍼즐 답·배치·초기 상태 값이 나오지 않는다. 풀린 퍼즐 화면은 캡처하지 않는다(월드 화면만). 게임 코드를 검색할 때 `game/minigames/data/**`를 출력하지 않는다.

## 6. 산출물

- `game/media/film/v5cel/**`, 재생기·연결 코드와 검사, `game/checkpoints/cp22-r1/**`, `docs/evidence/cp22-r1/**`, `docs/CP22_VERIFICATION.md`, 보고 `docs/specs/I-03_FILMS_IN_GAME.report.md`.
- 보고서: 바꾼 파일과 이유, 재생 시점별 연결 지점(파일:줄), 4절의 알림 줄(있으면), 검사 명령과 결과, 끝 그림 비교, 크기, 확인하지 못한 것(실제 부스 PC·스피커 등).

## 7. 허용 경로

쓰기:
- `game/world/src/film-player.ts`, `game/world/src/film.css`, `game/world/src/film-catalog.ts`·`game/world/src/film-director.ts`(새 파일, 목록과 재생 순서 관리), `game/world/src/story-main.ts`(재생 요청 연결만), `game/world/index.html`(영상 표시 요소만)
- `game/media/film/v5cel/**`(새 파일만)
- `game/world/tests/film-*.test.mjs`, `game/verification/film-*.test.mjs`, `game/browser-tests/film-*.mjs`
- `game/minigames/*.mjs`(데이터 폴더 제외): 4절 조건을 만족하는 알림 한두 줄만
- `game/audio/*.mjs`: 영상 재생 중 게임 소리를 멈추고 이어 가는 데 꼭 필요한 부분만(곡·효과음 선택과 음량 규칙은 바꾸지 않는다)
- `game/checkpoints/cp22-r1/**`, `game/checkpoints/index.json`, `game/server.mjs`(안내 주소 출력 한 줄만)
- `docs/evidence/cp22-r1/**`, `docs/CP22_VERIFICATION.md`, `docs/specs/I-03_FILMS_IN_GAME.report.md`
- OneDrive 밖 임시 작업 폴더 `C:/Users/q_ice/AppData/Local/XetopiaTools/i03-work/**`

읽기: `game/**`(단 `game/minigames/data/**`는 출력하지 않는다), `video/out/film-v5/candidates/V-02/**`, `video/out/film-v5/candidates/V-03/**`, `docs/**`, `story_handoff_cp15/**`.

금지: 1·2절 밖 영상 사용, 영상 그림·소리 고치기, 기존 `game/media/film/V00.mp4`와 `game/checkpoints/cp0*`–`cp21*` 변경, `game/world/dist/**` 쓰기, `release/**`·`.github/**`·`tools/release/**` 변경, 퍼즐·판정·보스 규칙·문제 데이터·조작 변경, G2·G3 구현, AGENTS.md·CLAUDE.md 변경, 설치, package·lock 변경, git add·commit·push, 배포.

<!-- cp:approval-end -->
