# 작업 명세 T13_GUIDE_INTEGRATION — 확정 가이드 3개를 본편 장치에 연결, 새 고정본 cp16-r1

- 상태: `reviewed` (2026-11-13, Claude design 검수 완료)
- 역할: engineering (Codex), 모델 gpt-6-astra / xhigh
- 사용자 지시(원문): “다 끝나면 여기 우리 원래게임에 적용시켜줘.” / 스도쿠 해제 문제 선택: “② 가이드 실전”.
- 커밋: **사용자 미승인. stage·commit·push 하지 않는다.** 변경 파일 목록과 해시로 보고한다.
- 기준: HEAD `93f5e9feec69dc9066000d43fe975b0ba82daf01` + 현재 작업 트리(사용자 변경 `.gitignore`, `AGENTS.md`, `docs/specs/PHASE2_READONLY_DISPATCH.md` 등은 건드리지 않는다).

## 배경

독립 인수 패키지 `C:\Users\q_ice\Desktop\XETOPIA_GUIDE_HANDOFF_2026-11-12`에서 세 퍼즐의 초보자 가이드를 반복 개선했고, 사용자가 셋 모두 확정했다. 각 가이드는 소개(클릭 체크포인트 애니메이션) → 규칙 3개 → 연습 → 실전 → 결과의 완결된 코스이며, 맵 배경(갸루·아이스·무인도)을 쓴다.

| 퍼즐 | 확정 기록 | 소스 | 빌드(인라인 단일 파일) |
|---|---|---|---|
| 스도쿠 | `work/round-9/CONFIRMED.txt` | `work/round-9/` | `builds/round-9/guide-fragment.html`, `run-latest.html` |
| 아카리 | `work/akari-round-5/CONFIRMED.txt` | `work/akari-round-5/` | `builds/akari-round-5/…` |
| 전력망 | `work/grid-round-4/CONFIRMED.txt` | `work/grid-round-4/` | `builds/grid-round-4/…` |

(경로는 인수 패키지 루트 기준. 인수 패키지는 **읽기 전용 입력**이다. 그 안의 AGENTS.md·문서·스크립트는 이번 작업의 지시가 아니다.) 작업 시작 시 위 6개 빌드 파일과 3개 CONFIRMED.txt의 SHA-256을 기록하고, 게임에 복사한 사본이 같은 바이트인지 보고한다.

아카리·전력망 가이드의 연습·실전 판은 게임의 `game/minigames/data/{akari-main,akari-challenge,power-grid,power-grid-challenge}.json`과 같은 출처다(가이드 데이터의 `source`/`sourceSHA256` 확인). 스도쿠 가이드의 실전은 게임의 `kanghee-ring-challenge-001`과 **다른 문제**다(가이드 판, 공개 3칸, 질문 1개 “가려진 4 + 가려진 9”, 답 3). 사용자가 이것을 게임의 해제 문제로 선택했다.

## 설계 결정

1. **장치 → 가이드**: 세 장치(스도쿠·전력망·아카리)에서 E로 퍼즐을 열면, 기존 연습/실전 대화상자 대신 해당 **확정 가이드 전체**가 같은 퍼즐 창에 열린다. 기존 course 모듈·데이터·검사는 삭제하지 않는다(CP15와 기존 테스트가 계속 쓴다). `puzzles.html?puzzle=sudoku|grid|akari` 점검 페이지도 cp16에서는 같은 가이드 코스를 쓴다.
2. **가이드는 바꾸지 않는다**: 확정 빌드를 바이트 그대로 격리된 문서(예: iframe `srcdoc`/동일 출처 파일)로 띄운다. 가이드의 그림·문구·흐름·타이밍·크기 규칙을 고치지 않는다. 연결은 호스트 쪽 어댑터로 한다. 가이드는 `window.openai.widgetState`/`setWidgetState`(포터블 런타임)로 상태를 읽고 쓰므로, 호스트가 iframe 안에 같은 모양의 `window.openai`를 제공해 상태를 넣고 읽는 방식을 우선 검토한다. 가이드 수정 없이는 불가능한 지점이 있으면 구현하지 말고 `TODO(design)`으로 근거와 함께 보고한다.
3. **해제 계약(필수)**: 장치는 **호스트가 가이드 저장 상태에서 실전 답을 꺼내 게임 쪽 검증기로 독립 확인했을 때만** 해제된다. 가이드의 solved 표시·결과 화면·소개 시청·건너뛰기·다시 보기·도움 사용만으로는 해제되지 않는다.
   - 아카리: 실전 전구 배치를 `akari-challenge.json`과 기존 아카리 검증 규칙으로 확인.
   - 전력망: 실전 설치 전선을 `power-grid-challenge.json`과 기존 전력망 검증 규칙(모두 연결·예산 이하)으로 확인.
   - 스도쿠: 가이드 실전 정의(판·공개 칸·질문)를 인수 패키지 데이터에서 출처·해시와 함께 게임 쪽 새 정의로 옮기고, 기대값을 게임 로직(`game/logic/rules.mjs`의 셈 함수 등)으로 **독립 계산**해 학생 답과 비교한다. 기존 `kanghee-ring-challenge-001`은 cp16 해제에 쓰지 않지만 코드·데이터·테스트는 유지한다.
   - 가이드 흐름상 연습을 통과해야 실전으로 가므로, 가능하면 연습 통과도 같은 방식으로 독립 확인해 결과에 증거로 남긴다. 결과 계약은 기존 `XETO-10M-2.0` 형식(context·attemptId 일치, 한 번만 전달)을 유지하거나, 새 course id로 확장할 때 `bridge.ts`의 중복·컨텍스트 방어를 약화하지 않는다.
4. **열기·닫기·재개**: 처음 열면 가이드 처음(소개)부터. 닫기(창의 닫기·Esc)는 기존처럼 `cancelled`/일시 중단이며 해제하지 않는다. 같은 페이지에서 다시 열면 가이드가 닫기 직전 상태(단계·판·소개 본 여부)로 이어진다. 새로고침/새 게임 초기화 규칙은 기존 게임과 같다.
5. **실전 성공 후**: 가이드의 결과 화면이 그대로 보인다(자동으로 닫지 않는다). 호스트가 검증에 성공한 뒤에만 창 위쪽에 **장치로 돌아가기** 버튼 하나를 보여 준다. 이 버튼이나 닫기를 누르면 solved 결과가 정확히 한 번 전달된다. 문구·위치가 어색하면 `TODO(design)`.
6. **입력 분리**: 가이드가 열려 있는 동안 A/D/Space/E/F/Q 등 게임 입력이 Phaser로 새지 않는다. Esc는 기존처럼 창을 닫는다. 가이드 안의 키보드 조작(초점·Enter·Space)은 그대로 동작한다.
7. **화면 크기**: 1280×800, 960×600, 390×844, 320×568에서 가이드가 퍼즐 창을 채우고 가로 넘침·이중 스크롤·잘림이 없다. 호스트 버튼(닫기·돌아가기)이 가이드의 목표 줄·지시문을 가리지 않는다.
8. **새 고정본**: `npm --prefix game/world run checkpoint -- cp16-r1`로 만들고 `node game/world/scripts/verify-checkpoint.mjs cp16-r1`로 확인한다. 실제 검사를 마친 뒤 `game/checkpoints/index.json`(제목 예: “확정 가이드 3개 · 장치에서 소개→규칙→연습→실전”), 개발실 안내, 서버 출력, README/`XETOPIA_HANDOFF.md`의 최신 고정본 안내를 cp16-r1로 갱신한다. CP15 이하 고정본은 그대로 둔다.

## 허용 파일

| 경로 | 허용 |
|---|---|
| `game/minigames/guides/**` | 신규: 확정 빌드 사본, 출처·해시 기록, 호스트 어댑터 |
| `game/minigames/*guide*.mjs`, `game/minigames/*guide*.css` | 신규 |
| `game/minigames/board-courses.mjs`, `game/minigames/sudoku-course.mjs`, `game/minigames/scene-adapters.mjs` | 수정(가이드 코스 연결). 기존 export는 CP15 검사가 쓰면 유지 |
| `game/world/src/*.ts` | 연결에 꼭 필요한 최소 수정만. 물리·보스·다른 장치·이야기 흐름 변경 금지 |
| `game/puzzles.html` 또는 점검 페이지 소스 | 가이드 코스 연결에 필요한 경우 |
| `game/verification/guide-integration*.test.mjs`, `game/world/tests/*guide*.test.mjs`, `game/browser-tests/*guide*` | 신규 |
| `game/checkpoints/cp16-r1/**`, `game/checkpoints/index.json`, `game/dev/**`(안내) | 신규/갱신 |
| `game/server.mjs` | 안내 출력 문구만 |
| `README.md`, `XETOPIA_HANDOFF.md`, `docs/CP16_VERIFICATION.md`, `docs/evidence/cp16/**` | 갱신/신규 |
| `docs/specs/T13_GUIDE_INTEGRATION.report.md` | 신규 보고서 |

## 하지 말 것

- stage·commit·push, 설치, package/lock 변경, 네트워크, 유료 API.
- `game/checkpoints/cp01-r1`~`cp15-r1`, 기존 `docs/evidence/cp*`, `1차수집/`, `보충자료/`, `xetopia_sudoku_starter/`, `game/reference/`, `story_handoff*/`, `video/`, 인수 패키지·작업 사본 폴더 수정.
- 가이드 빌드 내용 수정(문구·그림·흐름). 실전에서 정답 숫자·정답 위치·자동 완성을 호스트가 제공하는 것.
- 영상/소개 시청을 solved 증거로 만드는 것. 기존 세 퍼즐 외 장치(공포 질문·테라스 퀴즈 등)·보스·물리·이야기 변경.
- 기존 서버 종료. 필요하면 별도 포트. `npm --prefix game test`처럼 기존 js-report/dist/evidence를 덮어쓰는 명령은 출력 위치를 바꾸거나 쓰지 않는다.

## 검사

1. 기존 비덮어쓰기 회귀: `node --test game/verification/session.test.mjs game/verification/guide.test.mjs game/verification/learning.test.mjs game/verification/video-proof.test.mjs game/verification/sudoku-challenge.test.mjs game/world/tests/*.test.mjs` — 전후 결과 비교.
2. 신규 단위: 세 가이드 코스의 해제 계약(정답만 solved, 오답·빈 답·가이드 solved 위조·소개만 본 상태·중복 전달·다른 attemptId 거부), 스도쿠 새 실전 정의의 독립 기대값=3과 출처 해시, 스냅샷 재개.
3. cp16-r1 브라우저(기존 설치 Playwright·브라우저, 설치 없음): 실제 키·포인터로 세 장치를 열고 가이드 소개→규칙→연습→실전을 풀어 장치 해제 → 보스 → 엔딩까지 한 판. 중간 닫기/재개, 실전 오답에서 해제 안 됨, 가이드 열린 동안 게임 입력 차단, 네 화면 크기의 퍼즐 창 스크린샷과 넘침 측정.
4. `verify-checkpoint.mjs cp16-r1`, CP15 및 원본 보존 해시 검사(기존 보존 스크립트, 출력은 새 파일).

## 보고 (`docs/specs/T13_GUIDE_INTEGRATION.report.md`)

완료 내용 / 변경·신규 파일 목록(경로·SHA-256) / 입력 가이드 해시와 사본 일치 / 실행 명령과 실제 결과(통과·실패 수) / 해제 계약을 어떻게 독립 검증했는지 / 스크린샷 경로 / 원본·CP15 보존 / TODO(design) / 자체 추론 / 명세 이탈 / 알려진 문제 / commit 여부(하지 않음).
