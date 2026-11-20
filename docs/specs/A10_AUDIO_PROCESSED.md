# 작업 명세 A10 — 게임 소리 조정본 만들기 (원본 보존)

- 상태: `dispatched` (2026-11-12, Claude design)
- 역할: engineering (Codex), 모델 gpt-6-astra / xhigh
- 사용자 승인(원문 요지): “2번 진행. codex를 써.” — 2번은 `docs/handoff/audio-20261112/AUDIO_LEVEL_PLAN_20261112.md` 4절 2단계(원본은 그대로 두고 조정된 새 파일 만들기)다.
- 게임 연결, 원본 수정, 새 음원 확보는 이번 범위가 아니다.

## 먼저 읽기

1. 루트 `AGENTS.md`, `docs/roles/engineering.md`.
2. `docs/handoff/audio-20261112/AUDIO_LEVEL_PLAN_20261112.md`와 같은 내용의 `AUDIO_LEVEL_PLAN_20261112.json`(소리별 조정 dB, 묶음, 확인할 점).
3. `docs/handoff/audio-20261112/AUDIO_LEVELS_20261112.json`(측정 원자료).
4. `video/public/audio/game-20261112/DOWNLOAD_MANIFEST.json`(원본 52개 경로·SHA-256·출처).
5. `docs/handoff/audio-20261112/XETOPIA_AUDIO_SELECTIONS.json`(이벤트별 1·2순위).

## 입력

- 원본: `video/public/audio/game-20261112/{bgm,sfx}/<ID>/original/…` 와 `bgm/B04/extracted/…`. **읽기만 한다.**
- 대상: 계획 JSON `rows`의 46개 ID 전부(1순위 39개 + 2순위만 쓰는 7개). ID마다 원본 1개를 고른다: WAV/FLAC 무손실 우선, 없으면 OGG, 그다음 MP3. 계획 측정과 같은 원본을 쓴다(`AUDIO_LEVELS_20261112.json`의 `file`).
- 도구: 이미 설치된 `D:/Program Files/ffmpeg/bin/ffmpeg.exe`, `ffprobe.exe`, Node. **새 설치·패키지 추가 금지.**

## 만들 것 (모두 새 파일)

출력 폴더는 `video/public/audio/game-20261112/processed/` 하나뿐이다.

| 경로 | 내용 |
|---|---|
| `processed/ogg/<ID>.ogg` | 게임용 OGG Vorbis(품질 q5 안팎), 44.1kHz, 원본 채널 수 유지 |
| `processed/mp3/<ID>.mp3` | 같은 내용의 MP3 대체본(VBR V2 또는 192k) |
| `processed/ogg/<ID>_loop.ogg`, `processed/mp3/<ID>_loop.mp3` | 반복 재생용. B02·B04·B06·B08·B09·B15·S38·S39·S63만 |
| `processed/PROCESSED_MANIFEST.json` | 출력마다: id, 원본 경로·SHA-256, 적용한 처리(게인 dB, 앞/뒤 자른 ms, 페이드 ms, 루프 구간·교차 페이드 ms), 출력 SHA-256·바이트·길이, 처리 후 측정값 |
| `processed/verify.json` | 아래 검사의 항목별 PASS/FAIL과 수치 |
| `processed/LISTEN.html` | 원본과 조정본을 나란히 듣는 로컬 페이지. 상대 경로만 사용, 외부 요청 없음. 루프본은 `loop` 재생 버튼. ID·이벤트·묶음·조정 dB 표시 |
| `processed/_build/` | 이 작업에 쓴 스크립트(다시 실행 가능하게). 실행 명령을 README 한 줄로 |

## 처리 규칙

1. **음량:** 계획 JSON의 `gain_db`를 그대로 적용한다. S20·S87·S90은 계획대로(피크 한도까지만) 적용하고 리미터는 쓰지 않는다.
2. **피크:** 인코딩된 최종 OGG·MP3 기준 true peak −1 dBTP 이하. 넘으면 그 파일의 게인만 넘친 만큼 낮추고 기록한다. 클리핑·리미터·압축기 금지.
3. **앞 무음:** 효과음(이동·전투·작은 조작음·안내·성공 묶음)에서 −50dB 기준 앞 무음이 20ms 이상이면 소리가 시작되기 직전까지 자르고 2ms 페이드인. 소리 시작 부분을 잘라 먹지 않는다(자르기 전후 첫 피크 위치로 확인).
4. **뒤 무음:** 효과음은 −60dB 아래로 떨어진 뒤 50ms만 남기고 자르고 10ms 페이드아웃. 자연스러운 울림 꼬리는 자르지 않는다. 배경음악·바탕 소리의 일반본은 끝을 자르지 않는다.
5. **루프본:**
   - 앞뒤 무음을 없애고, 끝이 처음으로 자연스럽게 이어지게 한다. 템포·음높이 변경 금지.
   - B08(110 BPM)·B09(138 BPM)는 마디 경계에서 자른다. 다른 곡은 파형·박자를 보고 이음새가 가장 자연스러운 지점을 찾는다.
   - 음악은 짧은 동일 전력 교차 페이드(대략 20~200ms), 바탕 소리(S38·S39·S63)는 0.5~1.5초 교차 페이드.
   - B06은 끝의 약 3초 무음을 반드시 제거한다. 원본이 16kHz라 44.1kHz로 바꿔도 음질이 좋아지지 않는다는 점을 기록한다.
   - 자연스러운 루프 지점을 판단하기 어려우면 억지로 만들지 말고 일반본만 두고 `TODO(design)`으로 보고한다.
6. **S61(먼 종)은 루프본을 만들지 않는다**(단발로 간격을 두고 울리는 용도).
7. 원본이 MP3인 S02·S03·S04·S09·S80은 MP3를 디코드해 처리하고, manifest에 “원본이 MP3”라고 적는다. WAV처럼 표시하지 않는다.

## 검사 (`verify.json`)

1. 원본 보존: `DOWNLOAD_MANIFEST.json`의 52개 파일 SHA-256이 작업 전후 모두 같다.
2. 출력 개수: 46개 ID × OGG·MP3, 루프본 9개 × 2 (TODO로 뺀 루프본은 이유와 함께 표시).
3. 처리 후 측정(최종 인코딩 파일, ffmpeg `ebur128=peak=true`):
   - true peak ≤ −1.0 dBTP.
   - 계획 목표 대비 ±1.0 LU 이내. 기준값은 계획과 같은 지표(배경음악·바탕=통합 LUFS, 효과음=최대 순간 LUFS, 0.4초 미만=피크). S20·S87·S90처럼 피크 한도로 목표에 못 미치는 것은 “계획대로 미달”로 따로 표시.
   - 앞 무음 처리 대상의 −50dB 앞 무음 ≤ 10ms.
4. 루프본: 끝 0.5초와 처음 0.5초의 평균 음량 차 ≤ 3dB, 이음새 양쪽 샘플 차가 튀지 않음(클릭 검사 수치 기록).
5. `LISTEN.html`의 모든 `src`가 실제 파일을 가리키고 외부 URL이 없음.

## 금지

- 원본·`DOWNLOAD_MANIFEST.json`·출처 기록(`*.source.json`) 수정·이동·삭제 금지.
- `processed/` 밖에 쓰기 금지(`.codex-runs/` 기록은 wrapper가 함). 게임 코드·`video/src`·설정·package/lock·docs 수정 금지.
- 설치, 네트워크 사용, 새 음원 생성·다운로드, TTS 금지.
- `git add`·commit·push 금지.
- Earshot·audio-mcp는 이번에 쓰지 않는다(ffmpeg 측정으로 충분).

## 최종 보고 (표준 출력)

완료 내용 / 만든 파일 수와 총 용량 / verify 결과(실패 항목은 수치와 이유) / 루프본별 선택한 루프 구간과 근거 / 계획에서 바꾼 게인과 이유 / 원본 보존 확인 / TODO(design)(특히 루프 판단·B06 음질) / 알려진 문제 / Git 명령 0회 확인.

## Claude 검수 기록 (2026-11-12 14:40)

- 실행: `a10-audio-processed`, DispatchDock 인수, exit 0, 17.4분. 보고: `.codex-runs/a10-audio-processed.md`.
- 판정: **수락.** 명세의 “46개”는 Claude 계산 오류이고 실제 대상은 47개(1순위 40 + 2순위만 7)다. Codex가 47개를 처리한 것이 맞다.
- Claude 독립 확인: 원본 52개 SHA-256 일치, `processed/` 밖 변경 없음, Git 인덱스 비어 있음(HEAD `df4018e`는 다른 채팅의 14:04·14:05 커밋), `LISTEN.html` 참조 153개 모두 존재·외부 URL 0, verify 7/7 PASS.
- 표본 측정(ffmpeg): S43 −24.0, S44 −24.0, B08 −27.0, B09 루프 −23.9, S63 루프 −33.5, S30 −26.1(목표와 일치). S20·S90 true peak −1.1 dBTP. S43·S44·S20·S90·S30 앞 무음 0ms.
- 남은 것: B02·B04·B06·B15 루프본 `TODO(design)`(사용자 판단 필요). `_build/`의 측정 로그 약 22.7MB(대부분 .txt)는 삭제하지 않았다. 사람 청취·게임 연결은 미실시.

## 사용자 결정 (2026-11-12)

- B02·B04·B06·B15 반복 방식: **A — 곡 끝까지 재생 후 1~2초 쉬고 처음부터 다시.** 루프 파일은 만들지 않고 게임 연결 단계에서 재생 설정으로 처리한다. `TODO(design)` 해소.
- B06 청취(조정본 MP3): “좀 큰 것 같다.” 원본은 −34.3 LUFS, 조정본은 −24.1 LUFS(+10dB, LRA 6.8 LU 동일 → 게인 외 변화 없음). “딩딩동” 소리는 원본 곡(Tozan, Jungle Simple Style 1)에 들어 있는 소리다. 원본도 함께 보내 비교 청취를 요청했다.
- B06 최종: 사용자 “진짜 많이 좋아, 아주 살짝만 작게.” → B06 **채택**, 게인 10.3 → **8.3dB(−2dB)**. Claude가 ffmpeg로 원본에서 다시 만들었다(같은 인코딩 설정). 결과 OGG·MP3 모두 −26.1 LUFS, true peak −11.3/−11.0 dBTP. 이전 파일은 `processed/_build/superseded/B06_gain10.3.*`로 옮겨 보존했고, `PROCESSED_MANIFEST.json`의 B06 항목에 `user_adjustment`를 기록했다. 2순위 B05는 받지 않는다. `verify.json`은 Codex 실행 당시 기록이라 B06 해시는 갱신 전 값이다.
