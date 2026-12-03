# V-02d · 스타일 시험: V00_C02 한 컷을 세 가지 모션 스타일로

- 역할: Codex engineering(구현·렌더·측정). 연출과 검수는 Claude design(Master).
- 작성: 2026-12-04. 사용자가 공개 저장소 `Vincentwei1021/mg-styles-15`(MIT, 참조 커밋 `96dbd78980df351f416f2940513c3cb32dfff504`)를 제안했다. Master 평가: 본편 전체를 바꾸면 D-07(모든 영상 D 그림체)·X 모델과 충돌하니 권하지 않음. 사용자 선택 **“스타일 시험도”** → 컷 하나로 탐색만 한다.
- **이 시험은 본편 방향을 바꾸지 않는다.** 결과는 사용자가 보고 고르는 자료이고, 채택 여부는 따로 정한다. 같은 시간에 움직임 시제품 V-02-r8(`V02P`)이 돌고 있으니 경로를 나눈다.

## 0. Remotion 스킬 (필수, 작업 전)

`.agents/skills/remotion-best-practices/SKILL.md` → `remotion-markup`(`SKILL.md`, `timing.md`, `effects.md`, `images.md`) → `remotion-render`. 런타임 4.0.542, 그 이상 API 금지(설치본 타입으로 확인). 보고서에 읽은 파일과 “규칙 / 파일:줄 / 지켰는지” 표.

## 1. 대상 컷 (V5 그대로)

`V00_C02`, 150프레임(5초), 30fps. 내용: 칠판의 x가 떨어져 나와 퐁 부풀며 둥글고 노란 X가 된다. 눈을 깜빡인다. 분필이 날아와 X 위쪽 V자 홈에 쏙 꽂힌다. 내레이션 “이 이야기의 주인공 X는, 평생 한 문제를 붙잡은 수학자다.” 0프레임 시작, 글자당 2.5프레임, 아래 22% 띠에 한 줄 자막(b6과 같은 글꼴·크기·위치). 자막은 세 스타일 모두 같게 둔다(읽기 비교를 위해).

**X 정체성은 모든 스타일에서 유지:** 노란 X 모양 몸, 세로로 긴 짙은 갈색 두 눈, 위쪽 V자 홈의 분필. 사람 없음, 영어 글자 없음, 파랑·청록 없음(이 컷에는 AI가 없다).

## 2. 세 스타일 (저장소의 “스타일을 알아보게 하는 특징”을 따른다)

| # | 스타일 | 이 컷에서의 모습 | 꼭 들어갈 특징 |
|---|---|---|---|
| **S1** | 셀 애니메이션·선 떨림 (`05-cel-boil`) | D 원화의 따뜻한 교실을 손그림 셀 느낌으로. X와 분필은 굵은 손그림 윤곽 | 선이 2–3프레임마다 살짝 떨림(boil: SVG 난류 변위 또는 3–4장 미세 차이 선 순환), 12fps 계단 박자(빠른 동작만 30fps), 빠른 이동 사이 늘어난 한 프레임(smear, 150–300%), 손그림 분필 가루·반짝이 효과, 종이 결 겹침(곱하기 10–15%) |
| **S2** | 분필 한 줄 선화 (`02-line-art`를 분필로) | 어두운 초록 칠판 위 **분필 한 줄**이 x를 그리고, 그 선이 이어져 X 윤곽 → 눈 → 날아오는 분필의 궤적까지 한 번에 이어짐. 마지막에 X 윤곽 안이 노랗게 채워짐(선→면) | 같은 굵기 선(3–4px 상당, 둥근 끝), 빛나는 분필 끝이 선을 이끌고 카메라가 그 끝을 따라감, 모서리에서 살짝 느려짐(cubic-bezier 0.65,0,0.35,1), 넓은 빈 공간, 분필 질감의 거친 가장자리 |
| **S3** | 픽셀 아트 (`20-pixel`) — 게임과 이어지는 느낌 | 320×200 내부 해상도의 칠판 교실, ×6 최근접 확대로 1920×1200. x 스프라이트가 떨어져 나와 X 스프라이트로 부풂, 분필 스프라이트가 날아와 꽂힘 | 제한 색판(16–32색, 게임 갸루 맵·D 색에서 뽑음), 계단 시간(8–12fps 스프라이트), 정수 픽셀 시차 2–3층, 디더링 그라데이션, 약한 CRT 주사선(선택) |

세 스타일 모두 b6보다 **움직임이 분명해야** 한다: 예비 동작 → 동작 → 여운, 꽂히는 순간의 흔들림·가루, 깜빡임.

## 3. 기술

- 새 코드 `video/src/film/v5/candidates/V02S/`. **`video/src/Root.tsx`는 건드리지 않는다**(V-02-r8이 쓰는 중). 대신 이 폴더 안에 별도 진입 파일(`index.ts` + `registerRoot`)을 두고 그 진입점으로 렌더한다. Composition: `V02S-S1`, `V02S-S2`, `V02S-S3`, `V02S-COMPARE`.
- 쓸 수 있는 것: `remotion`, `@remotion/noise`, `@remotion/paths`, `@remotion/motion-blur`, `@remotion/transitions`, SVG 필터(feTurbulence·feDisplacementMap), 캔버스. 새 패키지 설치·package/lock 수정 금지. 저장소 코드를 내려받거나 복사하지 않는다(위 특징 설명만 따름).
- 그림: S1은 D 원화(`final-selection.json`의 V00_C02)를 바탕으로 손그림 처리(필요하면 Codex `image_gen`으로 셀 스타일 판을 만들고 출처 기록), S2·S3은 코드로 그린다. 새 그림·층은 `video/public/art/film-v5/V02D/style-test/`에, 출처 `style-test/provenance.json`(mg-styles-15 참조 커밋과 MIT 표기 포함).
- 렌더 960×600 구성, scale 2 → 1920×1200, 30fps, 무음, H.264 yuv420p CRF 16. 번들·임시 파일은 OneDrive 밖. V-02-r8과 동시에 렌더가 겹치면 하나씩.

## 4. 산출물과 검사

1. `video/out/film-v5/candidates/V-02/s1/`: `V00_C02-S1.mp4`·`-S2.mp4`·`-S3.mp4`(1920×1200), **`compare.mp4`**(1920×1200, 2×2: 왼쪽 위 지금 b6 해당 구간, 오른쪽 위 S1, 왼쪽 아래 S2, 오른쪽 아래 S3, 칸마다 한국어 이름표, 프레임 정확히 동시), `compare-phone.mp4`(1280×800, 25MB 이하, 두 번 반복 재생), 스타일마다 6프레임 간격 스트립과 대표 프레임 PNG.
2. 움직임 측정 `docs/evidence/V-02/s1/dynamics.json`: V-02c와 같은 방법(192×120 회색조, 아래 22% 제외, 화소 차 6 초과, 화면 2% 이상 바뀐 프레임 비율)으로 b6·S1·S2·S3.
3. 화면 검사: 자막 한 줄·전부 보임, 파랑·청록 0, 영어 없음, X 눈·몸 모양 유지, 번쩍임 1초 3번 이하.
4. 보고 `docs/specs/V-02d_STYLE_TEST.report.md`: 스타일마다 “어떤 특징을 어디에 넣었는지” 표, 이 스타일로 25편을 만든다면 드는 일(원화 재사용 가능 여부·컷당 작업량·위험) 한 단락, 측정표, 확인하지 못한 것. 기술 통과와 사용자 선택을 구분.

## 5. 반복

초안 → 스스로 compare 보고 스타일마다 가장 큰 문제 하나 고치기 1회(`s2/`).

## 6. 허용 경로

쓰기: `video/src/film/v5/candidates/V02S/**`, `video/public/art/film-v5/V02D/style-test/**`, `video/out/film-v5/candidates/V-02/s1/**`, `video/out/film-v5/candidates/V-02/s2/**`, `docs/evidence/V-02/s1/**`, `docs/evidence/V-02/s2/**`, `docs/specs/V-02d_STYLE_TEST.report.md`.
읽기: `docs/planning/XETOPIA_STORY_V5.json`, `video/src/**`, `video/node_modules/@remotion/**`, `video/public/art/film-v5/**`, `video/out/film-v5/candidates/V-02/b6/**`, `docs/evidence/V-02/**`, `game/art/**`(픽셀 색판 참고), `.agents/skills/remotion-*/**`, `docs/setup/SKILL_REGISTRY.md`.
금지: V-02 원 명세들의 금지 전부, `video/src/Root.tsx`, `candidates/V01/**`·`V02/**`·`V02P/**`·`V03/**`·`worlds/**`·`video/src/kit/**`, 기존 층·원화, b1–b6·p1·p2 산출물, `game/**`, `docs/planning/**`, `docs/control/**` 쓰기, package/lock, Git 조작, 새 설치, 외부 저장소 내려받기, 외부 업로드.

<!-- cp:approval-end -->
