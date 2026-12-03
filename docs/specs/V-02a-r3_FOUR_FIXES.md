# V-02a 수정 r3 · 남은 네 가지 손보기 (6컷)

- 역할: Codex engineering. 작성: 2026-12-03, Claude design(Master).
- 원 명세: `docs/specs/V-02a_D_STYLE_KEYFRAMES.md`, `docs/specs/V-02a-r2_COLOR_SCRIPT_A.md`. 그 규칙·금지가 모두 그대로 적용된다.
- 사용자 지시(2026-12-03): “네 컷 먼저 손보기”.
- 기준 판: V-02-r2 원화 `video/public/art/film-v5/V02D/r2/originals/` (이하 “r2”). r2는 읽기만 한다. 고치는 컷 밖의 32장은 r2를 그대로 쓴다.

## 1. 고칠 것

1. **V00_C04 (계절):** 창밖 계절 변화는 그대로 두고, 방 안 바탕을 r2의 갈색 대신 C01–C03의 **칠판 초록·짙은 녹색 그늘**로 이어 간다. 노랑·주황은 X, 램프, 창밖 가을 잎에만. X 뒤는 초록 칠판이 오도록 구도를 유지한다.
2. **V21_C02–C05 (엔딩 하늘):** 분홍·자홍이 V00 꿈(C12–C16)과 겹친다. 엔딩은 **복숭아·살구·옅은 금빛 새벽**을 바탕으로, 그늘만 라일락. 자홍·진분홍 넓은 면은 쓰지 않는다. 파랑 하늘 금지는 그대로. X가 금빛 바탕에 묻히지 않도록 X 뒤를 한 단계 어둡게(역광이면 X 앞쪽에 반사광, X 주변에 라일락 그늘) 둔다.
3. **V21_C02 (창 다섯 개):** 위 2에 더해, 역광 속에서도 X 실루엣이 분명하도록 X 뒤 창 하나를 X와 겹치지 않게 비키거나, X 아래 바닥에 어두운 그림자 웅덩이를 둔다. 목표: X와 둘레 띠의 밝기 차가 r1(0.123)보다 크다.
4. **V21_C06 (바통):** X 홈에서 나온 **몽당분필이 화면 앞쪽(관객 쪽)으로 내밀어진** 모습. 분필은 X 한쪽 팔 길이의 35–50%, 화면에서 바로 읽히는 크기. 분필 끝에 작은 따뜻한 빛. 바탕은 2의 복숭아빛 노을, X 뒤는 한 단계 어둡게.
5. 시작 원화가 있는 컷(V21_C02, V21_C06)은 시작 원화도 같은 색으로 다시 칠한다.

## 2. 산출물

1. `video/public/art/film-v5/V02D/r3/originals/`에 고친 컷만(대표 6장 + 시작 2장), 1920×1200. 탈락본 `r3/rejects/`, `r3/prompts.json`, `r3/provenance.json`.
2. `video/out/film-v5/candidates/V-02/a3/`: `colorscript.png`(30컷: 고친 6컷은 r3, 나머지는 r2. 고친 칸에 표시), `before-after.png`(고친 컷만, r1 | r2 | r3 세 칸), `V21-contact.png`.
3. 원 명세 검사(규격, 파랑 영역, 자막 띠, 글자) + r2 명세 4절 분리 측정(r1·r2·r3 값 함께) → `docs/evidence/V-02/a3/check.json`.
4. 보고 `docs/specs/V-02a-r3_FOUR_FIXES.report.md`: 컷마다 한 줄, 다시 그린 횟수, 남은 문제.

## 3. 반복

컷마다 최대 3회.

## 4. 허용 경로

쓰기: `video/public/art/film-v5/V02D/r3/**`, `video/out/film-v5/candidates/V-02/a3/**`, `docs/evidence/V-02/a3/**`, `docs/specs/V-02a-r3_FOUR_FIXES.report.md`.
읽기: 원 명세들의 읽기 경로, `video/public/art/film-v5/V02D/**`, `video/out/film-v5/candidates/V-02/**`, `docs/evidence/V-02/**`.
금지: 원 명세들의 금지 전부, r1·r2 원화·시트·검사 파일 수정, `docs/control/**` 쓰기, `game/**`, `video/src/**`, package/lock, Git 조작, 새 설치, 외부 업로드.

## 5. 유지할 장점

- r2의 장면별 색 흐름(초록 밤 → 보라 밤 → 회색 상실 → 분홍 꿈 → 진홍 홀).
- 그림체 일관성, 컷별 구도와 X 모델.
- V21 큰 구도(창 다섯 개, 트랙, 번지는 빛).

<!-- cp:approval-end -->
