# G-02e 수정 r2 · 공포 퀴즈 배경을 후보 (나)로 (cp21-r3)

- 역할: Codex engineering. 작성: 2026-12-04, Claude design(Master).
- 원 명세: `docs/specs/G-02e_HORROR_QUIZ_COLOR.md`. 그 규칙·금지가 그대로 적용된다. 이전 결과: `docs/specs/G-02e_HORROR_QUIZ_COLOR.report.md`, 비교 시트 `docs/evidence/cp21-r2/horror-quiz-compare.png`.
- 사용자 선택(2026-12-04): **“(나) 보라 유지”**. (가)의 회색 돌벽이 보라 월드보다 차갑다는 Master 검수에 따른 선택.
- 기준: 커밋 `3ef5c4669710192219985e29feb143a9fc98ffba` + 고정본 `cp21-r2`. 결과는 새 고정본 **`cp21-r3`**. cp21-r1·cp21-r2는 그대로 둔다.
- 모델 `gpt-6.2-astra`, 강도 `high`.

## 1. 바꿀 것

1. `game/minigames/quiz-theme.css` horror 블록의 `--quiz-backdrop`을 `horror-backdrop-b.webp`로. 이미 있는 파일을 쓴다(새 그림 생성·가공 금지).
2. `--quiz-base`를 (나) 배경 평균에 가까운 어두운 보라로 다시 맞춘다(지금 `#333137`은 (가) 기준의 회색). 보라 계열 유지, 파랑·청록 금지.
3. 다른 색 변수(`light`·`bubble`·`accent`·`primary`)는 cp21-r2 값 그대로.
4. (나) 위에서 패널 테두리·질문 패널이 튀면 `--quiz-line`만 보라 계열 안에서 조정하고 보고. 필요 없으면 그대로.

## 2. 검사

1. 원 명세 4절의 1·2·4·6·7(대비, 밝기, 회귀, 다른 세 맵 픽셀 동일, 열림 시간). 회귀는 기준 실패 2개(`quiz-theme.test.mjs` 11·21줄) 외 신규 실패 0.
2. 비교 시트 `docs/evidence/cp21-r3/horror-quiz-compare.png`: **cp21-r1 | cp21-r2 (가) | cp21-r3 (나)**, 연 직후·보기 선택·오답 제출, 맨 위 공포 월드 화면. 실제 고정본 주소에서 찍는다.

## 3. 고정본 cp21-r3

원 명세 5절과 같은 방식(새 빈 빌드 폴더 `docs/evidence/cp21-r3/build/`, 기존 로더, `dist` 불변 확인). `index.json`은 추가만, `game/dev/index.html`은 목록만, `game/server.mjs`는 시작 안내 주소만.

## 4. 허용 파일

- 고칠 수 있음: `game/minigames/quiz-theme.css`(horror 블록 변수 값만).
- 새 파일: `game/checkpoints/cp21-r3/**`, `docs/evidence/cp21-r3/**`, `docs/specs/G-02e-r2_HORROR_QUIZ_BACKDROP_B.report.md`. 검사 도구는 기존 `game/browser-tests/g02e-*.mjs`를 고치지 말고 필요하면 `game/browser-tests/g02e-r2-*.mjs`로 새로.
- 목록·주소: `game/checkpoints/index.json`(추가만), `game/dev/index.html`(목록만), `game/server.mjs`(시작 안내 주소만).
- 금지: 원 명세 금지 전부, 기존 고정본 전부(`cp21-r1`·`cp21-r2` 포함), `game/minigames/assets/quiz/*`·`game/art/**` 수정, `video/**`(움직임 시제품 V-02-r8이 같은 시간에 돈다), package/lock, `docs/control/**` 쓰기, Git 조작, 새 설치, 외부 업로드.

## 5. 보고

첫 줄에 작업 ID와 실제 기록명. 바꾼 변수 전후, 대비·밝기 표, 회귀 통과·실패 수, 비교 시트 경로, 실행 주소 `http://127.0.0.1:5173/checkpoints/cp21-r3/`, 확인하지 못한 것.

<!-- cp:approval-end -->
