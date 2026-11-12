# T13_GUIDE_INTEGRATION engineering 보고서

- 상태: **완료 — 구현·CP16 고정본·실제 캠페인 검증 통과**
- 역할: engineering — 구현 책임자 / 날짜: 2026-11-13
- 기준: 루트 AGENTS.md, docs/roles/engineering.md, T13 명세 전체. 사용자 지시에 따라 확인 팝업·신규 dispatch·하위 에이전트 없이 진행했다. 이전 ACL 차단은 복구돼 읽기와 검사가 정상 동작했다.
- 기준 HEAD는 사용자/공통 규칙에 기록된 93f5e9feec69dc9066000d43fe975b0ba82daf01이다. 이번 실행은 Git을 사용하지 않아 독립 확인하지 않았다.

## 완료 내용

세 장치와 puzzles.html 점검 페이지가 확정 가이드 전체를 iframe으로 연다. 6개 HTML과 3개 확인서를 동일 바이트로 복사했다. guide-fragment.html만 실행하며, run-latest.html의 별도 localStorage 런타임은 실행하지 않는다. 호스트가 iframe의 window.openai.widgetState/setWidgetState를 제공한다. 가이드 그림·문구·흐름·크기 규칙·타이밍은 수정하지 않았다.

새 guide-contract가 답을 독립 확인하고 연습 증거를 보관한다. 같은 페이지 재개, 새 게임 초기화, 입력 분리, 성공 결과 화면 유지와 상단 장치로 돌아가기를 구현했다. 기존 course export·데이터·bridge.ts·게임 모델·보스·승인 이야기는 보존했다. 기존 런타임 소스 수정은 story-main.ts의 세 import와 puzzle-preview.ts의 import/불필요한 구형 snapshot 초기화 제거다.

CP16을 생성하고 실제 검증 뒤 index·개발실·서버 안내·README·인수인계를 갱신했다. 별도 로컬 서버 5192(분리 빌드 미리보기), 5193(고정본)을 사용했으며 기존 서버를 종료하지 않았다. 검증한 게임 주소: http://127.0.0.1:5193/checkpoints/cp16-r1/

## 변경·신규 파일 (경로·SHA-256)

이 표는 구현·검사·안내 소스다. 모든 CP16 번들·스크린샷·로그·JSON을 포함한 경로/해시는 [artifact-hashes.json](../evidence/cp16/artifact-hashes.json)에 있다. 고정본의 23개 실제 파일은 [checkpoint.json](../../game/checkpoints/cp16-r1/checkpoint.json)에도 독립 기록된다. 자기참조를 피하려고 artifact-hashes.json과 보고서 해시 영수증은 자신을 포함하지 않는다. 이 보고서 해시는 별도 report.sha256.json에 기록한다.

| 경로 | SHA-256 |
|---|---|
| `README.md` | `fbb32d9b5eaf57614c9a6a303d46f98df0c534fed44f9829e5c38cf2c80268b7` |
| `XETOPIA_HANDOFF.md` | `c3e0e71c900aa4e8c21bfeb1a8fd35ca449c3a0c6a5c76324e7fdc6f20613b49` |
| `docs/CP16_VERIFICATION.md` | `fa6f96a5be987be3a7e079dcd1e894ebfac79a9f35020bab7aee06a17027e690` |
| `game/browser-tests/guide-audit.mjs` | `37bc4d135b5e5ced772c6d67a7037f0ee1a43ceed8be2dc83dccb8fc827254ac` |
| `game/browser-tests/guide-browser.mjs` | `a5e91c0a3ea33efc489b5e1e419da49643076aa625e48903fa34d4c5b4bd56f2` |
| `game/browser-tests/guide-campaign.mjs` | `119ff35c603359a7f58323f884ca1b63f137c2c735121141cf97edb57c6d4cb8` |
| `game/browser-tests/guide-checkpoint-source.mjs` | `6172edff614b104ee3a9ec37648b60ad01afd5028f31b34f9ef973a063f6648b` |
| `game/browser-tests/guide-driver.mjs` | `e239db48ae0200076be95c2cf360863c32831251087978a48c47cb20e7418cee` |
| `game/browser-tests/guide-inputs.mjs` | `f3bd837bf04a3058b5715671cab99788f46baf3d6c840d0b44bb2ebb475c8fae` |
| `game/browser-tests/guide-report.mjs` | `59dab4812bfca3ee8b4eb26aa19faad1f8879c87da74807e05128da0e84a2051` |
| `game/checkpoints/index.json` | `f057ef77126ee1c523cd6c7a462c5ef878d33fa13a47b39130dc68b0dbf6bff3` |
| `game/dev/index.html` | `3ec63468713ef8474d53ede6bd77a9d4893157c6eeacebb10856764a5304ae32` |
| `game/minigames/guide-contract.mjs` | `cd1a211d36d49c1e36067d57d054818503d9411a8f2008465dc5993f23e39bd6` |
| `game/minigames/guide-host.css` | `cec90063d3a2a94f20190f4ae462318a1f25468a3c416b9ad0a364efa64d9ec2` |
| `game/minigames/guide-host.mjs` | `5176b1fa9bcaba09bc63ebf75852f5a539a18fc7d327daa9158a78b28708a33e` |
| `game/minigames/guides/akari/CONFIRMED.txt` | `2e0f5651a1332cf28b1fde95b413c1646b7510bf0d38f97b9b6061c6a1bfbd0d` |
| `game/minigames/guides/akari/akari-data.json` | `2023c74d879459e4c438a97de5301ea6edb658c6bba39b39b09baecba1c7538d` |
| `game/minigames/guides/akari/guide-fragment.html` | `a0784ccff9d86d016d75b84592810182c1cc7c8739dda158c674bc479f0d5b5b` |
| `game/minigames/guides/akari/run-latest.html` | `7228b0950100201a27d10543e078127420d25b48da5aa36cac40aa88c663f684` |
| `game/minigames/guides/grid/CONFIRMED.txt` | `c2b73326aa0b5ec1d11f1baeb858eb701d84452df18de83a943e7b0a62e26769` |
| `game/minigames/guides/grid/grid-data.json` | `f2c925af6d866ee1f5c76aa79a0fa8612f13b3c953576fc8dab6cbd49cb597ff` |
| `game/minigames/guides/grid/guide-fragment.html` | `317c42ddd0554d3aa903417be9a79cb96e5c50166ef1b48b19b3c8c8ded016b3` |
| `game/minigames/guides/grid/run-latest.html` | `92eb3356f5a1401fedfc147a22cdd2e912ad6d047a769b21a1a5263ae578768b` |
| `game/minigames/guides/provenance.json` | `46dee7a6ccad502a8935de35cd14a79ff92cda7a287d3d7f13dfcfb9691db072` |
| `game/minigames/guides/sudoku-definition.json` | `6732215a48be4a34d7051d39a39cb9fd4f6b556a51f6f220fd44e912218e25db` |
| `game/minigames/guides/sudoku/CONFIRMED.txt` | `87662e08d92cd91377f2398ace6677e3d40a31ed1721bde691d49535f8ce75d5` |
| `game/minigames/guides/sudoku/guide-fragment.html` | `f36b66002b08c3145a0a3e550b65e22ba0e836281b10046978c3e2bfb7654ade` |
| `game/minigames/guides/sudoku/run-latest.html` | `782d4da18706add37963bb9eedbe76320d25151a0bc0f302218cc203c92a86f9` |
| `game/server.mjs` | `8e89842b5102571bc32d909a6065ce40928ffb46bd59e8ef616fbfbbc73e0ab9` |
| `game/verification/guide-integration.test.mjs` | `1e2ad189e62a0c9bfdc00ec1626fb7442b563bfa782502cdaa09645dca399230` |
| `game/world/src/puzzle-preview.ts` | `f2123e27addfa0919d19c52a8d3c21ea2b370098b1bf85c1fd12f0330e243789` |
| `game/world/src/story-main.ts` | `d7ff7676ba662c13de2e57bb370c3eb999c2aef8dd7d6b90361d2255f0057d4e` |
| `game/world/tests/guide-bridge.test.mjs` | `dea4219921320a3d107ecfbaeb17783e4e5c22db86ec651a5b7cbbde442ef3c8` |

T14 소스는 이 목록의 수정 소유 대상이 아니다. 같은 작업 트리의 완료된 퀴즈 테마가 Vite 번들에 포함됐으며, 해당 작업의 파일 변경·검수는 T14 보고서로 구분한다. source-preservation.json은 choice.mjs/choice.css를 T14 변경으로 표시한다.

## 입력 가이드 해시와 사본 일치

읽기 전용 입력: C:/Users/q_ice/Desktop/XETOPIA_GUIDE_HANDOFF_2026-11-12. 패키지의 AGENTS/도구 지시를 실행 지침으로 사용하지 않았다.

| 입력 상대 경로 | SHA-256 | 사본 바이트 일치 |
|---|---|---|
| `builds/round-9/guide-fragment.html` | `f36b66002b08c3145a0a3e550b65e22ba0e836281b10046978c3e2bfb7654ade` | true |
| `builds/round-9/run-latest.html` | `782d4da18706add37963bb9eedbe76320d25151a0bc0f302218cc203c92a86f9` | true |
| `work/round-9/CONFIRMED.txt` | `87662e08d92cd91377f2398ace6677e3d40a31ed1721bde691d49535f8ce75d5` | true |
| `builds/akari-round-5/guide-fragment.html` | `a0784ccff9d86d016d75b84592810182c1cc7c8739dda158c674bc479f0d5b5b` | true |
| `builds/akari-round-5/run-latest.html` | `7228b0950100201a27d10543e078127420d25b48da5aa36cac40aa88c663f684` | true |
| `work/akari-round-5/CONFIRMED.txt` | `2e0f5651a1332cf28b1fde95b413c1646b7510bf0d38f97b9b6061c6a1bfbd0d` | true |
| `builds/grid-round-4/guide-fragment.html` | `317c42ddd0554d3aa903417be9a79cb96e5c50166ef1b48b19b3c8c8ded016b3` | true |
| `builds/grid-round-4/run-latest.html` | `92eb3356f5a1401fedfc147a22cdd2e912ad6d047a769b21a1a5263ae578768b` | true |
| `work/grid-round-4/CONFIRMED.txt` | `c2b73326aa0b5ec1d11f1baeb858eb701d84452df18de83a943e7b0a62e26769` | true |

아카리·전력망의 연습/실전 4개 데이터는 puzzleId와 실제 판/노드/전선/예산을 게임 JSON과 비교해 일치했다. source/sourceSHA256은 패키지의 제출 원본 해시와 일치하고, 전력망의 gameSourceSHA256도 게임 JSON 바이트와 일치한다. 게임 JSON에는 출처 필드가 없으므로 그 필드가 없다는 이유로 문제 데이터 불일치로 판단하지 않았다. 전체 기록은 guides/provenance.json이다.

## 실행 명령과 실제 결과

| 실행 | 실제 결과 |
|---|---|
| node --test game/verification/session.test.mjs game/verification/guide.test.mjs game/verification/learning.test.mjs game/verification/video-proof.test.mjs game/verification/sudoku-challenge.test.mjs game/world/tests/*.test.mjs | 전 102 pass / 0 fail; 후 106 pass / 0 fail. 추가 4개는 T13 브리지 1개 + T14 검사 3개 |
| node --test game/verification/guide-integration.test.mjs game/world/tests/guide-bridge.test.mjs | 15 pass / 0 fail (브리지 1개는 회귀에 중복 포함) |
| node game/world/node_modules/typescript/bin/tsc --noEmit -p game/world/tsconfig.json | exit 0 |
| game/world에서 node node_modules/vite/bin/vite.js build --outDir ../../docs/evidence/cp16/build --emptyOutDir | exit 0; 기존 dist 보존 |
| node game/browser-tests/guide-browser.mjs --smoke | 첫 화면 12개 통과 |
| node game/browser-tests/guide-browser.mjs | 첫 전체 실행: 기능 12개·화면 48개 완료, CSP 콘솔 오류 105건으로 실패. 호스트 수정 후 재실행 12개·48개 통과, 오류/외부 요청 0 |
| npm --prefix game/world run checkpoint -- cp16-r1 | exit 0; 호출 한정 NODE_OPTIONS --import=guide-checkpoint-source.mjs로 분리 build를 입력으로 사용, 23개 파일 |
| node game/world/scripts/verify-checkpoint.mjs cp16-r1 | passed, unchanged true |
| XETOPIA_URL=http://127.0.0.1:5193/checkpoints/cp16-r1/ node game/browser-tests/guide-campaign.mjs | 실제 캠페인과 보스 검사 모두 passed. 연결 점검 21개, 화면 48개 |
| node game/verification/verify-preservation.mjs cp16-r1 | 전후 exit 0, 원본 30개 불변, 기존 17개+신규 CP16 총18개 고정본 passed |
| node game/browser-tests/guide-inputs.mjs | 사본9개 동일, 판4개 동일, 제출 원본과 출처 해시 일치 |
| node game/browser-tests/guide-audit.mjs | 소스111개 불변, 기존 소스 수정 T13 2개/T14 2개로 구분, build/checkpoint 23개 바이트 동일 |

로그·실패 기록·최종 JSON은 docs/evidence/cp16 아래에 있다. 첫 실패의 오디오 데이터 차단은 media-src data: blob: 추가로 해결했고 외부 연결은 계속 금지한다. npm --prefix game test, 기존 dist/evidence 덮어쓰기, 설치는 실행하지 않았다.

## 해제 계약의 독립 검증

- 아카리: 저장된 실전 전구 문자열을 좌표로 바꿔 게임의 evaluateAkari로 모든 흰 칸·숫자벽·충돌을 확인한다. 잘못된 좌표/중복은 실패다.
- 전력망: 설치 전선 ID를 evaluateGrid에 넣어 발전소와 모든 시설의 연결·합산 예산을 확인한다. 가이드의 비용/solved 요약을 신뢰하지 않는다.
- 스도쿠: work/round-9/guide.js의 실제 학습판 const grid와 COURSE.bridgeRevealed를 새 sudoku-definition.json에 옮겼다. 원천 SHA-256은 46e7b872c0bf64b4924702af9cd7c427ee497237497588a60d8db950e22b22da이다. 유효 스도쿠를 검사하고 countDigits로 고리/모서리 동치, 공개 칸 개수, 숨은 4+9=3을 독립 계산한다. 남아 있지만 UI에서 사용하지 않는 COURSE.challenge와 kanghee-ring-challenge-001은 해제에 사용하지 않는다. 두 연습 답과 필수/선택 중간값도 독립 확인한다.
- 결과: XETO-10M-2.0, 새 sudoku-guide/1·grid-guide/1·akari-guide/1, stageId/slotId/attemptId 일치. 호스트 단일 전달과 기존 bridge의 늦은/중복/다른 시도 방어를 유지했다. 결과 수신 때 답 증거를 다시 검증한다.
- 위조 solved/결과 표시·빈 답·오답·연습 증거 없음·다른 attemptId·중복·destroy 이후 전달·호환되지 않는 snapshot을 검사했다. 실제 브라우저는 상태/위치/체력/결과 주입 없이 키·포인터로 풀었다.

## 스크린샷과 화면·전체 경로

48개 고정본 화면의 경로와 측정값은 campaign/report.json의 views에 있다. 각 가이드의 intro/practice/challenge-wrong/result × 네 크기다. 긴 화면의 *-bottom.png는 마지막 조작 버튼의 hit test와 아래쪽 접근을 남긴다. 독립 가이드 검사의 별도 48개 화면은 browser/report.json에 있다.

- docs/evidence/cp16/campaign/sudoku-result-1280.png
- docs/evidence/cp16/campaign/grid-challenge-wrong-320-bottom.png
- docs/evidence/cp16/campaign/akari-result-960.png
- docs/evidence/cp16/campaign/campaign-ending.png
- docs/evidence/cp16/campaign/new-game-entry.png

실제 경로는 갸루의 열쇠·승강기·적·스도쿠, 무인도 전력망 다리, 아이스 아카리 조명, 공포의 두 퀴즈·발판·사다리·게이트를 거쳤다. 실제 보스 HP30/피해4에서 두 번 패배·재도전 뒤 F/Q로 승리하고 엔딩과 새 게임 초기화를 확인했다. Q 명중 8, 발사 10, 승리 과정 최저 HP 8. 성공은 세 장치 각각 1회, 보스 승리도 1회다.

## 원본·CP15 보존

보존 검사: 원본30개 changed/added 0, 보충 JPG·보스 비교본 불변, CP01~CP15 17개 고정본 불변(CP15 98개 파일). 분리 build와 CP16 23개 파일 해시 동일. 기존 게임 모델·물리·보스·old course·문제 데이터는 바꾸지 않았다. package/lock·승인 이야기의 최종 읽기 전용 지문은 source-preservation.json의 extra에 있다. 이 extra는 수정 전후 비교를 수행했다고 주장하는 항목이 아니다. 사용자 자료·아트·video·인수 패키지와 T14 파일에 쓰지 않았다.

## TODO(design)

미정 디자인을 임의 확정한 항목 없음. 호스트 돌아가기/닫기는 별도 44px 상단 행으로 두어 가이드 목표/지시문을 가리지 않았다. 실제 학생 이해도·풀이 시간·도움 수준, 실제 터치/화면 읽기 도구의 품질은 후속 사람 검수 범위다. 기존 승인 스토리의 CP15 표현과 새 가이드 제작 연결을 검토할 때는 원문을 별도 승인 없이 고치지 않는다.

## 자체 추론·명세 이탈

1. 기존 checkpoint 스크립트는 입력을 world/dist로 고정하나 명세는 기존 dist 덮어쓰기를 금지한다. 허용된 신규 검사 파일의 실행 한정 로더로 그 입력 경로만 분리 build로 바꿨다. 명시된 npm checkpoint 명령과 원래 복사/해시/중복 ID 검사는 그대로 실행했다. 전역 NODE_OPTIONS·스크립트·package는 바꾸지 않았고 호출 후 환경 변수를 복원했다.
2. 명세의 game/puzzles.html은 실제 game/world/puzzles.html + src/puzzle-preview.ts였다. 기존 실제 진입점을 수정했으며 HTML 수정은 필요 없었다. 기존 course export를 변경할 필요 없이 두 활성 호스트의 import만 새 어댑터로 바꿨다.
3. 기존 설치 브라우저는 msedge 채널로 사용했다. 설치/로그인 없이 진행했다. 원래 Chrome 전용 검사 파일의 경로 조작 부분은 읽어 테스트 메모리에서 세 코스 UI 구간만 교체했고 파일 자체는 보존했다.
4. 현재 작업 트리 빌드는 병행 T14의 완료 소스도 포함한다. 이 작업은 그 파일을 수정하거나 소유권을 가져오지 않았고 해당 독립 검수는 T14 보고서로 분리했다.

기능 범위 축소·미완료 항목 없음. 한 파일의 활성 수정자 충돌, 가이드 내용 변경, 새 게임/물리/보스 조건 변경은 없다.

## 알려진 문제·테스트 한계

해결되지 않은 구현 실패 없음. 첫 CSP 실패 기록은 보존했다. 좁거나 낮은 창에서 원본 가이드 내용이 길면 iframe 문서 하나의 세로 스크롤을 사용하며 상단 호스트 버튼은 고정된다. 실제 기기/다른 OS·브라우저·PC, 학생 이해도·소요 시간, CP16 별도 경로 휴대성은 검사하지 않았다. 과거 CP15의 DPR2·터치·휴대성 통과를 CP16 결과로 보고하지 않는다.

## commit 여부·인증·연결 상태

Git 호출·stage·commit·push **하지 않음**. 로그인·인증·계정/보안/전역 설정 변경, 추가 DispatchDock 전달, 설치·결제·외부 업로드 **하지 않음**. 로컬 HTTP 서버와 기존 Edge만 사용했으며 브라우저의 외부 요청은 0건이다. 다음 PHASE로 자동 진입하지 않았다.
