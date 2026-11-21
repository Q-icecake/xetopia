# A-11 · A-11-r2

## 완료 내용

**cp20-r1에서 실제 플레이와 Web Audio 재생을 연결했다.** 월드·퍼즐·보스는 같은 `/audio/runtime.mjs` 인스턴스를 사용한다. Phaser의 `audio.noAudio`는 그대로다. 원본 1순위 46개 슬롯, 하트·히트스톱·종 이벤트, 같은 탭의 M 키와 일시정지 버튼을 연결했다. 사용자 조작이 처음 들어오면 장치를 열며 판정과 맵 진행은 소리 로드를 기다리지 않는다. [실행·검증 안내](../CP20_VERIFICATION.md)

## 변경 파일

| 범위 | 파일과 변경 내용 |
|---|---|
| 런타임·자산 | `game/audio/{runtime,events,link,guide-feedback,course-feedback}.mjs`, `assets.json`, `ogg/` 40개, `mp3/` 40개 |
| 월드 | `game/world/src/{main,story-main,bridge,guidance,puzzle-preview,hearts,gyaru-model,terrace-model,horror-model}.ts`. 선택적 관찰자와 기존 판정 직후 소리 호출 |
| 퍼즐·보스·서버 | `game/host.mjs`, `game/minigames/{choice,akari-ui,grid-ui,sudoku-challenge-ui}.mjs`, `game/boss/runtime.mjs`, `game/server.mjs`의 OGG·MP3 MIME 두 줄 |
| 검사 | `game/world/tests/{audio-runtime,audio-game}.test.mjs`, `game/verification/audio-assets.test.mjs`, `game/browser-tests/audio-{campaign,observe,availability,opening,bell,guides,locked}.mjs` |
| 고정본·운영 | `game/checkpoints/cp20-r1/**`, `game/checkpoints/index.json`, `game/dev/index.html`, `README.md`, `XETOPIA_HANDOFF.md`, `docs/CP20_VERIFICATION.md`, 이 보고서와 `docs/evidence/cp20-r1/**` |

이전 실행의 지정 보고서 원본을 그대로 보관했다. SHA-256은 `66e605a144cf5c3c9a1cb46a5bf584c05df3a9f3cce45564a15ad156c9a9d5b2`다. [A-11-r1 원문](../evidence/cp20-r1/A-11-r1-report.md)

## 병합 직전 확인

전달 기록 `A-11-r2`와 `verified` 승인 범위, Master가 검사한 기준 커밋 `99139017070ab62bfb198d2440c0d43d185ee0d5`를 읽었다. 실제 파일을 읽어 명세 §1의 SHA-256 39/39와 cp19-r1 멤버 24/24를 대조했다. 후보 49개의 staging 시점 대비 결과는 동일 19, 변경 17, 그때의 해시가 없는 파일 13이다. 이전 EPERM 대상인 `guide-contract.mjs`, `guide-host.css`, `guide-host.mjs`, `quiz-theme.css`도 모두 읽었다. 연결 위치는 현재 코드에서 확인했다. [병합 전 전체 경로·해시와 r2 재확인 기록](../evidence/cp20-r1/audio-source-before.json)

| 파일 | staging 당시 SHA-256 앞 12자리 | 이번 SHA-256 앞 12자리 |
|---|---|---|
| `XETOPIA_HANDOFF.md` | `fdc06cbd5f09` | `502505953420` |
| `game/boss/model.mjs` | `56bad5650857` | `4f73183f34d3` |
| `game/boss/runtime.mjs` | `77e4a915a7d8` | `4fdb8943b2e1` |
| `game/minigames/choice.mjs` | `1ac0976f1391` | `7723749f9137` |
| `game/server.mjs` | `a298a900328b` | `1b30f9924802` |
| `game/world/src/bridge.ts` | `b6508afc0b63` | `fb1022742837` |
| `game/world/src/campaign.ts` | `18a919796b7e` | `e484796e743c` |
| `game/world/src/guidance.ts` | `584d8783e0ea` | `01407d51cf88` |
| `game/world/src/gyaru-model.ts` | `ab1c672646ca` | `59812a5882c2` |
| `game/world/src/gyaru-scene.ts` | `18d809d75ea3` | `3ea7aa03fbe2` |
| `game/world/src/horror-model.ts` | `c5d0fad66989` | `aa2bb2b27a4f` |
| `game/world/src/horror-scene.ts` | `ffdeb73dec7c` | `fff1009ef65e` |
| `game/world/src/ice-scene.ts` | `099eea2bad08` | `0c42107085c4` |
| `game/world/src/island-scene.ts` | `6e6a4bdd3e2e` | `928bf8dd0c93` |
| `game/world/src/puzzle-preview.ts` | `cb804d98062f` | `f2123e27addf` |
| `game/world/src/story-main.ts` | `fb809b00155a` | `e7cbeefb2302` |
| `game/world/src/terrace-model.ts` | `a18e249d8e63` | `4f6765bd0495` |

복사 목록 83행의 구성은 런타임·이벤트 모듈 2개, 자산표 1개, 음원 파일 80개다. 복사 직후 83/83이 일치했다. 이후 게임 쪽 두 모듈에 A-11 연결 기능을 추가했다. 자산표와 80개 인코딩은 최종본도 원본과 바이트 단위로 같다. B06 두 형식은 최신 `PROCESSED_MANIFEST.json`의 8.3dB 처리 게인과 사용자 −2dB 조정본을 기준으로 삼았다. [복사 대조표](../evidence/cp20-r1/audio-copy.json)

## 46개 이벤트의 실제 연결

파일 경로는 `game/` 기준이다. 선택 ID별 OGG·MP3 파일명, 모드와 제한값은 배포 자산표에 있다. [자산표](../../game/audio/assets.json) · [매핑 원본](../../game/audio/events.mjs)

| 이벤트 | 1순위 | 파일 · 함수 또는 콜백 | 소리가 나는 조건 |
|---|---|---|---|
| `M01` | `B09` | audio/link.mjs · enterMap | 갸루 맵 입장·재시작, V00 종료 또는 스킵 뒤 |
| `M02` | `B06` | audio/link.mjs · enterMap | 섬 입장·재시작, 곡이 끝나면 1.5초 뒤 재생 |
| `M03` | `B02` | audio/link.mjs · enterMap | 얼음 입장·재시작, 끝난 뒤 1.5초 |
| `M04` | `B04` | audio/link.mjs · enterMap | 성당 입장·재시작, 끝난 뒤 1.5초 |
| `M05` | `B08` | audio/link.mjs · puzzleSound.open | 퍼즐을 실제로 연 뒤 네이티브 루프 |
| `M06` | `B15` | boss/runtime.mjs · mountBoss | 보스 시도 시작, 끝난 뒤 1.5초 |
| `M07` | `B02` | world/src/story-main.ts · enterBoss 결과 콜백 | acceptBoss가 승리를 받아들여 ending에 진입 |
| `A01` | `S38` | audio/link.mjs · enterMap | 섬 바탕 루프 |
| `A02` | `S39` | audio/link.mjs · enterMap | 얼음 바탕 루프 |
| `A03` | `S61` | audio/link.mjs · enterMap / bellActive | 성당 바탕 무작위 종, 종을 조작하는 동안 일시 제거 |
| `A04` | `S63` | audio/link.mjs · enterMap | 갸루 바탕 루프 |
| `P01` | `S03` | audio/link.mjs · puzzleSound.input, audio/guide-feedback.mjs · listenToGuide | 선택·칸·간선·마킹·연습 입력 또는 종 멈춤. 정답 인자를 받지 않음 |
| `P02` | `S04` | minigames/choice.mjs · 힌트 처리, audio/guide-feedback.mjs · listenToGuide, world/src/horror-model.ts · 종 시범 | 힌트 열기·공개 단계 변경, 위험 세 번째 경고, 종 3·6회 실패 시 시범 |
| `P03` | `S80` | minigames/choice.mjs · submit, audio/guide-feedback.mjs · listenToGuide, world/src/story-main.ts · map.feel.onCue | 제출 뒤 오답·빈 답·실패 판정 또는 종 실패 |
| `P04` | `S09` | minigames/choice.mjs · submit, audio/guide-feedback.mjs · reward, world/src/story-main.ts · map.feel.onCue | 퀴즈 정답·가이드 도전 검증 또는 검증된 종 성공 |
| `P05` | `S33` | audio/guide-feedback.mjs · reward, audio/course-feedback.mjs · listenToCourse | 가이드·구판 연습에서 통과 상태로 전이 |
| `P06` | `S03` | audio/link.mjs · puzzleSound.close, world/src/story-main.ts · map.hearts.onEvent | 사용자 취소 또는 판정 후 실제 월드 복귀 |
| `P07` | `S27` | world/src/bridge.ts · SudokuBridge.open 결과 콜백, world/src/story-main.ts · openRiddle | 검증된 결과를 월드 장치가 최초 수락 |
| `W01` | `S43` | world/src/{gyaru,terrace,horror}-model.ts · step, boss/runtime.mjs · command | 접지 점프가 실제로 시작됨 |
| `W02` | `S44` | world/src/{gyaru,terrace,horror}-model.ts · step | 공중→접지 전이 |
| `W03` | `S47` | world/src/{gyaru,terrace,horror}-model.ts · step, boss/runtime.mjs · command | 쿨다운을 통과해 스윙 시작 |
| `W04` | `S20` | world/src/story-main.ts · map.feel.onCue | hit:enemy 일반 적중 |
| `W05` | `S04` | world/src/story-main.ts · map.feel.onCue | hit:enemy-kill 처치. 해당 적의 마지막 타격에는 처치음 한 번 |
| `W06` | `S86` | world/src/story-main.ts · map.hearts.onEvent, boss/runtime.mjs · stepWithSound | 월드·가시 피해 또는 실제 하트를 잃는 제출 뒤 120ms |
| `W07` | `S16` | world/src/story-main.ts · map.hearts.onEvent | map:restart에서 1회, 맵 BGM 처음부터 0.8초 페이드인 |
| `W08` | `S101` | world/src/{gyaru,terrace,horror}-model.ts · step | 열쇠 보유 플래그가 처음 켜짐 |
| `W09` | `S14` | world/src/story-main.ts · interact | 열쇠가 없는 상태에서 해당 상자 조작 |
| `W10` | `S22` | audio/link.mjs · puzzleSound.open, world/src/story-main.ts · map.feel.onCue | 상자를 열거나 별도로 발행된 chest 보상 연출 |
| `W11` | `S60` | world/src/gyaru-model.ts · step | 승강기의 상태 전환 또는 돌 옮기기·사용 |
| `W12` | `S32` | world/src/story-main.ts · interact | world.useExit()와 campaign.advance()가 맵 이동을 승인 |
| `W13` | `S02` | audio/link.mjs · pauseGame / resumeGame | 일시정지 진입·실제 재개 때 호출 |
| `X01` | `S36` | boss/runtime.mjs · mountBoss | 보스 시도 시작 알림 |
| `X02` | `S36` | boss/runtime.mjs · stepWithSound | 기존 warn 단계 진입, 공격 시 120ms 페이드아웃 |
| `X03` | `S30` | boss/runtime.mjs · stepWithSound, world/src/story-main.ts · map.hearts.onEvent | 회피한 뒤 recover 진입 또는 실제 하트 보상 뒤 150ms |
| `X04` | `S90` | boss/runtime.mjs · game.feel.onCue | hit:boss가 발행된 F 반격 |
| `X05` | `S58` | boss/runtime.mjs · stepWithSound | 회복 틈 밖에서 근접·발사체가 차단됨 |
| `X06` | `S28` | boss/runtime.mjs · command | Q에 game.fire() 성공 |
| `X07` | `S02` | boss/runtime.mjs · command | Q에 game.fire() 거부 |
| `X08` | `S105` | boss/runtime.mjs · game.feel.onCue | hit:boss-big이 발행된 Q 적중 |
| `X09` | `S35` | boss/runtime.mjs · stepWithSound | 보스 남은 HP가 처음 15 이하로 진입 |
| `X10` | `S15` | boss/runtime.mjs · stepWithSound | 보스 wave가 실제 플레이어 하트를 감소시킴 |
| `X11` | `S10` | boss/runtime.mjs · stepWithSound | 모델이 won으로 전이하고 보스 HP가 0 |
| `X12` | `S16` | boss/runtime.mjs · stepWithSound | 모델이 lost로 전이하고 플레이어 HP가 0 |
| `X13` | `S99` | world/src/story-main.ts · enterBoss 결과 콜백 | campaign.acceptBoss가 victory를 수락하고 ending에 진입 |
| `X14` | `S54` | boss/runtime.mjs · stepWithSound | warn → attack, 충격파 패턴 |
| `X15` | `S55` | boss/runtime.mjs · stepWithSound | warn → attack, 낙하 가시 패턴 |

실제 브라우저 기록을 합치면 선택 ID 46/46에서 사용자 1순위 음원의 네이티브 재생 시작을 확인했다. 재도전 완주는 월드·보스 사건을, 열쇠 없는 상자·하트 0·가이드·종 시도는 각 조건을 검증했다. 엔딩에서 충분히 머문 추가 완주에서는 캠페인 승리 수락 뒤 0.5ms에 M07을 요청하고 515.5ms 뒤 실제 B02 소스가 시작됐다. 이 대기는 시험 기록기에만 있다. 엔딩 조작은 수락 직후 열린다. [46개 슬롯별 재생 증거](../evidence/cp20-r1/event-coverage.json) · [엔딩 BGM 네이티브 재생](../evidence/cp20-r1/ending-audio/audio-trace.json)

### G-02b·G-02c 추가 연결

| 실제 사건 | 관찰한 지점과 소리 |
|---|---|
| `heart:lost` | 월드 피해 W06/S86, 보스 wave X10/S15, 보스 낙하 가시 W06/S86. 새 퀴즈·가이드 오답은 P03/S80 후 120ms 예약으로 W06. 같은 오답·빈 제출·학습 오류는 기존 하트 이벤트가 없어서 P03만 재생 |
| `heart:gained` · `heart:bonus` | 검증된 통과 뒤 X03/S30을 150ms 지연 예약. 기본 게임에서 발행하는 gained를 측정했다. bonus 이름은 계약에 있고 현행 발행 경로가 없어 실플레이 횟수는 0 |
| `map:restart` · `puzzle:return` | W07/S16 한 번, 해당 맵 BGM 처음부터 800ms 페이드. 퀴즈·가이드 복귀 때 P06/S03. 같은 지점 세 번째 실패에 실제 힌트가 보이면 P02/S04 |
| `hit:enemy` · `hit:enemy-kill` | 일반 타격 W04/S20, 처치 프레임 W05/S04. 같은 소리의 재요청은 음원 ID 기준 쿨다운 적용 |
| `hit:player` · `hit:boss` · `hit:boss-big` | 플레이어 피격은 같은 프레임의 하트 사건에서 한 번, 보스 F는 X04/S90, Q는 X08/S105. 타격 중 BGM·바탕은 계속 재생 |
| `ice:enter` · `ice:slide` · `iceMark` | 무음. 미끄럼 조작과 표시를 유지 |
| `chest` · `device` | chest → W10/S22. 장치 P07/S27은 월드의 최초 수락 지점 한 곳에서 발행 |
| `bell:tick` · `bell:stop` · `bell:success` · `bell:miss` | 0초 S61, 0.5·1초 S03. 멈춤 P01/S03, 성공 P04/S09, 실패 P03/S80. 시범 시작 P02/S04. 장치에 머무는 동안 무작위 A03 중단 |

## 검사와 개선 라운드

| 기준 | cp19-r1 무음 기준 | cp20-r1 실제 관찰 |
|---|---|---|
| R2 입력 반응 ≤100ms | 음원 요청 없음. 기존 일반 모드에서 스윙 시각 반응 10.8ms | 최종 입력→요청 최대 점프 15.4ms(32건), 스윙 15.5ms(40건), 퀴즈 선택·제출 각 0.1ms(각 6건). 전력망 17회 최대 1.2ms, 아카리 24회 최대 4.8ms |
| R3 피해 원인 ≤1초 | 피해 이유와 하트 HUD | 최종 월드 물리 피해→S86 최대 1.0ms, 보스 포함 플레이어 타격→소리 최대 4.5ms. 새 오답 P03는 제출 직후, 공개 하트 감소 사건→S86은 125.5ms. 두 소리의 실제 간격은 아래에 별도 기록 |
| R4 재시작 ≤3초 | 같은 용암에서 네 번 피격 후 첫 이동 1,670.9ms | 음원 정상 1,670.0ms, 강제 404 1,653.2ms. 모두 HP 4·열쇠 0·재시작 1, 실제 이동 확인 |
| R6 타격 ≤17ms·물리 재개 전 | 히트스톱·화면 번쩍임, 타격음 없음 | 최종 57/57이 같은 렌더 프레임·같은 물리 스텝. 사건→네이티브 start 최대 4.5ms. 아래 5종에서 각각 확인 |
| R7 겹침·음소거 | 게임 소리 없음 | 동일 음원 동시 재생 최대 3. S36은 공격 시작과 0.0~0.2ms 차이로 120ms 페이드 시작. 독립 가이드 결과에서 P04 한 소스와 BGM 게인 0.501187(−6dB). M이 master·bgm·amb·sfx·ui 유효 게인을 모두 0으로 만듦 |
| R8 진행 시간 | cp19 보관 기록의 제출→조작 복귀 867.7~1,065.4ms. 여기에는 기기·실행시점 차이가 있음 | 동일한 1차 경로에서 음원 정상 185.263초, 전체 음원 404 183.838초. 퀴즈·가이드 복귀 정상 849.5~1,038.8ms, 404 848.6~1,028.0ms. 최종 재도전 경로의 짝비교는 아래 참고 |
| R9 보스 예고 | 기존 화면 경고와 공격 단계 | 최종 큰 공격 7/7에서 X02가 X14·X15보다 1,201.0~1,218.0ms 선행. 두 패턴 모두 경고의 페이드 시간 120ms |
| R11 진행·정답 근거 | cp19 회귀 기준 140/142, 8퍼즐·보스 검증 기록 | 8퍼즐·실제 F/Q 승리·엔딩·새 게임. 1회 패배 후 재도전해도 동일. 무단 성공·승리 0, V00 자연 종료·스킵 모두 월드로 복귀 |

[CP19 시각 기준](../evidence/cp19-r1/rubric.json) · [CP19 완주](../evidence/cp19-r1/final/campaign/report.json) · [입력·타격 원시 측정 요약](../evidence/cp20-r1/timing.json) · [재시작·M·blur 비교](../evidence/cp20-r1/availability/comparison.json)

| 반복 측정 | 1차 · 일반 완주 | 2차 · 보스 재도전 | 3차 · 같은 재도전 |
|---|---:|---:|---:|
| 점프 / 스윙 최대 요청 지연 | 15.8 / 93.7ms | 15.5 / 15.4ms | 15.4 / 15.5ms |
| 오답음 → 실제 하트 피해음 | 173.5ms | 164.0ms | 164.2ms |
| 같은 음원 최대 동시 소스 | 3 | 3 | 3 |
| 공격 전 경고음 선행 | 1,200.0~1,201.4ms | 1,191.9~1,230.1ms | 1,201.0~1,218.0ms |
| 엔딩 진입 | 185.263초 | 205.291초 | 204.786초 |

| R6 사건 | 건수 | 1차 최대 | 2차 최대 · 재도전 포함 | 3차 최대 · 재도전 포함 | 3차 재생 시점의 남은 히트스톱 |
|---|---:|---:|---:|---:|---:|
| 적 일반 타격 | 12 | 1.5ms | 2.1ms | 1.4ms | 70ms |
| 적 처치 | 10 | 1.2ms | 1.7ms | 1.3ms | 110ms |
| 플레이어 피격 | 13 (1차 10) | 3.5ms | 20.3ms | 4.5ms | 90ms |
| 보스 F 반격 | 14 | 2.1ms | 11.8ms | 1.2ms | 60ms |
| 보스 Q 적중 | 8 | 1.5ms | 19.2ms | 1.2ms | 100ms |

**라운드 1.** 직접 입력으로 보스·엔딩을 완주했다. 브리지 스냅숏에 소리 함수가 직렬화되는 회귀를 발견해 해당 서비스를 열거하지 않도록 고쳤다. 가이드의 ‘확인’을 거치지 않고 ‘다음’·‘완료’를 누르면 전력망·아카리 통과음이 빠졌고, 스도쿠 학습의 올바른 제출에 오답음이 붙는 경우도 확인했다.

**라운드 2.** 기존 가이드의 상태 전이와 기존 답 검증을 함께 관찰해 ‘다음’·‘완료’에서도 통과음을 1회 냈다. 전체 플레이에서 가이드 3종 모두 연습·도전 순서로 6건을 기록했다. 독립 퍼즐이 주소를 정규화한 후에도 최초 탐색 주소의 개발 플래그를 읽게 해 독립 검사 로그를 확보했다. 전력망·아카리 각각 오답·힌트 1회, 검증 전 성공음 0회, 닫은 뒤 퍼즐 소스 0개였다. 재도전 부하에서는 보스 피격 20.3ms와 Q 적중 19.2ms가 첫 프레임을 넘었다. [2차 완주](../evidence/cp20-r1/campaign-final/report.json) · [전력망](../evidence/cp20-r1/guides-verified/grid.json) · [아카리](../evidence/cp20-r1/guides-verified/akari.json)

**라운드 3.** 닫힌 장면의 후속 미리 읽기를 취소하고 24개 버퍼 한도 안에서 히트스톱용 소리 6개의 디코드 결과를 우선 보존했다. 이전에 늦었던 두 사건을 포함해 57건 모두 17ms 안에 Web Audio 재생이 시작됐다. 사건 시각과 실제 `AudioBufferSourceNode.start()`를 구분해 재었다. [3차 완주](../evidence/cp20-r1/campaign-round3/report.json) · [물리 시계와 실제 재생 호출](../evidence/cp20-r1/campaign-round3/audio-trace.json)

**선택안별 결과.** §3.1 가는 실제 공격 전이를 기준으로 S36의 꼬리를 120ms에 줄였다. §3.2 가는 성공 꼬리를 전역 transition에 남겨 퍼즐을 닫아도 유지하고, BGM만 −6dB로 줄인다. 8초짜리 시험 버퍼에서 2,499ms까지 감쇠를 유지하고 2,500ms에 복귀를 시작했다. 400ms 뒤 게인 1로 복귀하도록 예약한 동안 성공 소스는 계속 재생됐다. [상한·복귀 측정](../evidence/cp20-r1/mix-cap.json) §3.3은 히트스톱과 오디오 일시정지를 분리했다. §4.1 A는 한 번의 실제 하트 감소에 한 번의 피해음을 냈다. 오답 P03→하트 공개 사건까지 38.7ms, 사건→S86까지 125.5ms로 두 음 사이 실측은 164.2ms였다. 명세의 120ms는 인증된 하트 감소를 받은 뒤의 예약값이다. 소리 시작 간격의 목표 120ms와의 44.2ms 차이를 남긴다. 회복음 X03은 실제 gained 7건에서 공개 사건 뒤 150.4~161.1ms에 재생됐다.

**종과 탭 전환.** 실전 4회 중 26.017초간 기다린 시도도 포함했다. 0·0.5·1초의 틱만 12회, 1초 이후 자동 박자 0회, 장치 조작 중 A03 0회였다. 3회 실패 뒤 시범 P02 한 번, 2.950초 실제 입력으로 성공했다. 탭이 돌아왔을 때 게임 정지 사유가 유지됐고 ‘계속’ 뒤 해제됐다. [종 측정](../evidence/cp20-r1/bell/result.json) · [V00 자연 종료](../evidence/cp20-r1/film-ended.json) · [열쇠 없는 상자](../evidence/cp20-r1/locked-chest.json)

**최종 동일 경로 비교.** 두 번 모두 첫 퀴즈에서 오답 1회, 퍼즐 8개 통과, 보스에서 고의 패배 1회와 실제 승리 1회, 엔딩 뒤 새 게임까지 진행했다. 음원 정상은 204.786초, 전체 음원 404는 203.974초로 차이는 0.812초(0.40%)였다. 제출→조작 복귀 범위는 정상 850.2~1,032.3ms, 404 853.3~1,032.2ms. 정상 완주 로그에 실제 재생 373건, 404에 0건이 기록됐다. 예상한 로컬 음원 404를 제외한 런타임 오류·외부 요청은 두 실행 모두 0건이었다. [음원 정상](../evidence/cp20-r1/campaign-round3/report.json) · [최종 전체 404](../evidence/cp20-r1/campaign-404-delivery/report.json) · [404 재생 기록](../evidence/cp20-r1/campaign-404-delivery/audio-trace.json)

### 실행한 명령

저장소 루트에서 실행했다. Vite는 기존 dist를 보존하기 위해 증거 디렉터리로 빌드했다. 브라우저 검사는 설치되어 있던 Playwright·Microsoft Edge를 사용했다.

```powershell
node --test game/verification/session.test.mjs game/verification/guide.test.mjs game/verification/learning.test.mjs game/verification/video-proof.test.mjs game/verification/sudoku-challenge.test.mjs game/world/tests/*.test.mjs
node --test game/world/tests/audio-*.test.mjs game/verification/audio-*.test.mjs
node --test game-audio-staging/tests/*.test.mjs
node game/world/node_modules/typescript/bin/tsc --noEmit -p game/world
# game/world에서 실행
node node_modules/vite/bin/vite.js build --configLoader runner --outDir ../../docs/evidence/cp20-r1/build-final
# 다시 저장소 루트
$env:XETOPIA_CHECKPOINT_BUILD='../../docs/evidence/cp20-r1/build'
node --import ./game/browser-tests/guide-checkpoint-source.mjs game/world/scripts/checkpoint.mjs cp20-r1
python -B docs/evidence/cp20-r1/finalize.py
node game/world/scripts/verify-checkpoint.mjs cp20-r1
python -B docs/evidence/cp20-r1/verify-delivery.py
python -B docs/evidence/cp20-r1/summarize.py
node docs/evidence/cp20-r1/mix-cap-test.mjs
```

회귀 168개 중 166개 통과, 기준 실패 2건은 `quiz-theme.test.mjs`의 11행·21행이다. 오디오 28/28, 원래 staging 25/25, TypeScript 통과, Vite 106모듈 성공. staging의 런타임·선택·파일 검사는 게임 경로를 대상으로 실행했고 데모 서버에만 있는 Range 처리는 원래 데모 검사로 확인했다. 게임 서버에서는 §2의 두 MIME, GET·HEAD·루프백 고정본과 사용 중 포트 보존을 검사했다. [회귀 로그](../evidence/cp20-r1/regression-delivery.log) · [오디오 검사](../evidence/cp20-r1/audio-suite-final.log) · [staging 검사](../evidence/cp20-r1/staging-tests.log) · [빌드 로그](../evidence/cp20-r1/build-final.log)

```powershell
$env:PORT='0'
node game/server.mjs
# 별도 터미널. 이번 실행에서 배정된 포트
$env:XETOPIA_URL='http://127.0.0.1:6112/checkpoints/cp20-r1/?audioTrace=1'
node game/browser-tests/audio-opening.mjs
node game/browser-tests/audio-availability.mjs
node game/browser-tests/audio-bell.mjs
node game/browser-tests/audio-locked.mjs
$env:XETOPIA_EVIDENCE='docs/evidence/cp20-r1/guides-verified'
node game/browser-tests/audio-guides.mjs
$env:XETOPIA_SKIP_OPENING='1'
$env:XETOPIA_EVIDENCE='docs/evidence/cp20-r1/ending-audio'
node game/browser-tests/audio-campaign.mjs
$env:XETOPIA_AUDIO_BOSS_RETRY='1'
$env:XETOPIA_EVIDENCE='docs/evidence/cp20-r1/campaign-round3'
node game/browser-tests/audio-campaign.mjs
$env:XETOPIA_AUDIO_404='1'
$env:XETOPIA_EVIDENCE='docs/evidence/cp20-r1/campaign-404-delivery'
node game/browser-tests/audio-campaign.mjs
```

고정본 생성과 1차→2차 검수 스크립트는 새 결과를 만들 때 한 번만 실행한다. 위 명령 중 현재 봉인된 고정본 검증은 `verify-checkpoint.mjs`와 `verify-delivery.py`다. 기존 서버는 그대로 두고 로컬 포트를 따로 썼다. [고정본 매니페스트](../../game/checkpoints/cp20-r1/checkpoint.json)

### 음량과 반복

80개 원본 모두 true peak ≤ −1dBTP, 관측 최고 −1.10dBTP, 매니페스트와 최대 차이 0.10dB다. 통합 LUFS를 측정할 수 있는 70개는 최대 차이 0.06 LU로 허용 오차 ±0.5 안이다. audio-mcp `audio_analyze`로 70개를 처리했다. 도구의 60초 한도를 넘는 BGM 인코딩 10개는 설치되어 있던 FFmpeg의 `ebur128=peak=true`로 전체 길이를 측정했다. 400ms 미만인 S02·S03·S04·S14·S20의 두 형식은 통합 LUFS 값을 산출할 수 없어 true peak만 판정했다. [80개 파일별 도구·수치·해시](../evidence/cp20-r1/audio-levels-r2.json)

가짜 재생 시계에서 B06의 자연 종료 뒤 1,499ms에는 새 소스가 없고 1,500ms에 처음부터 재생했다. B08은 같은 소스의 네이티브 루프를 유지했다. B09·S38·S39·S63도 루프, B02·B04·B15도 1.5초 쉼을 확인했다. 연주 사이 이음새의 청감은 사용자 검수 대상이다. [실제 단언](../../game/world/tests/audio-runtime.test.mjs)

## 원본 보존과 유지할 장점

1. 모든 46개 슬롯의 1순위와 80개 인코딩의 SHA-256이 사용자 선택·최신 원본과 일치했다. 영상 슬롯은 게임 런타임의 이벤트 표에 넣지 않았다.
2. 선택별 반복·쉼·무작위 간격을 위의 시계 검사와 실제 AudioBufferSourceNode로 확인했다.
3. 같은 P01/S03으로 맞는 입력과 틀린 입력을 재생한다. 검증된 단계 전이 뒤에만 P05·P04를, 승리 모델과 캠페인 수락 뒤에만 X11·X13을 기록했다. V00 자연 종료·스킵 직후 해결·승리 0건이었다.
4. 오디오 실패·자동재생 잠금·디코드 오류·탭 전환 검사를 통과했다. 404에서도 시간·하트·맵·퍼즐·보스·엔딩이 동작했다.
5. 실제 키보드·가이드 조작으로 기준 흐름을 완주하고 엔딩에서 새 게임을 시작했다. 기존 23개 체크포인트 멤버 944개, 기존 dist 98개, 보호 원본 표본 128개와 package/lock 7개를 SHA-256으로 대조했다. 새 고정본의 현재 빌드 24개와 1차 검수 때 생성한 이전 번들 3개를 보관했다. 독립 로드하는 공용 `/audio/` 86개도 같은 매니페스트로 검증했다. [보존 검사](../evidence/cp20-r1/preservation.json)

## TODO(design)

사용자 청취로 장면별 어울림, 부스 스피커 음량, 성공음 꼬리와 BGM의 체감을 결정한다. 얼음 미끄럼에 전용 소리가 필요한지도 사용자 결정 사항이다.

## 자체 추론과 명세 이탈

§7의 W14~W16은 사용자 선택표와 §4에 정의되어 있지 않아, §4에서 지정한 실제 피해음 W06·X10과 오답 P03으로 측정했다. X10의 옛 설명에는 −4가 남아 있으나 실제 보스의 피해량 1을 기준으로 관찰했다. 종 시범에서도 마지막 3초 예시음은 생략했다. 이어지는 실전의 0초 S61이 새 시도의 시작을 표시한다.

파일 목록의 ‘음원 83개’는 공식 목록의 83행으로 해석했다. 도구 대체와 짧은 음원의 측정 한계는 위에 기록했다. 새 패키지 설치와 외부 접속·인증 없이 기존 로컬 도구로 검사했다.

## 알려진 문제와 커밋

T14의 기존 두 고정 검사가 계속 실패한다. 개발 빌드는 기존 대형 번들 경고를 출력한다. 서버 시작 안내 문구는 기존 cp19 주소를 표시하므로 문서와 개발 인덱스의 cp20 링크로 접속한다. 파일 삭제 없이 이전 생성 번들 3개를 명시적으로 보관했다. 복사 배포 때는 `game/checkpoints/cp20-r1/`와 `game/audio/`가 함께 필요하다. 실측 범위는 로컬 Windows·Edge의 Web Audio API까지이며 실제 부스 스피커 청취와 타 브라우저·물리 모바일 기기는 미검증이다.

이 실행의 Git·`cp.mjs` 명령은 각각 0회이며 stage·commit·push는 수행하지 않았다.
