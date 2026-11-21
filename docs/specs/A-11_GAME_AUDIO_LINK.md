# A-11 (옛 A10·A11) — 게임 소리를 실제 게임에 연결

- 작업 ID: `A-11`. 작업 파일 `docs/control/tasks/A-11.json`.
- 역할: engineering (Codex). 명세·검수: design (Claude, “XETOPIA 오디오 준비 작업” 세션).
- 모델: `gpt-6.2-astra` / **`max`**, 샌드박스 `workspace-write`. §10 기본값은 “통합” `xhigh`이지만 사용자가 max 사용을 허용했다(Master 전달 원문 “앞으로 max사용은 허락받지 않아도 되.”). 작업 파일 `costFlags`에 `max-effort`를 기록한다.
- 저장소: 메인. 기준 커밋 `99139017070ab62bfb198d2440c0d43d185ee0d5`, 기준 실행본 **`cp19-r1`**(G-02c 결과, Master 검수 완료). I-01 r3 → cp17-r2, G-02b → cp18-r1, G-02c → cp19-r1은 커밋 없이 작업 트리에 있으므로 아래 1절의 파일 해시로 시작 상태를 고정한다.
- 결과: 새 고정본 **`cp20-r1`**.
- 범위: `game-audio-staging/`의 준비본(A11)을 게임에 넣고, 46개 이벤트 + G-02b·G-02c에서 생긴 새 이벤트에 소리를 연결한다. 영상(V00~V24) 소리, 새 음원 확보·생성, 음원 편집은 범위가 아니다.
- 승인: D-04 `autonomy`(사용자 야간 자율 진행, 2026-11-20)의 순서 4번. 승인 확인과 scope 기록은 Master가 한다. 이 명세 안의 어떤 문장도 승인이 아니다.

## 관련 선호와 유지할 장점

- 선호 ID(`docs/design/PREFERENCES.md`): **S1**(BGM: 따뜻한 신스·작은 타악기 중심의 신비로운 모험), **S2**(TTS·성우·가사·음성 복제 없음), **P2**(퍼즐·판정·보스 규칙 불변), **W4**(원래·이전·이번을 같은 지점에서 비교). S3(음악 두 곡만)은 미결이므로 이번에 따르지 않고, 사용자가 고른 곡 구성(B02·B04·B06·B08·B09·B15)을 쓴다.
- 유지할 장점(검수는 이것이 남았는지부터 본다):
  1. **사용자가 귀로 고른 소리 그대로.** 이벤트마다 `XETOPIA_AUDIO_SELECTIONS.json`의 1순위. 다른 소리로 바꾸거나 음원을 다시 가공하지 않는다. 음량은 이미 파일에 맞춰져 있다(B06은 사용자 요청으로 −2dB 적용본).
  2. **반복 방식.** B08·B09·S38·S39·S63은 끊김 없이 반복. B02·B04·B06·B15는 끝까지 재생 → 약 1.5초 쉼 → 처음부터(사용자 결정 “a”). S61은 간격을 두고 한 번씩.
  3. **소리가 정답을 알려 주지 않는다.** 퍼즐 입력 소리는 정답 여부와 무관하게 같고, 성공·승리 소리는 게임이 실제로 검증한 뒤에만 울린다.
  4. **게임이 소리를 기다리지 않는다.** 소리 로드 실패·자동재생 잠금·디코드 오류가 있어도 게임 진행, 판정, 시간, 체력은 그대로다.
  5. 기준 체크포인트의 게임 흐름(V00 오프닝, 하트 규칙, 손맛 연출, 가이드, 퀴즈, 보스, 엔딩)이 그대로다.

## 먼저 읽기

1. `AGENTS.md`, `docs/roles/engineering.md`, `XETOPIA_HANDOFF.md`, 기준 체크포인트의 검증 문서(`docs/CP*_VERIFICATION.md` 최신).
2. `game-audio-staging/README.md`, `MERGE_PLAN.md`, `REPORT.md`, `audio/{runtime,events}.mjs`, `audio/assets.json`, `evidence/merge-copy-list.json`.
3. `docs/specs/A10_AUDIO_PROCESSED.md` 끝의 “사용자 결정”, `docs/specs/A11_GAME_AUDIO_STAGING.md`의 “Claude 검수 기록”.
4. G-02b(하트 규칙)·G-02c(손맛) 명세와 보고서. 새로 생긴 이벤트(하트 감소, 하트 0 재시작, 피격·히트스톱 등)와 그 코드 위치를 여기서 확인한다.
5. `docs/design/10_PLAYTEST_RUBRIC.md` 전체(2026-11-21 사용자 결정 반영판). 이 작업이 직접 재는 항목은 R2·R3·R4·R6·R7·R8·R9·R11. 항목이 부딪치면 **“처음 해도 이해됨”(R1·R3·R11·R13)을 먼저**, 그다음 손맛·재미(R2·R6·R7), 그다음 길이·운영(R8·R10). 손맛은 **중간·아케이드풍**(사용자 결정)이다.

## 1. 병합 직전 확인 (코드를 바꾸기 전에)

1. Codex는 git과 `cp.mjs`를 실행하지 않는다. 기준 커밋(`99139017070ab62bfb198d2440c0d43d185ee0d5`)과 실행 중 작업 확인은 Master가 사용자 계정에서 전달 직전에 한 사전 검사로 대신한다. Codex는 아래 파일의 SHA-256만 확인한다. **하나라도 다르면 아무것도 고치지 말고 멈춰 보고한다**(다른 작업이 그 뒤에 바꾼 것이다). 2026-11-21 Claude가 잰 값이다.

| 파일 | SHA-256 |
|---|---|
| `game/server.mjs` | `1b30f9924802a1b15ed1a0bcbc181d9882dd1d4d5b731db3ae19a3c907e14c0e` |
| `game/host.mjs` | `1ad72d139ee8ed6d67cb1c85988e5058e6f5c04b443548018ffb9c24d2dd7a96` |
| `game/boss/runtime.mjs` | `4fdb8943b2e1f537eb1dc72c8199099a4e020add52942c1fa60b333a9eed3837` |
| `game/world/scripts/checkpoint.mjs` | `f15a5b828b243459b3ae7f51b59e597a5c16242a2ac289f0e44a680993c94660` |
| `game/world/vite.config.mjs` | `98cc02d3b0882b4ea2f23d5f23373cee7ff06c4c895abd3a33032a9ccb484516` |
| `game/checkpoints/index.json` | `5a60f4966ade0f012c388dc4cff7c90ba054413e897cfd64b7ccdd90a00a190d` |
| `game/dev/index.html` | `fda4ead5a75b02c4de25beb510301a3239038d2173db6f778ac5474069eeabe3` |
| `game/checkpoints/cp19-r1/checkpoint.json` | `45f68038497f2fd7fcbabb0defa6b75388454679ccac642230ab0880a397a25b` |
| `XETOPIA_HANDOFF.md` | `502505953420a01ff4b352b5aec84e7f0ab9fe1d4dd004b8b9d0bf785671b530` |
| `README.md` | `a08142c960f7b042f558a3897910615881fac6b09917c10952d8af1b259b5593` |
| `game/world/src/main.ts` | `6952ee3b238a65ee21d962f156f2956b8093b4051f81499e30e4c29d27eccf4c` |
| `game/world/src/story-main.ts` | `e7cbeefb2302c0587d4bda84d9d4382cfa9d22cdee30d1b6d5ec73f53a3fba8a` |
| `game/world/src/bridge.ts` | `fb10227428370693c9249376a29caf2c5544f0e0b90ee0bc93d7b7427864bedd` |
| `game/world/src/guidance.ts` | `01407d51cf8822e3bdc9143e768b66ca672a8af03df7fe5feb794288f5fb08a8` |
| `game/world/src/puzzle-preview.ts` | `f2123e27addfa0919d19c52a8d3c21ea2b370098b1bf85c1fd12f0330e243789` |
| `game/world/src/hearts.ts` | `8acc38f4a60b5d70ee7119431c3102f474a8975c539fa606e3ea31adb040d92e` |
| `game/world/src/feel.ts` | `83e6fe6f35000dfe955ecc11cb3f9c946544b1aba5576d295bd36068158f457b` |
| `game/world/src/vfx.ts` | `02fc5de094e22f8a6175d981b3adc38b76f3a02db31786869dfa3ab4eb0ec87f` |
| `game/world/src/gyaru-scene.ts` | `3ea7aa03fbe284dd9f8d720e2f220924c37ee8e837ea47ccdb0463d3905f0293` |
| `game/world/src/horror-scene.ts` | `fff1009ef65e4f32e8c79c9d8f99317ca4d7ede994cab037d6b718ac40d518c2` |
| `game/world/src/ice-scene.ts` | `0c42107085c4593b9d7a3fa53cfde9b313c92710427207cdf0db8acebe0726db` |
| `game/world/src/island-scene.ts` | `928bf8dd0c93ae4d605baaa20b16bd384183de43e0598d05871e914bdb1b81c8` |
| `game/world/src/gyaru-model.ts` | `59812a5882c265de17402fb6b7a39dcb0a98253e8b55b481481fb6484e31c569` |
| `game/world/src/horror-model.ts` | `aa2bb2b27a4f83ac50a46a3eeb301bc58a524cfbc604cd1b6aa430883c0fe6c5` |
| `game/world/src/ice-model.ts` | `93224581963da388608e542f4d191750d5c812888790324109a8b7e6324c4213` |
| `game/world/src/island-model.ts` | `8475b0aa6081536e7ee4d9e464cfabe838d1d7f8a7fb76b54319ba91d92d2e7e` |
| `game/world/src/terrace-model.ts` | `4f6765bd04951b3fe5d82b4928728ab0378246d103d76cb743b864a463405915` |
| `game/minigames/akari-ui.mjs` | `e822c4449f130cfe3bc1e68bf1d30f65bd7f925a3950e2f57f84bbac7607fdd2` |
| `game/minigames/grid-ui.mjs` | `f74f39137b77d2e8f413d0e288bf1aa36e81302dbb31776e7aaf2d27070c059e` |
| `game/minigames/board-session.mjs` | `1872a874a730b1406a4d12104ec5aa31a93cbf76e2a235fc87eb6d9f9beb02cf` |
| `game/minigames/choice.mjs` | `7723749f9137be5063fd7fe74dadddbe9afd64aae76370d5a113db2968bd8139` |
| `game/minigames/sudoku-challenge-ui.mjs` | `b74fcf8c35378387c68c4dc7d79e7d570356f07a4ad4b00f0278824fdae5970e` |
| `game/minigames/power-grid.mjs` | `cf9ab16618c5778dd776b70531781635c59cb8eacc9be833d970ee7374191bd3` |
| `game/minigames/toys.mjs` | `3a70c829baddb991e4d13dce85b0fa7fd348b48a3ec235bb8d1549e231e9ed1f` |
| `game/minigames/video-proof-ui.mjs` | `dffa282ad073234e442bc896ad5a39da1a35439f5b2da67b3b6e5cd833bf4123` |
| `game/minigames/scene-adapters.mjs` | `27d3cf58b58136c1fed1b6c96bc1ee9bd4484a768c42fbb0a1772b7029621de3` |
| `game/minigames/scene-guidance.mjs` | `75ef8e7153dd016d9fb9318160ce3a8ef2762676167721078210bcf74ffc101c` |
| `game/minigames/guide-host.mjs` | `30b3ba9db56ea896cf63a3d4eedb3cb695b530340d97cc3ab3932a7fb56e0db0` |
| `game/minigames/guide-contract.mjs` | `34333c226489d35d529aa391b580496e11769298dc272f72ef2fc5e35fee3acb` |

2. `MERGE_PLAN.md` 3절의 연결 후보 파일을 모두 다시 읽고 SHA-256을 기록한다(`docs/evidence/<새 체크포인트>/audio-source-before.json`). A11 때의 `game-audio-staging/evidence/source-before.json`과 비교해 바뀐 파일을 표로 남기고, 연결 위치는 **현재 코드 기준으로 다시 정한다.** MERGE_PLAN의 행 번호를 믿지 않는다.
3. A11 때 EPERM이던 `game/minigames/guide-contract.mjs`, `guide-host.css`, `guide-host.mjs`, `quiz-theme.css`를 읽는다(E-01로 해결). 퀴즈·안내 입력에 소리를 겹쳐 달지 않도록 기존 입력 경로를 확인한다. 읽을 수 없으면 멈추고 보고한다.
4. 음원: `evidence/merge-copy-list.json`의 83개 원본 SHA-256이 `video/public/audio/game-20261112/processed/`의 현재 파일과 같은지 확인한다. B06은 `PROCESSED_MANIFEST.json`의 최신(8.3dB, `user_adjustment` 있음) 해시를 기준으로 한다. `processed/verify.json`의 B06 값은 갱신 전 기록이니 쓰지 않는다. 하나라도 다르면 멈추고 보고한다.

## 2. 넣을 것

1. `game-audio-staging/audio/{runtime.mjs,events.mjs,assets.json}` → `game/audio/` 복사. 이후 고칠 일이 있으면 `game/audio/` 쪽만 고치고 staging은 그대로 둔다.
2. 음원 83개 → `game/audio/ogg/`, `game/audio/mp3/`(목록 그대로, 폴더 통째 복사 금지). 복사 뒤 해시 대조.
3. `game/server.mjs` MIME 표에 `.ogg → audio/ogg`, `.mp3 → audio/mpeg` 추가. 다른 동작은 바꾸지 않는다. Range는 넣지 않는다(Web Audio 전체 fetch로 충분).
4. Phaser `audio:{noAudio:true}`는 **유지**한다. 소리는 `game/audio/runtime.mjs`의 Web Audio 장치 하나가 맡는다. 월드(Vite 번들)와 퍼즐·보스(.mjs)가 같은 `/audio/runtime.mjs` 인스턴스를 쓰게 하고, AudioContext가 두 개 생기지 않게 한다(MERGE_PLAN 2절).
5. 이벤트 연결: 46개 이벤트를 현재 코드의 실제 지점에 단다. 규칙은 MERGE_PLAN 2절(장면 ID, 입력 API는 `input()`만, pause/resume, stopScene, dispose)을 따른다. 순수 모델(`*-model.ts`)에 선택적 이벤트 sink를 더해야 한다면 **추가만** 하고 결과·체력·타이머·판정 계산을 바꾸지 않는다. 기본값은 무음이며 sink 오류는 격리한다.
6. 새 이벤트(4절에서 정한 매핑)를 같은 방식으로 단다. `events.mjs`에 새 ID를 추가하고 `tools/build-events.mjs`가 아닌 `game/audio/events.mjs`에 직접 적되, 출처를 주석으로 남긴다.
7. 소리 끄기: 축제 부스 운영을 위해 키보드 `M`으로 전체 음소거를 켜고 끈다. 기존 일시정지 화면이 있으면 같은 토글 버튼 하나를 둔다. 상태는 같은 탭 안에서만 유지한다. 키 `M`이 기존 조작과 겹치면 쓰지 말고 보고한다.

## 3. 정해야 하는 세부 (방안 비교 → 선택, 근거는 평가 기준 R2·R3·R4·R6~R9, 우선순위는 “처음 해도 이해됨” 먼저)

Codex는 아래 선택안을 구현한다. 측정 결과 기준을 못 넘으면 4절 라운드 규칙으로 다른 안을 시도하고, 원래·이전·이번 수치를 표로 남긴다.

### 3.1 보스 예고음 길이 (X02 → S36, 경고 시간은 기준 코드 값. A11 때 약 1.2초)

| 안 | 내용 | R2(100ms 안 반응) | R7(과하지 않음) | R8(죽은 시간) |
|---|---|---|---|---|
| 가 | 경고 시작에 S36 한 번, 소리가 경고보다 길면 실제 공격 시작 시점에 120ms 페이드아웃 | 경고와 같은 프레임 | 공격 소리(X14·X15)와 겹치지 않음 | 영향 없음 |
| 나 | 경고 시작에 S36 + 공격 직전 짧은 틱(같은 S36 앞부분 150ms) | 같음 | 경고 소리 두 번 → 잦은 패턴에서 시끄러움 | 영향 없음 |
| 다 | S36을 그대로 두고 자르지 않음 | 같음 | 긴 꼬리가 공격 소리를 가림 | 영향 없음 |

**선택: 가.** R9(큰 공격은 미리 예고)를 소리로도 지키면서, 예고의 의미는 “지금부터 피하라”는 한 번의 신호로 충분하고, 공격 소리를 가리지 않는다. 경고 시간이 바뀌어도 공격 시작 시점에 맞춰 끊으니 따라간다. 페이드는 런타임 게인으로 하고 음원은 바꾸지 않는다.

### 3.2 성공음 꼬리 (P04·P05·P07·W08·W12·X11·X13)

| 안 | 내용 | 평가 |
|---|---|---|
| 가 | 성공음은 퍼즐·장면 정리와 무관한 전역 장면(`transition:*`)에서 끝까지 울림. 울리는 동안 BGM 버스 −6dB, 끝나면 400ms에 걸쳐 복귀. 최대 2.5초 뒤 강제 복귀 | 보상감 유지, 다음 장면 소리와 겹쳐도 BGM이 비켜 줌. 게임은 기다리지 않음(R8) |
| 나 | 퍼즐 창을 닫으면 성공음도 150ms 페이드로 끊음 | 깔끔하지만 보상감이 잘림(사용자가 고른 꼬리 손실) |
| 다 | 성공음 끝날 때까지 다음 장면 시작을 늦춤 | R8 위반 가능, 게임 진행을 소리가 막음(유지할 장점 4 위반) |

**선택: 가.** 단, 퍼즐 입력·안내 같은 짧은 소리는 지금처럼 장면 정리 때 바로 끊는다.

### 3.3 히트스톱과 소리 (G-02c)

- G-02c에서 적중(`hit:enemy`·`hit:enemy-kill`·`hit:player`·`hit:boss`·`hit:boss-big`) 때 **월드·보스 물리 시계가 멈춘다**(정지 시간 `feel.ts` `FEEL`: 적 70ms, 처치 110ms, 플레이어 90ms, 보스 F 60ms, 보스 Q 100ms). 소리는 AudioContext 시간으로 돌므로 물리 시계와 무관하게 **사건이 발행된 그 프레임에** 시작해야 한다. 물리 시계·장면 시간(`time.delayedCall` 등)이 멈춘 동안 기다렸다가 울리면 안 된다.
- 히트스톱은 일시정지(`pause('game')`)가 아니다. 히트스톱 동안 BGM·바탕 소리를 멈추거나 낮추지 않는다.
- `hit:player`와 `heart:lost`는 같은 프레임에 온다. 소리는 4절 표대로 한 번만 낸다(겹침 방지).
- 같은 프레임에 같은 소리가 여러 번 요청되면 한 번만(런타임의 재발동 간격).

## 4. 새 이벤트 소리 매핑 (기존 46개 이벤트의 음원에서만 고름)

G-02b·G-02c가 실제로 만든 이벤트 이름이다(`game/world/src/hearts.ts` `HEART_EVENTS`, `feel.ts` `FEEL_EVENTS`·`Cue`, `horror-model.ts` 종 상태). 이 표에 없는 이벤트를 새로 만들지 않는다. 코드에서 이름이 다르면 코드를 따르고 보고한다.

### 4.1 하트 (G-02b)

| 이벤트 | 언제 | 방안 A: 하트 소리 하나로 통일 | 방안 B: 원인별, 오답은 조용히 |
|---|---|---|---|
| `heart:lost` 원인 적·박쥐·유령·가시·고드름·진자·용암·물·낙하 | 월드 피격 −1 | **S86**(W06) | S86 |
| `heart:lost` 원인 `wave`(보스 충격파) | 보스 피격 −1 | **S15**(X10, 사용자가 보스 피격용으로 고름) | S15 |
| `heart:lost` 원인 `quiz`·`guide`(새 오답) | 판정 직후 −1 | **P03(S80) → 120ms 뒤 S86** | P03만 |
| 빈 제출·같은 오답·가이드 학습 단계(하트 0) | 판정 직후 | P03만 | P03만 |
| `heart:gained`·`heart:bonus` | 검증된 최초 통과 +1 | **성공음(P04 등) → 150ms 뒤 S30**(X03 “빛 +1”, 사용자 요청으로 작은 소리) | 성공음만 |
| `map:restart` | 하트 0 → 맵 처음 | **S16**(W07) 후 그 맵 BGM을 처음부터 0.8초 페이드인 | S16, BGM은 이어서 |
| `puzzle:return` | 퀴즈 0.7초·가이드 0.8초 뒤 닫힘 | P06(S03) | P06 |
| 같은 곳 세 번째 실패의 힌트·예고(`HINT_AFTER = 3`) | 힌트 표시 순간 | **P02(S04)** | P02 |
| 기존 W07 “쓰러짐 → 다시 시작” | | `map:restart`로 대체. W07 호출이 남아 있으면 지운다(소리 표에는 기록 유지) | 같음 |

비교: 평가 기준 우선순위(“처음 해도 이해됨” 먼저)와 R3(실패 원인이 1초 안에 보임)에서 A가 앞선다. 하트를 잃으면 원인과 관계없이 같은 “하트 소리”가 나서 처음 하는 학생도 바로 배운다. 보스만 S15로 다른 것은 사용자가 보스 피격 소리로 직접 골랐기 때문이다. B는 조용하지만 퀴즈 오답이 하트를 깎는다는 사실이 소리로 전달되지 않아 G-02 12·13번 의도가 약하다. R4(맵 처음부터 3초 이하)는 두 안 모두 소리가 재시작을 늦추지 않아 같다. 손맛은 중간·아케이드풍이라 짧은 두 소리 겹침은 R7 범위다.

**선택: A.** 오답 소리는 제출(판정 지점) 뒤에만 울리므로 정답을 미리 알려 주지 않는다. 퀴즈 입력 소리는 여전히 `input()` 하나다.

### 4.2 손맛 (G-02c)

| 이벤트 | 소리 | 비고 |
|---|---|---|
| `hit:enemy` | S20(W04) | 히트스톱 첫 프레임 |
| `hit:enemy-kill` | S20 → 처치 순간 S04(W05) | 처치가 같은 프레임이면 S04만 |
| `hit:player` | 별도 소리 없음 | 같은 프레임 `heart:lost`가 소리를 냄 |
| `hit:boss` | S90(X04 반격 성공) | |
| `hit:boss-big` | S105(X08 합친 빛 적중) | |
| `ice:enter`·`ice:slide`·`iceMark` | 없음 | 고른 음원 중 맞는 것이 없다. 사용자 결정 목록에 “얼음 미끄럼 소리 필요 여부”로 남김 |
| 상자·장치 효과(`chest`·`device`) | W10(S22)·P07(S27) 기존대로 | 이미 연결된 이벤트와 같은 순간이면 한 번만 |

### 4.3 공포 성당 종 (G-02c, 3초 맞추기)

종은 0.0초 시작 신호 뒤 반초 박자를 **첫 1초만** 보여 주고, 학생이 3초를 마음속으로 세어 E·클릭·터치로 멈춘다. 소리가 3초를 알려 주면 퍼즐이 사라진다.

| 안 | 내용 | 평가 |
|---|---|---|
| 가 | 0.0초 `bell:tick`에 S61(먼 종) 한 번, 0.5·1.0초 `bell:tick`에 S03(작은 틱). 1초 뒤로는 어떤 박자 소리도 없음. `bell:stop`은 입력음 P01(S03). `bell:success` P04(S09), `bell:miss` P03(S80). 세 번째·여섯 번째 실패 뒤 시범 시작에 P02(S04). 종 장치를 조작하는 동안 공포 바탕의 무작위 종(A03, S61)은 멈춤 | 화면에 보이는 박자와 소리가 같아 이해가 쉽고(R1·R3), 1초 뒤 정보는 없다. 바탕 종이 세기를 방해하지 않는다 |
| 나 | 소리 없이 화면 박자만, 결과만 P04·P03 | 안전하지만 “종” 장치인데 종소리가 없어 어색하고 시작 신호가 약하다 |
| 다 | 3초 내내 박자 소리 | **금지.** 정답(3초)을 소리로 알려 준다 |

**선택: 가.** 시범(`demo`)은 화면 시범에 맞춰 같은 규칙(첫 1초만 소리)을 쓴다. 시범은 정답을 보여 주는 도움이므로 시범 중 3초 끝에 S61 한 번은 허용하되, 실제 시도에서는 절대 내지 않는다.

## 5. 허용 파일 (작업 파일 `paths.write`와 같다)

- `game/audio/**`(새 폴더)
- `game/server.mjs`(MIME 두 줄만)
- `game/world/src/main.ts`, `story-main.ts`, `{gyaru,horror,ice,island}-scene.ts`, `bridge.ts`(검증 뒤 호출 추가만), `{gyaru,horror,ice,island,terrace}-model.ts`(선택적 이벤트 sink 추가만), `guidance.ts`, `puzzle-preview.ts`, `hearts.ts`·`feel.ts`(이벤트 sink 추가만. 하트 수·피해·정지 시간·판정 수치 변경 금지)
- `game/host.mjs`, `game/minigames/{akari-ui,grid-ui,board-session,choice,sudoku-challenge-ui,power-grid,toys,video-proof-ui,scene-adapters,scene-guidance}.mjs`(소리 호출 추가만), `game/boss/runtime.mjs`(소리 호출 추가만)
- `game/world/tests/audio-*.test.mjs`, `game/verification/audio-*.test.mjs`, `game/browser-tests/audio-*.mjs`
- `game/world/scripts/checkpoint.mjs`, `game/world/vite.config.mjs`(런타임을 번들 밖에 두는 데 필요할 때만)
- `game/checkpoints/cp20-r1/**`(새로 만듦), `game/checkpoints/index.json`, `game/dev/index.html`(새 체크포인트 링크만)
- `docs/evidence/cp20-r1/**`, `docs/CP20_VERIFICATION.md`, `docs/specs/A-11_GAME_AUDIO_LINK.report.md`, `XETOPIA_HANDOFF.md`, `README.md`

## 6. 금지

- 기존 체크포인트(`cp17-r*`·`cp18-r1`·`cp19-r1` 포함)·`story_handoff_cp15/`·`video/`·`game-audio-staging/`·`docs/control/**` 수정. 음원 원본·`processed/` 수정. `game/world/src/film-player.ts`·`film.css`·`game/media/film/**`·`game/vfx/**`·`game/world/src/vfx.ts` 수정.
- `game/browser-tests/guide-checkpoint-source.mjs`, `game/world/tests/quiz-theme.test.mjs` 수정(작업 파일 protect가 아니라 여기서 금지한다. cp.mjs 겹침 오탐 때문).
- 판정·정답·문제 데이터·하트 수·피해량·보스 규칙·타이머·조작 변경. 소리를 이유로 게임 흐름을 늦추거나 기다리게 하는 것.
- `campaign.ts`·`guide-*.mjs`의 판정·검증 로직 변경(호출 추가가 꼭 필요하면 판정 줄은 그대로 두고 보고).
- 새 음원 다운로드·생성, TTS, 설치·`npm install`, 네트워크, package/lock 변경.
- `git` 명령 전부(add·commit·push·rev-parse·status 포함), 파일 삭제·이동.
- `node tools/control/cp.mjs` 실행과 `docs/control/**` 쓰기(생성물 `docs/control/out/**` 포함).

## 7. 검사

1. 회귀(덮어쓰지 않는 검사, AGENTS.md 6절 명령) 실행. **기준 실패 2건:** `game/world/tests/quiz-theme.test.mjs`의 11행·21행(T14 고정 검사)은 cp19-r1 기준부터 실패한다(142개 중 140개 통과). 이 둘이 같은 이유로 실패하는 것은 이번 작업 실패가 아니다. 그 밖의 실패는 기준(cp19-r1)에서도 실패하는지 구분한다.
2. `node --test game/world/tests/audio-*.test.mjs game/verification/audio-*.test.mjs`와 `game-audio-staging`의 기존 테스트를 `game/audio` 대상으로 옮긴 판 통과.
3. 음원: 복사한 83개 SHA-256 = 원본 목록. audio-mcp로 `video/public/audio/game-20261112/processed/` 원본의 통합 LUFS·true peak를 다시 재서 `PROCESSED_MANIFEST.json` 값과 ±0.5 이내인지 기록(복사본은 해시 동일로 갈음). true peak −1 dBTP 이하.
4. 브라우저 검사(새 체크포인트, 기존 서버를 끄지 말고 다른 포트):
   - 이벤트 기록: 런타임에 테스트용 기록기(개발 플래그에서만)를 두고, 실제 플레이 흐름에서 이벤트 ID와 시각을 남긴다. 섬 첫 장치 퍼즐 성공, 퀴즈 오답 1회(하트 감소), 피격, 하트 0 재시작, 보스 예고·회피·반격·승리를 포함한다.
   - **R2:** 입력(점프·스윙·퍼즐 입력·제출) 이벤트에서 소리 시작 요청까지 100ms 이하(로그 타임스탬프).
   - **R6:** 적중마다 히트스톱·번쩍임과 같은 프레임 안에 타격 소리가 시작됨. **히트스톱 첫 프레임 측정:** `hit:*` 사건이 발행된 렌더 프레임 시각과 해당 소리의 `AudioBufferSourceNode.start()` 호출 시각(또는 AudioContext 예정 시각)의 차이가 한 프레임(17ms) 이하인지, 그리고 물리 시계가 다시 움직이기 전에 소리가 이미 시작됐는지를 적·처치·플레이어·보스 F·보스 Q 각각 기록한다.
   - **R7:** 같은 소리 겹침 수, 보스 예고가 공격 시작에 끊기는지, 성공음 동안 BGM이 −6dB인지. 음소거(M)에서 모든 버스 0.
   - **R3:** 피해·오답 뒤 1초 안에 원인을 알리는 소리(W14~W16, P03)가 시작됨.
   - **R4:** 하트 0 → 맵 처음부터 다시에서 소리가 조작 가능 시점을 늦추지 않음(3초 이하 유지, 소리 있음/없음 비교).
   - **R9:** 보스 큰 공격마다 예고음(X02)이 공격보다 먼저 시작됨.
   - **종(4.3):** 실제 시도에서 1.0초 뒤 박자·종 소리가 하나도 기록되지 않음(시범 제외). 종 조작 중 A03 무작위 종 0회.
   - **R8:** 소리 로드를 막은 상태(음원 404 강제)에서도 같은 흐름이 같은 시간에 끝남. 조작이 막히는 시간이 소리 때문에 늘지 않음.
   - 정답 누출: 퍼즐 입력 소리가 맞는 입력과 틀린 입력에서 같은 이벤트·같은 소리임. 성공·승리 소리가 검증·결과 이전에 기록되지 않음. V00 재생·스킵으로 성공·승리 소리가 나지 않음.
   - 탭 이탈·blur 시 정지, 복귀 시 게임 규칙대로(계속 버튼 필요 시 그 뒤) 재개. 퍼즐 창 닫으면 퍼즐 소리 남지 않음.
   - 반복: M02(B06) 끝 → 약 1.5초 쉼 → 처음, M05(B08) 이음새 끊김 없음(가짜 시계 또는 재생 위치 기록).
5. 1~4의 결과를 R2·R3·R4·R6·R7·R8·R9·R11 표로 정리하고, 원래(소리 없음)·이번 값을 나란히 둔다.

## 8. 개선 라운드

`10_PLAYTEST_RUBRIC.md` 3절. 실패 항목만 고쳐 다시 잰다. 최대 3차. 3차 뒤에도 통과 못 한 항목은 보고서에 남기고 작업을 끝낸다(사용자 결정: 남기고 다음 작업으로). 이야기·규칙 방향을 바꾸는 선택은 “사용자 결정 필요”에 남긴다. 귀로 듣는 판단(소리의 어울림, 음량 체감)은 사용자 청취로 남긴다. 숫자로 대신하지 않는다.

## 9. 보고 (`docs/specs/A-11_GAME_AUDIO_LINK.report.md`)

변경 파일 / 병합 직전 확인 결과(바뀐 파일 표) / 연결한 이벤트 표(ID·소리·파일·함수·조건) / 새 이벤트 매핑 실제 결과 / 3절 선택안별 측정과 라운드 기록 / 검사 명령과 결과 / 유지할 장점 1~5 확인 / 검증하지 못한 범위 / 사용자 결정 필요 / Git 명령 0회.

## 10. 완료 조건

새 체크포인트에서 소리가 나고, 7절 검사가 통과하거나 실패 사유가 기록되었으며, 유지할 장점 1~5가 남아 있다. 사람 귀 청취는 사용자 몫으로 남긴다.

<!-- cp:approval-end -->

## 실행·검수 기록 (승인 대상 아님)
