# V-02k · 자연스럽게 2차: 파수꾼 팔, 글자 뒤 반투명 띠, 분필 쥐는 자리 (c9 / a6)

- 역할: Codex engineering. 검수 Claude design(Master).
- 작성: 2026-12-04. 사용자: **“자연스럽게 되었는지 계속 점검을 하고 괜찮으면 나한테 줘.”** → Master가 c8을 점검했고, 아래 문제가 남아 다음 수정을 보낸다.
- 기준: V-02j 결과 **c8·a5**. V-02e~j의 화면 규칙·금지·V5 고정 사항·1절 깊이 규칙(글자를 네모로 지우지 않음)은 그대로다. 모델 `gpt-6.2-astra`, 강도 `ultra`.

## 1. c8에서 Master가 본 문제

1. **파수꾼의 가리키는 팔(V20_C01·C03·C05·C07 등)**이 **납작한 보라색 삼각형(쐐기)**으로 그려져 화면을 크게 덮는다. 종이를 오려 붙인 것처럼 보인다. → 파수꾼 원화(`game/art/`·V02D cel)의 망토·소매 질감, 외곽선 두께, 명암 두 단계에 맞는 **소매 + 끝(손 또는 소매 끝)**으로 다시 그린다. 팔은 몸에서 자연스럽게 이어지고, 가리키는 동작은 예비동작 → 뻗기 → 멈춤(8프레임 이상) → 조금 되돌아옴의 흐름이 있다. 팔이 화면의 1/4 넘게 덮지 않는다.
2. **두루마리·종이 위 식 뒤의 반투명 네모 띠**(V20_C03 `0<Re(s)<1 / ζ(s)=0 ⇒ …` 뒤의 밝은 띠). 글씨는 종이에 직접 쓴 잉크처럼 보여야 한다. 띠·상자를 없애고, 읽기 어렵다면 잉크 색·굵기·종이의 그 부분만 살짝 밝은 얼룩(가장자리가 부드럽고 모양이 불규칙) 정도로 해결한다. 모든 컷에서 같은 종류(글자 뒤 네모 판)를 찾아 없앤다. 파란 AI 글씨 규칙은 그대로다.
3. **X의 분필이 몸 한가운데에서 떠 있다**(V00_C04·C05·C06 등. 분필이 X 얼굴 옆 몸통 중간에서 튀어나옴). 분필은 X **팔 끝(4개 끝 중 하나)**에 붙어 있고, 쓰는 동작에서 팔 끝이 칠판 쪽으로 간다. V00_C02의 몸에 붙은 분필 등 다른 컷도 같은 규칙으로 점검한다.
4. V20_C03 두루마리 자체가 반투명해 뒤 배경이 비치는 곳이 있으면 불투명하게 한다(종이는 불투명, 그림자만 반투명).

## 2. 전체 점검(Codex)

세 편을 처음부터 끝까지 보며 같은 종류를 더 찾아 고친다: 납작한 도형으로 된 신체·소품, 글자 뒤 판, 물체가 떠 있음(접지·쥐는 자리 없음), 반투명 인물·소품, 갑자기 생기거나 사라짐, 겹침 순서 오류, 한 프레임 튐. 찾은 목록(컷·프레임·무엇·어떻게)을 보고서에 적는다. V-02j의 글자 연속성 검사는 계속 0이어야 한다.

## 3. 소리

a5를 기준으로, 바뀐 동작(파수꾼 팔, 분필 쥐기)에 효과음을 ±1프레임으로 다시 맞춘다. 목소리 자리 없음, 낮은 소리 40% 이상, −16 LUFS 근처·−1 dBTP 이하 그대로.

## 4. 검사

1. `qa-film.mjs` 세 편 PASS, 자막 규칙, 화면 규칙, V-02j 글자 연속성 0·X 앞 글자 0.
2. c8 | c9 비교 그림: 1절 네 가지가 보이는 컷(파수꾼 팔 동작 핵심 프레임 포함).
3. 2절 목록.

## 5. 산출물

- `video/out/film-v5/candidates/V-02/c9/`: 세 편 mp4, contact·스트립·검사 JSON·비교 그림.
- `video/out/film-v5/candidates/V-02/a6/`: `V-02_MIX.mp4`, **`V-02_MIX-phone.mp4`(25MB 이하)**, **`compare-c8-c9-phone.mp4`(25MB 이하)**, 측정 JSON, `credits.json`.
- `docs/evidence/V-02/c9/`, `docs/evidence/V-02/a6/`: 검사 사본.
- 보고 `docs/specs/V-02k_NATURAL_2.report.md`.

## 6. 허용 경로

쓰기: `video/src/film/v5/candidates/V02C/**`, `video/src/film/v5/candidates/V02A/**`, `video/src/Root.tsx`(덧붙이기만), `video/public/art/film-v5/V02D/cel/**`(새 파일만), `video/public/audio/film-sfx-20261204/**`(새 파일만), `video/out/film-v5/candidates/V-02/c9/**`, `video/out/film-v5/candidates/V-02/a6/**`, `docs/evidence/V-02/c9/**`, `docs/evidence/V-02/a6/**`, `docs/specs/V-02k_NATURAL_2.report.md`, OneDrive 밖 `C:/Users/q_ice/AppData/Local/XetopiaTools/sound-skills-20261204/work-v02k/**`.
읽기: V-02e~j 명세·보고서, 제안 페이지, `.env`(SFXMint 키만), `video/**`, `docs/evidence/V-02/**`, `docs/evidence/A-12/**`, `docs/setup/**`, `.agents/skills/**`, `game/art/**`.
금지: V-02e~j 금지 전부, c1–c8·a1–a5 산출물 덮어쓰기, V5 대사·길이·순서 변경, `.env` 쓰기, 키 출력, AI 효과음 생성·구매·결제, TTS·목소리 생성, `video/out/tts-test/**`, 기존 음원·원화 수정, `game/**`, `release/**`, `docs/planning/**`, `docs/control/**`, package/lock, Git 조작, 새 설치, 외부 업로드.

<!-- cp:approval-end -->
