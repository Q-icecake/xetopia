# G-02c 손맛: 타격감(10)·얼음 감속(6)·공포 3초 장치(8) (cp19-r1)

- 역할: engineering (Codex). 명세·검수: design Claude(미니게임 세션). 실행 전달: Master.
- 저장소: 메인. 기준: 커밋 `99139017070ab62bfb198d2440c0d43d185ee0d5` + 최신 실행본 `cp18-r1`(G-02b-r1 검수 pass-notes). `cp17-r1`·`cp17-r2`·`cp18-r1`은 고정본으로 그대로 둔다. 결과는 새 고정본 **`cp19-r1`**.
- **시작 해시(커밋되지 않은 I-01·G-02b 결과와 이번에 고칠 파일).** 작업을 시작하기 전에 아래 파일의 SHA-256(파일 그대로의 바이트)을 계산한다. **하나라도 다르면 아무것도 고치지 말고 멈춰서 보고한다.** G-02b가 만든 하트·이벤트 파일은 `game/world/src/hearts.ts`다(이벤트 이름 5개가 여기 있다).

| 파일 | SHA-256 |
|---|---|
| `game/world/src/hearts.ts` | `44e40a451c2ffc30cc3723223ec0edd1ec3c9ddcb3060e41b1d4c819ed9ba404` |
| `game/world/src/story-main.ts` | `76bf732fe608017340d76307de7b36b830a7c7a6fa0af94f4b3fb4618555782b` |
| `game/world/src/campaign.ts` | `e484796e743c3ea3a14f3673e58f54c81ddf1f2de3f4f35cba68519947788a89` |
| `game/world/src/bridge.ts` | `fb10227428370693c9249376a29caf2c5544f0e0b90ee0bc93d7b7427864bedd` |
| `game/world/src/guidance.ts` | `01407d51cf8822e3bdc9143e768b66ca672a8af03df7fe5feb794288f5fb08a8` |
| `game/world/src/gyaru-model.ts` | `ecffa294512c13978155d72a6d522e634eea9390df35053cefb5e52d2379117d` |
| `game/world/src/terrace-model.ts` | `8ef215afb6bd8705e9a286f5f75db913b4a56a4fcfdca4d3572293415bb35cb1` |
| `game/world/src/horror-model.ts` | `877b7d9d637051e028c72588ddc38dd56fd7d6851497b455d9f9067a25d612f7` |
| `game/world/src/art.ts` | `1467f137c974d67f0a892aab8d0048533eebabe13dde50358bba64465eef5de7` |
| `game/world/src/gyaru-scene.ts` | `18d809d75ea3cfbb3c791efd091d597a93d86fa23e934a443c2786e7017f4ddb` |
| `game/world/src/island-scene.ts` | `6e6a4bdd3e2e4e92fc3b663e2254de6c32ebafd4880133c236a9eee6a7e759e0` |
| `game/world/src/ice-scene.ts` | `099eea2bad0845b1d0ab2fdda32297a9d9e813f9cc7f2e20412a0a079be78fbd` |
| `game/world/src/horror-scene.ts` | `ffdeb73dec7cfed35fe734e1870640049a469c0d94397f154926f80b2aceea75` |
| `game/world/src/story.css` | `1ff5878f239eccfd951d362b53752071f061cd0dbf8a2a253a63c8a6368ccd24` |
| `game/world/src/style.css` | `81e268b7161bbf33adce7c298aca7bdf60aa1d564709e4e9401a6f291d709117` |
| `game/world/index.html` | `2ecc6342b21e74056fcb4ad134fdeae6998775bcdee6e3c50dcdab15fb5a5f65` |
| `game/server.mjs` | `51657f27fc19fab9a57726c39d698a8f952560dfbfcab5108a83bfb92f78e100` |
| `game/world/src/film-player.ts` | `548bd74e48b88e85704f30886e6c4f060a153499224a011eaa2211518dec3bcf` |
| `game/world/src/film.css` | `16b17ef1f7231a4d91850eca8ac65bc523e31209d6da348cb5fac85cc676bcb8` |
| `game/boss/model.mjs` | `905e7e08ce5ea7c443abfbcbbf862fa729df8d7000187de84cb27bab9a3db9f0` |
| `game/boss/runtime.mjs` | `d408c4aa981a632f80e27a5419f6eba2566b96d5cb36156025db2653f97a7369` |
| `game/boss/renderer.mjs` | `09616ccee8a03506dc22c55fc22379e4109139ada5dc0345c95bd6057cc695db` |
| `game/boss/style.css` | `87eb789b0bdd52e701bb7c43bbc9c4c79f1e3b35542911d86b1a11da19ee8b7c` |
| `game/minigames/choice.mjs` | `7723749f9137be5063fd7fe74dadddbe9afd64aae76370d5a113db2968bd8139` |
| `game/minigames/guide-host.mjs` | `30b3ba9db56ea896cf63a3d4eedb3cb695b530340d97cc3ab3932a7fb56e0db0` |
| `game/minigames/guide-host.css` | `48145afcc3b36a8c0267d6235e261c4c9ac9d846ee40b3e5f332c060f068c6e4` |
| `game/minigames/guide-contract.mjs` | `34333c226489d35d529aa391b580496e11769298dc272f72ef2fc5e35fee3acb` |
| `game/world/tests/gyaru-path.test.mjs` | `7893797011d7c09e0522582440933d9ecad08cae1aabfbf77688b0a13623843e` |
| `game/world/tests/island.test.mjs` | `27ac40574084bd3ba94223516e0a2e47b74b0e178ce06a75b61ca78c7ab9c2d6` |
| `game/world/tests/ice.test.mjs` | `589f5b7e2f57ee76152e11b7ae5efb9fbff6cace7325d8ae90a02651378e975b` |
| `game/world/tests/horror.test.mjs` | `cbfb23826f4223095d5c88056ee815eb0bad767fe8755485dd967ea9e7324a3b` |
| `game/world/tests/boss.test.mjs` | `e8e9702563b5df729c7e8a004f543f17d65fd47afcb2ebb907586b4bc8692766` |
| `game/world/tests/hearts-world.test.mjs` | `bd6dde47d17d859f538c044848add3025b9e9978aec7fc2096529bb4c1b9895c` |
| `game/world/tests/hearts-guides.test.mjs` | `de787e6e2e7392e34565554665c2e7a3682fd0ed9507508d0f94387ab7aa4ce9` |
| `game/checkpoints/index.json` | `2ed9fa8edb8ece78d934ac5e7ee119c920a1a770e9bbd9d0ee384e8799822c47` |
| `game/dev/index.html` | `002366f654b0ca4386cb55314efb4a03933314c8ad45ad7b4d67e743dfa2b44d` |
| `game/checkpoints/cp18-r1/checkpoint.json` | `174f08984d50eac6fc90b3d46df65f7bdb9887cb01eb57340542211b78dfdec0` |

- **기준에서 이미 실패하는 검사 2건.** `game/world/tests/quiz-theme.test.mjs`의 11행(옛 퀴즈 로직 텍스트 고정)과 21행(옛 섬·공포 테스트 바이트 고정)은 G-02b가 의도적으로 바꾼 `choice.mjs`·테스트 때문에 cp18-r1에서 이미 실패한다(회귀 128/130). 이 두 건은 "기준 실패"로 따로 표시하고 새 실패와 섞지 않는다. 이 테스트 파일은 읽기만 하고 고치지 않는다(사용자가 약화를 금지한 테스트, 처리는 사용자 결정). 이번 작업 뒤 실패가 이 두 건 말고 하나라도 늘면 새 실패다.
- 모델: `gpt-6.2-astra`(README §10 "게임 핵심 개발") / 강도 **`max`**. 사용자가 야간 작업에 max를 허용했다(Master 전달 원문 "밤에 max강도 할게"). 승인 범위 `costFlags`에 `max-effort`를 적는다.
- 먼저 읽기: `AGENTS.md`, `docs/roles/engineering.md`, `docs/specs/G-02_PLAYTEST_FEEDBACK_2026-11-14.md`, `docs/specs/G-02b_HEART_RULE.md`(하트·이벤트 이름), `docs/design/10_PLAYTEST_RUBRIC.md`, `docs/specs/T17_V00_GAME_LINK.md`(고정본 만드는 방식), `third_party/pixelfx-5294518/README.md`·`docs/AUTHORING.md`·`PROVENANCE.json`(효과 라이브러리).

## 관련 선호와 유지할 장점

- 선호 ID(`docs/design/PREFERENCES.md`): **M1**, **M2**, **M3**, **M6**, **M7**, **M8**, **P1**, **P2**, **W4**.
- 유지할 장점(검수는 이것이 남았는지부터 본다):
  1. G-02b 하트 규칙(수·회복·피해·맵 처음부터) 그대로
  2. 맞아도 플레이어 실제 위치는 그대로(x-motion 원칙), 그림만 밀림
  3. 얼음의 관성 수치(가속 600·반대 제동 900·무입력 감속 240)
  4. 공포 버튼에서 내려오면 0으로, 다리 열림 뒤 바람·퀴즈 순서
  5. V00 오프닝, 확정 가이드, 퀴즈·실전 판정 그대로
  6. 동작 줄이기 설정 존중
  7. 공포 장치 성공 범위 ±0.3초 고정, 3번째 실패 뒤 시범만(R5 사용자 결정)
  8. 효과 스타일은 한 게임 안에서 하나, 손그림 카툰과 어울리게(R14), 복사한 pixelfx 원본 불변

## 1. 왜 바꾸나

- 10: 주인공이든 적이든 맞았을 때 타격감이 없다.
- 6: 얼음 위에서는 느려지는 효과를 넣는다.
- 8: 공포맵 3초 타이머를 재미있게 한다. 앞 1초만 세는 것을 보여 주고 나머지는 숨긴 뒤, 3초 근처에서 맞춰야 성공한다.

- 효과 자료(사용자 2026-11-21, Master 전달): "이걸로도 게임 개선을 해줘. 스타일같은건 알아서 맞춰줘." — Sprite Fusion 픽셀 VFX 글 두 개와 `patch-gg/pixelfx`(MIT, 0.3.1, 커밋 5294518, 저장소 안 사본 `third_party/pixelfx-5294518/`).

## 2. 지금 상태 (코드에서 확인)

| 항목 | 지금 | 근거 |
|---|---|---|
| 플레이어 피격 | 분홍 테두리, 피해 숫자 0.5초, 약 0.23초 작은 기울기, 1초 무적(테두리만, 깜박임 없음). 위치는 그대로 | `art.ts` `player()`, `game/art/x-motion.mjs` |
| 적 피격 | 갸루 180ms·무인도/아이스 160ms 색 변화, 공포 적은 변화 없음. 밀림·정지·입자 없음 | 각 모델 `flash`, 장면 파일 |
| 보스 피격 | 회복 구간에서만 HP 감소, 일반 적중 번쩍임 없음. 처치 때만 입자 | `boss/model.mjs`, `renderer.mjs` |
| 얼음 | 아이스 1층 x=350~590. 최고 속도는 땅과 같은 180px/s, 관성만(가속 600, 반대 제동 900, 무입력 감속 240) | `terrace-model.ts` `slippery`, `ice.test.mjs` |
| 공포 버튼 | 2층 버튼(x≈650) 위에 3초 서 있으면 다리가 저절로 열림. `0.0 / 3초` 막대가 계속 보이고, 내려오면 0 | `horror-model.ts` `buttonMs`, `horror-scene.ts` |

## 3. 방안 비교

우선순위(루브릭 2절, 사용자 결정): 부딪치면 "처음 해도 이해됨"(R1·R3·R11·R13) → 손맛·재미(R2·R6·R7) → 길이·운영(R8·R10). 손맛은 **중간·아케이드풍**(사용자 결정). 반복 실패에는 짧은 힌트·예고만 주고 난이도는 낮추지 않는다(R5).

### 3.1 타격감 (R6 손맛, R7 과하지 않음, R9 공정성)

| 방안 | 내용 | R6 | R7 | R9 | 판단 |
|---|---|---|---|---|---|
| A. 번쩍임만 | 적·플레이어 흰/빨강 번쩍임 100ms | 채널 1개, 미달 | 통과 | 무적 표시 없음 | 버림 |
| **B. 세 채널 표준(중간·아케이드풍)** | 아래 표 | 채널 3개 | 흔들림을 큰 순간에만 | 무적 깜박임 | **선택** |
| C. 강하게 | 모든 적중에 흔들림, 히트스톱 150ms, 입자 20개 | 과함 | 목표·발판을 가림, 끊겨 보임(히트스톱 120ms 초과) | | 버림 |

방안 B의 값(시작값, 6절 범위 안에서 조절):

| 순간 | 히트스톱 | 번쩍임 | 밀림 | 입자 | 흔들림 |
|---|---|---|---|---|---|
| 적을 때림 | 70ms | 적 흰색 100ms | 적이 맞은 반대쪽으로 18px(순찰 범위 안에서만) | 작은 별 5개, 0.3초 | 없음 |
| 적을 쓰러뜨림 | 110ms | 흰색 120ms | 없음 | 별 8개 + 연기 한 번 | 없음 |
| 플레이어가 맞음 | 90ms | 빨강 120ms | **그림만** 맞은 반대쪽으로 8px 밀렸다 돌아옴(0.12초). 실제 위치는 바꾸지 않음 | 없음 | 남은 하트가 1 이하가 될 때만 4px·150ms |
| 무적 1초 | | 몸이 1초 동안 초당 10번 흐려졌다 돌아옴 | | | |
| 보스를 F로 때림 | 60ms | 보스 흰색 80ms | | 별 5개 | 없음 |
| 보스를 Q로 때림 | 100ms | 흰색 120ms | | 빛 조각 10개 | 6px·180ms |
| 보스에게 맞음 | 플레이어와 같음 | | | | 하트 1 이하 때만 |

- 플레이어의 실제 위치를 밀지 않는 이유: 4하트(G-02b)에서 밀려서 구덩이·용암에 떨어지면 한 번에 두 개를 잃는다(R9 공정성). `x-motion.mjs`의 "맞아도 실제 위치는 그대로" 원칙도 지킨다.
- 히트스톱은 월드(또는 보스) 시뮬레이션만 멈추고 그리기는 계속한다. 모든 타이머(고드름, 보스 패턴, 버튼 시간)가 같이 멈춰야 공정하다.
- 동작 줄이기 설정이면: 흔들림 0, 번쩍임 대신 테두리 색, 입자 2개, 무적 깜박임 대신 테두리.

### 3.2 얼음 감속 (R2 입력 반응, R9 공정성)

| 방안 | 최고 속도 | 얼음 구간(240px) 지나는 시간 | 판단 |
|---|---|---|---|
| A. 150px/s (−17%) | 150 | 약 1.6초 | 버림: 차이가 작아 "느려졌다"고 느끼기 어렵다 |
| **B. 120px/s (−33%) + 표시** | 120 | 약 2.0초 | **선택**: 바로 느껴지고 지루할 만큼 길지 않다 |
| C. 90px/s (−50%) | 90 | 약 2.7초 | 버림: 같은 구간을 다시 지날 때(맵 처음부터, G-02b) 답답하다 |

- 관성(가속 600, 반대 제동 900, 무입력 감속 240)은 그대로 둔다. 미끄러짐 + 느림이 함께 얼음다움을 만든다.
- 얼음에 올라서는 순간 발밑에 서리 한 번, 움직이는 동안 0.12초마다 작은 서리 입자, 멈출 때 미끄러진 자국. 동작 줄이기면 서리 한 번만.
- 점프의 높이는 그대로, 공중 가로 속도는 얼음에서 가진 속도를 이어 받는다(지금 동작 유지).
- 고드름이 있는 층과 얼음 층이 다른지, 느려진 속도로도 모든 구간을 지금처럼 피할 수 있는지 측정한다(R9).

### 3.3 공포 3초 장치 (사용자 아이디어를 장치로)

| 방안 | 조작 | 판단 |
|---|---|---|
| A. 버튼 위에서 E로 멈추기 | 버튼에 올라서면 세기 시작. 앞 1초는 막대·숫자가 보이고 그다음은 안개로 가려짐. 3초라고 생각할 때 E | 좋음. 다만 "속으로 세는" 기준이 숫자뿐이라 초보는 감을 잡기 어렵다 |
| B. 버튼에서 내려오기 | 3초쯤 버튼에서 걸어 나감 | 버림: 이동 가속·실수로 내려오는 것과 구분이 안 되고, 실패 원인이 안 보인다(R3) |
| **C. 성당 종 리듬 + E** | A와 같은데, 앞 1초 동안 버튼 위 작은 종이 **0.5초마다 한 번씩 흔들린다**(0.0·0.5·1.0초, 세 번). 그다음 종은 안개에 가려지고, 학생은 같은 리듬으로 속으로 세어 **여섯 번째 흔들림(3.0초)**이라고 생각할 때 E | **선택** |

고른 이유: 사용자가 말한 "앞 1초만 보여 주고 나머지는 숨긴다"를 그대로 지키면서, 숫자 대신 리듬으로 셀 수 있게 해 초보도 감을 잡는다. 공포맵 첫 퀴즈(성당 시계)와 소재가 이어진다.

- 성공 범위: 3.0±0.30초. E를 누르면 바로 안개가 걷히며 실제 종 위치와 시간이 0.8초 보인다.
  - 성공: `3.1초 — 딱 맞았어!`, 종이 크게 울리는 그림, 지금의 다리 열림으로 이어짐.
  - 실패: `2.4초 — 조금 일찍!` 또는 `3.6초 — 조금 늦게!`. 0.8초 뒤 버튼 위에 그대로 서 있으면 바로 다시 센다(R4 2초 이하).
- 하트는 깎지 않는다. 이 장치는 벌이 아니라 놀이다(R5).
- 같은 곳 3번 실패(R5 사용자 결정: 힌트·예고만, 난이도 그대로): 3번째 실패 뒤 한 번, 안개 없이 종이 **0.0~3.0초 여섯 번 흔들리는 시범**을 보여 준다(1.5배 빠르게 재생하지 않고 실제 속도, 약 3초. 그동안 이동은 막지 않고 E만 받지 않음). 시범 위 한 줄: `이 리듬으로 여섯 번째에 E!`. 그다음은 다시 앞 1초만 보이는 원래 규칙이고, 성공 범위 ±0.30초는 바뀌지 않는다. 6번째 실패 때 시범을 한 번 더.
- 시범은 "의도된 연출"로 R8(1.5초)에서 제외하되, 버튼에서 내려오면 바로 끝난다.
- 버튼 위에 있을 때 화면의 상호작용 버튼 글자는 `멈추기 (E)`. 마우스·터치로 그 버튼을 눌러도 된다.
- 버튼에서 내려오면 세기가 0으로 돌아간다(지금처럼).
- 동작 줄이기면 안개가 서서히가 아니라 바로 가려지고, 종은 흔들리는 대신 점이 켜진다.
- E가 근처 상자 열기와 겹치지 않는지 확인한다(버튼 위에서는 멈추기가 우선).

### 3.5 효과(VFX): pixelfx를 게임 그림에 맞춰 쓴다 (R6·R7·R14)

**지점과 후보 효과.** 3.1~3.3의 "입자·번쩍임" 자리는 직접 그리지 않고 pixelfx 효과를 쓴다. 지점마다 후보 2~3개를 실제 화면 위에서 비교해 하나를 고른다.

| 지점 | 후보 (`src/fx/…`) | 노리는 느낌 |
|---|---|---|
| 적을 때림 | `impacts/hit-spark`, `impacts/blunt-hit` | 짧고 또렷한 "탁" |
| 적을 쓰러뜨림 | `impacts/crit-hit`, `pickups/collect-burst` | 시원하게 터지고 사라짐 |
| 플레이어가 맞음 | `impacts/hit-flash`, `impacts/impact-frame` | 아팠다는 것이 1초 안에 보임(R3) |
| 보스 F / Q 적중 | `impacts/hit-spark` / `impacts/crit-hit`, `holy/smite` | Q는 빛이 합쳐져 크게 터짐 |
| 하트를 잃음 / 하트 0 (월드 HUD) | `ui/heart-lost`, `ui/health-bar-hit` / `transitions/iris`, `transitions/pixel-dissolve` | 하트가 깨져 날아감 / G-02b의 1.6초 흐름 안의 전환 |
| 하트 +1 | `pickups/heart-pickup`, `holy/heal` | 되찾았다 |
| 얼음 위 | `status/slowed`, `ice/freeze`, `ice/snowflake-burst`(올라설 때), 발밑 서리는 `ice/frost-nova`를 작게 | 발이 무거워졌다 |
| 공포 종 | `ui/countdown` 참고, `holy/halo`(성공), `status/stunned`·`ui/exclamation`(실패) | 리듬, 맞혔을 때 "딩" |
| 상자 열림·장치 해제 | `pickups/chest-open`, `pickups/loot-beam`, `pickups/key-glint`(열쇠 그림) | 보상이 터져 나옴 |
| 피해 숫자 | `ui/damage-number` | 지금의 `−1` 글자를 대신할지 비교 |

- 퀴즈 대화창과 가이드 막대(`game/minigames/**`)는 이번 범위가 아니다. 효과는 월드·HUD·보스 화면에만 쓴다.
- 효과는 그림 위에 얹는 장식이다. 판정·충돌·타이머에 쓰지 않고, 효과 재생이 실패해도 게임은 그대로 진행된다.

**스타일 맞추기 방안.** 게임 그림은 픽셀 아트가 아니라 **짙은 외곽선의 손그림 카툰 일러스트**다(논리 960×600, 버퍼 1920×1200, 맵마다 채도 높은 팔레트). 그래서 그대로 붙이지 않고 아래 셋을 같은 장면에서 비교한다.

| 방안 | 픽셀 크기 | 윤곽 | 색 |
|---|---|---|---|
| A. 굵은 픽셀 | 논리 2~3px 격자(버퍼 4~6px) | 원본 그대로 | 맵 팔레트 |
| B. 고운 픽셀 + 외곽선 | 논리 1px(버퍼 2px) | 바깥에 그 맵 외곽선 색 1px 테두리 | 맵 팔레트 |
| C. 팔레트만 바꾼 원본 | 원본 크기 | 원본 | 맵 팔레트 |

- 맵 팔레트 램프(어두움→밝음 5~7단)는 그 맵의 배경·아틀라스(`game/art/`, 읽기만)에서 뽑는다. 뽑은 값과 방법을 `docs/evidence/cp19-r1/vfx-style/palettes.json`에 남긴다.
- 고르는 방법(Sprite Fusion 글의 방식): 지점마다 A·B·C 초안을 **실제 게임 캡처 위에** 렌더해 나란히 놓은 시트와 짧은 영상(mp4 또는 webm, 로컬 파일)을 만든다. 갸루·아이스·공포 세 맵과 보스에서 각 1장 이상.
- 고르는 기준(R14 우선, 다음 R6·R7): ① 효과의 가장자리와 굵기가 캐릭터 외곽선과 어울림 ② 색이 그 맵 팔레트 안에 있음 ③ 박자가 3.1의 히트스톱·번쩍임 박자와 맞음 ④ 플레이어·적·발판·목표 줄을 가리지 않음 ⑤ 동작 줄이기에서 꺼질 것이 꺼짐. 항목별 점수(0~2)와 고른 이유를 `docs/evidence/cp19-r1/vfx-style/choice.md`에 적는다.
- design 예상은 B(외곽선이 카툰 그림과 이어짐)지만 확정이 아니다. 비교 결과로 고르고, 맵마다 다르게 고르지 않는다(한 게임 안에서 한 스타일).
- 고른 방안으로 효과를 다듬는다(6절 개선 라운드에 포함). 새 효과 파일이 필요하면 pixelfx `AUTHORING.md`의 규칙을 따라 `game/vfx/xetopia/`에 새로 만든다. 사본 원본은 고치지 않는다.

**시간 효과.** 히트스톱·정지·복귀의 박자는 pixelfx act(`src/core/act.js`)를 참고하되, 수치는 3.1 표와 루브릭 R6(60~120ms, 중간·아케이드풍)을 따른다. 동작 줄이기에서는 흔들림·번쩍임을 끄고, 효과는 짧은 정지 그림 한 장이나 작게 줄인 판으로 바꾼다(R7).

**가져오는 방식.**
- 필요한 `src/core` 파일과 고른 효과 파일만 `game/vfx/pixelfx/`로 복사한다(경로 구조 유지: `core/`, `fx/<분류>/`, 그 분류의 `_lib.js`). `LICENSE`, `NOTICE.md`, 그리고 새 `PROVENANCE.json`(원본 커밋 5294518, 복사한 파일 목록과 각 SHA-256, 바꾼 것 없음)을 함께 둔다.
- 복사한 파일은 바꾸지 않는다. 팔레트·크기·테두리는 게임 쪽 연결 파일(`game/world/src/vfx.ts`)에서 옵션과 그리기 방식으로 맞춘다.
- `font.js`를 쓰는 효과(예: `ui/damage-number`)는 그 폰트의 라이선스가 MIT 범위인지 `NOTICE.md`로 확인하고, 불명확하면 그 효과를 쓰지 않는다.
- 게임 `package.json`·lock은 바꾸지 않는다. 상대 경로 import로 Vite가 묶는다. 설치·네트워크 없음.
- 비교 시트는 `third_party/pixelfx-5294518/tools/render.mjs`를 실행해도 되지만 출력은 `docs/evidence/cp19-r1/vfx-style/` 아래로만 보낸다. 사본 폴더에 쓰지 않는다. 도구가 설치를 요구하면 쓰지 않고 브라우저 캡처로 만든다.

### 3.4 소리 자리 (A-11용)

소리는 넣지 않는다. G-02b의 이벤트 묶음에 다음 이름을 더한다: `hit:enemy`, `hit:enemy-kill`, `hit:player`, `hit:boss`, `hit:boss-big`, `ice:enter`, `ice:slide`, `bell:tick`(앞 1초의 세 번), `bell:stop`, `bell:success`, `bell:miss`.

## 4. 할 일

1. 새 파일 `game/world/src/feel.ts`: 히트스톱 시계(월드·보스 공통), 번쩍임·흔들림 요청, 동작 줄이기 판단, 3.4 이벤트. 값은 이 파일 한 곳에 상수로 둔다.
   - 효과(3.5): `game/vfx/pixelfx/`로 필요한 것만 복사(출처 파일 포함), 새 연결 파일 `game/world/src/vfx.ts`(팔레트 램프, 고른 스타일, 화면 좌표·깊이, 동작 줄이기, 효과 재생 실패 시 조용히 넘어감). 스타일 비교 시트·영상과 `choice.md`를 먼저 만들고 고른 뒤 붙인다. HUD 하트 효과는 `story-main.ts`·`index.html`·CSS의 작은 캔버스로.
2. 타격감: 세 월드 모델의 적 피격에 밀림(순찰 범위 안), 장면 파일(`gyaru-scene.ts`, `island-scene.ts`, `ice-scene.ts`, `horror-scene.ts`)과 `art.ts`에 번쩍임·효과(3.5)·그림 밀림·무적 깜박임, 상자 열림·장치 해제 효과, 공포 적에도 번쩍임. `story-main.ts`의 `tick`에 히트스톱. 보스(`boss/model.mjs` 피격 정보, `renderer.mjs` 표시, `runtime.mjs` 루프의 히트스톱).
3. 얼음: `terrace-model.ts`의 얼음 최고 속도 120, 표시는 `ice-scene.ts`.
4. 공포 장치: `horror-model.ts`의 버튼 상태(세기 시작·멈춤·결과·실패 횟수·도움 단계), `horror-scene.ts`의 종·안개·결과 줄, `story-main.ts`의 E 처리와 상호작용 버튼 글자.
5. 바뀐 동작을 고정하던 기존 테스트(`ice.test.mjs`의 속도, `horror.test.mjs`의 3초 서 있기, 적 위치를 보는 테스트)를 새 동작에 맞게 고치고, 고친 줄마다 이유를 보고서에 적는다. 판정·출구·열쇠 조건 검사는 약하게 만들지 않는다.

## 5. 고정본 cp19-r1

G-02b와 같은 방식(빌드 전 `dist` 해시 → 새 빈 폴더 `docs/evidence/cp19-r1/build/` → 기존 로더로 `game/checkpoints/cp19-r1/` → `dist` 불변·묶음 일치 확인). `index.json`은 추가만, `game/dev/index.html`은 목록만, `game/server.mjs`는 시작 안내 주소만.

## 6. 검사

1. **기존 회귀**: AGENTS.md의 덮어쓰지 않는 `node --test …`와 CP18 회귀 묶음, G-02b 하트 검사 포함. 기대값은 cp18-r1과 같은 128/130에서 실패 2건이 위의 기준 실패와 같은 것(테스트 이름·줄)이다. 덮어쓰는 명령의 출력은 `docs/evidence/cp19-r1/` 아래로.
2. **빌드**: TypeScript noEmit, Vite 빌드, 묶음 = 빌드.
3. **새 단위 검사** `game/world/tests/feel-*.test.mjs`:
   - 히트스톱 동안 월드 시간·고드름·보스 패턴·버튼 세기가 멈추고, 끝나면 이어진다.
   - 적 밀림이 순찰 범위를 넘지 않고 벽·구덩이로 가지 않는다. 플레이어의 실제 위치는 피격 때 바뀌지 않는다.
   - 얼음 최고 속도 120, 관성 수치 그대로, 얼음 밖은 180.
   - 공포 장치: 2.7~3.3초 E 성공, 그 밖 실패, 실패 뒤 다시 세기, 3·6번째 실패 뒤 시범 한 번, 실패 횟수와 무관하게 성공 범위 그대로, 내려오면 0, 하트 변화 없음, 다리 열림 뒤 상태 유지, 스냅숏.
4. **새 브라우저 검사** `game/browser-tests/feel-*.mjs`, 실제 `cp19-r1` 주소. 빌드에 우회 장치를 넣지 않는다.
   - 적·보스 적중과 피격을 **프레임 단위로 캡처**(히트스톱 시작~끝, 번쩍임, 입자, 그림 밀림) — 적중마다 2~3개 채널이 겹치는지(R6).
   - 동작 줄이기 켬/끔 각각 같은 장면(R7).
   - 얼음 위·밖 같은 입력 1초의 이동 거리.
   - 공포 장치 성공·이른 실패·늦은 실패 화면.
   - 1280×800, 960×600, 390×844, 320×568에서 입자·결과 줄이 HUD·목표 줄을 가리지 않음.
   - 캠페인 한 판 통과(오답 없음), 콘솔 오류 0, 외부 요청 0.
5. **루브릭 측정**(`docs/evidence/cp19-r1/rubric.json`과 보고서 표):
   - R2: F 스윙, 얼음 위 A/D, 버튼 위 E 각각 입력 → 첫 화면 변화(100ms 이하).
   - R6: 적중 종류별 겹친 채널 수와 히트스톱 길이(60~120ms).
   - R7: 효과가 플레이어·적·발판·목표 줄을 가린 프레임 수, 동작 줄이기에서 흔들림·번쩍임 0.
   - R9: 무적 깜박임이 보이는 시간, 느려진 얼음 속도에서 모든 위험 구간 통과 가능(봇).
   - R14: 3.5의 A·B·C 비교 시트·영상, 항목별 점수와 고른 이유. 고른 스타일이 세 맵·보스의 실제 화면에서 같은 규칙(픽셀 크기·테두리·팔레트)으로 쓰였는지 캡처로 확인.
   - 성능: 효과가 가장 많이 겹치는 순간(보스 Q 적중 + 하트 잃음)의 프레임 시간, 1280×800에서 60fps 기준 떨어진 프레임 수.
   - R3·R13: 공포 장치 결과 줄과 시범 문장이 한 줄이고, 실패 원인(이르다/늦다)이 1초 안에 보이는지.
   - R10·R12: G-02b의 서툰 입력 시나리오를 그대로 다시 돌려, 손맛 변경(히트스톱·얼음 감속·공포 장치) 뒤 한 판 시간(목표 15~20분)과 도움 없이 완주 비율(목표 80% 이상)이 cp18-r1보다 나빠지지 않았는지. 공포 장치는 봇이 2.5~3.5초 사이 무작위로 E를 누르는 서툰 입력으로 잰다.
6. **개선 라운드**: 측정에서 통과하지 못한 항목만 아래 범위 안에서 고쳐 다시 측정한다. 최대 3차, 차수마다 값과 결과를 보고서에 적는다.
   - 조절 가능: 히트스톱 50~120ms, 번쩍임 60~150ms, 입자 3~10개, 효과 크기·밀도·길이(고른 스타일 안에서), 팔레트 단계 선택, 적 밀림 10~30px, 그림 밀림 4~12px, 흔들림 3~8px·100~220ms, 얼음 속도 110~140, 성공 범위 ±0.25~0.40초(실패 횟수와 무관한 고정값으로만), 안개 전환 0~0.4초, 결과 줄 0.6~1.2초.
   - 우선순위: 부딪치면 R3·R13(이해됨)을 먼저 지키고, 그다음 R2·R6·R7, 그다음 R8·R10·R12.
   - 조절 불가: 고른 VFX 스타일 방안(라운드 안에서 다시 바꾸지 않음), 복사한 pixelfx 파일 내용, 채널 구성, 플레이어 실제 위치를 밀지 않음, 앞 1초만 보임, 하트를 깎지 않음, 3번째 실패 시범 규칙, 성공 범위가 실패 횟수로 넓어지지 않음.
   - 3차 뒤에도 통과하지 못한 항목은 바꾸지 않은 채 보고서에 "남은 문제"로 원인·측정값·제안을 적고 작업을 끝낸다(사용자 결정: 남기고 다음 작업).
7. **비교 자료**(W4) `docs/evidence/cp19-r1/compare/index.html`, 파일로 열림(3.5 스타일 비교 시트·영상과 `choice.md`로 가는 링크 포함):
   - "이번에 바꾼 것": 항목마다 ① 어디 ② 무엇을 ③ 어떤 느낌을 노렸나(3절 기준).
   - 같은 지점의 cp18-r1(이전)과 cp19-r1(이번)을 나란히: 적 때림(프레임 띠), 적 쓰러뜨림, 플레이어 피격, 보스 F·Q 적중, 얼음 위 이동, 공포 버튼(세는 중·안개·성공·실패). 움직임은 짧은 프레임 띠 또는 webm(로컬 파일).
   - 아래에 루브릭 측정표.
8. **보존**: 금지 목록 해시 전후 비교 `docs/evidence/cp19-r1/preservation.json`.

## 7. 허용 파일 (작업 파일 `paths.write`와 같다)

- 새 파일: `game/world/src/feel.ts`, `game/world/src/vfx.ts`, `game/vfx/**`(pixelfx 복사본·출처 파일, 필요하면 `game/vfx/xetopia/` 새 효과), `game/world/tests/feel-*.test.mjs`, `game/browser-tests/feel-*.mjs`, `game/checkpoints/cp19-r1/**`, `docs/evidence/cp19-r1/**`, `docs/CP19_VERIFICATION.md`, `docs/specs/G-02c_GAME_FEEL.report.md`.
- 고칠 수 있는 파일:
  - 월드: `game/world/src/{gyaru-model,terrace-model,horror-model,story-main,art,gyaru-scene,island-scene,ice-scene,horror-scene,hearts}.ts`, `game/world/src/{story,style}.css`, `game/world/index.html`(HUD 효과 캔버스 자리만)
  - 보스: `game/boss/{model.mjs,runtime.mjs,renderer.mjs,style.css}`
  - 테스트: `game/world/tests/{gyaru-path,island,ice,horror,boss,hearts-*}.test.mjs`
  - 목록·주소: `game/checkpoints/index.json`(추가만), `game/dev/index.html`(목록만), `game/server.mjs`(시작 안내 주소만)
- 그 밖의 파일은 바꾸지 않는다.

## 8. 금지

- `game/art/**`(그림 원본과 `x-motion.mjs`. 그림 밀림은 `art.ts`·`feel.ts`에서 한다. 팔레트를 뽑을 때 읽기만), `third_party/**`(pixelfx 사본은 읽기·도구 실행만, 쓰기 금지), `game/package.json`·lock, `game/minigames/**`(퀴즈·가이드 전부), `game/data/**`, `game/logic/**`.
- 영상: `game/world/src/film-player.ts`, `film.css`, `game/media/**`, `video/**`. 소리: `game-audio-staging/**`.
- 기존 고정본 `game/checkpoints/cp0*`·`cp1*`(cp17-r1·cp17-r2·cp18-r1 포함, cp19-r1만 예외), `game/world/tests/quiz-theme.test.mjs`(기준 실패 2건, 읽기만), `game/world/dist/**`, `game/browser-tests/guide-checkpoint-source.mjs`(실행만).
- `story_handoff_cp15/**`, `docs/control/**`, `AGENTS.md`, `CLAUDE.md`, `docs/roles/**`, `docs/design/**`.
- 하트 규칙(G-02b의 수·회복·피해·맵 처음부터), 맵 지형·좌표·적 수·보스 HP·패턴·반격 구간, 열쇠·출구 조건.
- 설치, 네트워크, 외부 업로드, Git 쓰기, 파일 삭제·이동, 기존 서버 종료.

## 9. 보고 (`docs/specs/G-02c_GAME_FEEL.report.md`)

첫 줄에 작업 ID와 실제 기록명. 바뀐 파일·새 파일과 SHA, 명령과 통과·실패 수, 고친 기존 테스트와 이유, 루브릭 측정표와 개선 라운드 기록, 비교 페이지 경로, 실행 주소, 확인하지 못한 것, `TODO(design)`을 나눠 적는다.

## 10. 완료 조건

- 1~4·7·8 검사가 모두 통과한다. 루브릭(5)은 3차 개선 뒤 남은 항목을 보고서에 남기면 된다.
- cp19-r1에서 때리고 맞을 때마다 멈칫·번쩍·튐이 보이고, 얼음 위에서 확실히 느려지며, 공포 버튼은 앞 1초의 종 리듬을 보고 3초에 E로 맞히는 장치로 바뀐다.
- 다음 단계(소리, 보스 변경, 열쇠 연출, 공포 퀴즈 화면)는 시작하지 않는다.

<!-- cp:approval-end -->

## 작성 기록 (승인 대상 아님)

- 2026-11-21 design(미니게임 세션). Master 요청과 사용자 야간 위임(D-04 `autonomy`)에 따라 수치를 방안 비교로 정했다. G-02b 결과(cp18-r1)가 나오기 전 초안이므로, 기준 해시와 G-02b가 실제로 만든 파일 이름(`hearts.ts` 등)은 실행 전에 다시 확인한다.
- 근거: 루브릭 1절의 Juice 자료(히트스톱 60~120ms, 맞힌 공격은 흔들림을 크게, 흔들림은 감쇠)와 R6·R7·R9.
- 2026-11-21 개정(design): 사용자가 루브릭을 다듬음(Master 전달) — 중간·아케이드풍 손맛, 같은 곳 3회 실패 뒤 힌트(난이도 유지), 우선순위 "처음 해도 이해됨", 15~20분, R12 80% 완주, R13 한 줄, 3차 뒤 남기고 다음 작업. 공포 장치의 "성공 범위 넓히기·안개 옅게" 도움을 빼고 3번째 실패 뒤 시범으로 바꿨다. 강도 high → max(사용자 야간 허용, Master 전달).
- 2026-11-21 개정(design): 사용자 지시 "이걸로도 게임 개선을 해줘. 스타일같은건 알아서 맞춰줘."(Master 전달)에 따라 3.5 VFX를 넣었다. pixelfx(MIT, 커밋 5294518)에서 필요한 것만 game/vfx/pixelfx로 복사, 스타일 A 굵은 픽셀·B 고운 픽셀+외곽선·C 팔레트만을 실제 캡처 위에서 비교해 R14로 고름. 퀴즈·가이드 화면은 범위 밖.
- 2026-11-21 개정(design, Master 요청): 기준을 9913901 + cp18-r1로 바꾸고 시작 해시 37개를 고정했다(G-02b 보고서의 최종 해시와 모두 일치 확인, cp18-r1/checkpoint.json = 보고서의 매니페스트 해시). quiz-theme 기준 실패 2건을 명시. guide-checkpoint-source.mjs는 cp.mjs 겹침 오탐 때문에 protect가 아니라 명세 금지 목록에만 둔다.
