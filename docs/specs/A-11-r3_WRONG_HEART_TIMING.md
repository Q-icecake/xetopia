# A-11 r3 — 오답음 → 하트 피해음 간격 맞추기 (cp20-r2)

- 작업 ID: `A-11`, 기록명 `A-11-r3`. 작업 파일 `docs/control/tasks/A-11.json`. 앞 실행의 명세 `docs/specs/A-11_GAME_AUDIO_LINK.md`와 보고서 `A-11_GAME_AUDIO_LINK.report.md`는 그대로 둔다.
- 역할: engineering (Codex). 명세·검수: design (Claude, 오디오 세션).
- 모델: `gpt-6.2-astra` / `max`(AGENTS.md 4절: max는 승인 없이 사용, 사용자 2026-11-21), 샌드박스 `workspace-write`. 작업 파일 `costFlags`에 `max-effort`.
- 기준: 커밋 `99139017070ab62bfb198d2440c0d43d185ee0d5` + 실행본 **`cp20-r1`**(A-11-r2 결과, 검수 pass-notes). 결과: 새 고정본 **`cp20-r2`**. `cp20-r1`은 고정본으로 그대로 둔다.
- 사용자 지시(Master 전달 원문): “오답음 지연 개선”.
- 범위: 오답음(P03) → 하트 피해음(S86) 간격, 같은 원인이면 성공음 → 회복음(X03/S30) 간격. 그 밖의 소리·게임 동작은 바꾸지 않는다.

## 관련 선호와 유지할 장점

- 선호 ID: **S1**, **S2**, **P2**(판정·하트 규칙 불변), **W4**(이전·이번 수치를 같은 측정으로 나란히).
- 유지할 장점: (1) 실제로 하트를 잃은 오답에만 S86이 난다. 같은 보기·빈 제출·학습 단계 오류에는 지금처럼 P03만. (2) S86은 게임이 하트 감소를 실제로 공개한 뒤에만 울린다(오디오가 판정을 예측하지 않음). (3) 타격음 지연(사건→start 최대 4.5ms), 입력음 지연, 다른 이벤트 동작은 r2와 같거나 낫다. (4) 소리 실패가 게임을 늦추지 않는다.

## 1. 원인 (r2 보고서 §4.1·131행)

P03은 제출 직후 재생된다. 하트 공개 사건은 그로부터 약 38.7ms 뒤에 오고, S86은 **사건 시각 + 120ms**로 예약된다. 그래서 두 소리의 시작 간격이 약 164ms(목표 120ms)가 된다. 회복음 X03은 `heart:gained` 사건 뒤 150ms 예약이라 실측 150.4~161.1ms였다(성공음 기준 간격은 측정되지 않음).

## 2. 방안 비교와 선택

| 안 | 내용 | 간격 정확도 | 유지할 장점 (2) 판정 예측 없음 | 복잡도·위험 |
|---|---|---|---|---|
| A | 런타임이 같은 장면의 마지막 P03 **실제 재생 시작 시각(AudioContext 시간)**을 기억한다. `heart:lost`(quiz·guide)가 오면 S86을 `max(지금, P03시작 + 0.120)`에 예약한다. P03 시작이 400ms보다 오래됐거나 없으면 즉시 재생 | 오디오 시계끼리 비교라 사건 도착 지연(38.7ms 등)과 무관하게 120ms | 예. 사건이 온 뒤에만 예약 | 런타임에 “마지막 시작 시각” 기록 하나 |
| B | 사건 시각 + (120ms − 사건이 P03 뒤 늦게 온 시간), 최소 0 | P03 시작 시각을 사건 쪽에서 추정해야 해서 프레임·디코드 지연 오차가 남음 | 예 | 호출부마다 경과 시간 계산 필요 |
| C | 하트 감소가 확정될 제출이면 P03과 S86을 한 번에 예약 | 가장 정확 | **아니오.** 제출 순간 오디오가 하트 감소를 미리 판단해야 함. 같은 보기·빈 제출 구분을 오디오 쪽에 복제하게 되어 규칙 불일치 위험 | 판정 로직 중복 |

**선택: A.** 측정 기준(두 소리의 실제 시작 간격)을 그대로 제어하고, 하트 공개 사건 뒤에만 울린다는 원칙을 지킨다. B는 같은 목표를 더 부정확하게 하고, C는 유지할 장점 (2)와 P2를 어긴다.

**회복음 X03:** 같은 방식(앵커 = 같은 장면의 마지막 성공음 실제 시작 시각, 간격 150ms, 오래됐거나 없으면 사건 뒤 즉시)을 적용한다. 목표 150±10ms. 성공음이 없는 `heart:gained` 경로가 있으면 지금처럼 사건 뒤 150ms를 유지하고 보고한다. 보스 회피 뒤 `recover`의 X03은 이번 범위가 아니다(그대로).

구현 방식(권장): 런타임에 “앵커 뒤 예약” API 하나(예: `playAfter(id, scene, anchorIds, gapMs, maxAgeMs)`)를 두고 `story-main.ts` 142행 근처 `audio.signal(...)`의 지연 인자를 이것으로 바꾼다. 이름은 Codex가 정하되 기존 API는 유지한다.

## 3. 시작 해시 확인 (코드를 바꾸기 전에)

Codex는 git과 `cp.mjs`를 실행하지 않는다. 기준 커밋과 실행 중 작업 확인은 Master가 사용자 계정에서 전달 직전에 한 사전 검사로 대신한다. Codex는 아래 파일의 SHA-256만 확인하고, **하나라도 다르면 아무것도 고치지 말고 멈춰 보고한다.** 2026-11-21 Claude가 잰 값이다.

| 파일 | SHA-256 |
|---|---|
| `game/audio/runtime.mjs` | `2540f9df1dd885356b86e1ba4c9945474336603b5cbc6b3e423906c6c8e395c5` |
| `game/audio/events.mjs` | `bf6e0afdf2c8b9ebf36f98486e213b4c9495e393853969f3dfc7202e9f7569dd` |
| `game/audio/link.mjs` | `818d6384988f421efb5eda777699f0b697d904d6c78752ccf4e9f1ef1c2e1cb6` |
| `game/audio/course-feedback.mjs` | `d8472ae197a18e7eb859b241a55c6652ac488099ee9508f2553fa69eed9c1b15` |
| `game/audio/guide-feedback.mjs` | `e1d63814eacf80a58c29687cdd975313ce627cc21f48f3e57e0c2de17b83008a` |
| `game/audio/assets.json` | `ebdc4beb08dd6a8a012cf2cc25f63ff85a54d30cf653a22b27f00e936f1550c1` |
| `game/world/src/story-main.ts` | `67528305ba669e4433791f3c5676a157c790dc5a2f376b934cd4b284eec83688` |
| `game/world/src/main.ts` | `0e969849a20e40586c290604df18a1e5f673471cc5942563e148a1b4726ab512` |
| `game/boss/runtime.mjs` | `484f2dc6c1a9d33b4ea55ec68b5b7c658eb1c3370180d5c97e40a33a783f5549` |
| `game/world/scripts/checkpoint.mjs` | `f15a5b828b243459b3ae7f51b59e597a5c16242a2ac289f0e44a680993c94660` |
| `game/checkpoints/index.json` | `45bf34aea774d8cf940c8a3acd02cbdce4e7ae1d5ccbb18eec3a2143de3a7ea3` |
| `game/checkpoints/cp20-r1/checkpoint.json` | `228b2d7c6c1d978cb6682cf9dff68af2257ae797f0600e3cef5461b526f9d5a1` |
| `game/dev/index.html` | `ae86501c089fea511d545f8f2033f9f4c422a8efc214408d8948544dc9bcfd51` |
| `XETOPIA_HANDOFF.md` | `15c1f6ec4c4dd1c3c1033b883a5d1989941407edcd0716f7d1411b180b8b3347` |
| `README.md` | `ccde5d48e0365f8431e8498e34794e6e9da1eda875042e98345c938a55fae12c` |

## 4. 허용 파일 (작업 파일 `paths.write`와 같다)

- `game/audio/runtime.mjs`, `game/audio/link.mjs`, `game/audio/course-feedback.mjs`, `game/audio/guide-feedback.mjs`(호출부가 여기 있을 때만)
- `game/world/src/story-main.ts`(하트 사건의 소리 호출부만)
- `game/world/tests/audio-*.test.mjs`, `game/browser-tests/audio-*.mjs`
- `game/checkpoints/cp20-r2/**`(새로 만듦), `game/checkpoints/index.json`, `game/dev/index.html`(새 체크포인트 링크만)
- `docs/evidence/cp20-r2/**`, `docs/CP20_VERIFICATION.md`(cp20-r2 절 추가만), `docs/specs/A-11-r3_WRONG_HEART_TIMING.report.md`, `XETOPIA_HANDOFF.md`, `README.md`(현재 고정본 표기만)

## 5. 금지

- `cp20-r1`을 포함한 기존 체크포인트 수정. `game/audio/events.mjs`·`assets.json`·음원 수정. 하트·판정·피해·정지 시간·보스 규칙 변경.
- `game/browser-tests/guide-checkpoint-source.mjs`, `game/world/tests/quiz-theme.test.mjs` 수정.
- `git` 명령 전부, `node tools/control/cp.mjs` 실행, `docs/control/**` 쓰기.
- 설치·네트워크·package/lock 변경, 파일 삭제·이동.

## 6. 검사

1. 회귀(AGENTS.md 6절 명령): r2 기준 **168개 중 166개 통과**, 실패 2건은 `quiz-theme.test.mjs` 11·21행(T14 기준 실패). 이보다 나빠지면 안 된다.
2. 단위: `node --test game/world/tests/audio-*.test.mjs game/verification/audio-assets.test.mjs` 통과. 가짜 AudioContext로 다음을 새로 확인한다.
   - 사건이 P03 시작 뒤 0·38.7·100·130·500ms에 와도 S86 시작 = `max(사건, P03+120ms)`(500ms는 즉시).
   - 하트를 잃지 않는 오답(같은 보기·빈 제출·학습 단계)에는 S86 0회.
   - X03 같은 방식(150ms).
3. 브라우저(cp20-r2, 기존 서버를 끄지 말고 다른 포트): r2와 같은 1·2·3차 경로로 측정한다.
   - **오답음 → 하트 피해음 시작 간격 120±10ms**(모든 실제 하트 감소 오답). 하트를 잃지 않는 오답에 S86 0회.
   - **성공음 → 회복음 간격 150±10ms**(앵커가 있는 경우).
   - 타격음 사건→start 최대 ≤ r2(4.5ms) + 1ms, 점프·스윙 요청 지연, 같은 음원 동시 소스 ≤3, 경고음 선행, 엔딩 진입 시간이 r2와 같은 범위.
4. 결과를 r2(cp20-r1)·r3(cp20-r2) 같은 표로 나란히 둔다.

## 7. 개선 라운드

`docs/design/10_PLAYTEST_RUBRIC.md` 3절. 실패 항목만 고쳐 최대 3차. 3차 뒤 남은 것은 보고서에 남기고 끝낸다.

## 8. 보고 (`docs/specs/A-11-r3_WRONG_HEART_TIMING.report.md`)

변경 파일과 해시 / 시작 해시 확인 결과 / 구현 요약 / 검사 명령과 결과 / r2·r3 비교 표 / 유지할 장점 1~4 확인 / 검증하지 못한 범위 / 사용자 결정 필요 / git·cp.mjs 실행 0회.

## 9. 완료 조건

cp20-r2에서 오답음 → 하트 피해음 간격이 120±10ms이고, 6절의 나머지 항목이 r2보다 나빠지지 않았다.

<!-- cp:approval-end -->

## 실행·검수 기록 (승인 대상 아님)
