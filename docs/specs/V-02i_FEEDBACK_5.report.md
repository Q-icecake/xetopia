# V-02 · V-02-r14

## 완료 내용

[휴대폰 MIX](../../video/out/film-v5/candidates/V-02/a4/V-02_MIX-phone.mp4) · [c6/c7 비교](../../video/out/film-v5/candidates/V-02/a4/compare-c6-c7-phone.mp4) · [V00 무음본](../../video/out/film-v5/candidates/V-02/c7/V00.mp4) · [V20 무음본](../../video/out/film-v5/candidates/V-02/c7/V20.mp4) · [V21 무음본](../../video/out/film-v5/candidates/V-02/c7/V21.mp4)

### 1. 칠판과 두루마리의 수학

C01의 연습 방정식을 적분·미분방정식·제타 함수로 바꿨다. 고정 기호는 분필색으로 두고 변수 자리의 노란빛이 차례로 켜진다. C03에서는 X가 서로 다른 분필로 적힌 계산과 빨간 취소선을 따라가다 마지막 칸 앞에 멈춘다. C04의 지웠다 쓰는 시도, C05의 오답, C08·C10의 파란 답, C12의 종이와 V20_C02·C03의 문서에 같은 문제를 이어 놓았다. [화면에 그린 식과 글자 전체 목록](../evidence/V-02/c7/text-inventory.json)

| 장면 | 새로 쓴 식 원문 |
|---|---|
| C01의 적분과 항등식 | `∫₀^∞ e^{−x²} dx = √π/2` · `∫₀¹ x^{s−1} dx = 1/s`, `Re(s) > 0` · `∑_{n≥1} 1/n² = π²/6` · `e^{ix} = cos(x) + i sin(x)` |
| C01의 미분방정식과 감마 함수 | `y″ + x y = 0` · `Γ(s+1) = s Γ(s)` |
| 제타 함수의 급수와 오일러 곱 | `ζ(s) = ∑_{n≥1} n^{−s}` · `ζ(s) = ∏_{p∈ℙ} (1 − p^{−s})^{−1}` · 수렴 조건 `Re(s) > 1` |
| 함수방정식 | `ζ(s) = 2^{s} π^{s−1} sin(πs/2) Γ(1−s) ζ(1−s)` |
| 첫 세 영점 | `ρ₁ ≈ ½ + 14.134725i` · `ρ₂ ≈ ½ + 21.022040i` · `ρ₃ ≈ ½ + 25.010858i` |
| 마지막 칸과 종이 | `0 < Re(s) < 1` · `ζ(s) = 0 ⇒ Re(s) = [?]` · `ρ = σ + it` · `0 < σ < 1` · `Re(s) = ?` |
| 기각한 시도 | `Re(ρ) = ⅓` · `Re(ρ) = ¼` · `Re(ρ) = ⅔` · `Re(s) = 0.491…` · `Re(s) = ⅓`. 화면에서 빨간 줄로 지웠다. |
| 이야기 속 AI가 쓴 답 | 임계띠 안에서 `ζ(s) = 0 ⇒ Re(s) = ½`. 같은 결론을 두루마리의 큰 줄에 다시 적었다. |

`ℙ`는 소수의 집합이다. `Re`, `sin`, `cos`, `Γ`, `ζ`는 함수 기호로 분류했다. `dx`는 미분 표기다. 영점의 조건을 임계띠로 제한해 음의 짝수인 자명한 영점을 제외했다. 수학에서 모든 비자명 영점의 실수부가 ½이라는 명제는 리만 가설이다. 파란 ½은 V5의 허구적 사건에서 AI가 써 넣은 값이다. 함수방정식 등 여덟 항목을 수치 대조했고 첫 세 영점의 허수부를 소수점 여섯 자리까지 확인했다. [수치 점검](../evidence/V-02/c7/math-review.json) · [NIST 함수방정식](https://dlmf.nist.gov/25.4) · [NIST 영점과 임계띠](https://dlmf.nist.gov/25.10)

### 2. 정지 화면에서 읽히는 네 가지 행동

| 컷 | 화면으로 보여 준 행동 | 같은 프레임 c6 / c7 |
|---|---|---|
| V00_C03 | X가 몸과 손끝을 들어 첫 줄을 짚고, 고개를 내리며 지워진 시도 끝의 빈칸에서 시선을 멈춘다. | [손을 든 순간과 멈춘 순간](../evidence/V-02/c7/V00_C03-compare.png) |
| V00_C04 | 50프레임마다 쓰기와 지우기를 반복한다. 세 번에 걸쳐 손에 든 분필이 짧아지고 바닥에 조각이 쌓인다. 원화의 창살과 방을 보존하고 창 전체가 꽃·녹음·단풍·눈으로 바뀌도록 했다. | [네 계절과 손](../evidence/V-02/c7/V00_C04-compare.png) |
| V00_C05 | 까치발로 뻗은 손끝에서 분필이 두 동강 난다. 두 번째 시도에서 손과 답칸 사이에 간격이 남고 오답에 빨간 줄이 생긴다. | [분필 파절과 두 번째 손끝](../evidence/V-02/c7/V00_C05-compare.png) |
| V00_C08 | X가 칠판 앞에서 멈춘 뒤 손을 들어 뒷걸음질한다. 시계 바늘이 도는 동안 파란 식이 아래부터 올라오고 81프레임에 ½이 들어간다. | [멈칫·뒷걸음·답](../evidence/V-02/c7/V00_C08-compare.png) |

자세를 유지하는 구간과 화면에서 차지하는 비율을 기록했다. 비율은 X·손·행동 대상이 함께 들어가는 사각형을 화면 경계에서 잘라 계산했다. X와 손만 포함한 비율도 함께 제공한다. [구간과 측정값](../evidence/V-02/c7/action-poses.json)

### 3. 자막의 한 줄과 글자 모양

c7은 글자의 원래 가로 비율로 한 줄을 그린다. C11은 쉼표 뒤에서, V20_C04·C06은 마침표 뒤에서 나눴다. 각 쪽의 전체 폭을 처음부터 예약해 글자가 나타날 때 첫 글자가 움직이지 않도록 했다. V5 대사의 글자·공백·순서와 컷의 총 프레임을 대조했다. 글자 수 상위 세 대사의 전후 이미지와 실제로 조판을 바꾼 대사의 전후 이미지를 모두 제공한다. [C11](../evidence/V-02/c7/V00_C11-subtitles.png) · [V20_C04](../evidence/V-02/c7/V20_C04-subtitles.png) · [V20_C06](../evidence/V-02/c7/V20_C06-subtitles.png)

### 4. C11의 질문

본편에는 **A, 분필 칠판**을 넣었다. 분필이 글자를 따라가다 마지막 물음표에 점선 칸과 빛이 생긴다. C03에서 답을 기다리던 빈칸의 의미가 여기서는 X가 품은 질문으로 바뀐다. B는 떨어진 몽당분필에서 먼지가 떠오르는 바닥과 빛줄기에 질문을 놓았다. C는 칠판과 창틀 그림자의 깊이 차를 두고 글자가 보이는 시점을 바꿨다. 각 변주는 같은 원문·같은 150프레임을 쓴다. 비교 영상은 A → B → C 순서다. [세 변주 휴대폰 영상](../../video/out/film-v5/candidates/V-02/c7/C11-variants-phone.mp4) · [같은 프레임의 세 화면](../evidence/V-02/c7/C11-variants.png)

Remotion Markup의 `effects.md`, `text-highlights.md`, `light-leaks.md`, `3d.md`, `motion-blur.md`, `transitions.md`를 읽었다. XETOPIA Visual의 빈칸을 기준으로 한 구도·AI 전용 파랑 규칙과 Cinematic Director의 동기가 있는 카메라 이동·정지 구간을 적용했다. 글자의 부분 노출, 종이·분필 질감, 따뜻한 빛, 배경과 창틀의 시차를 기존 캔버스와 DOM으로 구현했다. 컷 길이를 소모하는 별도의 전환은 넣지 않았다.

### 5. 낮고 따뜻한 효과음

SFXMint 계정 조회는 HTTP 401, 검색은 HTTP 200이었다. 검색 결과에서 낮은 중심 주파수의 CC0 타격음 `impact-thud-74` 원본 WAV 한 개를 받아 책상·기록판 등의 접촉에 썼다. VCSL 저음 마림바와 VSCO 팀파니·첼로·콘트라베이스 피치카토를 sfizz로 직접 연주했다. 종이와 바람은 재생 속도와 저역통과 필터를 조절하고, 높은 반짝임은 모인 빛과 물음표가 느낌표로 바뀌는 장면에 집중했다. sfizz는 한글이 없는 기존 런타임에서 실행했다. [출처 표](../evidence/V-02/a4/sources.csv) · [SFXMint 조회·수신 기록](../evidence/V-02/a4/sfxmint-warm.json)

125개 사건마다 실제 WAV 세 개를 만들어 375개를 비교 가능하게 남겼다. 최종 선택 125개의 파일 해시는 모두 다르다. 48kHz에서 같은 Hann 창·홉·활성 구간 기준으로 믹스 전 각 사건의 스펙트럼 중심과 전력 비율을 구했다. 대역 경계는 250Hz와 4kHz다. 사건별 수치는 CSV에, 선택한 테이크와 나머지 두 테이크의 경로·해시는 JSON에 있다. [125개 사건의 a3/a4 중심과 저·중·고 에너지](../evidence/V-02/a4/spectral-events.csv) · [세 테이크와 측정 방법](../evidence/V-02/a4/spectral-events.json)

| 지표 | a3 | a4 |
|---|---:|---:|
| 중심 1.5kHz 미만 | 5/125 (4.0%) | 101/125 (80.8%) |
| 사건별 중심의 중앙값 | 3,532.1Hz | 387.2Hz |
| 책상·기록판 접촉 13개의 중앙값 | 2,183Hz | 386Hz |
| 종이 7개의 중앙값 | 4,368Hz | 1,029Hz |
| 바람·천 15개의 중앙값 | 5,511Hz | 1,214Hz |
| 빛 강조 13개의 중앙값 | 4,655Hz | 3,906Hz |

V00은 분필과 종이를 남기고 몸동작에 낮은 타격을 받쳤다. C06과 C11은 효과음을 비웠다. V20은 기록판·두루마리에 나무와 종이의 무게를 실었고, V21은 바통 인계와 창 열기에 낮은 음색을 쓰며 빛의 전환에 고역을 남겼다. 게임 BGM B09·B15·B02와 사건별 덕킹을 유지했다. 코드상 접촉·발광 지점이 있는 사건은 98개, 연속 동작 중 강조 시점을 고른 사건은 27개다. 실제 선택 WAV의 어택과 각 기준의 차이는 최대 0.99프레임이었다. [동기 검증](../evidence/V-02/a4/cue-audit.json)

## 변경 파일

| 위치 | 변경 내용 |
|---|---|
| `video/src/film/v5/candidates/V02C/` | `Films.tsx`, `Stage.tsx`, `acting.ts`, `action-performance.ts`, `action-setting.ts`, `content-layer.ts`, `props.ts`를 수정했다. `zeta.ts`, `season-panes.py`, `render-feedback.mjs`, `question-variants.py`, `feedback-qa.py`, `feedback-integrity.py`를 추가했다. |
| `video/src/film/v5/candidates/V02A/` | 두 음향판의 Remotion 등록, 믹스·인코딩·전달 검사를 확장했다. 변경 파일은 `Films.tsx`, `mix.py`, `mix-action.py`, `package.py`, `check-delivery.py`, `probe-compositions.mjs`다. 추가 파일은 `warm-sources.py`, `warm-instruments.py`, `warm_bus.py`, `verify-warm.py`다. |
| `video/public/art/film-v5/V02D/cel/V00_C04/` | `pane-c7-0…3.png` 네 장과 출처·원본 해시를 담은 sidecar 네 개를 추가했다. |
| `video/public/audio/film-sfx-20261204/` | `warm-originals`에 SFXMint WAV 하나와 출처, `warm-instruments`에 연주 WAV 15개와 출처, `warm-mixes`에 세 편의 MIX·SFX 스템 여섯 개를 추가했다. |
| `video/out/film-v5/candidates/V-02/c7/`, `a4/` | c7 무음 세 편, C11 세 변주, a4 상영·휴대폰 영상, 컷별 비교·스트립, 음향 변주와 측정 파일을 저장했다. |
| `docs/evidence/V-02/c7/`, `a4/` | 화면·음향 검사, 접촉 프레임과 비교 시트, 출처, 보존 결과 사본을 저장했다. |
| `docs/specs/V-02i_FEEDBACK_5.report.md` | 이번 작업 보고서다. |

## 검사와 한계

1920×1200, 30fps 무음본의 `qa-film.mjs` 검사에서 [V00](../evidence/V-02/c7/V00-film.json) PASS 2,220프레임, [V20](../evidence/V-02/c7/V20-film.json) PASS 1,035프레임, [V21](../evidence/V-02/c7/V21-film.json) PASS 930프레임을 확인했다.

| 검사 | 실제 결과 |
|---|---|
| 자막 | 전체 4,185프레임 중 글자가 있는 4,110프레임의 가로 비율 1.0. 최대 1줄. 원문 오류 0, 잘림 0, 둘째 쪽 튐 0건. |
| 화면 규칙 | AI 지정 영역 밖 파랑·청록 0픽셀. 내용과 X의 겹침 0픽셀, 내용과 하단 22% 띠의 겹침 0픽셀. 얼굴의 띠 침범 0프레임, 효과 글자와 자막 겹침 0프레임. 1초당 섬광 최대 1회. |
| 인계 | V00 최종 디코딩 화면과 `handoff.png` 간 RGB 평균 절대 차 1.6943/255. 허용 상한 2. |
| 네 행동 컷 | 핵심 자세 9~21프레임 유지. X·손·행동 대상이 들어가는 화면상 사각형은 최소 34.8%. 각 컷의 같은 시점에 c6와 c7을 나란히 놓았다. |
| 전 컷 검토 자료 | 30컷 비교 30장, 스트립 30장, 세 편의 접촉 시트, X와 파수꾼 일관성 시트. 글자 수 상위 세 대사는 V21_C04(56자), V20_C04(51자), V21_C05(47자)다. |
| 움직임 | 활동 컷 27개의 평균 움직임 면적 중앙값은 c6 9.19%에서 c7 9.74%로 측정했다. 프레임 쌍 40% 이상이 움직인 컷은 c7 26개다. |
| C11 세 변주 | 각 150프레임, 합계 450프레임. 각 쪽의 원문·가로 비율·첫 글자 위치와 파일 전체 디코딩을 확인했다. 파일 크기 1,131,238바이트. |

[화면 검사 요약](../evidence/V-02/c7/checks.json) · [긴 대사 1](../evidence/V-02/c7/V21_C04-subtitles.png) · [긴 대사 2](../evidence/V-02/c7/V20_C04-subtitles.png) · [긴 대사 3](../evidence/V-02/c7/V21_C05-subtitles.png) · [X](../evidence/V-02/c7/x-consistency.png) · [파수꾼](../evidence/V-02/c7/guardian-consistency.png)

| a4 전달물 | 바이트 | 해상도 | 통합 LUFS | 진짜 최고점 dBTP |
|---|---:|---|---:|---:|
| [V-02_MIX.mp4](../../video/out/film-v5/candidates/V-02/a4/V-02_MIX.mp4) | 370,206,939 | 1920×1200 | -16.03 | -4.04 |
| [V-02_SFX.mp4](../../video/out/film-v5/candidates/V-02/a4/V-02_SFX.mp4) | 368,724,153 | 1920×1200 | -16.27 | -4.54 |
| [V-02_MIX-phone.mp4](../../video/out/film-v5/candidates/V-02/a4/V-02_MIX-phone.mp4) | 18,997,162 | 1280×800 | -16.03 | -4.04 |
| [V-02_SFX-phone.mp4](../../video/out/film-v5/candidates/V-02/a4/V-02_SFX-phone.mp4) | 17,514,376 | 1280×800 | -16.27 | -4.54 |
| [compare-c6-c7-phone.mp4](../../video/out/film-v5/candidates/V-02/a4/compare-c6-c7-phone.mp4) | 14,809,122 | 1280×400 | 무음 | — |

휴대폰 MIX·SFX와 좌우 비교본은 각각 25,000,000바이트 아래다. 다섯 전달물 전체를 끝까지 디코딩했고, 전편 4,185프레임의 시간 순서를 확인했다. 상영본의 그림은 c7과 대조했고 휴대폰판과 상영판의 같은 버전 AAC 패킷 해시가 일치했다. V00 인계 앞 PCM 3,200샘플을 B09 끝부분과 대조했다. [인코딩·해시](../evidence/V-02/a4/exports.json) · [편별 음량·최고점](../evidence/V-02/a4/measurements.json) · [디코딩·패킷 검사](../evidence/V-02/a4/delivery-checks.json) · [B09 인계](../evidence/V-02/a4/B09-handoff.json)

### 실제 실행한 명령

아래에서 `C`는 `video/src/film/v5/candidates/V02C`, `A`는 같은 위치의 `V02A`를 뜻한다. `SOUND_PY`는 기존 Sound-Skills 가상환경의 Python이다.

- `node video/node_modules/typescript/bin/tsc -p video/tsconfig.json --noEmit` 종료 0.
- `python -X utf8 C/season-panes.py`로 사계절 그림 네 장을 만들었다. `node C/render-feedback.mjs --master` 실행 중 C12 첫 종이의 이름 처리 오류를 수정했다. `--refine`과 명시적 컷 ID로 나머지 프레임을 완성했다. 창 원화 위의 기존 창 소품, C10 반사, C12 종이와 V20 두루마리 식의 읽힘을 최종 렌더에서 조정했다.
- `node C/render-feedback.mjs --variants`와 `python -X utf8 C/question-variants.py`로 A·B·C를 확인했다. 첫 시험에서 세 변주가 같은 기본 구도를 불러온 문제를 발견해, B·C 각각에 150프레임짜리 전용 컴포지션을 등록했다.
- `python -X utf8 C/feedback-qa.py`가 완성 MP4와 프레임별 브라우저 기록을 대조했다. 내부에서 `node docs/evidence/V-01/kit/qa-film.mjs docs/planning/XETOPIA_STORY_V5.json <장면 ID> <c7 영상>`을 세 번 실행했다.
- `python -X utf8 A/warm-sources.py`, `SOUND_PY -X utf8 A/warm-instruments.py`, `SOUND_PY -X utf8 A/mix-action.py --warm`으로 새 원음과 여섯 스템을 만들었다. 기본 Python에는 soundfile이 없어 기존 가상환경에서 믹스를 실행했다.
- `node A/probe-compositions.mjs --warm`에서 a4 컴포지션 여섯 개와 V20의 SFX·MIX 유음 샘플을 확인했다. 두 샘플은 각각 28프레임이다.
- `python -X utf8 A/package.py --warm`, `python -X utf8 A/check-delivery.py --warm`, `python -X utf8 A/verify-warm.py --pictures`, `python -X utf8 C/feedback-integrity.py`로 전달물과 증거 사본을 확인했다.

## 원본 보존

Master의 승인 기준 커밋 `64e5c7741819e9d9ec4b34833e4a00aab20849ed`와 실제 master ref가 일치했다. 체크포인트 `cp21-r3`와 승인 범위·전달문·명세의 SHA-256 세 값을 확인했다. 기존 c6·a3, a4의 선행 미술 파일, 셀·음향 원본, V5와 package/lock을 포함한 527개 파일의 작업 전후 SHA-256가 일치했다. 두 V5 사본의 해시는 `2ab3d13e3f8ecaedc1db0a910369aba15da2114c0e9036d32c0ab0d1f28443fb`이다. [보존 검사](../evidence/V-02/c7/preservation.json)

## TODO(design)

A안 본편의 질문이 휴대폰에서 충분히 읽히는지, 저음 악센트가 실제 행사장 스피커에서 적절한지는 사용자·Master의 상영 검수 대상이다.

## 자체 추론과 명세 이탈

전달문에서 허용 경로를 6절로 지칭했으나 실제 파일은 6절이 검사이고 8절이 허용 경로다. 등록된 경로와 실제 8절을 적용했다. C11의 세 가지 구도와 본편 A 선택, 미해결 문제의 임계띠 조건 명시, 0.49…를 0.491…로 구체화한 것은 engineering이 이번 명세 안에서 정한 사항이다. Git은 샌드박스 계정의 소유권 검사로 `git rev-parse`가 거절되어 현재 ref를 읽었다. Master의 `check-V-02.json`은 WARN이고 승인 범위 C04·보호 경로 C06은 PASS였다. 로컬 `cp.mjs check V-02`는 출력 위치가 쓰기 범위 밖이어서 기록 전에 중단했고, 기존 검사 JSON의 생성 시각을 확인했다.

## 알려진 문제와 확인 범위

SFXMint 브라우저 계정 등급·남은 횟수는 확인할 수 없었다. 키를 사용한 공식 검색과 원본 WAV 한 개의 수신만 확인했다. 수학 검토는 화면의 식과 수치에 대해 수행했다. 실제 휴대폰·행사장 스피커 재생과 최종 예술 승인은 미검증이다.

## Commit 여부

Git add·commit·push 0회. 설치·결제·외부 업로드 0회. AutoDL 출력 폴더에는 접근하지 않았다.
