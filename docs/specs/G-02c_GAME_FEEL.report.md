# G-02c · G-02c-r1

## 완료 내용

새 고정본 `cp19-r1`에서 F와 Q의 적중, 플레이어 피격, 빙판 감속, 공포맵의 종 장치를 구현했다. 적중 시 월드와 보스 물리 시계가 멈춰 있는 동안 그림은 계속 움직인다. 플레이어는 그림만 8px 밀렸다 돌아오고, 살아 있는 적은 순찰선과 바닥이 허용하는 범위에서 최대 18px 밀린다. 마지막 한 하트와 보스 Q에서만 카메라가 흔들린다.

얼음 최고 속도는 120px/s이고 가속 600, 반대 제동 900, 무입력 감속 240을 적용했다. 얼음에서 점프하면 이륙할 때의 가로 속도를 유지한다. 성당 종은 반초 박자를 첫 1초만 보여 준다. 3초라고 생각할 때 E, 클릭 또는 터치로 멈춘다. 실제 시간과 이른지 늦었는지가 한 줄로 0.8초간 나온다. 하트 손실 없이 다시 시도하며, 세 번째·여섯 번째 실패 뒤에는 실시간 시범이 나온다. 2.70~3.30초 성공 범위는 매번 같다.

일반 캠페인은 V00 전체 재생부터 무오답·무패 엔딩과 새 게임까지 통과했다. 검수 주소는 [실제 cp19-r1](http://127.0.0.1:3965/checkpoints/cp19-r1/)이다. 비교 페이지에는 같은 장면의 이전·현재 프레임과 종 판정 화면을 나란히 놓았다. [비교 페이지](../evidence/cp19-r1/compare/index.html) · [검증 요약](../CP19_VERIFICATION.md)

## 변경 파일과 SHA-256

| 경로 | 변경 |
|---|---|
| `game/world/src/feel.ts`, `vfx.ts` | 새 고정 스텝 시계, 연출 수치, 사건, 팔레트, 화면 합성 |
| `game/world/src/{gyaru-model,terrace-model,horror-model,hearts}.ts` | 순찰 범위 밀림, 얼음, 종 판정·스냅숏, 효과 사건 |
| `game/world/src/{art,gyaru-scene,island-scene,ice-scene,horror-scene,story-main}.ts` | 실제 아틀라스 채색, 월드의 표시·입력·그림 시계·상호작용 |
| `game/world/src/story.css`, `game/world/index.html` | 종 결과 줄·하트 효과의 작은 캔버스 |
| `game/boss/{model,runtime,renderer}.mjs` | 기존 반격 판정에 시간·피격·그림 반응 연결 |
| `game/vfx/pixelfx/**`, `game/vfx/xetopia/impact-particles.js` | 원본 모듈·라이선스·고지 34개, 출처 장부, 별·연기·빛 조각 |
| `game/world/tests/{ice,horror}.test.mjs`, `feel-*.test.mjs` | 기존 검사 2줄 갱신, 새 단위 검사 12개 |
| `game/browser-tests/feel-{campaign,compare,device,hurt,layout,observe,performance,scenarios}.mjs` | 실제 조작, 프레임 채집, 접근성·성능·오프라인 검증 |
| `game/checkpoints/index.json`, `game/dev/index.html`, `game/server.mjs` | 새 항목과 실행 안내 주소 |
| `game/checkpoints/cp19-r1/**` | 페이로드 24개와 매니페스트 |
| `docs/evidence/cp19-r1/**`, `docs/CP19_VERIFICATION.md`, 이 보고서 | 비교·측정·재현 자료 |

허용 범위에서 기존 파일 20개를 수정하고 납품 장부를 포함해 파일 498개를 추가했다. 캡처·실험·빌드 출력이 포함된 수치다. 파일별 SHA-256 및 변경 전 해시는 납품 장부에 있다. 장부 자체의 해시는 `delivery.py --verify`가 출력한다. [전체 파일 장부](../evidence/cp19-r1/delivery-files.json) · [빌드 대조](../evidence/cp19-r1/bundle.json) · [pixelfx 출처와 원본 SHA](../../game/vfx/pixelfx/PROVENANCE.json)

| 주요 파일 | SHA-256 |
|---|---|
| `game/checkpoints/cp19-r1/checkpoint.json` | `45f68038497f2fd7fcbabb0defa6b75388454679ccac642230ab0880a397a25b` |
| `game/world/src/feel.ts` | `83e6fe6f35000dfe955ecc11cb3f9c946544b1aba5576d295bd36068158f457b` |
| `game/world/src/vfx.ts` | `02fc5de094e22f8a6175d981b3adc38b76f3a02db31786869dfa3ab4eb0ec87f` |
| `game/world/src/horror-model.ts` | `aa2bb2b27a4f83ac50a46a3eeb301bc58a524cfbc604cd1b6aa430883c0fe6c5` |
| `game/world/src/terrace-model.ts` | `4f6765bd04951b3fe5d82b4928728ab0378246d103d76cb743b864a463405915` |

## 검사와 한계

아래 PowerShell 명령에서 `$base`는 AGENTS.md의 session, guide, learning, video-proof, sudoku-challenge 테스트 5개다. `$old`는 월드 테스트에서 film-player, hearts-*, feel-*를 제외한 CP16 묶음이다. 브라우저 명령의 `XETOPIA_URL`과 `XETOPIA_EVIDENCE`는 각 결과 장부에 해당하는 판과 출력 디렉터리를 지정했다.

| 실제 실행 | 결과 |
|---|---|
| `python -B docs/evidence/cp19-r1/verify.py before` | 시작 SHA 37/37, 명세·전달문·범위 해시 일치. [기준](../evidence/cp19-r1/preflight.json) |
| `node --test @base game/world/tests/*.test.mjs` | 실행 전 128/130. 최종 140/142. 두 실패는 모두 기존 `quiz-theme.test.mjs`의 11행·21행 테스트다. [실행 전](../evidence/cp19-r1/baseline-tests.log) · [최종](../evidence/cp19-r1/regression-final.log) |
| `node --import ./docs/evidence/cp17-r1/guide-input-path.mjs --test @base @old game/verification/guide-integration.test.mjs` | CP18과 같은 122/124, 같은 두 실패. [원출력](../evidence/cp19-r1/cp16-regression.log) |
| `node --test game/world/tests/hearts-*.test.mjs`, `node --test game/world/tests/feel-*.test.mjs` | 하트 15/15, 손맛 12/12. 고드름 3곳 무피격과 종 양쪽 경계도 통과. [하트](../evidence/cp19-r1/hearts.log) · [손맛](../evidence/cp19-r1/unit-and-ice.log) |
| `node --test game/verification/film-server.test.mjs game/verification/film-results.test.mjs` 실행 후 CP18·CP19 각각의 `film-checkpoint.mjs`를 `--import`해 `film-results` 재실행 | 기존 7/7, cp18 6/6, cp19 6/6. [서버·기존 영상](../evidence/cp19-r1/film-baseline.log) · [cp18](../evidence/cp19-r1/cp18-film.log) · [cp19](../evidence/cp19-r1/film-final.log) |
| `game/world`에서 `node node_modules/typescript/bin/tsc --noEmit`, `node node_modules/vite/bin/vite.js build --configLoader runner --outDir ../../docs/evidence/cp19-r1/build` | 종료 0. 첫 시안은 `round1/build`에 별도 출력. 기존 대형 청크 경고. [최종 빌드 출력](../evidence/cp19-r1/build.log) |
| `XETOPIA_CHECKPOINT_BUILD=../../docs/evidence/cp19-r1/build`로 `node --import ./game/browser-tests/guide-checkpoint-source.mjs game/world/scripts/checkpoint.mjs cp19-r1`, `node game/world/scripts/verify-checkpoint.mjs cp19-r1`, `python -B docs/evidence/cp19-r1/verify.py bundle` | 새 고정본 생성, 빌드 파일과 매니페스트 24/24 일치. |
| `node game/browser-tests/feel-campaign.mjs` | cp18 비교, cp19 일반과 동작 줄이기 모두 실제 엔딩. 일반은 V00 전체 재생, 보스 Q 8회 적중, 퀴즈·실전 오답 0, 콘솔 오류·외부 요청 0. 동작 줄이기와 이전 판은 재시청 건너뛰기를 사용했다. [일반](../evidence/cp19-r1/final/campaign/report.json) · [동작 줄이기](../evidence/cp19-r1/final/campaign-reduced/report.json) |
| `node game/browser-tests/feel-device.mjs`, `feel-layout.mjs`, `feel-hurt.mjs` | 키보드·마우스·터치의 종 결과, 같은 D 입력 이동, 네 화면 크기의 접촉, 실제 하트 1일 때 카메라·X의 그리기 알파를 기록. [종·이동](../evidence/cp19-r1/final/device/report.json) · [화면 크기](../evidence/cp19-r1/final/layout/report.json) · [피격](../evidence/cp19-r1/final/hurt-verified/report.json) |
| `node game/browser-tests/feel-scenarios.mjs`, `node game/browser-tests/feel-scenarios.mjs --round3` | cp18 씨앗·서툰 입력·학습 시간으로 20판씩 실행. 종 E만 별도 난수열로 2.5~3.5초에 입력. [납품 수치](../evidence/cp19-r1/scenarios.json) · [대안 실험](../evidence/cp19-r1/round3-scenarios.json) |
| `node game/browser-tests/feel-performance.mjs` | 보스 렌더러로 Q·하트 손실을 동시에 재생해 60Hz 간격 측정. [프레임별 원자료](../evidence/cp19-r1/performance/results.json) |
| `python -B docs/evidence/cp19-r1/vfx-style/study.py` 및 `vendor.py`, `rubric.py`, `compare/build.py`, `node game/browser-tests/feel-compare.mjs` | A/B/C 시트·MP4 15쌍과 원본 34개 바이트 대조. 파일로 연 비교 페이지에서 1280px·320px 각각 이미지 24장, 링크 64개 확인. MP4 15개 모두 끝까지 재생. 가로 넘침·오류·외부 요청 0. [스타일 선택](../evidence/cp19-r1/vfx-style/choice.md) · [오프라인 검사](../evidence/cp19-r1/compare/check.json) |
| `python -B docs/evidence/cp19-r1/verify.py after`, `python -B docs/evidence/cp19-r1/delivery.py`, 이어서 `delivery.py --verify` | 보호 장부 작성 시점 이후 54,615개 일치. 납품 장부 검사는 보호 파일 갱신 한 건을 별도 집계한다. [보존 기록](../evidence/cp19-r1/preservation.json) · [납품 파일](../evidence/cp19-r1/delivery-files.json) |

기존 테스트는 두 줄을 고쳤다. `ice.test.mjs` 6행은 120px/s에서 무입력으로 29.5px 이동하고 반대 입력 16스텝에 멈추는지 검사한다. `horror.test.mjs` 9행은 3초가 되어도 다리가 닫혀 있고 E 판정 직후에만 열리는지 검사한다. 같은 테스트에서 이후의 바람·열쇠·사다리·퀴즈·출구를 계속 검사한다.

## 루브릭

| 항목 | 최종 관측 |
|---|---|
| R2 입력 | 기본 F 10.8ms, 빙판 D 13.5ms, E·클릭·터치 결과 최대 34.6ms. 동작 줄이기는 각각 10.1, 17.9, 32.2ms. |
| R3·R13 결과 | 이른 실패, 늦은 실패, 성공과 시범을 한 줄로 확인했다. 네 크기에서 결과 줄과 HUD·목표 줄 겹침 0. |
| R6 타격 | 적중 70ms·3채널, 처치 110ms·2채널, 월드 피격 90ms·3채널, 보스 F 60ms·2채널, Q 100ms·3채널, 보스 피격 90ms·3채널. 시간 정지, 색·입자, 변위로 묶어 셌다. 정지 중 찍힌 실제 렌더 프레임은 각각 4, 6, 5, 3, 6, 5장이다. |
| R7 가독성 | 기본 캠페인 628프레임에서 효과가 캐릭터와 일부 겹친 경우 280, 캐릭터 충돌 상자나 접촉 주변 발판 상단의 절반 이상을 덮은 경우 0. 동작 줄이기 628프레임에서도 절반 이상 가림 0. 320px 추가 검사 140프레임 중 목표 패널 여백과 1~4 논리 픽셀이 만난 경우 6, 실제 글자 영역과의 교차 0. |
| R7·R9 피격 표시 | 일반은 무적 구간에 투명도 최저 0.42, 0.5 아래로 10회 내려갔다. 콘택트부터 무적 해제까지 약 1.10초로 히트스톱을 포함한다. 3·2하트 흔들림 0, 1하트 실측 3.56px. 동작 줄이기는 알파 1, 번쩍임 0프레임, 흔들림 0px. 보스 Q 가로 흔들림은 일반 최대 4.75px, 동작 줄이기 0px. |
| R9 얼음 | 약 1초 D 입력으로 땅 181.5px, 빙판 110.5px. 최고 속도 180/120px/s와 초기 가속 차이를 포함한다. 얼음 발판 y=548, 2층 고드름 끝 최대 y=376. 실제 입력 봇은 세 고드름을 모두 지나고 하트 4개를 유지했다. |
| R10·R12 운영 | V00 포함 무오답 4분 18.9초. 서툰 봇은 cp18 중앙값 6분 34.4초, cp19 6분 40.1초, 각각 20/20 완주. 종 시도 총 32회 중 이르거나 늦은 입력 12회. 목표 15~20분과 학생 완주율은 현장 검수가 남는다. |
| R14 스타일 | 실제 맵·보스 캡처 위 15개 지점에서 A/B/C 비교. 윤곽·팔레트·박자·가림·동작 줄이기 점수 합계 5/10, 10/10, 7/10. 모두 B로 연결했다. 7색은 실제 배경·아틀라스 픽셀에서 추출했다. |
| 성능 | Edge 157.0.4341.60, 1280×800. 동시 효과를 재생한 95프레임 간격 중앙값 16.7ms, p95 16.9ms, 최대 66.7ms. 첫 중첩에서 렌더 호출 최대 82ms, 60Hz 기준 6프레임 누락. 두 번째부터 다섯 번째 중첩까지 각 0. 같은 렌더러의 대조군은 0. |

전체 렌더 프레임에서 어떤 픽셀이 HUD 영역과 겹쳤는지, 시뮬레이션이 언제 다시 진행됐는지, 측정의 기준과 샘플을 보존했다. 성능 동시 재생은 별도의 로컬 렌더러 시험이다. 실제 캠페인의 완료 시간·결과는 고정본에서 따로 측정했다. [루브릭 원자료](../evidence/cp19-r1/rubric.json) · [320px 글자 검사](../evidence/cp19-r1/final/text-coverage/320/frames/events.json)

## 개선 라운드

1. 비교 결과로 B를 적용했다. 첫 게임에서 320px의 길 안내가 실패 문구 끝과 겹쳤고, 흰 타격 실루엣에서 적의 눈과 사각 효과 경계가 두드러졌다. [첫 화면](../evidence/cp19-r1/round1/device/early3-320.png) · [첫 타격](../evidence/cp19-r1/round1/campaign/frames/gyaru-enemy.png)
2. 종을 조작하는 동안 중복 길 안내를 가리고, 원본 아틀라스의 짙은 눈·외곽선을 보존했다. 접촉광 끝을 둥글게 감쇠시키고 별의 크기를 1→1.9로 조절했다. 타격 정지·하트·판정 수치는 유지했다. 320px에서 실패 문장 전체와 타격 중인 적의 얼굴을 다시 확인했다. [최종 화면](../evidence/cp19-r1/final/device/early3-320.png) · [최종 타격](../evidence/cp19-r1/final/campaign/frames/gyaru-enemy.png)
3. 목표 플레이 시간 미달을 대상으로 모델에서 허용 상한 조합을 시험했다. 정지 120ms, 빙판 110px/s, 결과 1.2초를 조합하자 기존 공격 입력 간격으로 갸루 적을 처리하지 못해 30분 관측 한도 내 완주가 0/20이었다. 2차 값을 납품했다. 처음 보는 효과의 생성 비용은 남았다. 이후 검토할 대안은 전투 진입 전에 효과 프레임을 여러 프레임에 나누어 준비하는 것이다.

## 원본 보존

시작 커밋과 cp18-r1 매니페스트, 승인 범위 SHA 및 입력 SHA 37개가 일치했다. 원본 미술, 벤더 자료, 미니게임·문제·영상, 기존 체크포인트, `game/world/dist` 98개를 포함해 보호 대상으로 집계한 54,615개는 첫 장부를 만든 뒤 변경 0개였다. 체크포인트 목록에서 이번 항목만 빼면 원래 바이트가 그대로 복원된다. 첫 장부 전의 보호 파일 갱신 한 건은 아래에 기록했다. [보존 장부](../evidence/cp19-r1/preservation.json)

## TODO(design)

축제에서 처음 하는 학생의 읽기·풀이 시간을 포함해 15~20분과 무도움 완주율 80%를 확인해야 한다. A/B/C 선택과 가림 평가는 engineering의 화면 관측이며 최종 미술 승인은 design에 남긴다.

## 자체 추론

종의 0.0초를 출발 신호로, 그 뒤 반초 여섯 간격을 3.0초로 구현했다. 편집 금지인 기존 길 안내가 숨겨야 할 초를 계속 출력하므로 허용된 `story-main.ts`와 CSS에서 종 장치 전용 표시를 맡았다. 브라우저는 저장소에 설치된 Playwright의 Edge 채널을 사용했다. 샌드박스의 Git 소유권 조회 실패는 실제 전달 전 검사와 읽기 전용 브랜치 ref로 대조했다.

## 명세 이탈

공통 규칙의 사전 검사 `node tools/control/cp.mjs check G-02c`를 engineering에서 재실행해 명세 밖의 `docs/control/out/check-G-02c.json`을 한 번 갱신했다. 전달 전 실제 사용자 계정 기록은 18:52:28.628 UTC 기준 C01·C07·C08 WARN, 나머지 PASS였다. 재실행은 샌드박스의 기준 커밋 조회(C04)와 자기 실행 프로세스 조회(C05)가 FAIL이었다. 갱신된 파일은 1,840,644바이트, SHA-256 `6c2b537ca84f4f8ca54446ecddf3538f72596402d2fe80fd8da7b52b2b6d87c4`다. 이 한 건으로 명세 전체 보존 조건은 미충족이다.

## 알려진 문제

첫 보존 집계에는 전역 보호 패턴에 잡힌 승인된 `game/checkpoints/index.json`이 포함됐다. 원래 목록의 바이트를 따로 검증해 승인된 추가로 분류했다. 피격 검사의 첫 계측기는 브라우저가 Blob으로 올린 아틀라스의 원래 파일명을 찾지 못했다. 실제 프레임 좌표·크기로 식별하도록 고친 뒤 두 설정에서 다시 측정했다. 320px의 여백 교차, 첫 복합 효과의 프레임 손실, 봇 운영 시간은 루브릭 표와 원자료에 남겼다.

## commit 여부

Git stage·commit·push 0건. 설치·외부 업로드·인증 작업 0건. 게임 페이지가 보낸 외부 요청 0건. 기준 브랜치 ref는 `99139017070ab62bfb198d2440c0d43d185ee0d5`다.
