# I-07 · 첫 맵 보상 소리 잘림과 스도쿠 모서리 가림 수정 (cp24-r2)

- 역할: Codex engineering(구현·검사). 검수: Claude design(Master).
- 작성: 2026-12-07.
- 사용자 원문(2026-12-07, v0.3.0 공개 뒤): “첫번째 맵에서 소리가 이상하고 그리고 그맵의 퀴즈부분에서 모서리 4칸이 다 표시가 안된 상황이 있어. 알아서 수정해서 다시 github에 올려줘.”
  - 이 말이 이 작업의 실행 승인이다. 배포(v0.3.1)는 다음 작업 I-08에서 한다.
- 모델 `gpt-6.2-astra`, 강도 `max`(`costFlags: max-effort`). 영상과 소리의 처리 순서를 다루는 통합 작업이라 I-05와 같다.

## 0. 선행 조건과 기준

- **기준 커밋 `ca518be0bdb24519007c1eb6f6a3f755902ff45f`(v0.3.0 배포 기록 커밋), 기준 체크포인트 `cp24-r1`.**
- Master 확인(2026-12-07): `git status --porcelain --untracked-files=no game`이 0줄이다. `game/` 안에서 Git 밖 파일은 `game/browser-tests/film-guide-comparison.mjs` 하나다(I-03b 검사 파일, 고치지 않는다).
- Codex는 HEAD 값과 `node game/world/scripts/verify-checkpoint.mjs cp24-r1`만 다시 확인한다. Git 명령이나 객체 읽기가 샌드박스에서 막혀도 그것만으로 멈추지 않는다. Master 확인을 따른다.
- 회귀 기준선: AGENTS.md 6절 명령에 `game/verification/first-action-pilot.test.mjs`를 더해 226건 중 224건 통과. 실패 2건은 `quiz-theme.test.mjs` 11·21행으로 예전부터 실패한다. 고치지도 빼지도 않는다. 새 실패가 생기면 안 된다.

## 1. Master가 재현한 문제

Master가 `http://127.0.0.1:5173/checkpoints/cp24-r1/?audioTrace=1`에서 첫 맵을 처음부터 손으로 진행하며 오디오 기록(`getAudioRuntime().inspect()`·`trace()`)을 확인했다.

### 문제 A · 퀴즈를 푼 직후 보상 소리가 0.2초 만에 잘린다

- 첫 상자 수수께끼를 풀고 “다음”을 누르면 같은 순간(±6 ms)에 아래가 모두 요청되고, 바로 V02가 시작된다.
  - `P06`(퍼즐에서 돌아옴, `puzzle:return`), `W10`(상자 열림, `chest`), `P07`(장치 복구 보상, −6 dB 덕킹 포함), `X03`(하트 +1, `heart:gained`, P07 기준 150 ms 뒤로 예약)
- `beginFilm`이 효과음 버스를 0.2초에 걸쳐 0으로 내리고 그 뒤 꼬리 소리를 멈춘다(`runtime.mjs` `beginFilm`, I-05 명세 3절 5 “효과음은 영상 뒤에 다시 이어 틀지 않는다”).
  - 결과: 보상 소리 세 개가 0.2초만 들리고 뚝 끊긴다. `X03`은 `request`만 있고 `start`가 없다. 하트 소리가 아예 나지 않는다.
- 두 번째 상자(스도쿠 가이드) 풀이 뒤 V04도 같은 경로다(`afterDevice` → `present`). 다른 맵의 장치 영상(V07·V09·V12·V14·V17·V19)도 같은 구조다.
- I-05 이전(cp23-p3)에는 영상 동안 오디오 전체를 멈췄다가 이어서, 이 소리들이 영상 뒤에 들렸다.

### 문제 B · 스도쿠 가이드에서 말풍선이 모서리 칸을 가린다

- 두 번째 상자 → 스도쿠 가이드 → 규칙 3개 → “9가 몇 개 있나요?”(phase `corner`) 화면.
- 첫 대상 칸(1행 2열)의 “클릭해 보세요” 말풍선(`.gg-coach`)이 그 칸 바로 아래에 붙는다. 그래서 왼쪽 위 모서리 2×2 묶음의 아래 두 칸(2행 1·2열)이 가려진다. 사용자가 말한 “모서리 4칸이 다 표시가 안된 상황”이 이것이다.
  - 위치 규칙: 확정 가이드 CSS `.gg-coach{top:calc((var(--r) + 1) * 100% / 9 + 13px); left:clamp(18%, …, 80%); translate:-35% 0}`.
- 고리 세기(phase `ring`) 화면에서도 첫 대상 칸(3행 5열) 아래의 말풍선이 고리 칸(4행 7열) 가장자리에 걸친다.
- 말풍선은 그 단계에서 아직 한 칸도 누르지 않았을 때만 보인다(`state[k].length===0`).

### 확인했지만 고치지 않는 것

- **영상과 맵의 크기 차이**: 게임 안에서 영상 본문은 맵 화면보다 약 5–6 LU 작다. 그런데 사용자가 청음 승인한 `_s1_handles`(게임 3초 → 영상 → 게임 3초)에서도 영상이 앞뒤 게임 부분보다 5–8 LU 작다(V01 −13.1/−21.0, V02 −13.6/−18.8, V04 −13.2/−18.7 LUFS). 승인한 판과 같으므로 바꾸지 않는다.
- 오프닝 → 첫 맵 음악 이어짐, V01의 B09 → B08 교차, 퍼즐 창의 B08 이어짐, V02의 B08 → B09 교차는 기록상 큐 시트대로 동작했다.

## 2. 고칠 것

### A. 맵으로 돌아올 때 나는 보상 소리는 영상 뒤에 낸다

1. **대상 이벤트(D)**: `P06`, `P07`, `W10`, `X03`. `events.mjs`에서 “맵으로 돌아올 때”의 확인·보상 소리다. 이 목록을 넓히지 않는다. 다른 이벤트도 같은 문제를 보이면 보고만 한다.
2. **보류**: 영상이 시작될 때(`beginFilm`) 아래 D 소리를 버리지 않고 보류한다.
   - 영상 시작 300 ms 이내에 시작된 소리
   - 이미 요청됐지만 아직 시작하지 않은 소리(예약·지연 포함, 예: `X03`의 150 ms 예약)
   - 영상 동안에 요청된 소리
   - 보류한 소리는 그 자리에서 5–10 ms 안에 조용히 멈춘다. 영상 앞부분에 겹쳐 들리지 않게 한다.
3. **영상 뒤 재생**: 영상의 풀림(release)이 끝나 효과음 버스가 다시 열린 뒤 재생한다(건너뛰기·재생 실패로 끝난 경우도 같다).
   - 보류한 소리를 처음부터 한 번씩, 원래 순서와 서로 사이 간격(예: P07 → X03 150 ms)을 지켜 재생한다.
   - `P07`의 −6 dB 보상 덕킹도 평소처럼 걸린다.
   - 영상 전에 이미 끝까지 재생된 소리는 다시 내지 않는다. 같은 소리를 두 번 내지 않는다.
4. **버리는 경우**:
   - 영상 동안 맵이 바뀐 경우(V05·V10·V15·V20 출구 영상, V21 엔딩)
   - 하트를 모두 잃어 다시 시작한 경우
   - 같은 보류가 끝나기 전에 다른 영상이 이어서 시작한 경우. 이때는 마지막 영상이 끝난 뒤 한 번만 낸다.
   - 페이지를 떠난 경우
5. **영향 범위**:
   - 영상이 이미 본 편이라 재생되지 않는 경로(`present`가 곧바로 `resumeView`)는 지금처럼 바로 소리가 난다.
   - D가 아닌 효과음과 환경음 처리는 I-05 그대로다(0.2초 페이드, 영상 뒤 다시 틀지 않음).
   - 음악 덕킹·교차·이어짐, 영상 소리 크기(`videoGainDb`·`gainByHalfSecond`·`video.volume`)는 바꾸지 않는다.
   - 하트·열쇠·상자·퀴즈 상태와 처리 순서는 바꾸지 않는다. 소리를 내는 시각만 바꾼다.
6. 위치: `game/audio/runtime.mjs`(필요하면 `link.mjs`)에서 한다. 게임 쪽(`story-main.ts`)은 소리 연결에 꼭 필요할 때만 최소로 고친다.

### B. 스도쿠 가이드 말풍선이 모서리·고리 칸을 가리지 않게 한다

1. 사용자가 확정한 가이드 파일은 바이트 그대로 둔다. `game/minigames/guides/sudoku/guide-fragment.html`·`run-latest.html`의 SHA-256은 `game/minigames/guides/provenance.json`과 같아야 한다.
   - 고치는 방법: 게임 쪽(`guide-host.mjs`·`guide-contract.mjs`)이 스도쿠 가이드 문서에만 덧씌우는 스타일을 넣는다.
   - 예: 새 파일 `game/minigames/guide-fixes.css`를 srcdoc의 `<head>`에 `<style>`로 넣는다.
   - CSP는 지금처럼 `style-src 'unsafe-inline'`만 허용한다. 외부 파일을 불러오지 않는다.
   - `createGuideDocument`의 “확정 조각 하나, 바뀌지 않음” 검사는 그대로 둔다.
   - 격자·아카리 가이드에는 아무것도 넣지 않는다.
2. 말풍선 자리 규칙: 그 단계에서 세는 칸(`corner` 단계는 모서리 16칸, `ring` 단계는 고리 16칸)과 대상 칸 자신을 한 칸도 가리지 않는다.
   - 안쪽 빈 칸(모서리도 고리도 아닌 칸) 위나 판 밖에 둔다. 예: `corner`는 대상 칸 오른쪽 같은 줄, `ring`은 대상 칸 위쪽(1–2행 가운데). 정확한 자리는 Codex가 정한다.
   - 말풍선 꼬리는 대상 칸을 가리켜야 한다. 꼬리 끝과 대상 칸 테두리 사이는 12px 이하다.
   - 말풍선 전체가 가이드 화면 안에 있어야 한다. 제목·안내 문구·오른쪽 아래 개수판·버튼을 가리지 않는다.
   - 글자·색·애니메이션·나타나는 조건은 그대로 둔다.
3. 같은 가이드의 다른 단계도 훑는다. 원리 체험의 모든 단계, 새 판(transfer), 연습, 연결 3단계, 실전, 결과가 대상이다.
   - 설명 말풍선·도움 상자·표시가 모서리나 고리 칸을 가리는 곳이 또 있으면, 같은 덧씌우기 방법으로 고치고 보고한다.
   - 정답 칸이나 퍼즐 값은 출력하지 않는다.

## 3. 검사

1. **회귀**: 0절 기준선보다 나빠지지 않는다.
   - I-05가 넣은 “영상 동안 효과음 꺼짐” 확인은 D가 아닌 소리에 대해 그대로 두거나 더 엄격하게 한다. D는 새 규칙을 확인하도록 바꾼다.
   - 테스트를 지우거나 건너뛰지 않는다. 바꾼 확인 항목은 보고서에 전과 후를 나란히 적는다.
2. **단위 검사**(`game/world/tests/film-sound.test.mjs` 확장 또는 새 `film-*`·`audio-*` 테스트):
   - 가짜 시계로 확인한다. 영상 시작 직전 D 소리는 보류 → 멈춤, 풀림 뒤 한 번씩 순서·간격대로 재생.
   - D가 아닌 소리는 I-05대로 처리된다.
   - 버리는 경우 네 가지와 연속 영상을 확인한다.
   - 이미 본 영상 경로에서는 즉시 재생된다.
   - 소리 끄기(M) 상태와 일시정지·포커스 잃음 동안의 보류를 확인한다.
   - 결과·상태 불변: `film-results.test.mjs` 확장.
3. **가이드 검사**:
   - 확정 가이드 두 파일의 해시가 provenance와 같다.
   - srcdoc에서 덧씌운 `<style>` 하나와 기존 저장 어댑터 교체 말고는 원래 페이지와 같다.
   - 격자·아카리 srcdoc는 이전과 바이트가 같다.
4. **브라우저 검사**: 새 파일로 한다. 결과는 `docs/evidence/cp24-r2/`에 둔다. Edge를 루프백으로 열고 `?audioTrace=1`을 쓴다.
   - 첫 맵 전체 경로에서 확인한다. 수수께끼를 풀고 → V02 → 스도쿠 가이드를 풀고 → V04 → 출구 V05까지 간다.
     - V02와 V04 각각에서 D 소리의 `start`가 `film-restored` 뒤에 한 번씩 있다.
     - 원래 순서와 간격(±30 ms)을 지킨다.
     - 영상 시작 뒤 0–300 ms 안에 D 소리가 울리는 구간이 없다(효과음 버스 이득 × 음성 이득으로 확인).
     - 재생된 D 소리가 끝까지 울린다(조기 정지 기록 없음).
   - 같은 경로에서 I-05 확인 항목을 다시 확인한다. `film` 정지 사유 0, 덕킹 −10 dB, 교차 ±3프레임, 0.5초 풀림, 음악 위치 이어짐, 환경음 복귀.
   - 이미 본 영상 경로: 같은 상자를 다시 풀 수 없으므로 단위 검사로 대신하고, 그 사실을 적는다.
   - V05 출구에서 D 소리를 보류했다면 버려지는지 확인한다.
   - 스도쿠 가이드 말풍선을 아래 크기에서 `corner`·`ring` 두 단계로 확인한다. 각 크기마다 말풍선(꼬리 포함)과 세는 칸 16개·대상 칸의 사각형 겹침 넓이가 0이고, 꼬리–대상 거리가 12px 이하이며, 말풍선이 가이드 화면 안에 있어야 한다.
     - 크기: 1920×1080, 1366×768, 1280×720, 1024×768, 800×600, 휴대폰 가로 844×390, 태블릿 가로 1180×820
   - 수정 전(cp24-r1)과 수정 후(cp24-r2)를 같은 크기에서 캡처해 나란히 둔다(`corner`·`ring` 화면만). 이 화면들은 아직 아무 칸도 누르지 않은 첫 화면이라 풀이가 보이지 않는다. 풀린 판은 캡처하지 않는다.
   - 콘솔 오류 0, 외부 요청 0.
5. **청음용 녹음**: 실제 게임 출력을 로컬에서 녹음한다. 업로드하지 않는다.
   - `docs/evidence/cp24-r2/listen/V02-after.mp4`: 수수께끼 “다음” 클릭 3초 전 → V02 → 맵 복귀 4초
   - 같은 구간의 cp24-r1 녹음 `V02-before.mp4`
   - 퍼즐 화면이 들어가므로 정답을 고른 화면이 보이지 않게 한다. 그림 없이 소리만 녹음하거나, 화면을 가린다.
6. **체크포인트**:
   1. `docs/evidence/cp24-r2/build`로 빌드한다. `dist`에는 쓰지 않는다.
   2. `game/world/scripts/checkpoint.mjs cp24-r2`
   3. `verify-checkpoint.mjs cp24-r2`
   4. `game/checkpoints/index.json`에 한 항목을 더한다. 제목은 “첫 맵 보상 소리 · 스도쿠 모서리 가림 수정”이다. 사용자가 확인할 곳 2–3줄을 쓴다.
   5. `game/server.mjs`의 안내 주소 한 줄을 cp24-r2로 바꾼다.
7. **퍼즐 보호**: 퍼즐 답·배치·초기 상태 값, 수수께끼 정답, 브라우저 드라이버의 고정 입력·좌표를 도구 출력·로그·보고서 어디에도 찍지 않는다. `game/minigames/data/**`는 출력하지 않는다.

## 4. 산출물

- 파일:
  - 소리 보류 코드와 테스트
  - 가이드 덧씌우기 스타일과 테스트
  - `game/checkpoints/cp24-r2/**`
  - `docs/evidence/cp24-r2/**`
  - `docs/CP24R2_VERIFICATION.md`
  - 보고서 `docs/specs/I-07_FIRST_MAP_FIXES.report.md`
- 보고서에 적을 것:
  - 바꾼 파일과 이유(파일:줄)
  - 보류·재생 규칙을 구현한 방법
  - 바꾼 테스트 확인 항목의 전과 후
  - 3절 각 항목의 측정값
  - 말풍선 새 자리(크기별 표)
  - 2절 B-3에서 찾은 다른 가림
  - 확인하지 못한 것(실제 스피커, 다른 PC, 사파리·휴대폰 등)

## 5. 허용 경로

쓰기:
- `game/audio/runtime.mjs`, `game/audio/link.mjs`
- `game/world/src/story-main.ts`, `game/world/src/film-player.ts`(소리 연결에 꼭 필요할 때만, G-04가 고친 줄 제외)
- `game/minigames/guide-host.mjs`, `game/minigames/guide-contract.mjs`(덧씌우기 연결만, G-04가 고친 줄 제외), `game/minigames/guide-fixes.css`(새 파일)
- `game/world/tests/film-*.test.mjs`, `game/world/tests/audio-*.test.mjs`
- `game/verification/film-*.test.mjs`, `game/verification/guide*.test.mjs`
- `game/browser-tests/film-*.mjs`, `game/browser-tests/audio-*.mjs`, `game/browser-tests/guide-*.mjs`(새 파일 또는 이 작업에 필요한 확장. `film-guide-comparison.mjs`는 제외)
- `game/checkpoints/cp24-r2/**`, `game/checkpoints/index.json`(항목 추가만), `game/server.mjs`(안내 주소 한 줄만)
- `docs/evidence/cp24-r2/**`, `docs/CP24R2_VERIFICATION.md`, `docs/specs/I-07_FIRST_MAP_FIXES.report.md`

읽기:
- `game/**`(단 `game/minigames/data/**`는 출력하지 않는다)
- `docs/**`
- `video/out/film-v5/m3/*/V*_s1_handles.mp4`(비교용)

금지:
- 확정 가이드 파일(`game/minigames/guides/**`) 변경
- `game/audio/events.mjs`·`assets.json`·`ogg/**`·`mp3/**` 변경
- `game/media/**` 변경(영상·`music.json` 포함)
- 영상 소리 크기·덕킹·교차 값 변경
- `game/checkpoints/cp0*`–`cp24-r1` 변경
- `game/world/dist/**` 쓰기
- `release/**`·`.github/**`·`tools/**` 변경과 배포
- 퍼즐·판정·보스 규칙, 문제 데이터, 조작, 하트·열쇠·상자 상태 처리 변경
- G-04가 고친 줄
- `video/**` 쓰기
- AGENTS.md·CLAUDE.md 변경
- 설치, package·lock 변경
- 네트워크
- 목소리·TTS
- git add·commit·push

<!-- cp:approval-end -->
