# G-02d · G-02d-r1

## 완료 내용

새 고정본 **cp21-r1**에서 네 맵의 열쇠 8개를 모아 퍼즐 8개를 풀고 보스를 쓰러뜨렸다. 엔딩에서 ‘새 게임’을 눌러 갸루 시작 지점으로 돌아가는 것까지 확인했다. [게임 실행](http://127.0.0.1:5173/checkpoints/cp21-r1/) · [오프라인 전후 비교](../evidence/cp21-r1/compare/index.html) · [퀴즈 비교 PNG](../evidence/cp21-r1/quiz-compare.png)

- **보스.** HP 30–21에서는 기존 충격파·가시를 쓴다. HP 20–11에서는 성당 종과 함께 바닥 8칸 중 3칸에 금이 간다. 1.2초 이상 예고한 뒤 해당 칸의 지지가 사라진다. 추락 시 하트 하나를 잃고 가까운 온전한 칸에 착지한다. HP 10–1에서는 충격파와 가시를 이어 쓴다. 첫 공격 종료와 두 번째 예고 사이 0.5초, 각 예고 1.2초 이상, 묶음 뒤 반격 시간 2초다.
- **단계 전환.** 파수꾼이 약 1초 비틀거리고 진행 중인 공격이 멈춘다. 배경은 보라에서 짙은 보라, 진홍색을 띤 보라로 바뀐다. G-02c의 타격 효과와 흔들림 수치를 재사용했다. 경고·단계음은 A-11의 `X02`·`bell:tick`·`X09`를 연결했다. 공포 아틀라스의 기존 유령 프레임으로 만든 부하 둘이 느리게 접근한다. 접촉 피해는 하트 1, 무적은 1초다. 부하 한 마리당 F 한 번, 빛 +1이며 보유 상한은 2다. 한 마리라도 남아 있으면 반격 시간에도 보스의 피해는 0이다.
- **열쇠.** 네 맵에서 자물쇠 Ⅰ·Ⅱ를 처음부터 표시한다. 획득한 열쇠는 HUD로 날아가고 같은 번호의 자물쇠가 반짝이며 ‘열 수 있음’으로 바뀐다. E를 누르면 열쇠가 자물쇠로 날아가 돌아가고, 걸쇠가 열린 뒤 기존 퍼즐이 시작된다. 실제 퍼즐 진입 뒤 HUD에 ‘사용함’을 표시한다. 일시정지하면 미완료 연출이 취소되며, 동작 줄이기에서는 바로 열린다. 수집 여부와 퍼즐 정답은 종전의 월드 모델이 각각 검증한다.
- **비교 자료.** 기존·신규 판의 같은 상자와 보스 HP 구간을 3프레임씩 짝지었다. 파일로 여는 비교 페이지에서 작은 프레임을 고르면 양쪽이 함께 바뀐다. 네 맵 시트에는 960×600 월드·퀴즈·선택 화면 12장을 4열 3행으로 배치했다. [비교 페이지](../evidence/cp21-r1/compare/index.html) · [검증 요약](../CP21_VERIFICATION.md)

### 공포 퀴즈 화면 관찰

월드와 퀴즈 양쪽에 보라색 벽돌, 아치 창, 장미와 커튼이 보인다. 월드에서는 여러 층의 발판과 상자·적·횃불에 작은 밝은 부분이 흩어져 있다. 퀴즈를 열면 왼쪽의 큰 연보라색 직사각형과 흰 시계판이 가장 밝은 면을 이룬다. 오른쪽에는 짙은 보기 네 개가 2×2로 놓인다. 보기 하나를 고르면 그 칸의 배경이 주황색으로 채워지고 시계판은 그대로다. 다른 세 맵에도 왼쪽 조작판과 오른쪽 보기 배치가 보인다. [네 맵 시트](../evidence/cp21-r1/quiz-compare.png)

첫 캠페인 캡처에서는 공포 배경의 위쪽만 먼저 그려졌다. 그 프레임을 보존하고 같은 고정본의 기존 공포 구간 점검 입구에서 키를 모아 상자를 다시 열었다. 시트의 공포 퀴즈 두 칸은 배경 이미지 디코드 완료 뒤 찍은 선택 전·선택 후 화면이다. 두 경우 모두 정답 제출 전이다. [처음 열린 프레임](../evidence/cp21-r1/browser/cp21-r1/horror-open.png) · [선택 전](../evidence/cp21-r1/browser/lock-input/horror-open-complete.png) · [선택 후](../evidence/cp21-r1/browser/lock-input/horror-selected-complete.png)

## 변경 파일과 SHA-256

기존 게임·목록·테스트 파일 9개를 수정하고 런타임·검사용 소스 10개를 추가했다. `game/world/src/`의 변경 파일은 `story-main.ts`, `story.css`, `key-locks.ts`, `key-display.ts` 네 개다. 아래 값은 최종 바이트의 SHA-256이다. 수정 전 해시는 보존 장부에 있으며 새 고정본, 보고서 두 개와 캡처·로그·검증 도구 등 모든 납품 파일의 개별 해시는 납품 장부에 있다. [착수 전 장부](../evidence/cp21-r1/baseline.json) · [수정 전후 대조](../evidence/cp21-r1/preservation.json) · [전체 납품 장부](../evidence/cp21-r1/files.sha256.json)

| 소스·목록 파일 | 구분 | 최종 SHA-256 |
|---|---|---|
| `game/boss/model.mjs` | 수정 | `c2a945947293409d79dd6c745630b5003408a021b1e6b7556330c7f2840b2e64` |
| `game/boss/renderer.mjs` | 수정 | `2cf9d3079ad03910636335d7d231e31fabbb39c01b651dd9dcbe0fb50c032c86` |
| `game/boss/runtime.mjs` | 수정 | `51b55177e2aae606ae65c2b8435ecc7892aa7b0de4b96cd6c09413982dcab432` |
| `game/browser-tests/g02d-battle.mjs` | 신규 | `a7dcf857c987d8c8dfd4e40fedf6684d397821d567174a2ba84d588e3094a67a` |
| `game/browser-tests/g02d-bot.mjs` | 신규 | `0aa941f99f262edc6324094da9a5d4088447dc1d6c69bc89026e2a95d84b5569` |
| `game/browser-tests/g02d-campaign.mjs` | 신규 | `0ab930f5a4ea668272a473ae7fb8955bd3e83d2acbd561c537096d97963a4904` |
| `game/browser-tests/g02d-evidence.mjs` | 신규 | `b090e44b0a1872928922e42f898381466257ab6bb95d33e6f7025607827a7c76` |
| `game/browser-tests/g02d-lock-input.mjs` | 신규 | `6cf48cbdca7e0a716b9bf1e6f16de2f8b677d816e10b6e7dd7bb39f9a9bc4847` |
| `game/browser-tests/g02d-observe.mjs` | 신규 | `9fbcec0f543ca90155fb64ee7cb583010ac6bede11bf1db18e8301e2475638e2` |
| `game/checkpoints/index.json` | 수정 | `fccddaedae0d660395569ec682d7f54d85efcb46e6da326220676fce4d21cf79` |
| `game/dev/index.html` | 수정 | `286eb0ee10d74f849490097d342663053a51fb88ef608f6d1f00e4dca84ed416` |
| `game/server.mjs` | 수정 | `6e362a6460226ad255071761df22f2d42d194b4b9bec86d5f03e741dfef98999` |
| `game/world/src/key-display.ts` | 신규 | `03ef41579d340d52b64d166a01dfd8bf672e117d1db08047e0552e048bace28f` |
| `game/world/src/key-locks.ts` | 신규 | `6ad1f489fdd2008141e60672f97fa251c6a3bb992886d1364a89c84827d6e3e9` |
| `game/world/src/story-main.ts` | 수정 | `1bcce9ea68061afcf2ebbb79fcc386534eeb93437dd1f46066294661bf92b527` |
| `game/world/src/story.css` | 수정 | `9fd7486ff552b69cf165cfd1b0a54bf3f93c33aa480ab6bf6e1dec4251b46981` |
| `game/world/tests/boss.test.mjs` | 수정 | `a9341a6807cd2fe5a5fd4705ac3e6abd472c429395b036e01ed1710cb91df796` |
| `game/world/tests/g02d-boss.test.mjs` | 신규 | `ffc8466412e888240347cf82c1faff6b28c9f82ab5e13d81d7f5c36794cd80a9` |
| `game/world/tests/g02d-keys.test.mjs` | 신규 | `bc955494011b408bf14ed469bdaf74c073c404d4c9ef4b263b10af74fe45fddb` |

새 고정본은 `game/checkpoints/cp21-r1/`에 있다. 매니페스트 SHA-256은 `5fc81023559536454addb7705eed54f290362e93e3b59d7cb44b822a760ce629`이다. 검증 자료는 `docs/evidence/cp21-r1/`, 검증 요약은 `docs/CP21_VERIFICATION.md`, 이 보고서는 `docs/specs/G-02d_BOSS_KEYS_QUIZCAPTURE.report.md`다. [고정본 매니페스트](../../game/checkpoints/cp21-r1/checkpoint.json)

## 테스트와 한계

Windows, Node 26.12.1, Phaser 3.90.0, TypeScript 7.0.2, Vite 8.3.6, 기존 Playwright 1.65.0-alpha-2026-10-30과 Microsoft Edge 158.0.4370.45를 사용했다. 서버는 로컬 5173 포트에서 실행했다. 고정본 시작 페이지·독립 퍼즐·매니페스트·개발 목록은 모두 HTTP 200이었다.

| 실제 명령 | 결과 |
|---|---|
| `python -B docs/evidence/cp21-r1/verify.py before` | 기준 커밋, cp20-r2, 명세·전달문·승인 범위 해시 일치. 착수 전 파일 1,811개 기록 |
| `node --test game/verification/session.test.mjs game/verification/guide.test.mjs game/verification/learning.test.mjs game/verification/video-proof.test.mjs game/verification/sudoku-challenge.test.mjs game/world/tests/*.test.mjs` | 수정 전 173/175, 최종 184/186. 같은 테스트 두 건 실패, 새 실패 0. [기준](../evidence/cp21-r1/baseline-tests.log) · [최종](../evidence/cp21-r1/regression.log) |
| `node --test game/world/tests/g02d-boss.test.mjs game/world/tests/g02d-keys.test.mjs` | 새 검사 11/11. 실제 두 임계값, Q로 임계값 건너기, 보호막·부하·빛·피격, 여덟 타일의 인접 안전칸, 연속 공격, 네 월드 키와 재시작·취소·시간 검증. [출력](../evidence/cp21-r1/g02d-tests.log) |
| `node --test game/world/tests/audio-*.test.mjs game/verification/audio-assets.test.mjs` | cp20-r2 오디오 회귀 35/35. [출력](../evidence/cp21-r1/audio-tests.log) |
| `node game/world/node_modules/typescript/bin/tsc --noEmit -p game/world` | 종료 0 |
| `game/world`에서 `node node_modules/vite/bin/vite.js build --configLoader runner --outDir ../../docs/evidence/cp21-r1/build` | 새 빈 증거 폴더에 24개 출력. 재확인 실행 종료 0, 두 실행의 파일명·바이트 모두 일치. 기존 1,600kB 청크 경고. [빌드 로그](../evidence/cp21-r1/build.log) |
| `XETOPIA_CHECKPOINT_BUILD=../../docs/evidence/cp21-r1/build`로 `node --import ./game/browser-tests/guide-checkpoint-source.mjs game/world/scripts/checkpoint.mjs cp21-r1` | 기존 로더로 새 고정본 생성. `python -B docs/evidence/cp21-r1/verify.py audio-manifest`로 이전 판과 같은 공용 오디오 86개의 크기·해시 확인 후 매니페스트에 기록 |
| `node game/world/scripts/verify-checkpoint.mjs cp20-r2` 및 `node game/world/scripts/verify-checkpoint.mjs cp21-r1` | 기존·신규 각각 24/24 |
| `node game/server.mjs`, `node game/browser-tests/g02d-campaign.mjs cp21-r1` | 네 맵의 열쇠 8개·퍼즐 8개, 보스 승리·엔딩·새 게임 통과. 페이지 오류·외부 요청 0. [캠페인](../evidence/cp21-r1/browser/cp21-r1/report.json) |
| `node game/browser-tests/g02d-campaign.mjs cp20-r2 baseline-final` | 이전 판에서 같은 경로·반격 방침으로 승리·엔딩·새 게임 통과. [기준 캠페인](../evidence/cp21-r1/browser/baseline-final/report.json) |
| `node game/browser-tests/g02d-lock-input.mjs` | 열쇠 없이 문구·흔들림·열린 창 0개, 연출 중 일시정지 취소, 390px 환경에서 동작 줄이기 입력과 같은 이벤트 안에 창 열림, 배경 디코드 뒤 공포 재캡처. [검사 결과](../evidence/cp21-r1/browser/lock-input/report.json) |
| `python -X utf8 -B docs/evidence/cp21-r1/compare.py baseline-final cp21-r1`, `node game/browser-tests/g02d-evidence.mjs` | 4038×1969 시트 생성. 네트워크 오프라인·파일 URL로 21쌍 42프레임 디코드, 390px 가로 넘침·HTTP 요청·오류 0. [오프라인 검사](../evidence/cp21-r1/compare/offline-check.json) |
| `python -X utf8 -B docs/evidence/cp21-r1/verify.py after` | 기존 고정본 전체, 빌드, dist, 보호 파일, 목록의 순수 추가·서버 안내 변경 대조. [보존 검사](../evidence/cp21-r1/preservation.json) |
| `python -X utf8 -B docs/evidence/cp21-r1/verify.py inventory` 및 `check-inventory` | 납품 파일별 SHA-256 생성·재대조. 장부 자신은 해시 대상에서 제외 |

### 실제 시간

| 고정본 | 보스 전투 시계 | 브라우저 조작 시작부터 엔딩 캡처 | 입장 → 승리 하트 | Q 적중 |
|---|---:|---:|---:|---:|
| cp20-r2 | 50.575초 | 54.142초 | 4 → 4 | 10 |
| cp21-r1 | **70.150초** | **74.324초** | **4 → 2** | **9** |

두 봇 모두 공개 관찰 상태를 읽고 이동·점프·F·Q 키를 입력했다. 반격 기회당 F 1회, 충전된 Q 최대 1회이며 부하는 별도로 공격했다. 적이나 플레이어의 위치·HP·퍼즐 결과를 주입하지 않았다. 새 판에서 첫 소환은 전투 시계 19.47초(HP 20), 두 번째는 38.04초(HP 10)에 관찰됐고, 각각 부하 수가 2→1→0으로 줄 때 보호막이 해제됐다. [전투 프레임과 사건](../evidence/cp21-r1/browser/cp21-r1/battle-frames.json)

cp21-r1 캠페인 입장부터 엔딩을 거쳐 새 게임 확인까지는 325.712초(5분 25.712초)였다. V00는 자연 종료까지 재생했고, 봇은 문제 풀이 방법을 이미 알고 있었다. cp20-r2 비교 경로에서는 재시청 건너뛰기를 사용했다. 첫 방문자의 읽기·풀이·재도전 시간은 실측하지 않았다. 명세 1.3절의 전체 10–15분·상한 15–20분과 현재 R10 표의 처음 하는 사람 목표 15–20분은 표현에 차이가 있다. 두 기준 모두 사람 대상 판정은 남아 있다. [R10 평가표](../design/10_PLAYTEST_RUBRIC.md)

| E 입력 → 열린 퍼즐 창 | 열쇠 Ⅰ | 열쇠 Ⅱ |
|---|---:|---:|
| 갸루 | 621.1ms | 314.9ms |
| 무인도 | 332.1ms | 305.6ms |
| 아이스 | 309.0ms | 306.8ms |
| 공포 | 312.0ms | 325.5ms |

브라우저의 키 입력 시각과 실제 `dialog[open]`이 생긴 시각을 대조했다. 8/8이 R8 상한 1,500ms 안이었다. 잠금 해제, 획득 비행, 같은 번호 자물쇠의 준비 상태도 8/8에서 확인했다. 가이드 문제의 개별 입력과 제출은 이후 캠페인 경로에서 검사했다. [열쇠별 사건·시간](../evidence/cp21-r1/browser/cp21-r1/keys.json)

### 고친 기존 테스트와 줄별 이유

기존 테스트 파일은 `game/world/tests/boss.test.mjs` 한 개만 고쳤다. 이전 봇이 보스의 왼쪽만 추적하고 초록 반격 구간에만 F를 눌러 새 부하와 꺼지는 칸에 대응할 수 없었다. 기존 승리·30회 F 타격·Q 실적·체력·쿨다운·2초 반격과 결과 계약의 모든 assertion을 유지했다. [변경한 테스트](../../game/world/tests/boss.test.mjs) · [입력 결정 함수](../../game/browser-tests/g02d-bot.mjs)

| 현재 행 | 이유 |
|---|---|
| 9 | 단위 검사와 브라우저 봇이 같은 관찰 상태에 같은 입력을 내도록 테스트 전용 함수를 가져온다. |
| 14 | 기존 가시 회피·보스 추적 계산에 바닥과 부하의 실제 위치를 함께 반영한다. |
| 15 | 안전한 칸과 지정한 상대에 맞춰 기존 A/D 키로 이동한다. |
| 16 | 기존 충격파를 접근 거리와 예고에 맞춰 실제 점프로 피한다. |
| 17 | Q를 허용한 테스트만 빛 두 개·방향·보스 빈틈이 맞을 때 발사한다. |
| 18 | 한 번의 스윙은 기존 공격 판정을 거친다. 부하를 향해서도 F를 입력할 수 있게 했다. |

## 원본 보존

착수 시 Master가 만든 `check-G-02d.json`에서 승인 범위 검사는 통과했다. C05의 실행 중 두 건은 V-03-r1·V-02-r6이며, 작업 기록에 두 영상 작업과의 병행 허용이 명시돼 있다. C01의 실행기 환경 변수, C08의 조사 한도와 샌드박스 항목, C13의 디자인 선호 항목은 경고로 기록됐다. 샌드박스 계정의 `git rev-parse HEAD`는 소유자 차이로 실패했다. 실제 체크아웃의 `.git/HEAD`와 `refs/heads/master`를 읽어 기준 커밋 `3ef5c4669710192219985e29feb143a9fc98ffba`를 확인했다. `cp20-r2/checkpoint.json`의 착수 전·후 SHA-256은 `a4ddcada36066381c5a1ac7697f785cafe78f5384a9513add8c7c7e763dfe3e3`이다. [착수 전 승인 검사](../control/out/check-G-02d.json) · [시작 해시](../evidence/cp21-r1/baseline.json)

기존 고정본 25개의 페이로드 995개와 매니페스트 25개, dist 98개, 미니게임 55개, 공용 오디오 86개, 게임 아트 29개, 보호 원본과 승인 스토리의 전후 해시가 일치한다. 기존 인덱스와 개발 목록에서 새 항목만 제거하고, 서버의 안내 주소만 원복해 계산한 SHA도 각각 착수값과 일치한다. `docs/control/` 74개 파일은 패키징 직후와 최종 검사의 별도 관측에서도 동일했다. 병행 작업 중인 `video/`는 열거나 해싱하지 않았다. [보존 검사](../evidence/cp21-r1/preservation.json)

## TODO(design)

- Master와 사용자가 4×3 시트를 보고 공포 퀴즈에서 유지하거나 조정할 색·그림을 결정한다.
- 4하트로 처음 플레이하는 사람의 보스전 60–120초 체감과 캠페인 전체 시간을 확인한다.

## 자체 추론

첫 600ms는 한 캠페인에서 처음으로 자물쇠를 여는 경우에 적용했다. 다른 새 자물쇠는 맵이 바뀌어도 300ms이며, 이미 연 상자의 퀴즈를 닫았다 다시 들어갈 때는 즉시 열린다. Q가 HP 21에서 명중하면 기존 피해 2를 모두 주고 19에서 새 단계로 전환한다. 붕괴 패턴은 좌우 끝을 포함해 어느 위치에서나 인접한 온전한 칸에 닿도록 정했다.

## 명세 이탈

실행 중 `docs/control/` 쓰기가 금지돼 있어, 그곳의 결과를 교체하는 `cp.mjs check`를 다시 실행하는 대신 Master의 착수 직전 검사와 이번 실행의 독립 해시 대조를 사용했다. 그 밖의 게임·캡처·고정본 쓰기는 명세의 허용 경로에서 수행했다. [승인 범위와 병행 기록](../control/tasks/G-02d.json)

## 알려진 문제

- 전체 회귀에서 기존 T14 두 건이 남는다. `quiz-theme.test.mjs` 11행은 과거 `choice.mjs` 원문과의 차이, 21행은 과거 `island.test.mjs` 해시와의 차이다. 수정 전후 테스트 이름과 실패 지점이 일치한다.
- 첫 빌드에서는 PowerShell이 Vite의 기존 대형 청크 경고를 오류로 처리해 종료 코드를 보존하지 못했다. 같은 인자로 직접 실행해 종료 0과 기존 24개 출력의 바이트 일치를 확인했다.
- 이전 판 비교 1차에서는 엔딩 캡처 뒤 새 게임을 누르는 단계가 빠져 새 게임 상태 검사가 실패했다. 테스트 경로에 버튼 입력과 새 실행 ID 확인을 추가한 뒤 이전 판과 새 판 모두 끝까지 통과했다. [1차 기록](../evidence/cp21-r1/browser/cp20-r2/report.json) · [이전 판 최종](../evidence/cp21-r1/browser/baseline-final/report.json)
- V21의 조건은 해당 시도에서 보스 HP가 실제로 0이 된 승리다. 브라우저에서 승리 수락·엔딩 화면을 확인했다. 고정본에는 V00 영상이 들어 있으며 V21 영상 파일 재생과 현장 음향 청취는 이번 검사 범위 밖이다. [영상 연결 계약](../design/04_GAME_INTEGRATION.md)

## 커밋 여부

커밋 0건. Git 인덱스·원격·계정 설정 변경, 설치, 외부 업로드는 없었다. 인증 없이 로컬 서버와 설치된 브라우저로 검증했다.
