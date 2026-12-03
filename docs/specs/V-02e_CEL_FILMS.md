# V-02e · 셀 애니메이션으로 V00·V20·V21 30컷 다시 움직이기

- 역할: Codex engineering(모델 시트·층·Remotion 구현·렌더·검사). 연출과 검수는 Claude design(Master).
- 작성: 2026-12-04. 흐름: b6 “동적인 요소가 너무 적어” → 움직임 시제품 A/B/C(`V-02c`, p2) + 스타일 시험(`V-02d`, s2: 셀·분필·픽셀) → 사용자 **“셀 애니메이션이 좋은데?”**.
- 방향: **S1 셀 애니메이션 그림 + B 카메라 연출의 “순간”**. D 원화의 배경·구도·색 흐름은 유지하고(D-07의 장소·색은 그대로), X와 움직이는 것은 셀 윤곽으로 그린다.
- 원 명세 `V-02b_D_MOTION_FILMS.md`·`-r6`·`-r7`의 화면 규칙·금지는 그대로다. 다만 원 명세 3.2의 “느린 카메라 3–8%, 아주 천천히”는 이 명세의 3절로 대체한다.

## 0. Remotion 스킬 (필수, 작업 전)

`.agents/skills/remotion-best-practices/SKILL.md` → `remotion-markup`(`SKILL.md`, `timing.md`, `transitions.md`, `motion-blur.md`, `effects.md`, `light-leaks.md`, `images.md`) → `remotion-render`. 런타임 4.0.542, 그 이상 API 금지(설치본 타입으로 확인). 보고서에 읽은 파일과 “규칙 / 파일:줄 / 지켰는지” 표.

## 1. 기준 구현 (읽기 전용, 복사해 쓰기)

| 무엇 | 어디 |
|---|---|
| 셀 스타일 기준 | `video/src/film/v5/candidates/V02S/Cel.tsx`·`prepare.py`·`motion.ts`, `video/public/art/film-v5/V02D/style-test/`(교실 배경 처리, 종이 결), 영상 `video/out/film-v5/candidates/V-02/s2/V00_C02-S1.mp4` |
| 카메라 연출 B 기준 | `video/src/film/v5/candidates/V02P/`, 영상 `video/out/film-v5/candidates/V-02/p2/*-B.mp4` |
| 컷별 B 연출 표 | `docs/evidence/V-02/review/b6-dynamics-proposal.html` 3절 “제안” 열 (30컷) |
| 원화·층·자막·깜빡임 | V-02b·r6·r7 입력(`final-selection.json`, `V02D/motion/**`, `candidates/V02/` 자막·`PagedSubtitle`) |

## 2. 셀 스타일 규칙 (S1에서 확정된 것)

1. **배경:** D 원화의 배경 판(X를 지운 판)을 명암 단계를 줄인 셀 배경으로 처리(S1의 `prepare.py` 방식). 장소·구도·색 흐름은 그대로.
2. **X와 움직이는 것(분필·책·두루마리·파수꾼·조각):** 굵은 손그림 윤곽 + 단순한 면 2–3단 명암. 윤곽은 2–3프레임마다 4가지 난류 시드를 순환하는 **선 떨림(boil)**.
3. **박자:** 보통은 12fps(2프레임 유지), 빠른 동작·충돌만 30fps, 아주 고요한 컷(V00_C09)은 10fps 정도로 boil만.
4. **번짐 프레임:** 빠른 이동 사이에 150–300% 늘어난 한 프레임.
5. **셀 효과 층:** 손그림 먼지·가루·별·연기·속도선·반짝이를 사건마다(충돌, 착지, 놀람, 빛 터짐).
6. **종이 결:** 전체에 곱하기 10–15%.
7. **X 모델 시트(먼저 만든다):** 셀 X의 기본·감은 눈·놀람·슬픔(회색으로 바램)·늙은 X(느린 바램)·꿈 X(말랑)·쭉 펴짐 자세. 노란 X 몸, 세로로 긴 짙은 갈색 두 눈, 위쪽 V자 홈의 분필은 D 모델과 같게. 파수꾼(보라 망토, 몸 없는 실루엣)도 같은 방식으로 한 장. → `video/public/art/film-v5/V02D/cel/model-sheet.png`, 30컷 내내 이 시트를 따른다. 컷마다 X가 다르게 생기면 실패.

## 3. 움직임

- 컷마다 1절의 B 연출 표를 따른다(예비 동작 → 동작 → 여운, 툭 다가가는 카메라, 휙 도는 카메라 + 움직임 흐림, 충돌의 흰 번쩍 2프레임·흔들림, 빛 터짐·빛 꼬리·빛 번짐). 셀 효과(2절 5)가 이 순간들을 받쳐 준다.
- 웃기는 순간(V00_C02 탄생, V00_C14 착지, V20_C06 지도)은 C 만화 연출의 효과 글자(“퐁!”·“톡!”)를 허용.
- 조용한 컷: V00_C06(졸음)·C09(정지)·C11(질문)은 일부러 덜 움직인다. C09는 boil과 먼지만.
- 긴 내레이션이 타자로 나오는 동안은 큰 움직임을 줄여 읽게 둔다. 자막 띠는 흔들지 않는다(카메라 흔들림은 그림 층에만).
- 컷 사이: 기본 바로 자르기. V00_C12→C13은 꿈속 확대 전환(`dreamy-zoom` 또는 같은 느낌), V00 마지막 30프레임은 `handoff.png`로 녹이기(마지막 프레임 = 게임 시작 화면, 평균 절대 차 2 이하) 유지.
- `@remotion/effects`는 V-02c에서 이 PC 렌더가 확인됐으니 시험 사용 범위로 쓸 수 있다(package/lock은 고치지 않음, 쓴 곳을 보고).

## 4. 바꾸지 않는 것

V5 대사 글자·화자·컷 순서·컷 길이, 대사 박자(0프레임 시작, 글자당 2.5프레임, 마지막 글자 뒤 45프레임 이상), r7 한 줄 자막 쪽 나눔과 위치·크기, 화면 규칙(사람 없음, AI는 파란 결과물로만, 파랑·청록은 AI 몫만, 영어 금지, X 30% 이상, 아래 22% 띠), 무음. **b6에서 남은 “2쪽 첫 글자 1프레임 튐”을 이번에 고친다.**

## 5. 기술

- 새 코드 `video/src/film/v5/candidates/V02C/`(V02·V02P·V02S에서 복사, 원본 폴더는 고치거나 import하지 않음). Composition `V02C-V00`, `V02C-V20`, `V02C-V21`. `video/src/Root.tsx`는 등록 한 줄만 덧붙인다.
- 새 그림·층은 `video/public/art/film-v5/V02D/cel/`(모델 시트, 컷별 셀 층, 처리한 배경), 출처 `cel/provenance.json`. 셀 X·소품은 Codex `image_gen`(모델 시트를 참조로) 또는 코드로. 기존 원화·층은 고치지 않는다.
- 960×600 구성, scale 2 → 1920×1200, 30fps, 무음, H.264 yuv420p CRF 16 preset slow. 번들·임시 파일은 OneDrive 밖. 렌더는 한 번에 하나. 미리보기 완주 → 스스로 검수 → 최종 렌더.

## 6. 검사

1. `qa-film.mjs` 세 편 PASS(2,220 / 1,035 / 930프레임).
2. 편별 contact sheet, 움직임 큰 컷 6프레임 간격 스트립.
3. 자막: 모든 프레임 한 줄, 원문 일치, **2쪽 첫 글자 튐 0**.
4. 화면: 파랑·청록 AI 밖 0, 번쩍임 1초 3번 이하, 아래 22% 띠에 X 얼굴 없음, V00 마지막 프레임 vs `handoff.png`.
5. **X 일관성 시트:** 30컷 각각에서 X 한 장씩 잘라 모델 시트 옆에 나란히(`x-consistency.png`).
6. **움직임 측정**(V-02c와 같은 방법) 30컷 표: b6 대비. 목표 — 조용한 세 컷(V00_C06·C09·C11)을 뺀 27컷 중 24컷 이상이 움직이는 시간 40% 이상, 바뀐 넓이 중간값 b6의 2배 이상.
7. 깜빡임 시트(셀 X의 감은 눈), `npm.cmd run typecheck`.

## 7. 반복

미리보기 초안 1회 + 스스로 수정 최대 2회, 판 `c1`·`c2`·`c3`. 시간이 모자라면 V00 → V21 → V20.

## 8. 산출물

- `video/out/film-v5/candidates/V-02/c<n>/`: `V00.mp4`·`V20.mp4`·`V21.mp4`·`V-02_ALL.mp4`(1920×1200), **`V-02_ALL-phone.mp4`(1280×800, 25MB 이하)**, **`compare-b6.mp4`**(b6 | 셀 좌우 나란히, 960×600 두 칸, 휴대폰용 25MB 이하), contact·스트립·검사 JSON.
- `docs/evidence/V-02/c/`: 검사 사본, 모델 시트 사본, X 일관성 시트.
- 보고 `docs/specs/V-02e_CEL_FILMS.report.md`: 컷마다 한 줄 “어떤 움직임과 셀 효과로 무엇을 느끼게 했는지”, B 표와 다르게 한 곳과 이유, 움직임 측정표, Remotion 스킬 점검표, 확인하지 못한 것. 기술 통과와 사용자 승인을 구분.

## 9. 허용 경로

쓰기: `video/src/film/v5/candidates/V02C/**`, `video/src/Root.tsx`(덧붙이기만), `video/public/art/film-v5/V02D/cel/**`, `video/out/film-v5/candidates/V-02/c1/**`·`c2/**`·`c3/**`, `docs/evidence/V-02/c/**`, `docs/specs/V-02e_CEL_FILMS.report.md`.
읽기: 1절 전부, `video/src/**`, `video/node_modules/@remotion/**`, `video/public/art/film-v5/**`, `video/out/film-v5/candidates/V-02/**`, `docs/evidence/V-01/**`, `docs/evidence/V-02/**`, `.agents/skills/remotion-*/**`, `docs/setup/SKILL_REGISTRY.md`.
금지: 원 명세들의 금지 전부, `candidates/V01/**`·`V02/**`·`V02P/**`·`V02S/**`·`V03/**`·`worlds/**`·`video/src/kit/**` 수정, 기존 원화·층(`V02D/` 중 `cel/` 밖, `V03D/**`), b1–b6·p1·p2·s1·s2 산출물, `game/**`, `docs/planning/**`, `docs/control/**` 쓰기, package/lock, Git 조작, 새 설치, 외부 업로드.

## 10. 유지할 장점

- D의 장소·구도·색 흐름(초록 밤 → 보라 밤 → 회색 상실 → 분홍 꿈 → 진홍 홀 → 복숭아·금빛 엔딩), 빛줄기.
- S1의 선 떨림·12fps 손맛·번짐 프레임·손그림 효과·종이 결.
- p2 B의 순간들(노트 탑 붕괴, 깨어남의 휙 도는 카메라, 물감 번지는 지도, 창 다섯의 빛 터짐).
- r6 깜빡임 원리(눈이 아래 층에 남지 않게), r7 한 줄 자막.

<!-- cp:approval-end -->
