# V-07 / V-07-r1

## 완료 내용

| 시안 | 본편 | 사운드 | 검사 |
|---|---|---|---|
| [C04 r5](../../video/out/film-v5/candidates/V-07/c04-r5/C04_r5.mp4) | 1920×1200, 30fps, 252f, 8.4초 | −16.31 LUFS, −2.01 dBTP | [26항목 통과](../evidence/V-07/c04/verification.json) |
| [C08 r1](../../video/out/film-v5/candidates/V-07/c08-r1/C08_r1.mp4) | 1920×1200, 30fps, 204f, 6.8초 | −15.16 LUFS, −1.74 dBTP | [31항목 통과](../evidence/V-07/c08/verification.json) |

각 장면의 폴더에 본편, 960×600판, 1920×1200 무풍선판, 앞뒤 이음판, 익명 비교 영상 `blind/X.mp4`와 `blind/Y.mp4`가 있다. 모든 납품판은 H.264와 스테레오 48kHz AAC를 사용한다. 배정표는 각 blind 폴더의 `.key.json`에만 기록했다.

## C04 r5

공포 맵 출구를 통과한 뒤 재생되는 V20 안에서, C03의 파란 기호 벽 다음에 X가 오래된 증명을 꺼낸다. A에서 옛 편지를 펼치고, B에서 분필로 생략된 대목 세 곳을 짚는다. C에서 X가 잠깐 편지에서 눈을 들어 관객을 본다. D에서 풀이를 들려줄 사람이 필요하다고 말하며 물음표를 남긴다. 이음판에는 c9 C03의 끝 15f와 C05의 시작 15f가 들어 있다.

- **그림**. A·D의 배경은 뒤쪽 아치, 가운데 아케이드, 앞쪽 기둥의 세 겹이다. 오른쪽 높은 창 하나가 광원이다. 생성한 편지에서 얼룩 두 무리, 오른쪽 찢김 하나와 말린 끝의 그림자 면을 남겼다. B에서는 종이의 알파 마스크로 r4 손글씨와 물결선을 잘라 찢어진 가장자리에서 잉크도 끝나게 했다. 배경과 X의 색면을 확대해 장식 외곽선과 광택이 보이지 않는 것을 확인했다. 흰 풍선 둘레와 점선 표시는 r4 모양을 유지했다. [세부 확대](../evidence/V-07/c04/details.jpg) · [단계 비교](../evidence/V-07/c04/stages.jpg)
- **반응**. B의 마지막 f146에서 C의 첫 f147로 한 프레임에 전환한다. 앞쪽에 걸친 편지와 물음표 너머로 몸과 분필이 함께 기운다. f147–156에는 물음표를 보고 f157–170에는 관객 쪽에 시선을 둔다. 390px 디코드의 눈 주변에서 f156→157에 채널 변화가 20을 초과한 픽셀은 994개였다. [10fps 반응 스트립](../evidence/V-07/c04/reaction-strip.jpg)
- **시간·판독**. 숏 경계는 f0·78·147·171이다. 세 풍선의 완전 불투명 구간은 f23–77, f92–146, f185–251로 55·55·67f였다. 각각 1.83·1.83·2.23초이며 r4의 공백·문장부호 제외 기준 1.81·1.81·1.92초를 충족했다. 390px에서 글자 높이는 17·16·16px였다. 세 물음표, 종이의 손글씨, X의 네 팔 실루엣을 무풍선판과 크기표에서 확인했다. [풍선 측정](../evidence/V-07/c04/subs-timing.json) · [크기표](../evidence/V-07/c04/sizes.jpg)
- **소리**. r4 마스터를 그대로 재사용했다. 성문을 통과하는 전후 효과음이나 대사를 추가하지 않았다. 마스터·음악·효과음 SHA-256을 기존 sidecar와 대조했다. 이음판은 9.4초, −16.25 LUFS, −1.98 dBTP였다.
- **원화**. 내장 image_gen 3장. 홀·편지 기준 원화, 같은 홀의 배경 분리판, 반응 기준 원화다. 같은 요청의 재생성은 0회였다. 숏 B의 손글씨와 마킹 동작, A·D의 X와 풍선은 r4를 이어받았다. [생성 프롬프트](../../video/public/art/film-v5/V07D/c04/prompts.json) · [원화·파생 자산 해시](../../video/public/art/film-v5/V07D/c04/provenance.json)
- **비교 자료**. [숏별 첫·중간·끝](../evidence/V-07/c04/shots.jpg) · [c9 / r4 / r5](../evidence/V-07/c04/compare.jpg) · [참고 문법](../evidence/V-07/c04/ref-vs-ours.jpg) · [X 모델](../evidence/V-07/c04/x-model-check.jpg)

**C04에서 읽은 스킬 파일**

- `.agents/skills/xetopia-film-style/SKILL.md`
- `.agents/skills/xetopia-film-style/references/game-link.md`
- `.agents/skills/xetopia-film-style/references/shot-card.md`
- `.agents/skills/xetopia-film-style/references/style-rules.md`
- `.agents/skills/xetopia-film-style/references/delivery-rules.md`
- `.agents/skills/xetopia-film-style/references/frames-index.md`
- `.agents/skills/xetopia-film-style/references/image-gen.md`
- `.agents/skills/xetopia-film-style/references/spec-checklist.md`
- `.agents/skills/xetopia-film-style/references/review.md`
- `.agents/skills/xetopia-film-style/references/approvals.md`

**C04에서 직접 연 참고 이미지**

- `.agents/skills/xetopia-film-style/references/frames/K02-v08-0431.6-dominant-hue.jpg`
- `.agents/skills/xetopia-film-style/references/frames/K04-v11-0140-size-contrast.jpg`
- `.agents/skills/xetopia-film-style/references/frames/K08-v02-0256-letter-insert.jpg`
- `.agents/skills/xetopia-film-style/references/frames/K11-v05-0200.5-same-gauge-state.jpg`
- `.agents/skills/xetopia-film-style/references/frames/K18-v16-0250-freeze-then-fall-strip.jpg`
- `.agents/skills/xetopia-film-style/references/frames/K06-v09-0130-one-speaker-one-line.jpg`
- `.agents/skills/xetopia-film-style/references/frames/K01-v02-0229.5-shadow-planes.jpg`
- `.agents/skills/xetopia-film-style/references/frames/K05-v07-1050-bubbles-by-speaker.jpg`
- `.agents/skills/xetopia-film-style/references/frames/K09-v03-0138-wavy-document.jpg`
- `.agents/skills/xetopia-film-style/references/frames/K10-v10-0024-pencil-in-frame.jpg`
- `.agents/skills/xetopia-film-style/references/frames/K13-v02-0217.5-bubble-fade-strip.jpg`
- `.agents/skills/xetopia-film-style/references/frames/K14-v09-0944-redrawn-run-strip.jpg`

프로젝트 기준 이미지로 `docs/evidence/V-06/game-link.jpg`, `docs/evidence/V-06/r4/shots.jpg`, `video/public/art/film-v5/V02D/cel/model-sheet.png`, `video/public/art/film-v5/V06D/r4/{key-actor-scroll,key-letter,actor}.png`를 열었다.

## C08 r1

C07의 고함을 들은 X가 A에서 몸을 펴고, B에서 모은 빛이 두 개임을 드러낸다. C는 전투가 시작될 때의 좌우와 바닥을 보여 준다. 모델과 게임 캡처에서 공포 맵 출구 조건, 보스 진입, 첫 충격파 예고, 처음에 꺼진 보호막을 확인했다. 영상 종료나 빛의 점등은 공격·명중·승리 판정에 쓰이지 않는다.

| 부록 §10 | 관찰·실측 |
|---|---|
| 1. 형식·경계 | 204f, 1920×1200, 30fps. f81에 근접, f168에 전장으로 컷. 처음과 끝을 포함한 [숏 시트](../evidence/V-07/c08/shots.jpg). |
| 2. 풍선 | 지정 문구를 그대로 두 풍선으로 나눴다. f22–80 59f와 f106–167 62f. 각각 1.97·2.07초로 58f 기준 충족. [측정표](../evidence/V-07/c08/subs-timing.json). |
| 3. 끝 정지 | f180–203을 원해상도 RGB로 디코딩한 해시가 24개 모두 동일했다. 끝 숏에 풍선·글자가 없고 마지막 24f는 무풍선판과 390px 픽셀까지 같다. |
| 4. 끝 프레임과 보스 | 1920 좌표로 환산한 두 점의 중심 오차 0.545·0.421px. 디코딩 본편 바닥 경계 y965, 캡처 바닥선 자동 검출 y645(1280판), 차이 2.5px. 무손실 렌더와 게임 캡처의 빛 중심 RGB는 모두 (255,225,139). 납품 MP4 첫 점 중심은 (254,222,135)였다. [같은 크기 비교](../evidence/V-07/c08/endframe-vs-boss.jpg) · [무손실 렌더](../evidence/V-07/c08/end-render-960.png). |
| 5. 디졸브 | C07 마지막 15f와 C08, 게임층 15f를 연결했다. 280ms 불투명도 변화를 30fps에 샘플링했다. 세 비교 프레임에서 게임 HUD 위에 남는 영상 풍선이 없다. [이음판](../../video/out/film-v5/candidates/V-07/c08-r1/C08_r1_handles.mp4) · [세 순간](../evidence/V-07/c08/dissolve-sim.jpg). |
| 6. 휴대폰 | 풍선 글자 높이 각 16px. 390px에서 X의 실루엣과 머리 위 두 점 사이의 간격이 보인다. [크기표](../evidence/V-07/c08/sizes.jpg) · [세부](../evidence/V-07/c08/details.jpg). |
| 7–8. 그림·표시 | 인물과 벽은 무광 색면이며 빛에만 후광이 있다. 확대 프레임에서 장식 테, 하이라이트, 사람·손·영문·숫자·퍼즐 표시를 발견하지 않았다. f6에 한 번에 자세를 바꾼다. f90–95와 f120–125에 원이 하나씩 켜지고 C에서 두 점으로 남는다. |
| 9. 모델 | 기준 원화 전에 파수꾼 정면·옆면 모델 시험을 만들었다. 후드 구멍, 두 개의 좁은 눈, 갈라진 옷자락이 남는다. 눈은 어두운 황토색이다. [모델 시험](../evidence/V-07/c08/guardian-model.jpg) · [모델 대조](../evidence/V-07/c08/x-model-check.jpg). |
| 10–11. 문법·자산 | A는 자세 두 장, B는 분필 근접과 합성한 두 점, C는 배경판과 두 캐릭터의 분리 자산이다. 색면 등록 후 생성 원화에 있던 미세 명도 변화는 줄었고, C의 X가 작아져 눈 디테일은 축소됐다. [참고 대조](../evidence/V-07/c08/ref-vs-ours.jpg) · [단계 비교](../evidence/V-07/c08/stages.jpg). |
| 12. 좌우 축 | c9 C07 마지막에는 X가 왼쪽 가장자리, 파수꾼이 그 오른쪽에 있다. 새 C08도 그 순서이며 파수꾼은 오른쪽 화면 밖까지 확대된다. [축 대조](../evidence/V-07/c08/axis-c07-c08.jpg). |
| 13. 파수꾼 x | 본문에 따라 모델 중심 803을 사용했다. 영상 x1541.760, 전투 층 고리 좌우 끝에서 구한 중심 x1541.771. 원본 전환 캡처도 비교표에 함께 실었다. |
| 14. 소리 | 기존 CC0 종, 종이 넘김, 탭을 재편집했다. f6 탭, f90·120 점등음이며 뒤의 음을 높였다. C에서는 남은 저음만 들도록 믹스했다. 원본·sidecar 해시 확인. 본편 −15.16 LUFS / −1.74 dBTP. 이음판 −15.98 LUFS / −3.42 dBTP. 음성 트랙 0. [출처·큐](../../video/public/audio/film-sfx-20261206/C08-r1.wav.source.json). |
| 15. 참고 경로 | 아래 파일을 직접 열었다. |

C08 내장 image_gen 출력은 모델 시험 1장, A·B·C 기준 원화 3장, A 첫 자세용 동작판 1장이다. 같은 요청의 재생성은 0회였다. [생성 프롬프트](../../video/public/art/film-v5/V07D/c08/prompts.json) · [자산 해시](../../video/public/art/film-v5/V07D/c08/provenance.json) · [c9와 r1](../evidence/V-07/c08/compare.jpg)

**C08에서 읽은 스킬 파일**

- `.agents/skills/xetopia-film-style/SKILL.md`
- `.agents/skills/xetopia-film-style/references/game-link.md`
- `.agents/skills/xetopia-film-style/references/shot-card.md`
- `.agents/skills/xetopia-film-style/references/style-rules.md`
- `.agents/skills/xetopia-film-style/references/delivery-rules.md`
- `.agents/skills/xetopia-film-style/references/frames-index.md`
- `.agents/skills/xetopia-film-style/references/image-gen.md`
- `.agents/skills/xetopia-film-style/references/spec-checklist.md`
- `.agents/skills/xetopia-film-style/references/review.md`
- `.agents/skills/xetopia-film-style/references/approvals.md`

**C08에서 직접 연 참고 이미지**

- `.agents/skills/xetopia-film-style/references/frames/K01-v02-0229.5-shadow-planes.jpg`
- `.agents/skills/xetopia-film-style/references/frames/K02-v08-0431.6-dominant-hue.jpg`
- `.agents/skills/xetopia-film-style/references/frames/K03-v10-0116-meaning-colour.jpg`
- `.agents/skills/xetopia-film-style/references/frames/K04-v11-0140-size-contrast.jpg`
- `.agents/skills/xetopia-film-style/references/frames/K13-v02-0217.5-bubble-fade-strip.jpg`
- `.agents/skills/xetopia-film-style/references/frames/K15-v13-0428-symbol-reform-strip.jpg`
- `.agents/skills/xetopia-film-style/references/frames/K05-v07-1050-bubbles-by-speaker.jpg`
- `.agents/skills/xetopia-film-style/references/frames/K06-v09-0130-one-speaker-one-line.jpg`
- `.agents/skills/xetopia-film-style/references/frames/K14-v09-0944-redrawn-run-strip.jpg`
- `.agents/skills/xetopia-film-style/references/frames/K18-v16-0250-freeze-then-fall-strip.jpg`

프로젝트 기준 이미지로 `video/public/art/film-v5/V02D/model-sheet.png`, `video/public/art/film-v5/V02D/cel/{model-sheet,guardian-0}.png`, `docs/evidence/V-06/game-link.jpg`, `docs/evidence/V-06/game/{c-last,d-boss-zero,d-boss-zero-isolated}.png`, `docs/evidence/V-06/r4/shots.jpg`를 열었다.

## 변경 파일과 실행 근거

- 소스는 `video/src/film/v5/candidates/V07C/`의 `C04.tsx`, `C08.tsx`, `entry.tsx`, `render.mjs`, `prepare.py`, `sound.py`, `evidence.py`, `verify.py`이다. 시안 전용 엔트리를 사용했다.
- 그림은 `video/public/art/film-v5/V07D/{c04,c08}/`, 새 믹스와 source sidecar는 `video/public/audio/film-sfx-20261206/`, 영상은 `video/out/film-v5/candidates/V-07/{c04-r5,c08-r1}/`, 검사 증거는 `docs/evidence/V-07/{c04,c08}/`에 있다.
- 두 본편의 SHA-256은 C04 `db55358c53ca7be38c5c6f1c2f63b35f685d173a0c26e7833fd1d89bd3f11b7f`, C08 `deb7998474b0f0e6dfc47df03dc8f155d3e2af5c2fd901acb2c9f58cafe3126f`이다. 각 장면의 verification.json에 파생판별 해시와 규격도 있다.
- 저장소 루트에서 `python -B video/src/film/v5/candidates/V07C/prepare.py`, `python -B video/src/film/v5/candidates/V07C/sound.py`, `node video/src/film/v5/candidates/V07C/render.mjs preview`, `node video/src/film/v5/candidates/V07C/render.mjs`를 실행했다. 설치된 Remotion 4.0.542의 renderMedia와 Chrome을 사용했다. 무손실 정지 검사용 CRF 0은 이 렌더러의 H.264 검사에서 거절돼, 고정 QP의 독립 프레임 인코딩으로 C08을 렌더했다. `render.mjs --repair-c08-handles`는 C08 이음판의 게인을 −1.65dB 보정했다.
- 증거와 검사는 같은 소스 폴더의 `evidence.py c04`, `evidence.py c08`, `verify.py c04`, `verify.py c08`를 각각 `python -B`로 실행했다. 블라인드용 c9 C08은 4초를 6.8초로 늘리고 음높이를 유지했다. 영상·오디오를 따로 인코딩한 뒤 합쳐 화면과 소리의 길이를 맞췄다. C04는 양쪽이 원래 8.4초다.
- `video/node_modules/.bin/tsc.cmd --ignoreConfig --noEmit --skipLibCheck --strict --target ES2022 --lib ES2022,DOM --module ESNext --moduleResolution Bundler --jsx react-jsx --esModuleInterop video/src/film/v5/candidates/V07C/entry.tsx` 종료 코드 0.

## 원본 보존

실행 직전 Master의 `node tools/control/cp.mjs check V-07` 결과는 전체 WARN, C04 승인 범위·C05 실행 상태·C06 경로 검사 PASS, 선행 차단 실행 0건이었다. 샌드박스 계정의 Git은 소유권 검사로 거절됐다. Master 검사 파일을 덮어쓰는 샌드박스 중복 검사는 중단했다. HEAD ref의 실제 값 `deed7fe0d78f8a689159e8da4a6774cc8f7a99c5`, 체크포인트 `cp22-r2`, 본문 명세 SHA-256 `9e32cca86d456c700fdafc9f88e8f59d1ee1d65f871bc5a67f6c03b7f5545cd4`, dispatch 문구 해시를 대조했다.

V-06 원화·코드·납품 영상·증거, V5 JSON, 체크포인트 명세, c9 입력, video package·lock·Root.tsx를 포함한 163개 파일의 전후 SHA-256이 일치했다. 검사 범위는 [전체 경로·해시](../evidence/V-07/protected-inputs.json)에 있다. 게임 파일 수정, 외부 다운로드, 설치, TTS·음성, 인증·게시 작업은 없었다. 렌더러는 로컬 브라우저와 로컬 렌더 서버를 사용했다.

## 자체 추론·명세 차이·검수 한계

- 부록의 보호막·위치·시간 미정 문구보다 본문의 Master 결정을 적용했다. A에 조각 고리를 두고 C에는 조각을 뺀 옅은 고리만 그렸다. C08 최초 시청 길이는 c9보다 2.8초 길다. 실제 플레이어는 `ended`로 복귀하며, 단독 시안 최장 끝 정지는 0.8초다.
- 지정한 `d-boss-zero.png`를 직접 열면 공포 맵과 이전 영상 자막이 복귀 효과에 겹쳐 있다. 이 파일은 비교표에 원본으로 남겼다. 위치 측정과 디졸브의 도착 화면에는 동일 게임 시각에 복귀 효과만 숨겨 찍은 `d-boss-zero-isolated.png`를 사용했다. 1.5초 캡처 위치를 사용하지 않았다.
- 컷 길이는 실제 V5/c9에서 C04 180f, C08 120f였다. 두 컷을 모두 가정상 교체하면 전체 1035 + 72 + 84 = 1191f, 39.7초다. 부록의 합산 예시와 차이가 있으며 이번 납품은 단독 시안과 짧은 이음판이다.
- 그림의 외곽선·광택·표식 관찰은 디코딩 프레임과 확대 시트 기준이다. 음량·피크와 무음성 소스 구성은 검사했다. **TODO(design)**은 Master의 독립 블라인드 의미 판독·청취·미술 검수다. 사용자 취향 승인, 게임 통합 후 실기기 전환은 미검증이다.
- Remotion 세션 번들은 정리됐다. 남은 `video/out/film-v5/candidates/V-07/_work/`의 삭제는 자동 실행 정책이 거절했다. 지정 파일만 개별 삭제하는 명령도 거절되어 프리뷰·블라인드 중간 파일 11개, **1,135,573바이트**가 남았다.

**Commit 여부**. stage·commit·push 모두 수행하지 않았다.

