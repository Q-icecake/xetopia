# V-03c · 나머지 22편(V01–V19, V22–V24)을 V-02 셀 방식으로: 1단계 = 22편 제안 + 시범 5편 (그림 c1 · 소리 a1)

- 역할: Codex engineering(층·셀 처리·Remotion 구현·렌더·소리·검사). 연출 판단과 검수는 Claude design(Master).
- 작성: 2026-12-04. 사용자: c9·a6(V00·V20·V21)을 보고 **“좋아, 다음 단계”**. V-02 셀 방식이 확정됐으므로, 막혀 있던 V-03(D 그림체, `V-03b`)을 **셀 방식으로 바꿔** 다시 한다.
- **단계 나누기**: 이번(1단계)은 22편 전체의 **제안 표**와 **시범 5편**만 만든다. Master 점검 → 사용자 확인 뒤, 나머지 17편은 별도 승인·별도 실행(2단계)으로 한다. V-02는 30컷에 7번을 고쳤으므로, 방향을 먼저 맞춰 22편 전체를 다시 하는 일을 막는다.
- 모델 `gpt-6.2-astra`, 강도 `ultra`.

## 0. V-03b와의 관계 (무엇이 대체되는지)

- 그대로 적용: `V-03b` 1절 입력, 2절 “바꾸지 않는 것” 중 **V5 대사·화자·컷 순서·컷 길이, 원화의 장소·구도·색 흐름, 장면 `notes`의 금지 목록 전부, 화면 규칙**(사람 없음, AI는 몸 없이 파란 결과물로만, 파랑·청록은 AI 것에만, 영어·디지털 시계·가짜 수식 금지, 감정 컷의 X는 화면 높이 30% 이상, 아래 22% 띠는 자막 자리), 분필 조각은 **에메랄드**(`-emerald.png`만).
- 이 명세로 대체: V-03b 2절의 **“무음”** → 1절 6번(소리 넣음). V-03b 3절의 움직임 방식(D 원화 + 느린 카메라) → 1절의 셀 방식.

## 1. 기준 (읽기 전용, 복사해 쓰기)

| 무엇 | 어디 |
|---|---|
| 확정 기준 영상 | `video/out/film-v5/candidates/V-02/c9/`(그림), `a6/`(소리) |
| 기준 코드 | `video/src/film/v5/candidates/V02C/**`, `V02A/**` → 새 폴더 `V03C/`, `V03A/`로 복사해 쓴다. V02C·V02A는 고치지 않는다 |
| 셀 캐릭터 | `video/public/art/film-v5/V02D/cel/model-sheet.png`, `guardian-*.png` 등. X·파수꾼은 **V-02와 같은 모델**이어야 한다(크기·윤곽 두께·명암 단계·눈) |
| 원칙 문서(순서대로 모두 읽기) | `docs/specs/V-02e_CEL_FILMS.md` → `f` → `g_CONTENT_LAYER` → `h_ACTION_AND_SETTING` → `i_FEEDBACK_5` → `j_NATURAL` → `k_NATURAL_2`와 각 보고서 |
| 원화 | `video/public/art/film-v5/V03D/originals/**`(59장), `V03D/layers/V12_C03/` |
| 대본 | `docs/planning/XETOPIA_STORY_V5.json` V01–V19, V22–V24 (`theme`·`notes`·`gameTransition` 포함. 대사·컷·길이의 유일한 원본) |
| 게임 음원 | `video/public/audio/game-20261112/`(`DOWNLOAD_MANIFEST.json`), 게임에서 맵별로 쓰는 곡은 `game/` 코드에서 읽어 확인(읽기만) |
| 게임 연결 화면 | `docs/evidence/cp20-r1/campaign-final/**`(있는 것만) |
| 스킬 | `.agents/skills/remotion-best-practices`·`remotion-markup`·`remotion-render`, `xetopia-visual`·`xetopia-cinematic-director`·`xetopia-drama`, 소리는 `docs/setup/SKILL_REGISTRY.md`대로(SFXMint 우선, `procedural-audio`, `audio-mixing`) |

## 2. V-02에서 확정된 원칙 (22편 모두)

1. **셀 그림**: 배경은 원화를 셀 배경으로(명암 단계 줄이기), X·파수꾼·움직이는 소품은 굵은 윤곽 + 2–3단 명암 + 선 떨림. 박자 12fps 기본, 빠른 동작만 30fps. **아이스 맵(V10–V15)**: 셀 처리 뒤에도 파랑·청록이 AI 것 밖에서 0이어야 한다(얼음의 흰색·회색이 청록으로 바뀌지 않게). (e·f)
2. **화면 속 내용 밀도**: 원화에 **이미 있는** 칠판·종이·두루마리·책·간판 같은 면에만 내용을 채운다(새 칠판을 끼워 넣지 않는다). 내용은 그 편의 **이야기 주제**(`theme`·대사·`notes`. 예: V07 뉴턴, V09 아인슈타인, V12 60년의 기다림)에 맞는 **진짜** 식·도형·숫자이고, 가장자리까지 차 있으며, 빈칸이면 “무엇의 빈칸인지”가 보인다. **퍼즐의 답·배치·진행 상태는 절대 보이지 않는다**(특히 상자 진입 편과 V22–V24 연습→실전). 영어 단어 금지(함수 기호는 허용). (g·i)
3. **행동과 배경으로 보여 주기**: 컷마다 대사가 말하는 것을 X·파수꾼의 **행동**(핵심 자세 8프레임 이상)과 **배경의 변화**로 보여 준다. 정지 화면으로도 읽혀야 하고, 행동은 화면의 1/4 이상 보이게 잡는다. 4초짜리 한 컷 편(상자 진입)과 3초 편(V22–V24)은 행동 하나만 분명하게. (h·i)
4. **자연스러움**(j·k): 글자는 네모로 지우지 않고 깊이로 가린다. 글자 뒤 반투명 판 금지. 납작한 도형 신체 금지(파수꾼 팔은 소매+손끝). 쥔 물건은 팔 끝에. 종이·인물 불투명. 갑자기 생기거나 사라짐·겹침 순서 오류·한 프레임 튐·색이 한 프레임에 바뀜 0.
5. **자막**: 원문 그대로, 쪽마다 한 줄, 글자 가로 비율 1.0, 넘치면 어절 경계에서 쪽 나누기. 말풍선/내레이션 틀은 V-02와 같게.
6. **소리**: **목소리 없음**(자막+음악+효과음, 목소리 자리 비움·덕킹 없음). 음악은 그 편이 놓인 **맵의 게임 배경음**(이동 편은 앞 맵 → 다음 맵으로 넘어감). 효과음은 낮고 따뜻한 소리 40% 이상(중심 1.5kHz 아래), 고역 반짝임은 핵심 순간만, 사건마다 2–3개 변주, ±1프레임 정렬. 편마다 −16 LUFS 근처·−1 dBTP 이하. 출처 규칙은 V-02i 5절 그대로(SFXMint 키는 `.env`에서 읽기만, AI 효과음 생성·구매 금지).
7. **편 끝**: 마지막 그림으로 15프레임 이상 머문다. `gameTransition`의 다음 게임 화면 그림이 1절 연결 화면에 있으면 마지막 프레임과 나란히 비교 그림을 만든다(없으면 “없음”으로 기록).

## 3. 이번 1단계에서 할 일

1. **22편 제안 표** `docs/evidence/V-03/c1/cel-proposal.html`: 48컷마다 지금(D 원화 썸네일) / 행동 / 배경 변화 / 화면 속 내용(식 원문) / 효과음 사건. V-02 `docs/evidence/V-02/review/vividness-proposal.html` 형식, 대사는 V5 그대로.
2. **시범 5편**을 끝까지(그림+소리) 만든다: **V05**(갸루→무인도, 5컷 이동 편), **V07**(무인도 뉴턴, 에메랄드 조각), **V12**(아이스, 층 있는 컷 V12_C03), **V17**(공포, 바늘 없는 고리), **V03**(4초 상자 진입 편). 맵 넷과 편 길이 세 종류를 모두 시험한다.
3. 시범 5편을 세 번 훑어 2절 4번 종류를 고친다(V-02j·k 검사 재사용).
- 원화를 셀로 바꿀 수 없거나 층 분리가 3회 안에 안 되는 컷은 멈추지 말고 짧은 녹이기 등으로 대신하고 목록에 적는다.
- 그림 생성(셀 X 자세, 소품, 메운 배경)은 V-03 기존 승인(`image-gen`) 범위에서 **새 파일로만** `V03D/cel/`에 만들고 `provenance.json`에 기록한다.

## 4. 검사

1. 시범 5편 `qa-film` PASS, 대사 원문·컷·길이 V5와 일치, 자막 규칙(한 줄·scaleX=1·튐 0), 화면 규칙(파랑·청록 AI 밖 0, 번쩍임, 22% 띠, 사람 없음).
2. V-02j 글자 연속성 0·X 앞 글자 0, 반투명 인물·종이 0. X·파수꾼이 V-02 모델과 같은지 나란히 비교 시트.
3. `text-inventory.json`(영어 단어 0, 퍼즐 답·배치 노출 0), 식 원문과 수학 검토 메모.
4. 편마다 contact 시트·컷 스트립·D 원화 | 셀 비교, 자연스러움 점검 목록(컷·프레임·무엇·어떻게).
5. 소리: 편별 LUFS·진짜 최고점, 사건 표, 낮은 소리 비율, 쓴 게임 곡과 근거, 출처 표.

## 5. 산출물

- `video/out/film-v5/candidates/V-03/c1/`: 시범 5편 mp4(그림), contact·스트립·비교·검사 JSON.
- `video/out/film-v5/candidates/V-03/a1/`: 시범 5편 소리 넣은 mp4, **`V-03-pilot_MIX-phone.mp4`(5편 이어 붙임, 25MB 이하)**, 측정 JSON, `credits.json`.
- `docs/evidence/V-03/c1/`(제안 표 포함), `docs/evidence/V-03/a1/`.
- 보고 `docs/specs/V-03c_CEL_22.report.md`: 제안 표 요약, 시범 5편에서 한 일, 대체한 컷, 자연스러움 점검 목록, 검사 결과, 2단계(나머지 17편)에 필요한 시간·위험, 확인하지 못한 것.

## 6. 허용 경로

쓰기: `video/src/film/v5/candidates/V03C/**`, `video/src/film/v5/candidates/V03A/**`, `video/src/Root.tsx`(덧붙이기만), `video/public/art/film-v5/V03D/cel/**`(새 파일만), `video/public/audio/film-sfx-20261204/**`(새 파일만), `video/out/film-v5/candidates/V-03/c1/**`, `video/out/film-v5/candidates/V-03/a1/**`, `docs/evidence/V-03/c1/**`, `docs/evidence/V-03/a1/**`, `docs/specs/V-03c_CEL_22.report.md`, OneDrive 밖 `C:/Users/q_ice/AppData/Local/XetopiaTools/sound-skills-20261204/work-v03c/**`.
읽기: V-02·V-03 명세·보고서, `.env`(SFXMint 키만), `video/**`, `docs/evidence/V-02/**`, `docs/evidence/V-03/**`, `docs/evidence/A-12/**`, `docs/evidence/cp20-r1/**`, `docs/design/07_STYLE_LOCK.md`, `docs/setup/**`, `.agents/skills/**`, `game/**`(읽기만).
금지: V-03b·V-02e~k 금지 전부(0절에서 대체한 두 가지 제외), V02C·V02A·`V02D/**`·V-02 산출물 수정, `V03D/originals`·`raw`·`rejects`·`layers` 덮어쓰기, `docs/evidence/V-03/review/**` 쓰기, 시범 5편 밖 편의 렌더, V5 대사·길이·순서 변경, `.env` 쓰기, 키 출력, AI 효과음 생성·구매·결제, TTS·목소리 생성, `video/out/tts-test/**`, 기존 음원 수정, `game/**` 쓰기, `release/**`, `docs/planning/**`, `docs/control/**`, package/lock, Git 조작, 새 설치, 외부 업로드.

<!-- cp:approval-end -->
