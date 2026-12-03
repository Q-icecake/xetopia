# V-02c · 움직임 시제품: 네 컷을 지금 | A | B | C로 나란히

- 역할: Codex engineering(Remotion 구현·렌더·측정). 연출과 검수는 Claude design(Master).
- 작성: 2026-12-04. 사용자 피드백: “V00·V20·V21 영상(b6) 보니까 동적인 요소가 너무 적어.. remotion을 활용해서 좀더 개선할 방안을 마련해줘.” → 개선안 `docs/evidence/V-02/review/b6-dynamics-proposal.html` → 사용자 “멈추고 시제품”.
- 원 명세 `V-02b_D_MOTION_FILMS.md`·`-r6`·`-r7`의 화면 규칙·금지는 그대로다. 다만 원 명세 3.2의 “느린 카메라 3–8%, 아주 천천히” 공통 규칙은 **이번 시제품에서 적용하지 않는다**(그것이 고칠 대상이다).
- 목표: 사용자가 방향을 고를 수 있게, 같은 네 컷을 세 가지 강도로 만들어 b6과 나란히 보여 준다. 세 편 전체를 다시 만드는 일은 범위 밖이다.

## 0. Remotion 스킬 (필수, 작업 전)

`.agents/skills/remotion-best-practices/SKILL.md`를 먼저 읽고, 하위 규칙 `remotion-markup`의 `SKILL.md`, `timing.md`, `transitions.md`, `motion-blur.md`, `effects.md`, `light-leaks.md`, 렌더는 `remotion-render`를 읽는다. 런타임은 4.0.542이고 4.0.543 이상 API는 쓰지 않는다(스킬 문서가 4.0.548 기준이니 실제 설치본 `video/node_modules`의 타입으로 확인). 보고서에 읽은 파일 목록과 “규칙 / 파일:줄 / 지켰는지” 표.

## 1. 입력 (읽기 전용)

- b6 코드 `video/src/film/v5/candidates/V02/`, 층 `video/public/art/film-v5/V02D/motion/**`(r6 포함), 원화는 `docs/evidence/V-02/review/final-selection.json` 목록대로.
- b6 영상 `video/out/film-v5/candidates/V-02/b6/`(비교의 “지금” 칸은 b6 영상에서 해당 컷 구간을 그대로 잘라 쓴다).
- 대본 `docs/planning/XETOPIA_STORY_V5.json`.

## 2. 세 강도의 정의

| 강도 | 더하는 것 | 노리는 느낌 |
|---|---|---|
| **A 생기** | X가 대사·사건에 몸으로 반응(튐·기울기·고개·움찔), 컷 내내 이어지는 2차 움직임(먼지·빛·불꽃·입자, `@remotion/noise`), 깊이 3–4층 시차. 카메라는 b6 정도 | 같은 그림책이 살아 숨 쉼 |
| **B 카메라 연출** | A + 컷마다 분명한 “순간” 하나 이상: 예비 동작→동작→여운(`spring`), 툭 다가가는 카메라(6–8프레임에 5–10%), 휙 도는 카메라(`CameraMotionBlur`), 충돌의 흰 번쩍(2프레임)·색 갈라짐·흔들림, 빛 터짐·빛 꼬리·빛 번짐 | 애니메이션 영화 |
| **C 만화 연출** | B + 속도선, 번짐 프레임(늘어난 X 1–2프레임), 큰 찌그러짐·늘어남, 한국어 효과 글자(“쿵!”·“번쩍!”·“톡!”·“쾅!”) spring 튐 | TV 만화처럼 통통 튐 |

공통: 대사 글자·컷 길이·자막 박자·자막 위치는 b6과 같다. 자막 띠는 흔들지 않는다(카메라 흔들림은 그림 층에만). 번쩍임은 1초 3번 이하, 화면 전체 빨간 번쩍임 금지. 파랑·청록은 AI 몫만, 사람 없음, X 모델·눈 모양 유지(r6 깜빡임 방식).

## 3. 네 컷 × 세 강도 (Master 연출)

| 컷 | A 생기 | B 카메라 연출 | C 만화 연출 |
|---|---|---|---|
| **V00_C05** 노트 탑 붕괴 (150f) | 탑이 계속 아슬아슬 흔들림, 종이 먼지가 떠다님, X가 숨을 고르고 쾅마다 움찔 | 무너지기 전 탑이 크게 휘청(예비 10–14f) → 책이 한 권씩 돌며 튕겨 떨어짐(움직임 흐림), 쾅마다 흔들림 + 먼지 구름, 두 번째 붕괴 뒤 X 표정으로 툭 다가감 | B + 떨어지는 책에 속도선, 쾅 순간 X 크게 찌그러짐, “쿵!” 글자 두 번, 종이가 팔랑팔랑 많이 |
| **V00_C08** 깨어남 (150f) | X가 들썩 깨어남(늘어났다 돌아옴, 눈이 커짐), 먼지·램프 빛 흔들림, 카메라는 b6처럼 | 화들짝(웅크림 4f → 쭉 늘어남, 눈 번쩍, 머리 위 ! 퐁) → 칠판 쪽으로 **휙 도는 카메라**(움직임 흐림 8–12f) → 파란 증명 위를 빛이 한 번 훑음(shine). 증명 글씨 자체는 움직이지 않음 | B + 휙 도는 동안 속도선, X 번짐 프레임, “번쩍!” 글자 |
| **V20_C06** 네 색 지도 (150f) | 칸이 하나씩 부드럽게 채워지며 살짝 튐, X가 색마다 몸을 흔듦, 촛불 일렁 | 칸마다 씨앗점에서 물감이 번지듯 원형으로 채워짐 + 톡 튐 + 반짝, X가 색마다 팔짝, 카메라가 지금 칠하는 칸 쪽으로 살짝 끌림. 지도 색에 파랑·청록 금지 | B + 칠할 때 물감 방울 튐, “톡!” 글자, 네 번째 칸에서 X 크게 점프 |
| **V21_C02** 시상대 붕괴·창 다섯 (135f) | 시상대가 부스러지며 먼지·파편 입자, 창이 열리고 빛줄기 속 먼지 | 무너지는 순간 흔들림 + 파편, 창 다섯이 **같은 프레임에** 터지듯 열리며 빛줄기 + 빛 번짐(light-leak) + 빛 번짐 확산(glow), 카메라가 빛에 밀려 뒤로 움찔 | B + 열리기 직전 6프레임 멈춤(숨 참기) 뒤 빛 터짐(starburst), 빛 방사 속도선, “쾅!” 글자 |

## 4. 기술

- 새 코드 `video/src/film/v5/candidates/V02P/`(b6 코드는 복사해서 쓰고, `V02/` 파일은 고치거나 import하지 않는다). Composition: `V02P-<cutId>-<A|B|C>` 12개 + 비교 `V02P-COMPARE`. `video/src/Root.tsx`는 등록 한 줄만 덧붙인다.
- 새 층이 필요하면 `video/public/art/film-v5/V02D/motion/p1/<cutId>/`에(기존 층 수정 금지), 출처 `motion/p1/provenance.json`.
- 쓸 수 있는 것: `remotion`(`spring`, `interpolate`, `Easing`, `Sequence`, `random`), `@remotion/noise`, `@remotion/paths`, `@remotion/motion-blur`, `@remotion/transitions`, 그리고 **시험 사용에 한해** `@remotion/effects`(설치돼 있으나 `@remotion/studio`의 하위 의존성이라 `video/package.json`에 이름이 없음). package/lock은 고치지 않는다. 효과가 이 PC 헤드리스 렌더에서 되는지(WebGL/WebGPU, `--gl` 옵션), 렌더 시간이 얼마나 느는지 측정해 보고한다. 안 되면 CSS·SVG·캔버스로 같은 느낌을 만들고 그렇게 했다고 적는다.
- 렌더: 각 변형 960×600(scale 1), 30fps, 무음, H.264 yuv420p CRF 16. 번들·임시 파일은 OneDrive 밖(E-12). 렌더는 한 번에 하나.

## 5. 산출물

1. `video/out/film-v5/candidates/V-02/p1/`
   - `<cutId>-<A|B|C>.mp4` 12개(960×600).
   - **`compare.mp4`**(1920×1200): 네 컷을 차례로, 컷마다 2×2 칸 — 왼쪽 위 **지금(b6)**, 오른쪽 위 **A 생기**, 왼쪽 아래 **B 카메라 연출**, 오른쪽 아래 **C 만화 연출**. 칸마다 한국어 이름표(작게, 칸 위 가장자리). 컷 사이 검은 화면 15프레임과 컷 이름 카드 30프레임. 네 칸은 프레임이 정확히 맞물려 동시에 재생.
   - `compare-phone.mp4`: 같은 내용 1280×800, 25MB 이하(휴대폰 전송용).
   - 변형마다 6프레임 간격 스트립 PNG.
2. **움직임 측정** `docs/evidence/V-02/p1/dynamics.json`: 컷·변형마다 (가) 화면 2% 이상이 바뀐 프레임 비율 (나) 프레임 간 바뀐 넓이 평균. 측정법은 Master 방식과 같게: 192×120 회색조, 아래 22% 띠 제외, 화소 차 6 초과를 “바뀜”으로. b6 값(Master 측정: V00_C05 38.9%, V00_C08 0%, V20_C06 0%, V21_C02 22.4%)도 같은 코드로 다시 재서 함께.
3. 화면 검사: 자막 겹침 없음·한 줄, 파랑·청록 AI 밖 0, 번쩍임 횟수(1초 3번 이하), 아래 22% 띠에 X 얼굴 없음.
4. 보고 `docs/specs/V-02c_DYNAMICS_PROTOTYPE.report.md`: 변형마다 한 줄 “무엇을 더해 어떤 느낌을 노렸는지”, 쓴 Remotion 기능(파일:줄), `@remotion/effects` 렌더 가능 여부와 렌더 시간(b6 대비 배수), 측정표, 확인하지 못한 것. **기술 통과와 사용자 선택을 구분한다.**

## 6. 반복

초안 → 스스로 compare를 보고 가장 큰 문제 하나 고치기 1회. 판은 `p1`(고친 판은 `p2/`, 같은 구조).

## 7. 허용 경로

쓰기: `video/src/film/v5/candidates/V02P/**`, `video/src/Root.tsx`(덧붙이기만), `video/public/art/film-v5/V02D/motion/p1/**`, `video/out/film-v5/candidates/V-02/p1/**`, `video/out/film-v5/candidates/V-02/p2/**`, `docs/evidence/V-02/p1/**`, `docs/evidence/V-02/p2/**`, `docs/specs/V-02c_DYNAMICS_PROTOTYPE.report.md`.
읽기: 1절 입력, `video/src/**`, `video/node_modules/@remotion/**`(타입 확인), `video/public/art/film-v5/**`, `video/out/film-v5/candidates/V-02/**`, `docs/evidence/V-02/**`, `.agents/skills/remotion-*/**`, `docs/setup/SKILL_REGISTRY.md`.
금지: 원 명세들의 금지 전부, `candidates/V01/**`·`V02/**`·`V03/**`·`worlds/**`·`video/src/kit/**` 수정, 기존 층·원화(`V02D/` 중 `motion/p1` 밖, `V03D/**`), b1–b6 영상·검사, `candidates/V-03/**`, `game/**`(G-02e가 돌고 있다), `docs/planning/**`, `docs/control/**` 쓰기, package/lock, Git 조작, 새 설치, 외부 업로드.

## 8. 유지할 장점

- b6의 그림·색·X 모델, r6 깜빡임, r7 한 줄 자막과 박자.
- 조용함이 필요한 곳의 여백: B·C도 대사를 읽는 동안에는 큰 움직임을 줄인다.

<!-- cp:approval-end -->
