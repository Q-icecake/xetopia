# 작업 명세 A11 — 게임 소리 장치를 게임 밖에서 따로 만들기 (나중에 합침)

- 상태: `dispatched` (2026-11-13, Claude design)
- 역할: engineering (Codex)
- 사용자 요청(원문 요지): 다른 채팅에서 게임 수정·V00 연결·V01~V24 제작이 진행 중이다. “넌 먼저 따로 진행을 하는 거 어때? 나중에 합치는 식으로.”
- 이번 범위: 게임에 넣을 소리 장치·이벤트 표·테스트·데모·합치기 계획을 **게임 폴더 밖** `game-audio-staging/`에 만든다. `game/`의 어떤 파일도 바꾸지 않는다. 실제 연결(합치기)은 다른 채팅 작업이 끝난 뒤 별도 승인 작업이다.

## 먼저 읽기

1. `AGENTS.md`, `docs/roles/engineering.md`.
2. `docs/handoff/audio-20261112/XETOPIA_AUDIO_SELECTIONS.json`: 이벤트별 1·2순위 소리. **1순위만 연결 대상**이다. 2순위는 표에 참고로만 둔다.
3. `docs/handoff/audio-20261112/AUDIO_GAP_AND_EVENT_PLAN.md`: 이벤트 설명(P=퍼즐, W=월드, X=보스, M=배경음악, A=바탕 소리). 영상 소리(V)는 제외한다.
4. `docs/handoff/audio-20261112/AUDIO_LEVEL_PLAN_20261112.json`: 묶음(category). 음량은 이미 파일에 반영돼 있으니 버스 기본값만 정한다.
5. `video/public/audio/game-20261112/processed/PROCESSED_MANIFEST.json`과 `ogg/`, `mp3/`: 쓸 파일.
6. `docs/specs/A10_AUDIO_PROCESSED.md` 끝의 “사용자 결정”.
7. 게임 코드는 **읽기만**: `game/world/src/`(특히 `main.ts`, `story-main.ts`, `bridge.ts`, `campaign.ts`, `*-model.ts`, 장면 파일), `game/minigames/`, `game/boss/`, `game/host.mjs`, `game/server.mjs`. 지금 다른 작업이 이 파일들을 바꾸고 있으니 읽은 시각과 파일 해시를 기록한다.

## 만들 것 (모두 `game-audio-staging/` 안의 새 파일)

나중에 `game-audio-staging/audio/`를 그대로 `game/audio/`로 복사하면 되게 구성한다(`game/server.mjs`가 `game/`를 루트로 서비스함).

| 경로 | 내용 |
|---|---|
| `audio/runtime.mjs` | 브라우저용 소리 장치. 순수 ES 모듈 JavaScript, 외부 패키지 없음, Web Audio API 사용. 월드(Phaser, `audio:{noAudio:true}` 유지 가능)·퍼즐(.mjs)·보스(.mjs) 어디서나 같은 객체를 쓸 수 있게 한다 |
| `audio/events.mjs` | 이벤트 ID → 소리 ID → 파일 이름, 버스, 재생 방식(단발/반복/간격 반복), 동시 재생 제한·재발동 간격. `XETOPIA_AUDIO_SELECTIONS.json` 1순위에서 만든다 |
| `audio/assets.json` | 소리 ID별 파일 이름(OGG 우선, MP3 대체), 길이, 원본 SHA-256, 조정본 SHA-256. **이번에는 음원 파일을 복사하지 않는다**(합칠 때 복사) |
| `tools/build-events.mjs` | 위 두 파일을 선정·처리 기록에서 다시 만드는 스크립트 |
| `tests/*.test.mjs` | `node --test`로 도는 테스트. 가짜 AudioContext·가짜 시계 사용 |
| `demo/index.html`, `demo/serve.mjs` | 이벤트 버튼으로 모든 소리를 재생해 보는 데모. 버스별 음량 슬라이더, 음소거, 반복 방식 확인. `serve.mjs`는 저장소 루트를 서비스하는 작은 정적 서버(포트 5198 기본, 사용 중이면 다른 포트). 음원은 `video/public/audio/game-20261112/processed/`를 직접 가리킨다 |
| `MERGE_PLAN.md` | 합치기 계획: 파일 복사 목록, 이벤트마다 연결할 정확한 위치(파일·함수·조건), 바꿀 설정(`noAudio` 등), 위험, 회귀 검사. “읽은 시각 기준이며 합칠 때 다시 확인” 표시 |
| `README.md` | 사용법 한 페이지, 테스트·데모 실행 명령 |

## 소리 장치 요구사항

1. **버스:** master, bgm, amb, sfx(+ui를 sfx 하위로 둘지 판단). 버스별 음량·음소거. 기본값은 파일 음량이 이미 맞춰져 있으므로 모두 0dB에서 시작하고 조정 가능하게.
2. **브라우저 자동재생 규칙:** 첫 사용자 입력(클릭·키·터치)에서 AudioContext를 깨운다. 그 전에 요청된 배경음악은 기억했다가 깨어난 뒤 시작한다. 효과음은 버린다(늦게 울리면 안 됨).
3. **배경음악·바탕 소리:** 장면 전환 시 짧은 교차 페이드(기본 0.8초 안팎). 같은 곡을 다시 요청하면 처음부터 다시 틀지 않는다.
   - 매끄러운 반복: B08·B09·S38·S39·S63은 `_loop` 파일로 끊김 없이 반복.
   - 쉬었다 반복(사용자 결정 A): B02·B04·B06·B15는 끝까지 재생 → 약 1.5초 조용 → 처음부터.
   - S61(먼 종)은 반복하지 않고 몇 초~수십 초 무작위 간격으로 한 번씩.
4. **효과음:** 같은 소리의 동시 재생 수 제한과 최소 재발동 간격(발소리·연타 대비). 키 반복 입력은 게임이 이미 무시하지만 장치도 안전하게.
5. **일시정지·탭 이탈:** `visibilitychange`·창 blur 때 전체를 멈추고 돌아오면 이어서. 게임의 기존 일시정지와 충돌하지 않게 외부에서 호출할 수 있는 `pause()/resume()`도 둔다.
6. **장면 종료:** `stopScene()`류로 그 장면 소리를 정리. 퍼즐 창을 닫으면 퍼즐 소리가 남지 않게.
7. **형식 대체:** OGG를 못 재생하는 브라우저(`canPlayType`)는 MP3 사용. 디코드 실패는 조용히 기록만 하고 게임을 멈추지 않는다. 소리 장치 오류가 게임 진행을 막으면 안 된다.
8. **로드:** 장면별 미리 불러오기(preload) API. 전체 37MB를 한꺼번에 받지 않는다.

## 지켜야 할 게임 규칙

- 퍼즐 입력 소리(칸 선택·숫자 넣기·지우기 등)는 **정답 여부와 상관없이 같은 소리**여야 한다. 입력 이벤트 API가 정답 여부 인자를 받지 않게 설계하고 테스트로 확인한다.
- 성공·클리어·승리 소리(P04·P07·W08·W12·X11·X13 등, 실제 ID는 이벤트 표 기준)는 게임이 **실제 검증한 뒤**에만 호출된다는 것을 `MERGE_PLAN.md`의 연결 위치에 명시한다(예: `SudokuBridge` 검증 후 `finishPuzzle(solved)`, 보스 `won` 상태, `campaign.acceptBoss` 재검증 뒤). 영상 재생·스킵을 성공 증거로 쓰지 않는다.
- 보스 예고(X02 등)는 게임의 경고 시간(현재 약 1.2초)에 맞춰야 한다. 읽은 코드 기준 실제 값을 `MERGE_PLAN.md`에 적는다.
- 음성·TTS·가사 없음.

## 테스트 (최소)

1. 이벤트 표: 선정 JSON의 1순위 이벤트가 모두 있고, 모든 소리 ID가 `processed/`의 실제 파일과 일치(OGG·MP3·루프본).
2. 반복 방식: 매끄러운 반복/쉬었다 반복/S61 간격 반복을 가짜 시계로 확인.
3. 자동재생 잠금 전 요청 처리, 일시정지/재개, 장면 정리, 동시 재생 제한.
4. 입력 소리 API가 정답 여부를 받지 않음.
5. 기존 검사가 깨지지 않음: `node --test game/world/tests/*.test.mjs`는 **읽기 전용 확인으로 한 번만** 실행해도 되지만, 다른 작업이 게임을 바꾸는 중이라 실패해도 이번 작업 탓인지 구분해서 보고한다. 결과 파일을 덮어쓰는 검사(`npm --prefix game test`, build)는 실행하지 않는다.

## 금지

- `game/`, `video/src/`, `video/public/audio/`(읽기만), `docs/`(이 명세 포함) 수정·생성·삭제 금지. 쓰기는 `game-audio-staging/` 안만 허용(`.codex-runs/`는 wrapper가 씀).
- 음원 복사·변환·새 음원 다운로드 금지. 설치·`npm install`·네트워크 금지. package/lock 만들지 않는다(필요 없게 설계).
- 다른 실행 중인 Codex 작업(T13·T14 등)의 파일·서버를 건드리지 않는다. 기존 서버를 끄지 않는다.
- `git add`·commit·push·stash·reset 등 Git 쓰기 금지.

## Claude 검수 기록 (2026-11-13)

- 실행 `a11-game-audio-staging`, exit 0, 20.8분. 보고 `.codex-runs/a11-game-audio-staging.md`, 상세 `game-audio-staging/REPORT.md`.
- 판정: **수락(준비본).** 23개 파일 모두 `game-audio-staging/` 안. 이벤트 46개, 1순위 소리 40개, 반복 방식 gap 1.5초(B02·B04·B06·B15) 반영. 합칠 때 복사 83개 목록과 연결 위치 46개는 `MERGE_PLAN.md`.
- Claude 확인: `node --test game-audio-staging/tests/*.test.mjs` 25/25 통과. 데모(`node game-audio-staging/demo/serve.mjs`, 5198)를 내장 브라우저에서 열어 46개 재생 버튼, 소리 켜기 후 5개 재생 요청 → 음원 5개 200 OK, 콘솔 오류 0. 귀로 듣는 확인은 아님. 확인 후 데모 서버 종료.
- 합칠 때 주의: `game/server.mjs`에 `.ogg`·`.mp3` MIME 추가 필요. Phaser `noAudio:true`는 그대로 두고 별도 Web Audio 장치 사용. 작업 중 새로 생긴 `game/minigames/guide-*`, `quiz-theme.css`는 EPERM으로 못 읽었으니 합치기 직전 다시 읽어야 한다. 보스 예고음 길이·성공음 꼬리는 `TODO(design)`.

## 최종 보고 (표준 출력, 한국어)

만든 파일 목록 / 이벤트 표 요약(연결 이벤트 수, 빠진 이벤트와 이유) / 테스트 실행 명령과 결과 / 데모 실행 방법 / 합치기 계획 요약(손대야 할 게임 파일 목록) / 게임 코드에서 확인한 사실과 추측 구분 / 알려진 문제·TODO(design) / Git 명령 0회 확인.
