G-02b / G-02b-r1

## 완료 내용

기준 커밋 `99139017070ab62bfb198d2440c0d43d185ee0d5`와 cp17-r2에서 하트 규칙을 구현해 cp18-r1을 만들었다. 기본 회귀에서 실패 2건이 남아 명세 §10 전체 통과 판정은 보류한다. [cp18-r1 게임](http://127.0.0.1:12531/checkpoints/cp18-r1/) · [파일로 여는 비교 페이지](../evidence/cp18-r1/compare/index.html) · [검증 요약](../CP18_VERIFICATION.md)

월드·퀴즈·세 가이드·보스에서 네 하트를 사용한다. 월드 피격 무적은 1초다. 선택한 새 오답은 −1, 빈 제출·같은 오답·가이드 학습 단계는 0이다. 검증된 최초 통과만 최대 4까지 +1을 준다. 퀴즈 설명은 0.7초, 가이드 결과는 0.8초 뒤 닫힌다. 보스 HP 30, 반격 2초, 두 번 패배한 뒤 경고 도움은 유지했다. 이벤트 이름 5개를 `hearts.ts`에 모았고 이번 규칙에서 사용하는 사건을 월드가 발행한다. 보너스 지급·음원은 추가하지 않았다.

0이 되면 시작·안전 위치, 열쇠, 적, 이동 장치를 초기화한다. 푼 상자와 검증된 장치 효과·가이드 학습·마지막 판은 남는다. 공포 보스 패배는 최상층에서 네 하트로 재도전한다. 같은 곳 실패는 맵마다 누적되어 세 번째부터 힌트나 예고만 바뀐다. 새 게임에서 횟수와 결과를 비운다.

## 변경 파일

아래는 게임·목록·검사 소스 35개의 최종 해시다. 새 고정본의 매니페스트는 `174f08984d50eac6fc90b3d46df65f7bdb9887cb01eb57340542211b78dfdec0`이다. 매니페스트에 빌드 페이로드 24개의 상대 경로·바이트·SHA-256이 들어 있다. 두 보고서·브라우저 캡처·비교 페이지·중간 측정과 검사 로그를 포함한 파일별 전체 목록도 제공한다. [최종 묶음](../evidence/cp18-r1/bundle-shipped.json) · [전체 납품 파일과 SHA-256](../evidence/cp18-r1/delivery-files.json)

| 파일 | SHA-256 |
|---|---|
| `game/boss/model.mjs` | `905e7e08ce5ea7c443abfbcbbf862fa729df8d7000187de84cb27bab9a3db9f0` |
| `game/boss/renderer.mjs` | `09616ccee8a03506dc22c55fc22379e4109139ada5dc0345c95bd6057cc695db` |
| `game/boss/runtime.mjs` | `d408c4aa981a632f80e27a5419f6eba2566b96d5cb36156025db2653f97a7369` |
| `game/boss/style.css` | `87eb789b0bdd52e701bb7c43bbc9c4c79f1e3b35542911d86b1a11da19ee8b7c` |
| `game/browser-tests/hearts-campaign.mjs` | `9174f7106dbc9f0fbd4f4e555c048d995df1f776050c38ce91dee4e3614aa68c` |
| `game/browser-tests/hearts-guide-retry.mjs` | `8e2ede5df0801b6c6383cce81389129c035b939de91b830a8096a9b8f0da35de` |
| `game/browser-tests/hearts-hazards.mjs` | `aa89c8635f9f70c919a9af7d0ae4259d85758e606a9c17a03428053cb0fbd8c9` |
| `game/browser-tests/hearts-lines.mjs` | `e28516a6c28617dd1838f5ff566705901697c661a5a525ae5d1726c3d911112b` |
| `game/browser-tests/hearts-restart.mjs` | `2024fd4c1325de95dec6de3080e0d90169c79b66beb91b61afb160f5b7ca2ddd` |
| `game/browser-tests/hearts-scenarios.mjs` | `7ded5c81216c7bf57ce8666795c46e0ea769359ba68179a851d90760102b34da` |
| `game/checkpoints/index.json` | `2ed9fa8edb8ece78d934ac5e7ee119c920a1a770e9bbd9d0ee384e8799822c47` |
| `game/dev/index.html` | `002366f654b0ca4386cb55314efb4a03933314c8ad45ad7b4d67e743dfa2b44d` |
| `game/minigames/choice.css` | `d2c296b790f56fe407df69d3d6449dd5544562a93b0f16baa8541843120b5b8a` |
| `game/minigames/choice.mjs` | `7723749f9137be5063fd7fe74dadddbe9afd64aae76370d5a113db2968bd8139` |
| `game/minigames/guide-contract.mjs` | `34333c226489d35d529aa391b580496e11769298dc272f72ef2fc5e35fee3acb` |
| `game/minigames/guide-host.css` | `48145afcc3b36a8c0267d6235e261c4c9ac9d846ee40b3e5f332c060f068c6e4` |
| `game/minigames/guide-host.mjs` | `30b3ba9db56ea896cf63a3d4eedb3cb695b530340d97cc3ab3932a7fb56e0db0` |
| `game/server.mjs` | `51657f27fc19fab9a57726c39d698a8f952560dfbfcab5108a83bfb92f78e100` |
| `game/world/index.html` | `2ecc6342b21e74056fcb4ad134fdeae6998775bcdee6e3c50dcdab15fb5a5f65` |
| `game/world/src/bridge.ts` | `fb10227428370693c9249376a29caf2c5544f0e0b90ee0bc93d7b7427864bedd` |
| `game/world/src/campaign.ts` | `e484796e743c3ea3a14f3673e58f54c81ddf1f2de3f4f35cba68519947788a89` |
| `game/world/src/guidance.ts` | `01407d51cf8822e3bdc9143e768b66ca672a8af03df7fe5feb794288f5fb08a8` |
| `game/world/src/gyaru-model.ts` | `ecffa294512c13978155d72a6d522e634eea9390df35053cefb5e52d2379117d` |
| `game/world/src/hearts.ts` | `44e40a451c2ffc30cc3723223ec0edd1ec3c9ddcb3060e41b1d4c819ed9ba404` |
| `game/world/src/horror-model.ts` | `877b7d9d637051e028c72588ddc38dd56fd7d6851497b455d9f9067a25d612f7` |
| `game/world/src/story-main.ts` | `76bf732fe608017340d76307de7b36b830a7c7a6fa0af94f4b3fb4618555782b` |
| `game/world/src/story.css` | `1ff5878f239eccfd951d362b53752071f061cd0dbf8a2a253a63c8a6368ccd24` |
| `game/world/src/terrace-model.ts` | `8ef215afb6bd8705e9a286f5f75db913b4a56a4fcfdca4d3572293415bb35cb1` |
| `game/world/tests/boss.test.mjs` | `e8e9702563b5df729c7e8a004f543f17d65fd47afcb2ebb907586b4bc8692766` |
| `game/world/tests/gyaru-path.test.mjs` | `7893797011d7c09e0522582440933d9ecad08cae1aabfbf77688b0a13623843e` |
| `game/world/tests/hearts-guides.test.mjs` | `de787e6e2e7392e34565554665c2e7a3682fd0ed9507508d0f94387ab7aa4ce9` |
| `game/world/tests/hearts-world.test.mjs` | `bd6dde47d17d859f538c044848add3025b9e9978aec7fc2096529bb4c1b9895c` |
| `game/world/tests/horror.test.mjs` | `cbfb23826f4223095d5c88056ee815eb0bad767fe8755485dd967ea9e7324a3b` |
| `game/world/tests/ice.test.mjs` | `589f5b7e2f57ee76152e11b7ae5efb9fbff6cace7325d8ae90a02651378e975b` |
| `game/world/tests/island.test.mjs` | `27ac40574084bd3ba94223516e0a2e47b74b0e178ce06a75b61ca78c7ab9c2d6` |

## 가이드 오답 신호

| 가이드 | 확인한 실제 상태 전이 | 동일 판의 기준 |
|---|---|---|
| 스도쿠 | 실전 `phase=challenge`에서 답·작업칸 편집이 `bridgeChecked[2]`를 false로, `b-check` 클릭이 true로 바꾼다. 실전 입력은 `bridge[2]`다. | 답과 키 정렬한 작업칸. `challengeMarks`는 이번 실전 제출 신호로 사용하지 않는다. |
| 전력망 | 회선 편집이 `checked.challenge`를 false로, 확인 버튼이 true로 바꾼다. | 선택한 회선 ID를 정렬한다. |
| 아카리 | 판 편집이 `checked.challenge`를 false로, 확인 버튼이 true로 바꾼다. | 전구 좌표 집합을 정렬한다. 답과 무관한 연필 표시·도구 변경은 제외한다. |

같은 실전 단계 안의 false→true와 제출 전후 같은 판을 대조한 뒤 독립 검증에 실패한 새 판만 기록한다. 이전에 감점한 판은 닫고 다시 열어도 추가 감점하지 않는다. 세 가이드 모두 신호를 구분했다. 실전 결과 화면만 위조한 경우에도 해답·연습 증거 검증이 필요하다. 스도쿠에서 0이 된 뒤 실제 길로 다시 올라가 마지막 답 6과 연습 증거가 복원되고 같은 판의 재확인은 0, 정답은 1회만 부여되는 것까지 확인했다. [재진입과 수동 복귀](../evidence/cp18-r1/guide-retry/report.json)

## 테스트와 한계

저장소 루트 PowerShell 기준이다. `$baseTests`는 AGENTS.md에 명시된 session, guide, learning, video-proof, sudoku-challenge 다섯 파일이다. `$oldTests`는 world/tests의 기존 파일에서 film-*과 hearts-*를 뺀 목록이다.

| 실제 명령 | 결과 |
|---|---|
| `node tools/control/cp.mjs check G-02b` | 실제 사용자 계정의 전달 직전 기록은 C01·C07 WARN, 나머지 11개 PASS. 샌드박스의 중복 조회는 보호 출력 기록 전 종료. SHA 6/6, HEAD·명세·전달문·승인 범위·허용 경로 독립 대조. [사전 검사](../evidence/cp18-r1/preflight.json) |
| `node --test @baseTests game/world/tests/*.test.mjs` | 128/130, 실패 2. [원출력](../evidence/cp18-r1/regression-final.log) |
| `node --import ./docs/evidence/cp17-r1/guide-input-path.mjs --test @baseTests @oldTests game/verification/guide-integration.test.mjs` | 122/124, 같은 실패 2. CP17에서 검증한 인수인계 백업 경로 사용. [원출력](../evidence/cp18-r1/cp16-regression.log) |
| `node --test game/world/tests/hearts-*.test.mjs` | 15/15. [원출력](../evidence/cp18-r1/hearts-unit.log) |
| `node --test game/verification/film-server.test.mjs game/verification/film-results.test.mjs` | cp17-r2와 서버 7/7. [원출력](../evidence/cp18-r1/cp17-film.log) |
| `node --import ./docs/evidence/cp18-r1/film-checkpoint.mjs --test game/verification/film-results.test.mjs` | 주소만 cp18-r1로 연결해 동일 영상 판정 6/6. [원출력](../evidence/cp18-r1/cp18-film.log) |
| `game/world`에서 `node node_modules/typescript/bin/tsc --noEmit` 및 `node node_modules/vite/bin/vite.js build --configLoader runner --outDir ../../docs/evidence/cp18-r1/build` | 모두 종료 0. 기존 1,600 kB 청크 경고. 2·3차 Vite 출력은 각각 같은 근거 폴더의 새 `round2/build`, `round3/build` 사용. [빌드 출력](../evidence/cp18-r1/round3-build.log) |
| `XETOPIA_CHECKPOINT_BUILD=../../docs/evidence/cp18-r1/build`로 `node --import ./game/browser-tests/guide-checkpoint-source.mjs game/world/scripts/checkpoint.mjs cp18-r1`, `node game/world/scripts/verify-checkpoint.mjs cp18-r1` | 신규 생성, 최종 검증 24/24. |
| `python -B docs/evidence/cp18-r1/verify.py before / bundle / mobile-layout / bundle-final / contrast / bundle-shipped / after / delivery` | 각 동작을 따로 실행. 기존 dist 목록 98개, 전체 보호 54,247개 전후 일치. |
| `node game/browser-tests/hearts-campaign.mjs clean / feedback / previous` | 각 모드를 따로 실행. 오답 없는 한 판·오답과 보스 2패·cp17-r2 같은 지점 조작 모두 통과. [무오답](../evidence/cp18-r1/clean-shipped/report.json) · [오답](../evidence/cp18-r1/feedback-proof/report.json) · [이전 판](../evidence/cp18-r1/previous-proof/report.json) |
| `node game/browser-tests/hearts-restart.mjs`, `node game/browser-tests/hearts-guide-retry.mjs`, `node game/browser-tests/hearts-hazards.mjs` 및 `fall` 모드 | 퀴즈·가이드 0, 같은 위험·맵 3회, 실제 피격과 모바일 재선택. [재시작](../evidence/cp18-r1/restart-shipped/report.json) · [위험](../evidence/cp18-r1/hazards-shipped/report.json) · [낙하 경계](../evidence/cp18-r1/fall/report.json) |
| `node game/browser-tests/hearts-lines.mjs`, `node game/browser-tests/hearts-scenarios.mjs` | 배포 CSS의 320px 문구 조합·동작 줄이기와 씨앗 20개 모델 한 판. [문구](../evidence/cp18-r1/lines/report.json) · [씨앗별 기록](../evidence/cp18-r1/scenarios.json) |

브라우저 명령은 `PORT=0`으로 띄운 기존 게임 서버와 설치된 Playwright의 `msedge`를 사용했다. `XETOPIA_URL`은 비교할 실제 고정본 주소, `XETOPIA_EVIDENCE`는 각 링크의 결과 폴더다. 세로 크기를 포함한 1280×800, 960×600, 390×844, 320×568에서 월드·퀴즈·실전 막대 12조합의 하트 수, 버튼 겹침, 화면 내 위치와 캡처를 검사했다. 정상 캠페인과 오답 캠페인 모두 콘솔 오류·외부 요청 0건. 건너뛰기를 누른 실행에서는 Edge가 로컬 V00 전송을 취소한 `net::ERR_ABORTED`를 별도로 기록했다.

무오답 시간에는 V00 전체 재생과 세 가이드의 필수 학습·실전이 포함된다. 봇은 각 가이드의 선택형 도입 연출에서 건너뛰기를 눌렀다. Edge 157.0.4341.60에서 비교 페이지를 로컬 파일로 열어 1280×800과 320×568 모두 7쌍·14장의 디코딩과 페이지 폭을 검사했다. 네트워크 요청·콘솔 오류는 0건이었다. [오프라인 검사](../evidence/cp18-r1/compare/check.json)

### 기존 테스트에서 바꾼 줄과 이유

| 파일 · 현재 줄 | 변경 이유 |
|---|---|
| gyaru-path.test.mjs 11 | 용암을 건넌 정상 출발 체력을 4로 검사한다. |
| 같은 파일 25·26 | 실제 용암은 4→3이고 같은 무적 구간의 추가 피해는 0이다. 수동 안전 위치 복귀와 구분해 맵 재시작에서 4와 푼 상자를 확인한다. |
| island.test.mjs 17 | 사망 뒤 4, 두 열쇠 해제와 풀린 다리를 함께 검사한다. |
| ice.test.mjs 13 | 네 정답 조합과 AND 출구를 보존하고 맵 재시작 뒤 4와 두 열쇠 해제를 검사한다. |
| horror.test.mjs 21·22 | 제목과 단언을 공포 적 HP 3, 피격당 −1, 1초 무적, 열쇠 해제·퀴즈·다리 보존으로 맞췄다. |
| boss.test.mjs 3·4 | 4→3→2→1→0, 연속 무적 및 재도전 HP 4, 도움 때도 피해 1을 검사한다. |
| 같은 파일 37·38·39 | 결과의 플레이어 HP, 실제 패배까지 피격 횟수, 이전 시도 거절의 상태값을 새 설정과 맞췄다. |

## 루브릭 측정과 개선

| 항목 | 기준 | 측정 | 판정 |
|---|---|---|---|
| R3 | 피해 원인·깨짐 ≤ 1초 | 13/13종, 가장 늦은 첫 표시 21.6ms | 통과 |
| R4 | 퀴즈 재선택 ≤ 2초 · 맵 재조작 ≤ 3초 | 재선택 89ms, 퀴즈 0 뒤 이동 2.37초, 위험 0 뒤 이동 최대 1.71초 | 통과 |
| R5 | 현재 맵의 길·열쇠 재시작 · 3회 실패 도움 | 상자·다리·실전 입력 보존, 퀴즈 힌트·가이드 화살표·위험 테두리·맵 문구 확인 | 통과 |
| R8 | 통과 후 월드 이동 ≤ 1.5초 | 퀴즈 최대 0.85초, 가이드 최대 1.10초, 바로가기 148ms | 통과 |
| R10 | 오프닝부터 엔딩까지 15~20분 | 무오답 Edge 4분 16초, 서툰 모델 봇 6분 14초~6분 52초 | 목표 미달 |
| R12 | 서툰 입력 씨앗 20개 이상 · 완주 ≥ 80% | 외부 도움 없이 20/20 (100%), 최다 재시작 지점은 무인도 첫 퀴즈 16회 | 봇 목표 통과 |
| R13 | 320px에서 새 이유·힌트·결과 한 줄 | 42개 문구·위치 조합. 실제 스크롤 화면의 퀴즈 하트·가이드 문구·재시작 문구 확인 | 통과 |

| 원인 | 표본 수 | 가장 늦은 첫 표시 |
|---|---:|---:|
| 적 접촉 | 2 | 21.6ms |
| 박쥐 | 1 | 16.8ms |
| 유령 | 1 | 16.8ms |
| 고드름 | 4 | 17.0ms |
| 공포 가시 | 5 | 16.9ms |
| 진자 | 2 | 16.6ms |
| 물 | 1 | 16.3ms |
| 용암 | 14 | 19.5ms |
| 낙하 | 1 | 16.2ms |
| 퀴즈 오답 | 7 | 19.6ms |
| 실전 오답 | 5 | 11.2ms |
| 보스 충격파 | 4 | 16.5ms |
| 보스 가시 | 4 | 16.4ms |

R3는 판정 이벤트에서 깨지는 하트와 원인 줄을 확인한 첫 애니메이션 프레임까지 측정했다. R4·R8은 실제 다른 보기 선택 또는 D 입력에 따른 좌표 증가까지의 상한이다. 보스 피격은 두 패턴 모두 4→3→2→1→0과 최상층 복귀를 기록했다. 시뮬레이션은 입력 결정에 0.3~0.6초를 더하고 퀴즈마다 서로 다른 오답 1~2개, 실전마다 오답 1개, 맵당 위험 3회를 섞었다. 이동 중 추가 접촉도 실제 물리 모델이 판정했다. 가이드 학습 시간은 무오답 Edge에서 측정한 값을 사용했다. 씨앗마다 네 맵에서 각 1회 재시작했고, 도움 없이 20회 엔딩에 도달했다. 학생이 처음 문제를 읽고 답을 찾는 시간은 이 모델로 측정할 수 없다. [수치와 모든 원인](../evidence/cp18-r1/rubric.json)

| 차수 | 실제 조정과 관측 |
|---|---|
| 1 | 하트·복귀 기본값 적용. 320px 긴 퀴즈를 스크롤하면 머리 하트가 사라지고 오답 문장이 두 줄이었다. [첫 화면](../evidence/cp18-r1/restart/quiz-third-hint-320.png) |
| 2 | 모바일 머리 고정, 오답 한 줄의 글자 크기·여백 조정. 어두운 퀴즈 배경에서 하트가 어둡게 보였다. [두 번째 화면](../evidence/cp18-r1/restart-r2/quiz-third-hint-320.png) |
| 3 | 하트 색을 각 맵의 강조색으로 맞추고 배경을 받쳤다. 320px에서 하트와 한 줄 문구를 확인했다. 하트·피해·검증·복귀 타이밍은 세 차수에서 같았다. [최종 화면](../evidence/cp18-r1/hazards-shipped/quiz-line-320.png) |

## 원본 보존

cp17-r1·r2 각각 25개, 이전 고정본 총 917개, 기존 dist 98개, 가이드 조각·페이지·정의, 퍼즐 원본, 영상·소리, 역할·제어 문서를 포함해 54,247개 일치. V00은 29,860,228바이트, SHA-256 `f1a4680b1d17c622487acce5f38bf8e49b8a2989b1ff6784877829e3c200e825`. 비교 페이지가 읽는 그림은 실제 로컬 캡처다. [전후 대조](../evidence/cp18-r1/preservation.json) · [시작 해시](../evidence/cp18-r1/protected-before.json)

## TODO(design)

R10은 오답 없는 봇과 서툰 봇 모두 목표 15~20분보다 짧았다. 실제 축제 참가자의 읽기·추론 시간과 완주율을 확인해야 한다. T14의 역사적 불변 검사를 cp18 이후 어느 고정본에 적용할지는 Master 결정 사항이다.

## 자체 추론과 명세 이탈

스도쿠의 실제 확인 신호와 기존 서버 배너는 명세 설명의 예시와 달랐다. 코드에서 확인한 `bridgeChecked[2]`와 배너의 실제 종전 값 cp17-r1을 기준으로 처리했다. 실전 중 동일 판은 답의 의미로 비교했고, 수동 ‘안전 지점으로’는 현재 하트를 유지해 회복 우회를 없앴다. 안정적인 용암 복귀 점프를 위해 검사 드라이버가 현재 위치를 읽고 같은 이동·점프 키를 애니메이션 프레임에 보냈다. 출하 코드에 테스트용 진입점은 추가하지 않았다.

최초 고정본을 만든 뒤 모바일 검수에서 표시 문제를 발견했다. 2·3차는 빈 별도 폴더로 빌드했다. 직전 24개의 해시와 새 출력에서 바뀐 파일이 `index.html` 하나뿐인지 확인하고 이 실행이 만든 진입 파일과 매니페스트를 갱신했다. 이전 두 진입 파일과 매니페스트를 각각 보존했다. 최종 `build/`, 3차 독립 빌드, cp18-r1 및 매니페스트가 모두 같다. [최종 대조](../evidence/cp18-r1/bundle-shipped.json)

## 알려진 문제와 인증·커밋

T14의 `quiz-theme.test.mjs` 11행은 이전 퀴즈 로직 텍스트 전체를, 21행은 과거 섬·공포 테스트의 바이트를 고정한다. G-02b가 요구하는 오답 신호 및 4하트 테스트와 동시에 만족할 수 없다. 두 검사의 원본과 기대 해시를 보존했다. 설치·외부 연결·인증 작업은 없었다. 샌드박스의 `git rev-parse HEAD`는 소유권 검사로 중단되어 실제 사용자 계정의 사전 검사와 브랜치 ref를 대조했다. Git stage·commit·push 0건.
