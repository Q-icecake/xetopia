# A-11 · A-11-r3

## 완료 내용

현재 고정본은 `cp20-r2`다. 일반 완주 1회와 보스 재도전 완주 2회에서 새 퀴즈 오답음(P03/S80)과 하트 피해음(W06/S86)의 시작 간격은 각각 120.0ms였다. 세 경로의 실제 하트 회복 21건에서 월드 복귀 성공음(P07/S27)과 회복음(X03/S30)의 간격은 150.0ms였다. 1차 물리 피격 한 건의 5.6ms와 아이스 맵 스윙 입력의 편차는 아래에 남겼다. [일반 완주](../evidence/cp20-r2/round1/report.json) · [보스 재도전](../evidence/cp20-r2/round2/report.json) · [마지막 재도전](../evidence/cp20-r2/round3/report.json)

## 시작 상태와 변경 파일

Master의 승인 기록은 커밋 `99139017070ab62bfb198d2440c0d43d185ee0d5`, 입력 `cp20-r1`, 실행명 `A-11-r3`다. 첫 편집 전에 명세 §3의 15개 파일을 SHA-256으로 대조해 15/15 일치를 확인했다. 기대값과 작업 전 실측값을 파일별로 보관했다. [작업 기록](../control/tasks/A-11.json) · [시작 해시](../evidence/cp20-r2/baseline.json)

| 변경 파일 | 변경 내용 | 결과 SHA-256 |
|---|---|---|
| `game/audio/runtime.mjs` | 실제로 시작한 피드백의 오디오 시각을 보관하고 하트 소스를 예약 | `d3e4bb9986258f49db89f5a36d8c718bba6edc352888036b3569cb287b4a69c4` |
| `game/audio/link.mjs` | 현재 퍼즐 시도와 복귀할 월드를 하트 사건에 연결 | `564b4f1ac6437240934e1e7eaa9a77e2db0fc9855279d0dd063a120ecf8fea1c` |
| `game/world/src/story-main.ts` | 공개한 퀴즈·가이드 피해와 하트 보상 소리 호출 두 곳 | `5e7e9aa21678bdd3c47a715e1d56dcdf1172cf9ce88fa3ab9c0433baa237e2a1` |
| `game/world/tests/audio-heart-timing.test.mjs` | 가짜 AudioContext 단위 검사 7개 | `06743d566ee8bd7479e1e234bc6d8175ea750d841dc898de3769c4c6406703b4` |
| `game/checkpoints/cp20-r2/checkpoint.json` | 배포 파일 24개와 공용 오디오 86개 기록 | `a4ddcada36066381c5a1ac7697f785cafe78f5384a9513add8c7c7e763dfe3e3` |

브라우저 검사 파일은 `game/browser-tests/audio-campaign.mjs`, `audio-observe.mjs`, `audio-heart-cases.mjs`다. 배포 경로는 `game/checkpoints/cp20-r2/`, `game/checkpoints/index.json`, `game/dev/index.html`, `README.md`, `XETOPIA_HANDOFF.md`에 반영했다. `docs/CP20_VERIFICATION.md`에는 이번 절을 덧붙였다. 이 보고서와 원시 측정·스크린샷·빌드·검증 코드를 포함한 파일별 전체 해시는 별도 목록에 있다. [변경 파일 SHA-256](../evidence/cp20-r2/files.sha256.json)

## 구현과 자체 추론

- 오답 또는 성공 소스의 `start()`가 성공한 시각을 원래 퍼즐 시도 또는 월드별로 보관한다. 소스가 디코드되기 전, 재생 실패 시, 닫힌 시도에서 늦게 디코드된 경우에는 새 기준 시각이 생기지 않는다. 성공음 꼬리의 전환 장면 소유권은 유지한다.
- 게임이 `heart:lost`를 공개한 뒤에만 하트 피해음을 예약한다. 현재 오디오 시각과 같은 시도의 마지막 P03 시작 + 120ms 중 늦은 시각을 네이티브 `AudioBufferSourceNode.start(when)`에 준다. 400ms를 넘겼거나 P03이 없으면 즉시 재생한다. 가이드 안에서는 판정 콜백이 먼저 하트를 공개하므로 같은 클릭의 오답음 리스너까지 실행된 뒤 소리를 연결한다.
- `heart:gained`는 퍼즐을 닫고 월드로 복귀하는 도중에 공개된다. 실제 통과 처리의 같은 콜백 끝에 월드 장치 복구음 P07이 시작된다. 이 시각에서 150ms를 재며, 같은 장면 안의 P04·P05도 성공음으로 기록할 수 있다. 오래된 성공음만 있으면 즉시, 해당 장면에 성공음이 없으면 공개 시각 + 150ms로 예약한다. 보스의 회피 후 `recover`는 기존 호출을 사용한다. `heart:bonus`는 현행 게임에 발행 경로가 없다.
- 퍼즐·가이드의 기존 판정과 하트 모델이 사건을 발행한다. 오디오는 해당 콜백을 기다리지 않게 호출된다. 학습·반복 제출·하트 상한·보스 규칙 및 선택 음원은 기존 것을 사용한다. [하트 모델](../../game/world/src/hearts.ts) · [퍼즐 복귀](../../game/world/src/bridge.ts) · [오디오 구현](../../game/audio/runtime.mjs)

## 같은 경로의 r2·r3 브라우저 비교

각 칸은 cp20-r1(A-11-r2) → cp20-r2(A-11-r3) 순서다. 두 고정본의 같은 `AudioContext` 시간축에서 피드백 소스와 하트 소스의 시작 시각을 뺐다. r3은 네이티브 호출을 별도로 가로채 `max(context.currentTime, when)`을 기록하고, 실제 호출 순서·시각을 런타임 추적과 대조했다. 타격과 입력·경고는 r2 측정 코드를 재사용했다. 기기 스피커의 음향 출력은 측정 범위 밖이다. [이전 원시 자료](../evidence/cp20-r1/timing.json) · [같은 기준의 재계산](../evidence/cp20-r2/compare.py) · [비교 데이터](../evidence/cp20-r2/comparison.json)

| 지표 | 1차 일반 완주 | 2차 보스 재도전 | 3차 보스 재도전 |
|---|---:|---:|---:|
| P03 → S86, 오디오 시계(ms) | 170.7 → **120.0** | 170.7 → **120.0** | 160.0 → **120.0** |
| P07 → X03, 오디오 시계(ms), 매회 7건 | 149.3~160.0 → **150.0** | 149.3~160.0 → **150.0** | 149.3~160.0 → **150.0** |
| 타격 공개 → 네이티브 시작 최대(ms), 상한 5.5 | 3.5 → **5.6** | 20.3 → **4.7** | 4.5 → **4.8** |
| 같은 프레임·물리 스텝에서 시작한 타격 | 54/54 → 53/53 | 55/57 → 58/58 | 57/57 → 58/58 |
| 점프 / 스윙 입력 → 요청 최대(ms) | 15.8 / 93.7 → 15.2 / 16.0 | 15.5 / 15.4 → 15.8 / 94.0 | 15.4 / 15.5 → 15.8 / 87.3 |
| 같은 음원 동시 소스 최대 | 3 → 3 | 3 → 3 | 3 → 3 |
| 공격 전 경고 선행(ms) | 1,200.0~1,201.4 → 1,201.1~1,217.8 | 1,191.9~1,230.1 → 1,201.1~1,218.3 | 1,201.0~1,218.0 → 1,201.1~1,218.2 |
| 엔딩 진입(초) | 185.263 → 185.326 | 205.291 → 204.257 | 204.786 → 204.512 |

이전 보고서의 173.5 / 164.0 / 164.2ms는 즉시 재생한 두 소스의 시작 로그 사이 벽시계 간격이다. r3은 미래 시각에 재생할 소스를 미리 제출하므로, 두 판의 소리 간격을 같은 방식으로 비교하는 표에는 오디오 시계 값을 썼다. 회복음도 양쪽 원시 자료에서 같은 월드의 P07과 X03을 짝지어 다시 계산했다. [이전 보고](A-11_GAME_AUDIO_LINK.report.md) · [마지막 네이티브 호출과 오디오 시계](../evidence/cp20-r2/round3/audio-trace.json)

1차 아이스 맵의 물리 피격은 사건부터 오디오 신호까지 5.4ms, 네이티브 시작까지 5.6ms였다. 재도전 두 경로에서 최대는 4.7ms와 4.8ms였다. 스윙의 94.0ms와 87.3ms는 이전 1차에서 93.7ms를 기록한 아이스 맵의 F 입력에서 관찰됐다. 두 재도전의 스윙 최대값은 이전 각 재도전보다 컸고, 모두 루브릭의 입력 반응 기준 100ms 안이었다. 이 세 경로에는 같은 게임 코드를 사용했다. 타격·스윙 호출부와 측정 기준을 유지했다.

## 오답의 하트 차감 조건

비교 완주와 별도로 첫 퀴즈와 세 가이드의 실제 버튼으로 12가지 입력을 점검했다. 각 입력에서 P03 한 번을 확인한 뒤 공개 하트 사건, HP 전후, 네이티브 W06 소스를 함께 대조했다. [입력별 HP와 소스 기록](../evidence/cp20-r2/heart-cases/heart-cases.json)

| 실제 입력 | 건수 | 하트 감소 / S86 | P03 → S86 |
|---|---:|---:|---:|
| 새 퀴즈 오답 | 1 | 1 / 1 | 120.0ms |
| 스도쿠·전력망·아카리의 새 실전 오답 | 3 | 3 / 3 | 각각 120.0ms |
| 퀴즈의 빈 제출·같은 보기 재제출 | 2 | 0 / 0 | 해당 없음 |
| 세 가이드의 연습 오류·같은 실전 보드 재제출 | 6 | 0 / 0 | 해당 없음 |

퀴즈에서는 P03 호출 39.4ms 후 하트 감소가 공개됐다. 가이드에서는 공개가 P03 호출보다 스도쿠 0.5ms, 전력망 0.4ms, 아카리 0.3ms 빨랐다. 양쪽 순서에서 모두 공개 뒤에 피해 소스를 예약했다.

## 검사 명령과 결과

저장소 루트에서 실행했다. Windows의 Node 26.12.1, 기존 Playwright 1.65.0-alpha-2026-10-30, Microsoft Edge 157.0.4341.60을 사용했다.

```powershell
node --test game/world/tests/audio-*.test.mjs game/verification/audio-assets.test.mjs
node --test game/verification/session.test.mjs game/verification/guide.test.mjs game/verification/learning.test.mjs game/verification/video-proof.test.mjs game/verification/sudoku-challenge.test.mjs game/world/tests/*.test.mjs
node game/world/node_modules/typescript/bin/tsc --noEmit -p game/world
```

- 오디오 **35/35**. 새 단위 검사는 가짜 AudioContext 소스의 시작 시각을 직접 읽었다. 0·38.7·100·130·150·400·500ms에 도착하는 사건, 성공음 없는 회복, 실패·디코드 지연, 장면 종료, 가이드의 역순 발행과 무차감 오답을 포함한다. [오디오 검사 로그](../evidence/cp20-r2/audio-tests.log) · [검사 코드](../../game/world/tests/audio-heart-timing.test.mjs)
- 전체 회귀 **173/175**. 기존 168개 중 166개와 새 7개가 통과했다. T14의 기존 두 실패는 `quiz-theme.test.mjs` 11행의 선택형 퀴즈 원문 대조와 21행의 파일 해시 대조다. TypeScript 통과. Vite 8.3.6이 106개 모듈을 빌드했고 기존 대형 번들 경고를 출력했다. [전체 회귀 로그](../evidence/cp20-r2/regression.log)

```powershell
# game/world 에서
node node_modules/vite/bin/vite.js build --configLoader runner --outDir ../../docs/evidence/cp20-r2/build
# 저장소 루트에서
$env:XETOPIA_CHECKPOINT_BUILD='../../docs/evidence/cp20-r2/build'
node --import ./game/browser-tests/guide-checkpoint-source.mjs game/world/scripts/checkpoint.mjs cp20-r2
node game/world/scripts/verify-checkpoint.mjs cp20-r2
node game/world/scripts/verify-checkpoint.mjs cp20-r1
$env:PORT='0'
node game/server.mjs
```

고정본 검사에서 r2 멤버 24개와 r1 멤버 27개를 확인했다. 이번 서버가 배정받은 포트는 12220이다. 전체 게임, 독립 퍼즐, 개발 인덱스, 체크포인트 인덱스, 새 매니페스트가 모두 HTTP 200을 반환했다. 브라우저 검사는 각 행의 출력 폴더와 옵션으로 별도 프로세스에서 `node game/browser-tests/audio-campaign.mjs`를 실행했다. 모든 행에 `XETOPIA_URL=http://127.0.0.1:12220/checkpoints/cp20-r2/?audioTrace=1`, `XETOPIA_SKIP_OPENING=1`을 지정했다.

| `XETOPIA_EVIDENCE` (`docs/evidence/cp20-r2/` 아래) | 추가 환경 변수 | 경로 |
|---|---|---|
| `round1` | 없음 | 일반 완주 |
| `round2`, `round3` | `XETOPIA_AUDIO_BOSS_RETRY=1` | 각 1회 고의 패배 후 승리 |
| `heart-cases` | `XETOPIA_AUDIO_HEART_CASES=1` | 실제 버튼으로 하트 차감 조건을 추가 확인 |
| `retry-404` | `XETOPIA_AUDIO_BOSS_RETRY=1`, `XETOPIA_AUDIO_404=1` | 재도전 경로, 로컬 음원 두 형식 모두 404 |

## 원본 보존

- `cp20-r1/checkpoint.json`의 SHA-256은 시작과 끝 모두 `228b2d7c6c1d978cb6682cf9dff68af2257ae797f0600e3cef5461b526f9d5a1`이다. 기존 고정본 24개에 든 배포 멤버 971개, 기존 `world/dist` 98개, 원본 참조 128개와 package/lock 7개를 파일 단위로 대조한다. 새 고정본의 배포 멤버 24개는 이번 지정 빌드와 대응한다. [보존 결과](../evidence/cp20-r2/preservation.json)
- 이전 판과 새 판은 서버의 공용 `/audio/`를 읽는다. 이번에 수정한 `runtime.mjs`, `link.mjs`의 현재 해시는 r1 매니페스트의 당시 값과 다르다. 이전 공용 파일 86개 중 84개는 현재 경로에서, 두 JS의 원본은 별도 보관 위치에서 r1 해시와 일치한다. 사용자 선택 음원 80개(OGG 40·MP3 40)는 두 판에서 바이트 단위로 동일하다. 이전 고정본의 숫자 지연 호출 API는 계속 제공한다. [이전 런타임](../evidence/cp20-r2/r1-shared/runtime.mjs) · [이전 연결 모듈](../evidence/cp20-r2/r1-shared/link.mjs) · [새 매니페스트](../../game/checkpoints/cp20-r2/checkpoint.json)

## 유지할 장점과 남은 항목

1. 공개 하트 감소가 있던 오답 7건에서만 S86이 한 번씩 재생됐다. 무차감 오답 8건에는 P03만 재생됐다. 이는 이번에 관찰한 퀴즈·가이드 입력에 대한 집계다.
2. 모든 관련 하트 피해·회복 소스 호출은 해당 하트 사건의 공개 뒤에 있었다. 공개 순서가 반대인 세 가이드에서도 오답음과 피해음 간격이 각각 120.0ms였다.
3. 비교 3차의 타격 58/58이 같은 렌더 프레임·물리 스텝에 시작됐다. 비교 3회 169건 중 168건이 5.5ms 안이었다. 1차의 0.1ms 초과와 재도전 경로 스윙 최대값의 편차를 유지 항목의 예외로 기록한다. 같은 음원 최대 3개, 공격 예고 선행, 세 경로의 엔딩 진입은 비교 표와 같다. 별도 입력 검사 완주에서 타격 54/54가 같은 프레임·스텝이었고 최대는 5.1ms였다.
4. 전체 OGG·MP3 응답을 로컬 404로 바꾼 경우에도 퍼즐 8개 통과, 보스 1회 패배·재도전 승리, 엔딩과 새 게임 진입을 확인했다. 3차 정상 완주와 같은 경로에서 정상 204.512초(실제 소스 376회), 404 203.612초(0회)로 0.900초 차이였다. 같은 r2 짝비교는 204.786초와 203.974초였다. r3의 제출→조작 복귀는 정상 849.7~1,047.4ms, 404 852.5~1,038.9ms였다. 예상한 음원 404 외 콘솔·런타임 오류와 외부 요청은 양쪽 모두 0건이었다. [정상 재도전](../evidence/cp20-r2/round3/report.json) · [전체 404 재도전](../evidence/cp20-r2/retry-404/report.json) · [404 소스 기록](../evidence/cp20-r2/retry-404/audio-trace.json)

다섯 번의 브라우저 경로 실행은 각각 종료 코드 0이었다. 별도 수치 판정 명령 `python -B docs/evidence/cp20-r2/compare.py`는 `round1 / hitsWithin5_5ms` 한 건을 기록하고 종료 코드 1을 반환했다. 하트 간격 목표와 3차 타격 상한은 충족했다. 세 비교 경로 전체에 상한을 적용한 종합 판정에는 이 한 건이 남는다. 더 이른 물리·HUD 사건 순서를 변경하는 작업은 이번에 승인된 하트 소리 호출 범위를 벗어난다. [항목별 판정](../evidence/cp20-r2/comparison.json)

## 검증 범위와 사용자 결정

로컬 Windows·Edge에서 실제 입력, 공개 HP, 네이티브 재생 예약과 캠페인·보스·엔딩을 확인했다. 실제 부스 스피커의 출력, 체감 음량, 모바일 기기와 다른 브라우저의 음향 출력은 측정하지 않았다. 세 비교 경로와 추가 입력 경로에서 성공음 없는 실제 `heart:gained`는 0건이었다. 성공음이 없는 경우의 +150ms 정책과 오래된 성공음의 즉시 재생은 가짜 AudioContext에서 확인했다.

`TODO(design)`은 부스 기기에서 두 소리의 간격과 음량을 직접 듣는 검수다. 이번 구현에 추가 사용자 결정은 없었다. 기존 음원·판정·화면 타이밍은 이번 범위에 따라 보존했다. 시작 커밋 확인은 Master의 승인 기록에 근거한다. 외부 인증·설치·업로드 없이 루프백 서버로 검사했다. Git 명령 0회, `tools/control/cp.mjs` 0회, stage·commit·push 0회.

무결성 목록은 `python -B docs/evidence/cp20-r2/verify.py --seal`로 생성했다. 저장소 루트의 `python -B docs/evidence/cp20-r2/verify.py`는 보존 원본과 보고서를 포함한 산출물을 읽기 전용으로 다시 대조하고 목록 자체의 SHA-256도 출력한다. [검증 코드](../evidence/cp20-r2/verify.py)
