# V-02a 수정 r4 · 엔딩(V21) 색 한 번 더

- 역할: Codex engineering. 작성: 2026-12-03, Claude design(Master).
- 원 명세: `docs/specs/V-02a_D_STYLE_KEYFRAMES.md`, `V-02a-r2_COLOR_SCRIPT_A.md`, `V-02a-r3_FOUR_FIXES.md`. 그 규칙·금지가 모두 그대로 적용된다.
- 사용자 지시(2026-12-03): “엔딩 색 한 번 더”.
- 기준 판: V21은 r3 원화 `video/public/art/film-v5/V02D/r3/originals/`(C02·C03·C04·C05·C06과 시작 원화), V21_C01과 나머지 컷은 r2. 모두 읽기만 한다.

## 1. 문제 (Master 검수)

r3 엔딩은 꿈 분홍과 구분됐지만 바탕이 회색빛 베이지로 탁하다. 특히 V21_C03(트랙)이 흐리고 납작해 이야기의 절정인 “함께 이어지는 기쁨”이 약하다. 엔딩 전체가 어둡고 탁한 진홍 홀(V20)에서 풀려 나와 **점점 밝고 맑아지는** 흐름이어야 한다.

## 2. 색 방향 (V21_C02–C06만)

| 컷 | 바탕 | 느낌 |
|---|---|---|
| C02 | 창으로 쏟아지는 맑은 살구·금빛 새벽, 방 안은 따뜻한 회갈색 그늘 | 해방이 막 시작됨 |
| C03 | **맑고 채도 있는** 복숭아·산호·옅은 금빛 하늘과 땅, 그늘은 맑은 라일락. 회색·베이지 탁한 면 금지. 트랙 선은 밝게 빛남(AI 몫인 파란 구간은 그대로) | 절정, 축하 |
| C04 | C03보다 한 단계 차분한 살구빛 실내, 창빛은 맑게 | 이해의 순간 |
| C05 | C03과 같은 맑은 복숭아·금빛 풍경 | 퍼져 나감 |
| C06 | 따뜻한 복숭아빛 노을, 맑게 | 바통 |

- 하이라이트는 맑고 밝게, 그늘은 회색이 아니라 라일락·장밋빛 보라로. 전체 채도를 r3보다 분명히 높이되 형광색은 금지.
- 넓은 면을 X와 같은 노랑으로 칠하지 않는다. X 뒤는 한 단계 어둡거나 라일락 그늘, X에는 따뜻한 윤곽 빛. 분리 수치가 r3보다 줄면 안 된다(시작 원화 포함, r2보다 작았던 C02 시작·C06 시작·C06도 r2 이상으로).
- 그림체·구도·X 모델·소품 배치·분필 크기(C06, 팔 길이 35–50%)는 r3 그대로. C06 분필은 X 위가 아니라 **관객 쪽 앞으로** 향하게.

## 3. 산출물

1. `video/public/art/film-v5/V02D/r4/originals/`: V21_C02·C03·C04·C05·C06 대표 + C02·C06 시작, 1920×1200. 탈락본 `r4/rejects/`, `r4/prompts.json`, `r4/provenance.json`.
2. `video/out/film-v5/candidates/V-02/a4/`: `colorscript.png`(30컷 최신판, 고친 칸 표시), `before-after.png`(고친 컷만 r2 | r3 | r4), `V21-contact.png`, 그리고 `ending-strip.png`(V20_C08 → V21_C01–C06을 한 줄로, 색이 어둠에서 밝음으로 풀리는지 보는 띠).
3. 원 명세 검사 + 분리 측정(r1·r2·r3·r4, 시작 원화 포함) + 컷별 평균 채도와 밝기 → `docs/evidence/V-02/a4/check.json`.
4. 보고 `docs/specs/V-02a-r4_ENDING_COLOR.report.md`: 컷마다 한 줄, 다시 그린 횟수, 남은 문제.

## 4. 반복

컷마다 최대 3회.

## 5. 허용 경로

쓰기: `video/public/art/film-v5/V02D/r4/**`, `video/out/film-v5/candidates/V-02/a4/**`, `docs/evidence/V-02/a4/**`, `docs/specs/V-02a-r4_ENDING_COLOR.report.md`.
읽기: 원 명세들의 읽기 경로, `video/public/art/film-v5/V02D/**`, `video/out/film-v5/candidates/V-02/**`, `docs/evidence/V-02/**`.
금지: 원 명세들의 금지 전부, r1·r2·r3 원화·시트·검사 파일 수정, `docs/control/**` 쓰기, `game/**`, `video/src/**`, package/lock, Git 조작, 새 설치, 외부 업로드.

## 6. 유지할 장점

- r3의 복숭아 새벽 방향(꿈 분홍과 구분됨), C02·C05의 X 분리.
- 그림체 일관성, 컷별 구도, X 모델, V21의 큰 구도.

<!-- cp:approval-end -->
