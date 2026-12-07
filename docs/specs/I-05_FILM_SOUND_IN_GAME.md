# I-05 · 영상 소리판(s1) 25편 게임 적용과 맵 음악 이어 깔기 (cp24-r1)

- 역할: Codex engineering(구현·검사). 검수: Claude design(Master).
- 작성: 2026-12-07.
- 사용자 원문:
  - 방안 A: “a: keep map music”(2026-12-06, `docs/design/15_SOUND_PLAN.md` 3·5절)
  - 25편 청음 통과: “소리는 다 괜찮아.”(2026-12-07)
  - 이 명세 작성: “게임 적용 준비”(2026-12-07)
  - **실행 승인은 따로 받는다.**
- 설계 원본: `docs/design/15_SOUND_PLAN.md`, `docs/specs/A-18_SOUND_SUBS.md` 3절, 앞선 연결 작업 `docs/specs/I-03_FILMS_IN_GAME.md`·`I-03b_GUIDE_CLOCK_HOLD.md`와 각 보고서.
- 모델 `gpt-6.2-astra`, 강도 `max`. 소리와 영상 시각을 맞추는 통합 작업이라 I-03과 같다. `costFlags: max-effort`.

## 0. 선행 조건과 기준

- **기준 커밋 `0ad133c90cab60ef487e17abb6e1a77f0054ca5b`, 기준 체크포인트 `cp23-p3`.**
- G-04(첫 행동 시범: 갸루 첫 퀴즈·아카리 안내)는 사용자가 “본편에 넣기”(2026-12-07)로 정했다. 기준 커밋에 들어 있다. 이 작업의 cp24-r1은 G-04와 소리 적용을 함께 담은 첫 본편 체크포인트다.
- G-04가 고친 줄(`choice.mjs`·`guide-*.mjs`·아카리 가이드·`story.css`·`style.css`, `story-main.ts`의 `firstActionPreview` 부분)은 건드리지 않는다.
- 실행할 때 작업 폴더의 `game/`이 기준 커밋과 다르면 시작하지 않고 보고한다.
  - 예외: 추적되지 않는 `game/browser-tests/film-guide-comparison.mjs`. I-03b의 검사 파일이며 이 작업에서 고치지 않는다.
- 회귀 검사의 기준선: 기준 커밋에서 AGENTS.md 6절 명령과 `first-action-pilot.test.mjs`를 합쳐 196/198이 통과한다. 실패 2건은 `quiz-theme.test.mjs`의 T14 고정값 두 개로, 이전 커밋에서도 똑같이 실패한다. 이 두 건은 고치지도 빼지도 않는다. 새 실패가 생기면 안 된다.

## 1. 넣을 영상 (승인 해시와 대조)

- 원본 그림: `video/out/film-v5/m3/<편>/<편>_s1_game.mp4`, 25편.
- 원본 소리: `video/public/audio/film-s1-20261206/<묶음>/<편>_game.wav`.
  - 묶음 a: V00
  - 묶음 b: V01–V05, V22
  - 묶음 c: V06–V10, V23
  - 묶음 d: V11–V15, V24
  - 묶음 e: V16–V20
  - 묶음 f: V21
- 모든 원본의 SHA-256이 `docs/evidence/A-18/user-accepted-2026-12-07.sha256`(사용자 청음 통과 목록)과 같아야 한다. 하나라도 다르면 멈추고 보고한다.
- WAV와 `_s1_game.mp4` 소리의 상관이 0.99 이상이고 시간차가 0인지 확인한다. 그래야 같은 판이다. 맞지 않으면 `_s1_game.mp4`의 소리를 쓰고 그 사실을 보고한다.
- 시청용(`_s1`)·960(`_s1_960`)·시범(`_s1_handles`)은 게임에 넣지 않는다. 이 셋은 비교 기준이다.

## 2. 게임용 파일

- 위치: `game/media/film/s1/<편>.mp4`(새 폴더, 25개)와 `game/media/film/s1/provenance.json`.
  - 지금의 `game/media/film/v5cel/**`와 `game/media/film/V00.mp4`는 지우거나 덮어쓰지 않는다.
  - `film-catalog.ts` 한 줄로 v5cel로 되돌릴 수 있게 하고, 그 방법을 주석 한 줄로 적는다.
- 형식과 명령은 `game/media/film/v5cel/provenance.json`과 같다.
  - 형식: 960×600, 30fps, H.264 High yuv420p, `crf 18`, `maxrate/bufsize 1020k`, AAC-LC 48kHz 스테레오 224k, `+faststart`.
  - 그림은 다시 그리거나 합성하지 않는다. 크기 변환, 인코딩, 그림과 소리 묶기만 한다.
  - 도구는 로컬 ffmpeg(`D:/Program Files/ffmpeg/bin/`)만 쓴다. 새로 설치하지 않는다.
- 크기: 편마다 13MB 이하, 25편 합계 70MB 이하. 넘으면 비트레이트를 낮추기 전에 보고한다.
- provenance에 편마다 적을 것:
  - 원본 경로·해시
  - 명령
  - 결과 해시·바이트·프레임 수·길이
  - SSIM: 원본을 같은 크기로 줄여 비교, 0.97 이상
  - 소리: 승인한 `_s1_game.mp4` 소리와 상관 0.99 이상, 시간차 0, 통합 음량 차 ±0.5 LU 이내

## 3. 영상 동안 들리는 소리

**기준은 사용자가 청음 페이지에서 들은 `_s1_handles`(게임 3초 → 영상 → 게임 3초)다.** 게임 안에서 그와 같게 들려야 한다.

1. **영상 소리**: 게임용 판 그대로 낸다.
2. **음악은 멈추지 않는다.**
   - 영상 동안 `pause('film')`으로 오디오 전체를 멈추던 것을 없앤다.
   - 게임 음악은 계속 울리되, 그 편 큐 시트의 덕킹 값(기본 −10 dB, 감정 컷 −16~−24 dB)으로 낮춘다.
   - 영상 프레임에 맞춰 큐 시트의 덕킹 변화를 따른다.
   - 영상이 끝나면 15프레임(0.5초)에 걸쳐 원래 크기로 돌린다.
3. **음악 교체**: 큐 시트에서 `music.before`와 `after`가 다른 편은 `center` 프레임을 가운데로 `frames` 동안 같은 힘(equal power)으로 교차한다.
   - 대상: 맵이 바뀌는 V05·V10·V15·V20·V21, 퍼즐 창이 열리거나 닫히는 편 등.
   - 영상이 끝난 뒤 게임이 그 음악을 처음부터 다시 틀지 않는다. 이어서 울린다.
   - 이 교체는 **소리만** 바꾼다. 맵·스테이지·퍼즐 상태와 게임이 일을 처리하는 순서는 그대로다.
   - 예: V05는 게임이 `enterMap(island)`를 먼저 하고 영상을 요청한다. 그래도 들리는 음악은 큐 시트대로 B09에서 C04 409f에 B06으로 넘어가야 한다.
4. **V00**:
   - 시작할 때 음악이 없다.
   - C12 1575f에서 M01(B09)이 들어오기 시작해 C13 1710f까지 −10 dB에 이른다.
   - 영상이 끝나면 덕킹을 풀고, 그 음악이 맵 음악으로 이어진다.
5. **환경음과 효과음**: 맵 환경음(A01–A04)과 울리던 효과음은 영상 동안 들리지 않는다. 시범판에도 없다.
   - 영상이 시작되면 0.2초 안팎에 걸쳐 줄여 끈다. 효과음은 영상 뒤에 다시 이어 틀지 않는다.
   - 영상이 끝나면 환경음은 그 맵의 지금 규칙대로 돌아온다. 공포 맵의 종 상태도 그대로 따른다.
6. **건너뛰기·재생 실패**: 곧바로 영상이 끝난 뒤의 상태로 간다.
   - 남은 교차는 0.5초 안에 끝낸다.
   - 덕킹은 15프레임에 걸쳐 푼다.
7. **일시정지·창 포커스 잃음·탭 숨김**: 지금처럼 영상과 게임 소리가 함께 멈추고 함께 이어진다.
   - 덕킹과 교차 시각은 벽시계가 아니라 **영상 재생 시각**을 따른다. 멈췄다 이어도 어긋나지 않게 한다.
8. **소리 끄기(M)**: 게임 소리가 꺼져 있으면 영상도 소리 없이 재생한다. 지금은 꺼져 있어도 영상 소리가 난다. 영상 중에 누른 M 키는 지금처럼 무시한다.
9. **크기 균형**: 게임 안에서 영상 소리와 음악의 크기 차이가, 사용자가 승인한 시청용 판(`_s1`)의 같은 차이와 편마다 ±1.5 LU 안이어야 한다.
   - 조정은 영상 동안의 덕킹 값이나 영상 소리 크기로만 한다.
   - 평소 맵 화면의 음악·효과음 크기와 곡 선택은 바꾸지 않는다.
10. **자동 재생이 막힐 때**: I-03 규칙 7 그대로 재생 버튼을 보여 준다. 사용자가 누르면 소리와 함께 재생한다. 영상 소리나 음악이 조용히 사라지는 경로가 없어야 한다.

**음악 표**: `game/media/film/s1/music.json`
- 25편의 큐 시트(`video/public/audio/film-s1-20261206/<묶음>/<편>_cues.json`)에서 아래 값을 옮긴다.
  - 앞 음악, 뒤 음악
  - 교차 가운데 프레임과 길이
  - 덕킹 곡선(프레임, dB)
  - 끝난 뒤 덕킹을 푸는 길이
- 묶음마다 큐 시트 형식이 다르다. V00은 `musicRoute`·`beds`를 쓰고, 나머지는 `music`·`duck`를 쓴다. 값은 큐 시트와 정확히 같아야 하고, 줄마다 출처 파일을 적는다.
- 음악 ID 대응은 `game/audio/events.mjs`를 따른다(예: M01 → B09).
- 큐 시트의 “앞 음악”이 지금 게임에서 실제로 영상 직전에 울리는 음악과 다르면 고치지 말고 보고한다. 게임 순서도, 큐 시트도 바꾸지 않는다.

## 4. 코드 변경 원칙

- I-03 3절 규칙 1과 3–10은 그대로다. 규칙 2(“배경음과 효과음은 멈췄다가 이어진다”)만 이 명세 3절로 바뀐다. 게임 시간과 입력이 멈추는 것은 그대로다.
- 바꿀 곳은 다음뿐이다.
  - `game/audio/link.mjs`: 영상 동안 정지하던 것을 덕킹과 음악 교체로
  - `game/audio/runtime.mjs`: 필요한 낮추기·교차 기능이 없을 때만 최소로 추가. 이미 있는 `musicDuck`를 먼저 검토한다.
  - `film-player.ts`: 영상 재생 시각을 소리 쪽에 알림
  - `film-catalog.ts`: 파일 경로
  - `story-main.ts`: 연결만
- 평소 놀이의 곡·효과음 선택, 이벤트, 음량, 하트·종·보상 덕킹 규칙은 바꾸지 않는다.
- 다음은 바꾸지 않는다.
  - `bridge.ts`·`campaign.ts`·`*-model.ts`·`guidance.ts`·`game/boss/**`·`game/minigames/**`의 판정·상태·문제 데이터·조작
  - `game/audio/assets.json`·`ogg/**`·`mp3/**`
- 영상 재생·완료·건너뛰기·실패는 `solved`·`victory`·열쇠·퀴즈·보스 결과를 만들거나 바꾸지 않는다(AGENTS 3절 2).

## 5. 검사

1. **회귀 검사**: AGENTS.md 6절의 비덮어쓰기 회귀 검사, `first-action-pilot.test.mjs`, `game/world` 테스트가 0절 기준선(실패는 기존 2건뿐)보다 나빠지지 않아야 한다.
   - 기존 테스트가 “영상 중 오디오 정지”를 확인하고 있으면, 새 동작(덕킹·교차·이어짐)을 **같거나 더 엄격하게** 확인하도록 바꾼다.
   - 테스트를 지우거나 건너뛰지 않는다. 바꾼 확인 항목은 보고서에 전과 후를 나란히 적는다.
2. **단위 검사**:
   - 음악 표가 25개 큐 시트와 같은지
   - 가짜 시계와 가짜 영상 시각으로 확인할 것: 덕킹 시작, 덕킹 곡선, 교차 가운데(±0프레임), 끝난 뒤 풀림, 건너뛰기·실패·포커스 잃음 경로
   - 소리 끄기를 따르는지
   - 영상 소리 처리가 게임 결과를 바꾸지 않는지(`film-results.test.mjs` 확장)
3. **브라우저 검사**: 새 파일로 하고, 결과는 `docs/evidence/cp24-r1/`에 둔다. 25개 재생 시점 각각에서 오디오 기록(`inspect`·`record`)으로 확인한다.
   - `film` 정지 사유가 없다.
   - 영상 시작 때 덕킹 값
   - 교차 가운데와 영상 프레임의 차이: ±3프레임
   - 영상이 끝나고 0.5초 안에 덕킹이 풀린다.
   - 영상 뒤 음악이 처음부터 다시 시작하지 않는다(재생 위치가 이어진다).
   - 영상 동안 환경음이 꺼지고 끝나면 돌아온다.
   - 건너뛰기·실패 경로
   - 포커스를 잃었다 돌아온 뒤에도 ±3프레임 안이다.
   - 소리를 끈 상태에서는 영상도 무음이다.
   - 콘솔 오류 0, 외부 요청 0
4. **크기 균형**: 편마다 3절 9의 차이와 측정 방법을 적는다. 브라우저 안 녹음이든 이득값 계산이든 방법을 밝힌다.
5. **청음용 녹음**: V00·V01·V05·V15·V20·V21 여섯 편은 실제 게임 출력을 녹음한다(게임 3초 → 영상 → 게임 3초).
   - 위치: `docs/evidence/cp24-r1/listen/<편>.mp4`(그림 포함)
   - 로컬에서만 하고 업로드하지 않는다.
   - 같은 구간의 `_s1_handles`와 음악 교차 시각, 크기를 나란히 적는다.
6. **파일 검사**: 2절의 provenance 수치 전부와 합계 크기.
7. **체크포인트**: 다음 순서로 한다.
   1. `docs/evidence/cp24-r1/build`로 빌드한다. `dist`에는 쓰지 않는다.
   2. `game/world/scripts/checkpoint.mjs cp24-r1`
   3. `verify-checkpoint.mjs cp24-r1`
   4. `game/checkpoints/index.json`에 한 항목을 더한다. 제목은 “영상 소리판 적용 · 맵 음악 이어 깔기”이고, 사용자가 들어 볼 곳 2–3줄을 쓴다.
8. **퍼즐 보호**: I-03 5절 7과 같다. 퍼즐 답·배치·초기 상태 값을 출력하지 않고, 풀린 퍼즐 화면은 캡처하지 않는다.

## 6. 산출물

- 파일:
  - `game/media/film/s1/**`
  - 소리 연결 코드와 검사
  - `game/checkpoints/cp24-r1/**`
  - `docs/evidence/cp24-r1/**`
  - `docs/CP24_VERIFICATION.md`
  - 보고서 `docs/specs/I-05_FILM_SOUND_IN_GAME.report.md`
- 보고서에 적을 것:
  - 바꾼 파일과 이유
  - 게임이 맵을 먼저 바꾸는 편에서 앞 음악을 붙잡고 교차하는 방법(파일:줄)
  - 바꾼 테스트 확인 항목의 전과 후
  - 3절 각 항목의 측정값
  - 확인하지 못한 것(실제 부스 PC·스피커, 사파리·휴대폰 등)

## 7. 허용 경로

쓰기:
- `game/audio/link.mjs`, `game/audio/runtime.mjs`(4절 범위만)
- `game/world/src/film-player.ts`, `film-catalog.ts`, `film-director.ts`, `film.css`(필요할 때), `story-main.ts`(영상·소리 연결만. G-04가 고친 줄은 제외)
- `game/media/film/s1/**`(새 파일만)
- `game/world/tests/film-*.test.mjs`, `game/world/tests/audio-*.test.mjs`
- `game/verification/film-*.test.mjs`
- `game/browser-tests/film-*.mjs`, `game/browser-tests/audio-*.mjs`
- `game/checkpoints/cp24-r1/**`, `game/checkpoints/index.json`(항목 추가만), `game/server.mjs`(안내 주소 한 줄만)
- `docs/evidence/cp24-r1/**`, `docs/CP24_VERIFICATION.md`, `docs/specs/I-05_FILM_SOUND_IN_GAME.report.md`
- OneDrive 밖 임시 폴더 `C:/Users/q_ice/AppData/Local/XetopiaTools/i05-work/**`. 끝나면 지우고, 못 지우면 크기를 보고한다.

읽기:
- `game/**`(단 `game/minigames/data/**`는 출력하지 않는다)
- `video/out/film-v5/m3/*/V*_s1*.mp4`
- `video/public/audio/film-s1-20261206/**`
- `deliverables/sound-films-20261206/**`
- `docs/**`

금지:
- 영상 그림·소리 고치기(2절의 크기 변환·인코딩·묶기만 허용)
- 1절 밖 영상 사용
- `game/media/film/v5cel/**`·`game/media/film/V00.mp4` 변경
- `game/checkpoints/cp0*`–`cp23*` 변경
- `game/world/dist/**` 쓰기
- `release/**`·`.github/**`·`tools/release/**` 변경과 배포
- 퍼즐·판정·보스 규칙·문제 데이터·조작 변경
- G-04가 고친 줄
- 평소 놀이의 곡·효과음·음량 변경
- `game/audio/assets.json`·`ogg/**`·`mp3/**` 변경
- `video/**` 쓰기
- AGENTS.md·CLAUDE.md 변경
- 설치, package·lock 변경
- 네트워크
- 목소리·TTS
- git add·commit·push

<!-- cp:approval-end -->
