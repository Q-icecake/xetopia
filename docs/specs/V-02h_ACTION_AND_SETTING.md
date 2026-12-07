# V-02h · 행동과 배경으로 보여 주기: V00·V20·V21 생동감 (c6 / a3)

- 역할: Codex engineering(구현·렌더·검사). 연출 검수는 Claude design(Master).
- 작성: 2026-12-04. 사용자: **“다른 장면들도 좀 더 풍부하게… 말하고자 하는 것을 좀 더 생동감 있게”**, **“행동과 배경으로 보여 주기”** → Master 제안 `docs/evidence/V-02/review/vividness-proposal.html` → 사용자 **“이대로 진행”**. 효과음: 사용자가 SFXMint 유료 계정을 연결함(“로그인 하자 난 유료 있어”).
- 기준: V-02g 결과 **c5(그림)·a2(소리)**. V-02e·f·g의 화면 규칙·금지·V5 고정 사항은 그대로다. 모델 `gpt-6.2-astra`, 강도 `ultra`.

## 0. 먼저 읽을 것

제안 페이지 전체(컷마다 “행동”·“배경” 칸이 이 명세의 본문이다), V-02g 명세와 보고서, `docs/evidence/V-02/review/content-density-proposal.html`, Remotion 스킬(`remotion-best-practices` → `remotion-markup`).

## 1. 원칙

1. **대사의 뜻을 두 가지로 보여 준다.** 행동(X·파수꾼이 그 뜻대로 움직임)과 배경(장소가 같은 이야기를 함께 함). 한 컷 안에 **원인 → 반응** 또는 **전 → 후**가 보여야 한다.
2. **채움:** 칠판·두루마리·종이·벽은 가장자리까지 채운다. 빈 벽 금지. 단 X 주변 여백과 아래 22% 자막 띠는 비운다(겹침 0).
3. 셀 스타일(선 떨림, 12fps 계단, 분필 질감), 글자 규칙(수식 허용·영어 단어 금지), 색 규칙(파랑·청록은 AI 결과물만, 수정 표시는 빨강), 얼굴 있는 사람 금지, 번쩍임 한도를 유지한다.
4. **X의 행동은 X의 모양을 바꾸지 않는다.** 눌림·늘어남·기울기·손 동작은 셀 변형 범위 안에서(기존 X 일관성 검사 통과). 파수꾼도 같다.
5. 제안 페이지에서 “그대로”인 칸(V00_C11 전체, C16 전체, C09·C10의 일부)은 c5와 같게 둔다. V00_C16 마지막 프레임 규칙(평균 절대 차 2 이하) 유지.
6. 제안을 그대로 할 수 없는 곳(길이 안에 안 들어감, 겹침, 규칙 충돌)은 가장 가까운 대안으로 하고 보고서에 이유를 적는다. **대사·길이·컷 순서는 절대 바꾸지 않는다.**

## 2. 컷별 할 일

제안 페이지의 30컷을 모두 구현한다. ★ 컷(V00_C01·C03·C04·C05·C07·C08, V20_C01·C04·C08, V21_C02·C03·C04)을 먼저 하고, 각 ★ 컷은 6프레임 스트립으로 행동이 읽히는지 스스로 확인한다.

## 3. 소리 (a2 → a3, SFXMint 교체)

1. SFXMint 계정이 연결되어 있다. 키는 프로젝트 `.env`의 `SFXMINT_API_KEY`에서 읽는다. **키 값을 화면·로그·보고서·파일 이름·sidecar에 절대 쓰지 않는다.** `.env`를 고치거나 복사하지 않는다.
2. 계정 등급·잔여량 조회는 **선택**이다. `/api/v1/me`가 401을 주는 것은 정상(그 경로는 브라우저 로그인 전용)이며 **멈출 이유가 아니다**(V-02-r12가 여기서 멈췄다). 키로 받은 서명된 WAV 링크로 바로 내려받는다. A-12가 지정한 SFXMint 후보와 a2의 Freesound 미리듣기 MP3·합성음을 비교해, **SFXMint 원본 WAV가 더 맞는 사건은 교체**한다. 원본 WAV와 CC0 라이선스·해시를 sidecar에 기록한다. 받은 개수를 보고서에 적는다.
   **이 작업은 소리 때문에 멈추지 않는다.** 그림(c6)이 먼저다. SFXMint가 실제 다운로드에서 401·429를 주면 그 사건은 a2 소리 + Sound-Skills 다듬기로 계속한다.
3. 다운로드 한도가 남는 만큼만 받는다. 한도에 닿으면 멈추고 남은 사건은 a2 소리를 유지한다. **AI 효과음 생성(`generate_sound`)·구매·결제는 하지 않는다.**
4. 이번에 새로 생긴 행동(분필 부러짐, 몸 눌림·튀어 오름, 시계 빨리 돎, 두루마리 굴러감, 창 팡팡 열림, 시상대 무너짐, 바통 건넴, 기록판 금 감 등)에 효과음을 c6 실제 프레임에 ±1프레임으로 맞춘다.
5. **Sound-Skills로 다듬기(사용자: “sound skill로 좀 더 다듬어 줘”).** `docs/setup/sound-skills/INSTALL.md`의 실행 환경(`sound-env.ps1`/`sound-env.sh`, `SOUND_PY`, Surge XT, sfizz, VCSL·VSCO 샘플; **sfizz는 한글 없는 경로에서 실행**)을 쓴다.
   - `procedural-audio`: 만화 효과음(눌림·튀어 오름·휙·반짝·?→! 딩)을 Surge XT 패치와 VCSL 타악(실로폰·글로켄·우드블록 등) 샘플로 다시 만들어, 지금의 단순 합성음보다 질감 있게 한다. 각 사건마다 2–3개 변주를 만들어 같은 소리가 반복되어 들리지 않게 한다.
   - `audio-mixing`: 소리마다 EQ(저역 정리·분필 고역 거칠기 다듬기), 짧은 공간감(교실·대성당·꿈 장면별 리버브), 화면 위치에 맞춘 좌우 배치, 덕킹 곡선 정리, 최종 라우드니스. 처리 전후 측정값을 표로 남긴다.
   - `sfx-sources`: SFXMint에 없는 재질만 Freesound CC0로 보충한다.
   - 장면마다 “무엇을 왜 이렇게 다듬었는지” 한 줄을 보고서에 적는다.
6. 나머지(게임 음원 B09·B15·B02, 덕킹, 조용한 컷, 목소리 자리 비움, SFX·MIX 두 판, −16 LUFS 근처·진짜 최고점 −1 dBTP 이하)는 V-02g와 같다.

## 4. 검사

1. `qa-film.mjs` 세 편 PASS, 자막 한 줄·원문 일치·2쪽 튐 0, 화면 규칙(파랑·청록 AI 밖 0, 번쩍임, 22% 띠), V00 마지막 프레임 vs `handoff.png`.
2. 글자 검사(`text-inventory.json`, 영어 단어 0), 겹침 검사(X 윤곽·자막 띠와 내용 층 겹침 0), X·파수꾼 일관성 시트.
3. 컷마다 c5 | c6 나란히 한 장, ★ 컷 6프레임 스트립.
4. 움직임 측정(V-02c 방법) c5 대비.
5. a3: 크기·진짜 최고점, 효과음 사건 표, 소리별 출처(SFXMint / Freesound 미리듣기 / Kenney / 합성) 표.

## 5. 산출물

- `video/out/film-v5/candidates/V-02/c6/`: `V00.mp4`·`V20.mp4`·`V21.mp4`, contact·스트립·검사 JSON·비교 그림.
- `video/out/film-v5/candidates/V-02/a3/`: `V-02_MIX.mp4`, **`V-02_MIX-phone.mp4`(1280×800, 25MB 이하)**, `V-02_SFX-phone.mp4`, **`compare-c5-c6-phone.mp4`**(왼쪽 c5 / 오른쪽 c6, 25MB 이하), 측정 JSON, `credits.json`.
- `docs/evidence/V-02/c6/`, `docs/evidence/V-02/a3/`: 검사 사본.
- 보고 `docs/specs/V-02h_ACTION_AND_SETTING.report.md`: 컷마다 한 줄 “행동 / 배경으로 무엇을 보여 줬는지”, 제안과 다르게 한 곳과 이유, SFXMint 계정 상태(키 제외)와 교체 목록, 검사 결과, 확인하지 못한 것.

## 6. 허용 경로

쓰기: `video/src/film/v5/candidates/V02C/**`, `video/src/film/v5/candidates/V02A/**`, `video/src/Root.tsx`(덧붙이기만), `video/public/art/film-v5/V02D/cel/**`(새 파일만), `video/public/audio/film-sfx-20261204/**`(새 파일만), `video/out/film-v5/candidates/V-02/c6/**`, `video/out/film-v5/candidates/V-02/a3/**`, `docs/evidence/V-02/c6/**`, `docs/evidence/V-02/a3/**`, `docs/specs/V-02h_ACTION_AND_SETTING.report.md`, OneDrive 밖 `C:/Users/q_ice/AppData/Local/XetopiaTools/sound-skills-20261204/work-v02h/**`.
읽기: 0절 전부, `.env`(SFXMint 키만), `video/src/**`, `video/public/**`, `video/out/film-v5/candidates/V-02/**`, `docs/evidence/V-02/**`, `docs/evidence/A-12/**`, `docs/setup/**`, `.agents/skills/**`, `game/art/**`.
금지: V-02e·f·g 금지 전부, c1–c5·a1–a2 산출물 덮어쓰기, `.env` 쓰기, 키 출력, AI 효과음 생성·구매·결제, `video/out/tts-test/**`, 기존 음원·원화 수정, TTS·목소리 생성, `game/**`, `release/**`, `docs/planning/**`, `docs/control/**`, package/lock, Git 조작, 새 설치, 외부 업로드.

<!-- cp:approval-end -->
