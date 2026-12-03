# G-02e 공포 맵 퀴즈 화면: 배경과 색을 공포 월드에 맞추기 (cp21-r2)

- 역할: Codex engineering. 작성: 2026-12-04, Claude design(Master).
- 근거: 플레이 피드백 9번(공포 퀴즈 화면이 이상함), D-05 안 A(`docs/specs/D-05_PROPOSALS_BOSS_HORROR_KEYS.md` 2절), G-02d 캡처 `docs/evidence/cp21-r1/quiz-compare.png`.
- 사용자 선택(2026-12-04): 처음에 “색만 맞추기”라고 했다가 같은 날 **“아니다. 배경까지.”**로 바꿈. 따라서 D-05 안 A 전체: 배경 그림과 색을 공포 월드(어두운 돌, 초록 빛, 촛불)에서 가져오고 장미·분홍 휘장을 빼서 무섭지만 귀여운 쪽으로. 틀과 배치는 다른 맵과 같다.
- 기준: 커밋 `3ef5c4669710192219985e29feb143a9fc98ffba` + 최신 고정본 `cp21-r1`. 착수 전에 `game/minigames/quiz-theme.css`, `game/minigames/assets/quiz/*`, `game/checkpoints/index.json`, `cp21-r1/checkpoint.json`의 SHA-256를 기록한다. 기존 고정본은 모두 그대로 둔다. 결과는 새 고정본 **`cp21-r2`**.
- 모델 `gpt-6.2-astra`, 강도 `xhigh`.

## 1. 관찰 (Master)

- 지금 공포 퀴즈 배경(`horror-backdrop.webp`)은 월드 배경 `game/art/generated/horror-background-v2.png`를 줄인 것이다. 퀴즈 창에서는 발판·적·초록 용암이 없어 **위쪽 분홍 휘장과 아래 장미**가 크게 보여, 월드보다 밝고 화려한 “귀여운 고딕”이 된다.
- 왼쪽 문제 카드(`--quiz-light:#f6ecff`)와 말풍선(`--quiz-bubble:#f6ecff`)이 거의 흰색이라 어두운 성당에서 조명처럼 떠 보인다.
- 고른 보기와 “정답 확인” 버튼의 주황(`#ffb45c`)은 공포 월드 어디에도 없는 색이다.

## 2. 배경 그림 (새 파일)

1. **후보 (가) 그림 편집:** Codex 내장 `image_gen` 편집, 참조 입력은 `game/art/generated/horror-background-v2.png`(같은 게임의 같은 성당 벽, 새 컨셉 금지). 프롬프트 방향:
   - 같은 보라 성당 뒷벽과 고딕 창·벽 촛대는 유지.
   - 분홍·진홍 휘장, 장미 덩굴, 가시 덩굴은 **빼거나** 어두운 돌·쇠사슬로 대신한다.
   - 벽돌은 한두 단계 어둡고 차분한 보라·회보라.
   - 아래쪽에서 **초록 용암 빛**(월드 1층의 초록)이 은은히 올라오고, 벽 촛대의 **촛불 금빛**이 따뜻한 점을 만든다.
   - 가운데는 글자와 카드가 올라가도 읽히도록 조용하고 어둡게. 무섭지만 귀여운 그림체(월드와 같은 손그림 만화체).
   - 사람·캐릭터·적·글자·발판·HUD 없음. 파랑·청록 없음(AI 전용 색).
2. **후보 (나) 가공:** 그림 생성 없이 `horror-background-v2.png`를 가공한다. 분홍·마젠타 채도를 낮춰 보라·회보라로, 전체 밝기를 낮추고, 아래쪽 초록 빛 그라데이션과 가장자리 어둡게(비네트)를 더한다. 스크립트로 재현 가능해야 한다.
3. 두 후보 모두 1280px 폭 WebP(기존 배경과 같은 방식·품질)로 만든다. 원본 PNG는 `game/art/generated/horror-quiz-backdrop-a.png`, `-b.png`. WebP는 `game/minigames/assets/quiz/horror-backdrop-a.webp`, `-b.webp`.
4. 출처는 새 파일 `game/minigames/assets/quiz/horror-backdrop-v2.provenance.json`에 적는다: 원본·참조 sha256, 도구, 프롬프트 전문 또는 가공 스크립트 경로, 크기. 프롬프트는 `game/art/horror-prompts.json`을 고치지 말고 새 파일 `game/art/horror-quiz-prompts.json`에.
5. **기존 `provenance.json`과 기존 WebP 4개는 고치지 않는다.** `quiz-theme.test.mjs`가 그 파일과 해시를 잠그고 있다.
6. **cp21-r2에 넣을 판:** (가)가 4절 검사를 통과하면 (가), 아니면 (나). 어느 쪽을 넣었는지와 이유를 보고한다. 사용자가 비교 시트를 보고 바꿀 수 있게 두 파일 모두 남긴다.

## 3. 색: `dialog.story-quiz[data-stage=horror]` 변수 값만

`game/minigames/quiz-theme.css`의 horror 블록 안 변수 값과 `--quiz-backdrop` 주소만 바꾼다. 다른 맵 블록·공통 규칙·선택자·배치·글자 크기·애니메이션은 건드리지 않는다.

| 변수 | 지금 | 새 값(시작점) | 뜻 |
|---|---|---|---|
| `--quiz-backdrop` | `horror-backdrop.webp` | 2절에서 고른 판 | 어두운 돌·초록 빛·촛불 |
| `--quiz-light` (문제 카드 바탕) | `#f6ecff` | `#cdbca6` | 촛불에 비친 낡은 양피지 |
| `--quiz-bubble` (말풍선) | `#f6ecff` | `#d9cab5` | 카드보다 조금 밝은 양피지 |
| `--quiz-accent` (고른 보기·포커스 테두리) | `#ffb45c` | `#d99aae` | 바랜 장밋빛 |
| `--quiz-primary` (정답 확인 버튼) | `#ffb45c` | `#e3c27a` | 촛불 금빛 |
| `--quiz-base` (그림이 늦게 뜰 때 바탕) | `#1e1030` | 새 배경 평균에 가까운 어두운 보라 | |
| 나머지(`panel`·`line`·`ink`·`accent-ink`·`dark`·`shadow`) | | 그대로. 새 배경에서 패널 테두리가 튀면 `--quiz-line`만 한 단계 차분하게(보라 계열 유지) 조정하고 보고 | |

- Master 계산(WCAG): 카드 글자 8.8:1, 말풍선 11.2:1, 고른 보기 7.8:1, 버튼 10.5:1. 카드 상대 휘도 0.52(지금 0.87).
- 값은 시작점이다. 4절 기준을 못 넘으면 **같은 색상(hue)을 유지한 채 밝기만** 조정하고, 바꾼 값과 이유를 보고한다. 파랑·청록 금지.
- 카드 안 퍼즐 장난감(시계 등) 선·칸이 새 바탕에서 잘 보이는지 확인한다. 안 보이면 고치지 말고 캡처와 함께 보고한다(장난감 색은 범위 밖).

## 4. 검사

1. **대비(WCAG):** 카드 글자, 말풍선 글자, 고른 보기 글자, 버튼 글자 모두 4.5:1 이상. 퀴즈 질문 글자(흰색)와 그 뒤 패널도 4.5:1 이상. 계산표.
2. **밝기:** 카드 바탕 상대 휘도 0.55 이하. 새 배경 평균 밝기와 월드 공포 화면 평균 밝기의 차가 지금(cp21-r1)보다 작아졌는지 수치로.
3. **배경 그림 검사:** 1280×801 전후 규격, 글자 없음, 사람·캐릭터·적 없음, 파랑·청록 화소 비율(색상 170–220°, 채도 0.25 이상)이 0.5% 이하, 분홍·마젠타(색상 300–345°, 채도 0.45 이상) 비율이 기존 대비 얼마나 줄었는지.
4. AGENTS.md의 덮어쓰지 않는 회귀(`node --test …`). cp21-r1 기준 실패 2개(`quiz-theme.test.mjs` 11·21줄)는 그대로여야 하고, 그 밖에 하나라도 늘면 새 실패. `quiz-theme.test.mjs`는 고치지 않는다.
5. **비교 시트** `docs/evidence/cp21-r2/horror-quiz-compare.png`: 같은 문제·같은 크기로 **cp21-r1 | 후보 (가) | 후보 (나)**, 각각 (1) 연 직후 (2) 보기 하나 고른 상태 (3) 오답 말풍선이 뜬 상태. 맨 위 줄에 공포 월드 화면 한 장. 칸마다 무엇이 바뀌었는지 한 줄 설명. 실제 `cp21-r2` 주소에서 찍고, 들어가지 않은 판은 같은 빌드에서 CSS 변수만 바꿔 찍는다(빌드 우회 장치는 넣지 않는다).
6. 나머지 세 맵(갸루·무인도·아이스) 퀴즈 화면이 cp21-r1과 픽셀이 같은지(같은 문제·같은 상태) → `docs/evidence/cp21-r2/other-maps-unchanged.json`.
7. 공포 퀴즈 열림 시간 R8(1.5초 이하)과 배경 디코드 뒤 캡처(G-02d 방식).

## 5. 고정본 cp21-r2

G-02d와 같은 방식: 빌드 전 `dist` 해시 → 새 빈 폴더 `docs/evidence/cp21-r2/build/` → 기존 로더로 `game/checkpoints/cp21-r2/` → `dist` 불변·묶음 일치 확인. `index.json`은 추가만, `game/dev/index.html`은 목록만, `game/server.mjs`는 시작 안내 주소만.

## 6. 허용 파일

- 고칠 수 있음: `game/minigames/quiz-theme.css`(horror 블록 변수 값만).
- 새 파일: `game/art/generated/horror-quiz-backdrop-a.png`·`-b.png`, `game/art/horror-quiz-prompts.json`, `game/minigames/assets/quiz/horror-backdrop-a.webp`·`-b.webp`·`horror-backdrop-v2.provenance.json`, 가공·검사 스크립트 `game/browser-tests/g02e-*.mjs`, `game/checkpoints/cp21-r2/**`, `docs/evidence/cp21-r2/**`, `docs/specs/G-02e_HORROR_QUIZ_COLOR.report.md`.
- 목록·주소: `game/checkpoints/index.json`(추가만), `game/dev/index.html`(목록만), `game/server.mjs`(시작 안내 주소만).
- 금지: 기존 고정본 전부(`cp21-r1` 포함), 기존 `game/art/generated/*`·`horror-prompts.json`·`game/art/provenance.json`, 기존 `game/minigames/assets/quiz/*`(새 파일만 추가), `choice.mjs`·`toys.mjs`·`experience.css`·퀴즈 문제 데이터, 퍼즐·미니게임 판정, `game/world/**`, `game/boss/**`, 모든 기존 테스트 파일, `video/**`(영상 작업이 같은 시간에 돈다), package/lock, `docs/control/**` 쓰기, Git 조작, 새 설치, 외부 업로드.

## 7. 보고

첫 줄에 작업 ID와 실제 기록명. 넣은 배경 판과 이유, 바꾼 변수 전후 값, 대비 표, 밝기·색 수치, 회귀 명령과 통과·실패 수, 비교 시트 경로, 실행 주소 `http://127.0.0.1:5173/checkpoints/cp21-r2/`, 확인하지 못한 것, `TODO(design)`.

## 8. 유지할 장점

- 성당 뒷벽의 손그림 만화체와 고딕 창, 보라 패널, 글자 크기와 배치(다른 맵과 같은 틀).
- 다른 세 맵의 퀴즈 화면, 퀴즈 열림 시간(R8), G-02d 열쇠 연출.

<!-- cp:approval-end -->
