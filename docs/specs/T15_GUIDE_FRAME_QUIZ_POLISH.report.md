# T15_GUIDE_FRAME_QUIZ_POLISH engineering 보고서

- 상태: **완료 — 구현·레이아웃 동일성·퀴즈 동작·cp16-r2 실제 캠페인·보존 검사 통과**
- 역할: engineering — 구현 책임자. 날짜: 2026-11-13.
- 기준: AGENTS.md / docs/roles/engineering.md / T15 명세 전체. 기존 T13·T14 종료 기록을 확인했고 현재 T15 외에 새 dispatch·하위 에이전트를 만들지 않았다. 확인·선택 팝업 없음.
- 입력 명세 SHA-256: `c2f9c880c8ed6e6ca16d9f3e7bb522a1a699742b1a1651eb889148c9d1bda4d6`. 수정 전 1,734개 파일은 [input-baseline.json](../evidence/cp16-r2/input-baseline.json)에 기록했다.

## 완료 내용

1. 가이드의 실제 run-latest.html에서 fragment 앞뒤 페이지 틀을 그대로 사용한다. 스타일·main 래퍼·메타데이터·키 이름 이관 코드를 보존하고 localStorage 포터블 어댑터만 호스트 window.openai로 교체했다. 기존 CSP·Esc 전달은 유지한다. 원본 페이지와 호스트의 어댑터/CSP 외 모든 바이트 동일성을 세 가이드 단위 검사로 확인했다.
2. 퀴즈 장치의 무조건 animation/transition 정지를 제거했다. OS prefers-reduced-motion 및 상위 요소/대화상자 data-motion=off에서만 정지한다. 스크린샷 안정화는 검사 안에서 finite animation 종료/반복 animation 일시정지로 처리한다.
3. 표시 조합 함수가 title에 포함된 location 마지막 부분을 한 번만 보여 준다. 갸루는 “갸루 · 첫 번째 상자의 수수께끼”, 다른 네 칩은 기존 그대로다. 문제·정답·힌트·풀이 데이터는 변경하지 않았다.
4. 질문+본문을 감싸는 요소에 651px 이상에서 남는 세로 공간을 균등 배분했다. 칩·닫기는 위에 두며, 본문이 창보다 길면 위에서부터 스크롤한다. 650px 이하는 기존 흐름이다.
5. 분리 빌드로 cp16-r2를 생성하고 실제 캠페인 검증 후 index·개발실·서버 안내·README·인수인계·CP16 검증 문서를 갱신했다.

실제 검사 주소: **http://127.0.0.1:5196/checkpoints/cp16-r2/**. 기본 실행 주소: http://127.0.0.1:5173/checkpoints/cp16-r2/ . 기존 서버는 종료하지 않았다.

## 변경·신규 파일 (경로·SHA-256)

아래는 변경 소스·검사·안내 파일이다. cp16-r2의 23개 번들과 checkpoint.json, 모든 새 스크린샷·JSON·로그·보고서의 경로/해시는 [artifact-hashes.json](../evidence/cp16-r2/artifact-hashes.json)에 있다. 보고서와 manifest의 최종 해시는 [report.sha256.json](../evidence/cp16-r2/report.sha256.json)에 별도로 남겼다. 두 해시 목록 자체는 순환 참조를 피한다.

| 파일 | SHA-256 |
|---|---|
| `README.md` | `b58bc0dbc572821fb91feec1272a6b7bf2bc399184364f47f9baf54fb720dd22` |
| `XETOPIA_HANDOFF.md` | `ef20151fcb0672e9473ebf02e63fa5058053520e4605c2983ac0e09d13ee4f6f` |
| `docs/CP16_VERIFICATION.md` | `adae5dbbb44523f59be727dcb46fbc85a58f9020318e56f45f5638c917191d56` |
| `game/browser-tests/guide-checkpoint-source.mjs` | `296b2f1fb78b12a1f4dbf66cae42c4d1630f0195424f4a24f0995415680e1840` |
| `game/browser-tests/guide-driver.mjs` | `dd6c0573a607ccea28cede1d02dc9099c3c7e0175106a6c0949363fe70176722` |
| `game/browser-tests/guide-layout.mjs` | `20d5a414dac007a9df4e1f637ae33f20089a6c6c93fb85ae4d75cdc8b66c91d7` |
| `game/browser-tests/guide-preservation.mjs` | `bbb35dd97b71358a9d0bae6bbf308277d18e00ee1e8cc94be362f45a82fbe310` |
| `game/browser-tests/quiz-theme-motion.mjs` | `16404517a479a0987737e77d7597afc57acb9a309cb6e5304af20e4cbb6f7e41` |
| `game/browser-tests/quiz-theme.mjs` | `301b6a9c113f0d58c4de326e98505de8924f69f87c8b63de6bd4501b99b8a98d` |
| `game/checkpoints/index.json` | `3b1d67c76062eb573200e55da752a479b648c0d06db36fb1b28fb6f8f40e038a` |
| `game/dev/index.html` | `770ef76dafa8f9098db6db704094f57f77d1520ccb128358f41855dbb27e38c3` |
| `game/minigames/choice.mjs` | `2d1652144bd457cd30da34201b6a15293e57c8a0e00c62f004d7acccf134b663` |
| `game/minigames/guide-contract.mjs` | `221ba869b550291f4300933f75f9866d5a68f41d7a85620ecc8e8b3fd51a0173` |
| `game/minigames/guide-host.mjs` | `8cb176855e45c9ba9b708a09cb5943c16c2e0c349d53dfdbd93d98981045885d` |
| `game/minigames/quiz-theme.css` | `3afaa6c84cd5cad75e6da994d12f88f6727ef93a6ae7808543be442f79791bd9` |
| `game/server.mjs` | `77df2b63b5cd0cddde45c8c06f850ae806542d3cbcc455df2cf18067648fb806` |
| `game/verification/guide-integration.test.mjs` | `0c71b8cf45429cc9ed74edab7cfde096ca2f2a83c54c245007bfb5c05f46703d` |
| `game/world/tests/quiz-theme.test.mjs` | `0c477875d0e4ff27fda0eecefc6fdca327ae6dd2f19e5c308d2b2a0841a294eb` |

추가 신규 디렉터리: `game/checkpoints/cp16-r2/`, `docs/evidence/cp16-r2/`. 신규 보고서: `docs/specs/T15_GUIDE_FRAME_QUIZ_POLISH.report.md`.

## 실행 명령과 실제 결과

| 실제 실행 | 결과 |
|---|---|
| `git status --short` | dubious ownership 오류. 설정 우회 없이 중단하고 이후 Git 사용 안 함. |
| `node --test game/verification/session.test.mjs game/verification/guide.test.mjs game/verification/learning.test.mjs game/verification/video-proof.test.mjs game/verification/sudoku-challenge.test.mjs game/world/tests/*.test.mjs game/verification/guide-integration.test.mjs` | **124 pass / 0 fail**. T13의 기존 106개 + 칩 1개 + guide-integration 17개(그중 새 shell 3개). guide-bridge는 glob에 포함. [로그](../evidence/cp16-r2/regression-final.log) |
| `node game/world/node_modules/typescript/bin/tsc --noEmit -p game/world/tsconfig.json` | exit 0. [로그](../evidence/cp16-r2/typescript.log) |
| game/world에서 `node node_modules/vite/bin/vite.js build --outDir ../../docs/evidence/cp16-r2/build --emptyOutDir` | exit 0 / 64 modules / 23파일. 기존 dist 보존. 큰 번들 경고는 유지. |
| `node game/browser-tests/guide-layout.mjs` | 최종 XETOPIA_EVIDENCE=docs/evidence/cp16-r2/layout-r2. **60개 비교 통과**, 콘솔/외부 요청 0. [로그](../evidence/cp16-r2/layout-r2.log) |
| `node game/browser-tests/guide-layout.mjs --rules-ready` | XETOPIA_LAYOUT_BUILD=game/checkpoints/cp16-r2, evidence=rules-ready-r5. 실제 고정본 **12개 추가 비교 통과**. [로그](../evidence/cp16-r2/rules-ready-r5.log) |
| `node game/browser-tests/quiz-theme.mjs` | **20시나리오 / 100상태 / 60스크린샷**, 넘침·잘림 0, 최소 텍스트 대비 6.979:1. [로그](../evidence/cp16-r2/quiz-test.log) |
| `node game/browser-tests/quiz-theme-motion.mjs` | 최종 evidence=motion-r2. **20개 실재생 / 60개 동작 줄이기 / 100개 움직임 시점** 검사 통과. [로그](../evidence/cp16-r2/motion-r2.log) |
| `npm --prefix game/world run checkpoint -- cp16-r2` | 호출 한정 NODE_OPTIONS --import=guide-checkpoint-source.mjs 및 XETOPIA_CHECKPOINT_BUILD=../../docs/evidence/cp16-r2/build. 23파일 생성, 환경 변수 복원. [로그](../evidence/cp16-r2/checkpoint.log) |
| `node game/world/scripts/verify-checkpoint.mjs cp16-r2` | passed / unchanged true. [JSON](../evidence/cp16-r2/checkpoint-verify.json) |
| PORT=5196 `node game/server.mjs` | 새 로컬 서버. 기존 서버 종료 없음. |
| XETOPIA_URL=http://127.0.0.1:5196/checkpoints/cp16-r2/ XETOPIA_EVIDENCE=docs/evidence/cp16-r2/campaign `node game/browser-tests/guide-campaign.mjs` | 실제 캠페인·보스 **passed**, 연결 24개 / 화면 60개. [로그](../evidence/cp16-r2/campaign.log), [JSON](../evidence/cp16-r2/campaign/report.json) |
| `node --import ./game/browser-tests/guide-preservation.mjs game/verification/verify-preservation.mjs cp16-r2` | 원본 30개 unchanged / 기존18+신규1=19개 고정본 passed. 출력 경로만 호출 한정으로 cp16-r2에 지정. [로그](../evidence/cp16-r2/preservation.log) |
| `python docs/evidence/cp16-r2/finalize.py` | 증거 통과 여부 확인 후 최신 안내·보고·갤러리·해시 감사 작성. |

실제 캠페인에서는 결과·위치·HP·완료 상태를 주입하지 않았다. 세 가이드의 소개·필수 규칙 체험·연습·실전·결과, Esc 재개, 오답 잠금, 입력 격리, 장치별 solved 1회와 다섯 퀴즈를 검사했다. 보스 2패→재도전→F/Q 승리→엔딩→새 게임을 확인했다. Q 명중 8회, 발사 10회, 승리 과정 최소 HP 8. 상태·정답·이벤트·보스 규칙은 바꾸지 않았다.

## 레이아웃 비교 수치표

단위 px. 각 셀은 루트·지시문·판·표시된 조작 버튼의 x/y/width/height 차이 중 최대값이다. 내부 크기는 순서대로 **1280×756 / 960×556 / 390×800 / 320×524**로 호스트 상단 44px을 제외했다. 단독본은 같은 viewport의 실제 run-latest.html이다. 자세한 사각형·버튼 끝 위치·문서 높이·캡처 경로는 [원시 수치](../evidence/cp16-r2/layout-r2/report.json)에 있다.

| 가이드·화면 | 1280×800 | 960×600 | 390×844 | 320×568 | 스크롤 높이 최대 차이 | 데스크톱 버튼 |
|---|---:|---:|---:|---:|---:|---|
| sudoku · 소개 첫 화면 | 0 | 0 | 0 | 0 | 0 | 통과 |
| sudoku · 첫 규칙 (응답 전) | 0 | 0 | 0 | 0 | 0 | 통과 |
| sudoku · 연습 | 0 | 0 | 0 | 0 | 0 | 통과 |
| sudoku · 실전 (오답) | 0 | 0 | 0 | 0 | 0 | 통과 |
| sudoku · 결과 | 0 | 0 | 0 | 0 | 0 | 통과 |
| grid · 소개 첫 화면 | 0 | 0 | 0 | 0 | 0 | 통과 |
| grid · 첫 규칙 (응답 전) | 0 | 0 | 0 | 0 | 0 | 통과 |
| grid · 연습 | 0 | 0 | 0 | 0 | 0 | 통과 |
| grid · 실전 (오답) | 0 | 0 | 0 | 0 | 0 | 통과 |
| grid · 결과 | 0 | 0 | 0 | 0 | 0 | 통과 |
| akari · 소개 첫 화면 | 0 | 0 | 0 | 0 | 0 | 통과 |
| akari · 첫 규칙 (응답 전) | 0 | 0 | 0 | 0 | 0 | 통과 |
| akari · 연습 | 0 | 0 | 0 | 0 | 0 | 통과 |
| akari · 실전 (오답) | 0 | 0 | 0 | 0 | 0 | 통과 |
| akari · 결과 | 0 | 0 | 0 | 0 | 0 | 통과 |

스도쿠 첫 규칙은 숫자 선택 버튼을 비교했다. 전력망·아카리의 응답 전 첫 규칙은 판이 입력 대상이며 앞으로 버튼이 아직 없다. 따라서 정답을 실제 입력해 다음 버튼이 나온 세 가이드 × 네 크기 **12개를 추가 비교했고 모두 0px**, 데스크톱 버튼이 스크롤 없이 보였다. [정답 후 수치](../evidence/cp16-r2/rules-ready-r5/report.json).

본 비교는 양쪽의 동작 줄이기를 켜고 게임 UI의 실제 조작으로 상태에 도달했다. 단독본에만 공개 openai:set_globals 이벤트로 같은 저장 상태를 전달한다. 저장되지 않는 규칙 성공 안내는 양쪽에 같은 실제 클릭을 수행해 비교했다. 소개 영상의 중간 프레임은 동기화된 픽셀 비교가 아니며 레이아웃 수치 비교다. 실전 화면은 더 긴 오답 피드백 상태를 사용했다. 작은 화면의 원본 세로 스크롤은 그대로 일치한다. 데스크톱의 문서 아래 여백까지 스크롤이 전혀 없다는 의미는 아니며, 주 버튼의 스크롤 없는 노출을 검사했다.

## 스크린샷 경로·퀴즈 수치

[로컬 비교 갤러리](../evidence/cp16-r2/comparison.html)에서 72개 나란히 이미지와 퀴즈 60장을 펼쳐 볼 수 있다.

- 가이드 기본 60조합: `docs/evidence/cp16-r2/layout-r2/{sudoku,grid,akari}-{intro,first-rule,practice,challenge-wrong,result}-{1280x800,960x600,390x844,320x568}-pair.png`. 같은 stem의 `-host.png`와 `-standalone.png`도 있다.
- 정답 뒤 다음 버튼 12조합: `docs/evidence/cp16-r2/rules-ready-r5/*-first-rule-ready-*-pair.png`.
- 퀴즈 60장: `docs/evidence/cp16-r2/quiz/{gyaru,island,ice,horror-clock,horror-marbles}-{1280x800,960x600,390x844,320x568}{,-feedback,-correct}.png`.
- 애니메이션 끝 화면 20장: `docs/evidence/cp16-r2/motion-r2/*-motion-end.png`.
- 실제 캠페인: `docs/evidence/cp16-r2/campaign/`, 특히 `campaign-ending.png` / `new-game-entry.png`.

실제 열어 본 대표 화면: 아카리 1280 소개 비교, 전력망 960 연습 비교, 스도쿠 960 소개 비교, 갸루 1280 초기, 아이스 960 오답/힌트, 공포 시계 320 정답. 애니메이션별 getAnimations의 running 상태·currentTime 증가와 transform/translate/scale/opacity 변화가 확인됐다. 0/25/50/75/100%에서 장치 패널 밖으로 넘치지 않는다. 넓은 화면에서 공간이 충분한 본문 묶음의 위/아래 여백 차이는 0px이다.

## 원본·기존 고정본 보존

가이드 사본·데이터, toys.mjs·experience.css, 문제/정답/힌트/판정/결과 계약, world/src, 보스·아트, 승인 이야기, package/lock·기존 world/dist, 기존 docs/evidence/cp16 및 t14-quiz-theme는 보존했다. 이전 18개 고정본은 원래 manifest 검사와 수정 전후 해시로 검증했다. 신규 cp16-r2의 23개 번들은 분리 빌드와 동일하다.

기준 1,734개 중 허용된 기존 파일 15개만 변경, 나머지 1719개 해시 동일. `.git/index` 해시 동일. [감사 JSON](../evidence/cp16-r2/source-audit.json). 원본 30개 changed/added 0, 보스 비교본·보충 JPG 불변. 광범위 사전 읽기에서 다른 작업의 디자인/오디오 문서 22개는 ACL로 읽지 못했으나 이번 허용 소스·필수 입력·보존 검사 범위는 모두 읽고 검사했다. 그 파일에는 쓰기 시도를 하지 않았다.

## TODO(design)

구현을 막는 미정 사항 없음. 최종 미술 승인, 실제 학생 이해도·체감 난이도·자연 풀이 시간은 사람 검수 범위다. 새 콘텐츠·문구·타이밍은 임의 확정하지 않았다.

## 자체 추론

- 기존 설치 브라우저는 Edge(msedge)를 사용했다. Chrome/Chromium 계열 기능의 명칭 차이로 판단했으며 설치·로그인을 요구하지 않았다.
- 기존 checkpoint 입력 경로 및 verify-preservation의 cp16 출력 경로는 고정돼 있다. 허용된 검사 파일의 호출 한정 로더로 각각 분리 빌드 입력 / cp16-r2 증거 출력만 바꿨다. 원래 스크립트의 검사와 과거 출력은 유지했다.
- 퀴즈 중앙 배치는 짧은 내용에서만 남는 공간을 균등 배분하며, 낮은 창에서 긴 내용은 위에서부터 스크롤한다. 버튼 접근을 보존하기 위한 CSS 동작이다.

## 명세 이탈

허용 파일 밖 수동 수정, 기존 dist/evidence 덮어쓰기, 가이드 사본 변경, 설치·package/lock·네트워크 설정 변경 없음. 별도 로컬 HTTP와 기존 Playwright만 사용했다. 단독본 상태 복원은 비교 검사에만 쓰이며 캠페인에 주입하지 않는다. 필수 60개 외에 첫 규칙 정답 후 12개를 추가 검사했다.

## 알려진 문제·검증 한계

최종 검사 실패 없음. 초기 실패는 새 검사 코드에서 발생했고 기록을 남겼다: (1) fragment 내부에도 localStorage 문자열이 있어 어댑터 검사를 prefix 범위로 수정, (2) 배경 탭에서 타이머가 멈춰 활성 탭 복귀 및 스도쿠 busy 해제 대기를 추가, (3) 애니메이션 첫 타임라인이 아직 준비되지 않아 두 프레임 후 측정, (4) 규칙 성공 notice가 저장되지 않아 참조 페이지에 같은 클릭을 재현, (5) 단독본 기본 review 시작점이 units-review여서 초기 소개 버튼이 없었으므로 mode=beginner로 게임과 시작점을 맞추고 UI 준비를 기다렸다. 제품 가이드의 문구·타이밍을 바꾸지 않았다. 첫 실패 증거는 layout/, motion/, rules-ready/, rules-ready-final/, rules-ready-r3/, rules-ready-r4/ 및 각 로그에 보존했다.

Windows / Edge 157.0.4341.46 / DPR1 / 지정 네 크기만 검사했다. 실제 터치 기기·다른 OS/브라우저·화면 낭독기·다른 PC 휴대성, 자연 플레이 시간·학생 학습 효과는 미검증이다. 빌드의 기존 대형 번들 경고는 남아 있으며 이번 범위에서 패키지나 엔진을 교체하지 않았다.

## commit 여부·인증·연결 상태

**stage·commit·push 하지 않음.** Git 상태 조회 한 번은 실제 사용자와 샌드박스 계정의 소유권 차이로 실패했으며 safe.directory/보안 정책을 변경하지 않았다. 로그인·인증·계정 변경·결제·설치·외부 업로드·신규 DispatchDock 전달 없음. 로컬 테스트 요청만 허용했고 최종 가이드 비교/캠페인의 외부 요청은 0이다. 다음 PHASE로 진입하지 않았다.
