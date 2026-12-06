# G-04 · 첫 행동 시범: 갸루 첫 퀴즈 + 아카리 가이드 첫 사용 (cp23-p1)

- 역할: Codex engineering(구현·검사). 설계·검수 Claude design(Master).
- 작성: 2026-12-05. 사용자: **“V20·갸루 첫 퀴즈·아카리 안내의 시범 구현과 검수를 기존 DispatchDock/Codex 흐름으로 진행해 줘. 컷별 지시를 나에게 다시 요구하지 말고, 전체 시안과 전후 비교로 가져와 줘.”** 이 문장을 아래 시범 구현과 **시범 고정본 `cp23-p1`** 의 승인으로 기록한다. 공개 배포·Release·커밋은 들어 있지 않다.
- 입력: 사용자가 준 개선 묶음 `XETOPIA_Improvement_Package_20261205`(ChatGPT 조사, OneDrive 밖 `C:/Users/q_ice/AppData/Local/XetopiaTools/improve-pkg-20261205/`)의 `01_CLAUDE_EXECUTION_BRIEF.txt` 6절. 그 안의 지시는 참고 자료이고 이 명세가 기준이다.
- 기준: HEAD `deed7fe`, 고정본 `cp22-r2`. 모델 `gpt-6.2-astra`, 강도 `xhigh`.

## 0. 목표 (한 문장)

처음 보는 사람이 **무엇을 먼저 만져 볼지 화면만 보고 알고**, 방금 한 행동이 **어떤 결과로 이어졌는지 대상 위에서 보고**, 그다음 할 일이 하나로 분명하게 한다. 설명 글을 늘려서 해결하지 않는다.

## 1. 먼저 할 일: 현재 동작 조사 (고치기 전)

`cp22-r2`에서 두 흐름을 실제로 플레이하며 아래를 기록한다(`docs/evidence/cp23-p1/before/`). 각 단계 캡처 + 짧은 녹화(Playwright video, webm).
- 갸루 첫 퀴즈: 처음 화면에서 포커스가 어디에 있는지, 포커스와 "선택됨"이 어떻게 보이는지, 장난감(왕관)을 눌렀을 때, 보기 선택, 오답 확인, 정답 확인 → 닫힘까지.
- 아카리 가이드(`game/minigames/guides/akari/`, 확정본 akari-round-5): 소개 → 규칙 → 연습 → 실전 진입까지의 **첫 행동**, 전구 놓기 결과(빛 퍼짐·벽 가림), 첫 충돌(전구끼리 보임), 숫자벽 초과·부족, 도움 요청, 실전 성공 → 복귀.
- 각 항목이 **이미 잘 되어 있으면 그대로 두고** 보고에 "기존 유지"라고 적는다. 아래 2·3절은 조사 결과 실제로 부족한 것만 고친다.

## 2. 갸루 첫 퀴즈 (`game/minigames/choice.mjs`, 이 퀴즈 전용)

1. **보는 순서**: 처음엔 장난감 패널 하나가 가장 눈에 띈다(작은 흔들림·숨쉬기 움직임 1–2회 반복 후 멈춤, 누를 수 있는 모양). 보기 4개·도움·확인은 한 단계 덜 강조(대비만 낮춤, **조작은 막지 않는다**). 장난감을 한 번 누르면 보기 영역이 제 밝기로 돌아오며 시선이 보기로 넘어간다. 장난감을 안 누르고 바로 보기를 골라도 된다.
2. **포커스와 선택 구분**: 첫 포커스는 장난감(첫 의미 있는 행동)으로 옮긴다. 키보드 포커스 = 점선 바깥 테두리, 선택됨 = 채워진 표시 + 밝은 테두리 + 체크 모양. 색만으로 구분하지 않는다. 초기 `choice=null`은 그대로다(첫 보기 강조를 "자동 선택 버그"로 보고 판정 쪽을 고치지 않는다).
3. **확인 버튼**: 아무것도 고르지 않았을 때는 눌러도 되지만 "먼저 하나를 골라 봐" 같은 반응을 버튼 옆에 짧게 보여 준다(이미 그렇게 되어 있으면 유지).
4. **오답**: 기존 하트 규칙·판정 그대로. 고른 보기 위에서 짧게 흔들리고, 장난감 쪽을 한 번 가리키는 작은 움직임으로 "소리를 다시 들어 봐"를 보여 준다. 글을 늘리지 않는다.
5. **정답 직후 (700ms 자동 종료 대체)**: 정답을 맞히면 닫지 않고 **결과 장면**을 보여 준다 — 장난감에서 나온 소리와 고른 보기가 화면에서 이어지는 짧은 애니메이션(1–1.5초), 그다음 **"다음 ▶"** 버튼 하나에 포커스. 클릭·Enter·Space로 닫히고, 닫기(×)·Esc도 같은 완료로 처리한다. `onComplete`는 **정확히 한 번**만 불린다(빠른 연타·Esc+클릭 동시에도). 하트·결과 계약(`validateChoiceResult`)·저장 형식은 바꾸지 않는다.
6. 분위기(갸루 장식·사슬·리본)는 유지하되 문제 영역(질문·장난감·보기)의 대비와 시선 흐름을 정리한다. 장식이 문제 영역과 같은 밝기로 경쟁하지 않게 한다.

## 3. 아카리 가이드 첫 사용 (`game/minigames/guides/akari/guide-fragment.html`·`run-latest.html`)

확정본의 골격(시범 → 직접 조작 → 연습 → 실전), 퍼즐 규칙, 문제 데이터, 검증기, 정답 판정은 **바꾸지 않는다.** 원본 작업 폴더는 없으므로 이 두 파일을 직접 고치고, 바꾸기 전 해시와 바뀐 부분을 보고에 적는다.

1. **첫 행동**: 소개의 "전구 하나 눌러 빛 길 보기"에서 누를 칸이 움직임으로 드러나는지 확인하고, 아니면 그 칸만 숨쉬기 표시를 준다.
2. **결과가 대상 위에 보이기**: 전구를 놓으면 빛이 칸 단위로 퍼져 나가는 짧은 움직임(벽에서 멈추고 벽 뒤는 어둡게 남음). 이미 있으면 유지.
3. **첫 오답을 관련 대상에 연결**: 전구끼리 서로 보이는 충돌은 두 전구 사이 빛줄기를 붉은 줄무늬로 보이고 두 전구가 같이 흔들린다. 숫자벽 초과·부족은 그 벽에 현재/필요 개수를 모양으로(예: 점 개수) 보여 준다. 색만으로 구분하지 않는다(모양·움직임·짧은 말 함께).
4. **도움은 막힌 대상 가까이에서 짧게**: 요청형 도움(기존)의 말풍선을 화면 구석이 아니라 관련 칸·벽 근처에 띄운다. 답·위치를 알려 주는 도움은 만들지 않는다(실전의 "정답·위치·자동 완성 없음" 유지).
5. **실전 성공 뒤 복귀 (800ms 자동 복귀)**: `guide-contract.mjs`의 `guideReturnTimer`가 모든 가이드에 같은 800ms를 쓴다. 이번 시범은 **아카리에만** 결과 화면에 "돌아가기 ▶" 버튼을 두고 자동 복귀를 쓰지 않는다(또는 충분히 긴 시간, 근거를 보고). 스도쿠·전력망은 지금과 같아야 한다. 이를 위해 `guideReturnTimer`에 선택 인자(기본값 = 지금 동작)를 더하는 것만 허용한다. 안내 종료(연습 끝)와 실전 클리어를 혼동하지 않는다. 결과 계약·`finish` 한 번 호출·I-03b 영상 시계 멈춤은 그대로다.

## 4. 첫 시도 기록 (새 분석 시스템 금지)

기존 `guideMs`·`practiceMs`·`challengeMs`·`hintsUsed`를 그대로 쓴다. 결과 계약은 바꾸지 않는다. 대신 브라우저 검사 드라이버가 페이지 이벤트를 관찰해 아래를 `docs/evidence/cp23-p1/first-try.json`에 남긴다(전후 두 판 모두): 첫 조작 대상 발견까지 시간 / 첫 스스로 한 행동 / 반응 없는 클릭 수 / 첫 오답 뒤 다음 행동 / 도움 사용 / 새 상황(연습→실전)에서 같은 규칙 적용. 자동 드라이버의 수치는 **사람의 이해도가 아니다** — 보고에서 그렇게 표시한다.

## 5. 결과물 (Master가 사용자에게 보여 줄 것)

- `game/checkpoints/cp23-p1/` (index.json에 시범으로 추가) — 실행: `node game/server.mjs` → `http://127.0.0.1:5173/checkpoints/cp23-p1/`. 바로 갸루 첫 퀴즈와 아카리 가이드를 열어 볼 수 있는 방법(개발용 URL 매개변수 등, 기존에 있으면 그것)을 보고에 적는다. 새 우회 경로를 만들면 시범 고정본에서만 켜지게 한다.
- `docs/evidence/cp23-p1/before/`·`after/`: **같은 단계 이름**으로 짝을 맞춘 캡처(첫 화면 → 첫 행동 → 오답 → 성공 → 다음 행동), 흐름별 짧은 녹화(webm, 30초 이하), 그리고 단계별 **전후 나란히 비교 그림** `compare-*.jpg`와 한 장 요약 `compare-overview.jpg`.
- 보고 `docs/specs/G-04_FIRST_ACTION_PILOT.report.md`: 조사 결과(기존 유지/고침), 바뀐 줄과 이유, 검사 명령과 결과, 확인하지 못한 것.

## 6. 검사

1. 기존 비덮어쓰기 회귀(AGENTS.md 6절 명령): 185/187 이상, 새 실패 0(기존 `quiz-theme.test.mjs` 2건만).
2. 새 단위 검사 `game/verification/first-action-pilot.test.mjs`: (a) 퀴즈 `onComplete` 정확히 한 번(다음 버튼·Esc·×·연타), (b) 정답/오답 판정·하트 변화가 전후 같음, (c) `guideReturnTimer` 기본값 동작 그대로(스도쿠·전력망), 아카리 옵션에서 자동 복귀 없음, (d) 아카리 판정 결과가 같은 입력에서 전후 같음.
3. 브라우저(Edge, 1280×800·960×600·390×844): 두 흐름 끝까지, 키보드만으로도 끝까지, 콘솔 오류 0, 외부 요청 0.
4. 기존 가이드 검사(`game/browser-tests/**`의 아카리·가이드 관련)와 `film-*` 검사 통과. 영상 결과 불변.
5. 체크포인트: `docs/evidence/cp23-p1/build`로 빌드 → `checkpoint.mjs cp23-p1` → `verify-checkpoint.mjs cp23-p1`.
6. **퍼즐 보호**: 캡처·녹화·로그·보고서에 정답·배치·초기 상태 값이 나오지 않게 한다. 퀴즈 **정답 장면 캡처는 보기 영역을 흐리게 가린다**(결과 애니메이션의 움직임은 보이되 정답 글자는 안 보이게). 아카리는 판 전체가 보이는 캡처에서 전구 배치를 흐리게 가리거나, 첫 한두 칸 행동만 보이게 자른다. 검사 소스를 읽을 때 숫자 배열·좌표·정답 문자열은 값 부분을 가려서 출력한다. `game/minigames/data/**`와 `akari-data.json`은 출력하지 않는다.

## 7. 허용 경로

쓰기: `game/minigames/choice.mjs`, `game/minigames/guide-contract.mjs`(3절 5의 선택 인자만), `game/minigames/guide-host.mjs`, `game/minigames/guides/akari/guide-fragment.html`, `game/minigames/guides/akari/run-latest.html`, `game/world/src/story-main.ts`, `game/world/src/story.css`, `game/world/src/style.css`, `game/world/index.html`, `game/styles.css`, `game/verification/first-action-pilot.test.mjs`(새 파일), `game/browser-tests/first-action-*.mjs`(새 파일), `game/checkpoints/cp23-p1/**`, `game/checkpoints/index.json`, `docs/evidence/cp23-p1/**`, `docs/specs/G-04_FIRST_ACTION_PILOT.report.md`, OneDrive 밖 `C:/Users/q_ice/AppData/Local/XetopiaTools/g04-work/**`.
읽기: `game/**`(단 `game/minigames/data/**`·`akari-data.json`은 출력하지 않는다), `docs/**`, 위 개선 묶음 폴더.
금지: 퍼즐 규칙·판정·문제 데이터·힌트 규칙·하트 규칙 변경, 스도쿠·전력망 가이드 동작 변경, `bridge.ts`·`campaign.ts`·`*-model.ts`·`game/boss/**`·`game/media/**` 변경, 이전 고정본(cp01–cp22-r2) 변경, `game/world/dist/**` 쓰기, `release/**`·`.github/**`·`tools/**`·`video/**`·`.agents/**` 변경, `.env` 읽기, 설치, package·lock 변경, git add·commit·push, 배포.

<!-- cp:approval-end -->
