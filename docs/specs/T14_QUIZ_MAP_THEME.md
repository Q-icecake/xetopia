# 작업 명세 T14_QUIZ_MAP_THEME — 퀴즈 5개를 맵 스타일(확정 가이드와 같은 결)로

- 상태: `reviewed` (2026-11-13, Claude design 검수 완료)
- 역할: engineering (Codex), 모델 gpt-6-astra / xhigh
- 사용자 지시(원문): “지금 게임의 논세스 퀴즈는 미니게임처럼 각 맵에 스타일로 되어있어?” → “동시에 진행 할 수 있을 거 같은데”.
  **사용자가 T13_GUIDE_INTEGRATION과 동시 진행을 지시했다.** 그래서 아래 허용 파일은 T13과 겹치지 않게 나눴다. 겹치는 파일이 필요하면 고치지 말고 보고한다.
- 커밋: 사용자 미승인. stage·commit·push 하지 않는다.

## 현재 상태

`game/minigames/choice.mjs`의 `mountChoice` 하나가 퀴즈 5개를 모두 띄운다: 갸루 넌센스(`GYARU_RIDDLE`, 장치 king), 무인도 첫 상자(`TERRACE_QUESTIONS.island`, balance), 아이스 첫 상자(`TERRACE_QUESTIONS.ice`, temperature), 공포 첫·두 번째 상자(`HORROR_QUESTIONS.first|second`, clock|marbles). 모두 같은 흰·연분홍 종이 카드(`.story-quiz`, `choice.css` + `experience.css`의 story-quiz 규칙)이고 맵 배경이 없다. 확정 가이드 3개는 맵 그림을 배경으로 쓴다.

## 디자인 기준 (design 결정)

참고(읽기 전용): 인수 패키지 `C:\Users\q_ice\Desktop\XETOPIA_GUIDE_HANDOFF_2026-11-12`의 `work/round-9/guide.css`(갸루), `work/akari-round-5/guide.css`(아이스), `work/grid-round-4/guide.css`(무인도)와 각 `builds/*/run-latest.html` 화면. 버튼·지시문·말풍선·패널의 모양과 색 토큰을 이 가이드들에서 가져와 같은 가족으로 보이게 한다. 공포는 아래 새 팔레트.

1. **맵 배경**: 대화상자 전체 배경을 해당 맵의 틀 그림으로 한다(흰 카드 없음).
   - 갸루 → `game/art/generated/gyaru-background-v1.png`, 무인도 → `island-background-v1.png`, 아이스 → `ice-background-v1.png`, 공포 → `horror-background-v2.png`.
   - 위 PNG는 원본이므로 수정하지 않는다. 게임용으로 `game/minigames/assets/quiz/<stage>-backdrop.webp`(1280px 폭 안팎, 품질 70~75)를 새로 만들고 원본·결과 SHA-256을 `game/minigames/assets/quiz/provenance.json`에 남긴다. (가이드의 ice/island 배경은 이 원본 PNG와 같은 바이트다.)
   - 맵 결정은 `mountChoice`가 받는 `stageId`('gyaru'|'island'|'ice'|'horror')로 `dialog.dataset.stage`를 정한다.
2. **배치(651px 이상)**: 대화상자 `width:min(1180px,100vw - 24px)`, `height:min(760px,100dvh - 24px)`, 틀 그림이 보이도록 내용은 그림의 안쪽 영역에 둔다.
   - 맨 위: 작은 위치 칩(예: “아이스 · 첫 번째 상자 · 온도 장치”, 기존 location·title 문자열 그대로 조합) + 오른쪽 닫기.
   - 그 아래: **질문 한 줄을 크게**(가이드 지시문처럼 흰 글자·그림자, 26px 이상, `word-break:keep-all`, 중앙).
   - 본문 두 열: 왼쪽 장치 패널(가이드의 판 틀처럼 두꺼운 테두리·둥근 모서리·그림자. 장치 안쪽은 읽기 쉬운 밝은 면을 유지해도 되고, 대비가 충분하면 맵 색조로 바꿔도 된다), 오른쪽 선택지 2×2 큰 타일(최소 높이 64px, 글자 20px 이상, 반투명 어두운 타일+밝은 글자, 선택=맵 강조색 채움+테두리, 정답 확인 후 정답=초록 상태) → 아래에 `힌트`(보조 버튼) + `정답 확인`(가이드의 주 버튼 모양).
3. **글 줄이기**: 늘 떠 있던 “장치를 만져 보고, 답을 골라 확인해 봐.” 줄은 없앤다. 오답 안내·힌트·풀이(explanation)는 학생이 행동했을 때만 가이드와 같은 **말풍선**으로 선택지 아래에 나타난다. 힌트·풀이·질문·선택지·장치 안 문구의 **내용은 바꾸지 않는다.**
4. **650px 이하**: 한 열(칩 → 질문 → 장치 → 선택지 → 버튼). 390×844, 320×568에서 가로 넘침 없음, 세로 스크롤은 대화상자 안 한 곳만. 질문 19px 이상, 선택지 17px 이상.
5. **팔레트**: 갸루·아이스·무인도는 각 가이드 토큰. 공포는 새 팔레트 — 바탕 `#1e1030`, 패널 `#2a1640e6`, 테두리 `#b48ad8`, 강조(촛불) `#ffb45c`, 글자 `#f6ecff`. 모든 글자 대비 WCAG AA(배경 그림 위 글자는 반투명 패널이나 그림자로 확보).
6. **글자 하한(≥960px 폭)**: 질문 26, 선택지 20, 버튼 16, 칩 14, 말풍선 16, 장치 안 글자 15.
7. **동작 줄이기**: `prefers-reduced-motion`과 기존 설정을 따른다. 말풍선 등장 애니메이션만 짧게.
8. 이 기준에 맞지 않거나 판단이 필요한 것은 임의로 정하지 말고 `TODO(design)`과 스크린샷으로 보고한다.

## 바꾸지 않는 것

질문·선택지·정답·힌트·풀이 문자열, `evaluateChoice`·`validateChoiceResult`·결과 계약(`XETO-10M-2.0`, `choice/1`)·스냅샷 형식·장치(toys) 동작과 단계 수·키보드/포인터 조작·닫기/재개 동작. 기존 `game/world/tests/choice.test.mjs`, `island.test.mjs`, `horror.test.mjs`는 그대로 통과해야 한다.

## 허용 파일 (T13과 겹치지 않음)

| 경로 | 허용 |
|---|---|
| `game/minigames/choice.mjs` | 마크업·클래스·`data-stage`·말풍선 자리만. 판정/계약/스냅샷 로직 변경 금지 |
| `game/minigames/choice.css` | 수정(새 파일 import 포함) |
| `game/minigames/quiz-theme.css` | 신규(새 스타일은 여기에. `experience.css`는 다른 퍼즐과 공유하므로 수정하지 않고 이 파일에서 `dialog.story-quiz[data-stage=…]`로 덮어쓴다) |
| `game/minigames/toys.mjs` | 스타일용 클래스/마크업만. 동작 변경 금지 |
| `game/minigames/assets/quiz/**` | 신규(배경 webp·provenance) |
| `game/world/tests/quiz-theme.test.mjs` | 신규 |
| `game/browser-tests/quiz-theme*` | 신규(독립 미리보기 페이지·브라우저 검사) |
| `docs/evidence/t14-quiz-theme/**` | 신규(스크린샷·측정) |
| `docs/specs/T14_QUIZ_MAP_THEME.report.md` | 신규 보고서 |

## 하지 말 것

- T13 소유 파일: `game/minigames/board-courses.mjs`, `sudoku-course.mjs`, `scene-adapters.mjs`, `game/minigames/guides/**`, `*guide*` 파일, `game/world/src/**`, `game/puzzles.html`, `game/checkpoints/**`(index.json 포함), `game/dev/**`, `game/server.mjs`, `README.md`, `XETOPIA_HANDOFF.md`, `docs/CP16*`, `docs/evidence/cp16/**`.
- `experience.css`·다른 퍼즐 CSS 수정, `game/art/**` 원본 수정, vite build·`npm run checkpoint`·`npm --prefix game test`(dist/evidence/js-report 덮어씀), 고정본 생성. 고정본 반영은 T13 종료 후 design이 통합한다.
- 설치·package/lock 변경·네트워크·stage/commit/push. 기존 서버 종료. 서버가 필요하면 5173이 아닌 별도 포트(예: 5191)를 쓰고 T13이 쓰는 포트와 겹치면 바꾼다.

## 검사

1. `node --test game/world/tests/choice.test.mjs game/world/tests/island.test.mjs game/world/tests/horror.test.mjs game/world/tests/quiz-theme.test.mjs`.
2. 독립 미리보기(소스 모듈을 직접 불러 `mountChoice`로 5개 퀴즈를 각 stageId로 띄우는 페이지)에서 기존 설치 Playwright·브라우저로: 5개 × 1280×800·960×600·390×844·320×568 스크린샷, 가로 넘침·잘림 0, 글자 하한, 대비 측정, 실제 포인터·키보드로 장치 조작 → 오답 → 말풍선 → 정답 → solved 결과 1회, 닫기/재개 스냅샷 동일, 선택지·정답·힌트 문자열 변경 없음(원래 정의와 비교).
3. 원본 해시: `game/art/generated/*.png`, `game/checkpoints/cp15-r1/**` 불변.

## 보고 (`docs/specs/T14_QUIZ_MAP_THEME.report.md`)

완료 내용 / 변경·신규 파일(경로·SHA-256) / 실제 명령과 결과 / 스크린샷 경로(5퀴즈×4크기) / 측정값(넘침·글자·대비) / 원본 보존 / TODO(design) / 자체 추론 / 명세 이탈 / 알려진 문제 / commit 여부(하지 않음).
