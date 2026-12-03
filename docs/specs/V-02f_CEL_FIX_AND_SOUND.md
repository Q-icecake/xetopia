# V-02f · 셀 c3 수정 두 곳 + V00·V20·V21 효과음·배경음 첫 판

- 역할: Codex engineering(수정 렌더·음원 준비·믹스·검사). 연출·사운드 검수는 Claude design(Master).
- 작성: 2026-12-04. 이전: `docs/specs/V-02e_CEL_FILMS.md`(셀 c3, 보고 `V-02e_CEL_FILMS.report.md`), 소리 준비 `docs/specs/A-12_FILM_SOUND_PREP.md`(결과 `docs/evidence/A-12/`). 사용자 **“고치고 효과음도”**(효과음 작업과 CC0 후보 8개 다운로드 승인 포함).
- 원 명세 V-02e의 화면 규칙·금지와 V5 고정 사항은 그대로다. 모델 `gpt-6.2-astra`, 강도 `ultra`.

## 0. 먼저 읽을 것

Remotion: `.agents/skills/remotion-best-practices/SKILL.md` → `remotion-markup`(`SKILL.md`, `audio.md`가 있으면 그것) → `remotion-render`. 소리: `.agents/skills/audio-mixing/SKILL.md`, `.agents/skills/sfx-sources/SKILL.md`, `.agents/skills/procedural-audio/SKILL.md`, **`docs/setup/sound-skills/INSTALL.md`(환경·한글 경로 규칙)**, `docs/setup/SKILL_REGISTRY.md`. 보고서에 읽은 파일과 지킨 규칙 표.

## 1단계 · 그림 수정 → `c4`

c3를 기준으로 **V21 두 컷만** 고친다. 나머지 28컷은 c3와 같은 코드·같은 프레임(픽셀 비교로 확인).

1. **V21_C06 “바통 받아!”:** 지금 분필이 X의 눈 아래 입 높이에서 앞으로 튀어나와 **담배를 문 것처럼 읽힌다.** 분필을 X 오른쪽 팔(획) 끝에 쥐고 화면 쪽(관객 쪽)으로 **내미는 바통 자세**로 바꾼다: 분필은 X 몸 중심보다 아래 또는 옆, 눈 높이와 겹치지 않게, 길이는 X 팔 폭의 1–1.5배. 내밀 때 예비 동작(살짝 당김) → 쭉 내밂 → 분필 끝 반짝. 머리 V자 홈의 분필은 그대로(내미는 것은 그 분필을 뽑아 든 것으로 읽히게, 뽑는 순간 2–3프레임 포함 가능).
2. **V21_C01 “아… 최초가 아니면…”:** X가 너무 커서 왼쪽 위로 잘리고 파수꾼을 가린다. 이 컷의 주인공은 **무너지는 파수꾼**이다. X는 화면 왼쪽 아래 1/4 안쪽, 온몸이 보이게(X 30% 이상 규칙은 지킴), 파수꾼은 화면 중앙~오른쪽에 온전히 보이게. 말풍선은 파수꾼 쪽.
3. V21_C03의 파란 빛줄기는 V5 화면 설명(“파란 빛줄기가 함께 흐른다”)에 있으므로 **그대로 둔다.**

검사: 원 명세 6절 1·3·4·5(qa-film, 자막, 화면, X 일관성) + 바뀐 두 컷 6프레임 스트립 + 나머지 28컷 c3 대비 픽셀 동일.

## 2단계 · 소리 (c4 그림 위에)

### 2.1 음원 준비

1. A-12 `sfx-gaps.json`의 CC0 후보 8개를 내려받는다. Freesound는 `sfx-sources`의 `get`(결과는 **hq MP3 미리듣기이지 원본 WAV가 아님** — 파일 이름과 sidecar에 `preview-mp3`로 표시). 출처 sidecar(작가·페이지 URL·라이선스·내려받은 시각·SHA-256). CC0가 아니면 쓰지 않는다. 새 폴더 `video/public/audio/film-sfx-20261204/downloaded/`.
2. 셀 연출의 만화 순간(퐁 부풂, 톡 꽂힘, 번짐 프레임의 휙, 반짝, 충돌의 쿵, 빛 터짐, 효과 글자 “퐁!”·“톡!”)에 맞는 소리가 보유 음원에 없거나 어울리지 않으면 **procedural-audio로 새로 만든다**(순수 합성·Surge XT·sfizz+VCSL/VSCO 2 CE). 환경은 `INSTALL.md`대로 `sound-env.*`의 `SOUND_PY`·`SOUND_KIT`, sfizz를 쓰면 작업 폴더를 ASCII인 `XetopiaTools/sound-skills-20261204`로 두고 결과만 프로젝트로 복사. 생성 스크립트와 결과 48kHz/24bit WAV를 `video/public/audio/film-sfx-20261204/generated/`에, 각 WAV 옆에 생성 스크립트 경로·사용 음색·시드 sidecar.
3. 게임과 같은 소리를 쓰면 좋은 곳(게임 UI·퍼즐 효과음과 같은 사건)은 게임 음원을 우선.

### 2.2 큐 맞추기

A-12 `cue-sheet.json`의 V00·V20·V21 부분을 기준으로, c4의 **실제 프레임**에 효과음 사건을 다시 맞춘다(셀 효과 층의 사건 프레임을 코드에서 읽어 자동 정렬하고, 어긋남 표를 남긴다). 원칙(A-12 2절):
- V00: 처음엔 거의 조용(분필·종이·숨 같은 작은 소리). C12부터 갸루 배경음 B09가 들어와 **영상 끝 = 게임 B09 루프 0초**로 이어짐(A-12에서 맞춘 위치).
- V20: 보스 B15(A-12가 제안한 반복 지점). V21: B02.
- 만화 효과음은 그림의 사건 프레임에 정확히(±1프레임). 효과음이 날 때 배경음 덕킹(`mix-targets.json`).
- 조용한 컷(V00_C06·C09·C11)은 소리도 덜어 낸다. V00_C09 정지는 거의 무음 + 아주 작은 환경음.
- 목소리(TTS) 자리는 A-12대로 비워 둔다(배경음 1–4kHz를 과하게 채우지 않음).

### 2.3 구현과 출력

- 소리 코드는 새 폴더 `video/src/film/v5/candidates/V02A/`: V02C의 셀 composition을 감싸고 `<Audio>`/`<Sequence>`로 소리를 얹는다(V02C 폴더는 import만, 고치지 않음). Composition `V02A-V00-SFX`·`-MIX`, `V20`·`V21` 같은 방식. `Root.tsx`는 등록만 덧붙임.
- 두 판: **SFX = 효과음·환경음만**, **MIX = 효과음 + 배경음**.
- 목표 크기: 게임과 맞추되 기본은 −16 LUFS-I 근처, **진짜 최고점 −1 dBTP 이하**(audio-mixing 2-pass 측정). 48kHz AAC. 원 음원은 고치지 않고 처리본은 새 파일.

## 3. 산출물

- `video/out/film-v5/candidates/V-02/c4/`: `V00.mp4`·`V20.mp4`·`V21.mp4`(무음 그림), 바뀐 두 컷 스트립, 검사 JSON, **`V21-fix-compare.png`**(C01·C06 c3 | c4).
- `video/out/film-v5/candidates/V-02/a1/`: `V-02_SFX.mp4`·`V-02_MIX.mp4`(1920×1200), **`V-02_SFX-phone.mp4`·`V-02_MIX-phone.mp4`(1280×800, 각 25MB 이하)**, 편별 크기·최고점 측정 JSON, `cue-aligned.json`(사건 프레임·음원 ID·출처), `credits.json`(모든 외부 음원과 라이선스).
- `docs/evidence/V-02/a1/`: 측정 사본, 파형+사건 표시 그림(편마다 1장, 사건 프레임에 세로선).
- 보고 `docs/specs/V-02f_CEL_FIX_AND_SOUND.report.md`: 두 컷을 어떻게 고쳤는지, 효과음 사건 수(보유/내려받음/새로 만듦), 새로 만든 소리마다 한 줄 설명, 크기 측정표, B09 이음(V00 끝→게임) 확인 방법과 결과, 확인하지 못한 것(사람 귀로 듣는 검수는 Master·사용자 몫).

## 4. 허용 경로

쓰기: `video/src/film/v5/candidates/V02C/**`(V21_C01·C06 관련만), `video/src/film/v5/candidates/V02A/**`, `video/src/Root.tsx`(덧붙이기만), `video/public/art/film-v5/V02D/cel/**`(새 층만, 기존 파일 덮어쓰기 금지), `video/public/audio/film-sfx-20261204/**`, `video/out/film-v5/candidates/V-02/c4/**`, `video/out/film-v5/candidates/V-02/a1/**`, `docs/evidence/V-02/c4/**`, `docs/evidence/V-02/a1/**`, `docs/specs/V-02f_CEL_FIX_AND_SOUND.report.md`. 그리고 OneDrive 밖 `C:/Users/q_ice/AppData/Local/XetopiaTools/sound-skills-20261204/work-v02f/**`(sfizz 작업 폴더).
읽기: 원 명세들의 입력 전부, `docs/evidence/A-12/**`, `game/audio/**`, `video/public/audio/**`, `docs/setup/**`, `.agents/skills/**`, `XetopiaTools/sound-skills-20261204/**`.
금지: V-02e 금지 전부, c1–c3·b1–b6·p·s 산출물, 기존 음원 수정·이동, CC0 아닌 음원, Pixabay·Mixkit 음원, TTS·목소리 생성, `game/**`, `docs/planning/**`, `docs/control/**`, package/lock, Git 조작, 새 설치(이미 설치된 환경만 사용), 외부 업로드.

<!-- cp:approval-end -->
