# V-07 / V-07-r3

## 완료 내용

| 시안 | 본편 | 이전 판과 같은 진행률 비교 | 동작 증거 |
|---|---|---|---|
| C04 r7 | [252프레임 · 8.400초](../../video/out/film-v5/candidates/V-07/c04-r7/C04_r7.mp4) | [r6와 r7](../evidence/V-07/c04-r7/compare.jpg) | [분필을 꺼내는 두 셀과 세 번의 필기](../evidence/V-07/c04-r7/who-marks.jpg) |
| C08 r3 | [231프레임 · 7.700초](../../video/out/film-v5/candidates/V-07/c08-r3/C08_r3.mp4) | [r2와 r3](../evidence/V-07/c08-r3/compare.jpg) | [첫 점등 전부터 두 번째 정착 뒤까지 연속 10fps](../evidence/V-07/c08-r3/lights-strip.jpg) |

**C04.** 숏 A의 f67까지 분필이 X의 머리 홈에 있다. f68–72에 왼쪽 윗팔이 홈을 덮고, f73–77에 분필이 종이 쪽을 향한다. 원본 X의 윗팔 하나만 변형한 두 셀을 사용했다. 숏 B에서 팔과 분필은 왼쪽 아래에서 들어와 원래의 점선과 물음표 획을 따른다. 풍선 ②의 꼬리는 세 줄 각각의 팔 위치를 향한다. 숏은 f0·78·147·171에서 시작한다. f147의 몸 기울기와 f157의 시선 이동을 유지했다. [숏별 첫·중간·끝](../evidence/V-07/c04-r7/shots.jpg) · [반응 숏 10fps](../evidence/V-07/c04-r7/reaction-strip.jpg)

**C08.** 숏 A(f0–87)의 기립은 f13, 반동은 f14–15다. 숏 B(f88–174)에서 두 빛은 f97과 f127에 분필 끝에서 차례로 나온다. 각각 9프레임 동안 짧은 호를 따라 오른다. 가루 꼬리를 그리는 구간은 f97–105와 f127–135이며, f106과 f136부터는 해당 꼬리가 사라진다. 둥근 중심에 작은 네 갈래 반짝임을 더했다. 팔 끝과 분필에는 불이 켜질 때 경계가 선명한 따뜻한 면이 생긴다. 풍선 ②의 꼬리는 왼쪽 아래 팔을 향한다. [팔과 점등](../evidence/V-07/c08-r3/who-marks.jpg) · [일어서기 열 프레임](../evidence/V-07/c08-r3/rise.jpg)

## 변경 파일

- 합성·렌더·검사 소스는 `video/src/film/v5/candidates/V07C/`의 `C04.tsx`, `C08.tsx`, `entry.tsx`, `render.mjs`, `verify.py`, `fix1/{Grip.tsx,common-ending.mjs,sheets.py,checks.py}`, `fix2/{ChalkLights.tsx,assets.py,checks.py}`다. 시안용 엔트리에 새 composition을 등록했다.
- `video/public/art/film-v5/V07D/fix2/`에 `reach.png`, `draw.png`, `prompts.json`, `provenance.json`을 만들었다. 기존 원화와 분필을 재사용했다. image_gen 신규 생성·재생성은 각각 0회다. [자산 출처와 해시](../../video/public/art/film-v5/V07D/fix2/provenance.json)
- `video/public/audio/film-sfx-20261206/`의 새 파일은 `C08-r3.wav`와 `C08-r3.wav.source.json`이다. C04는 기존 무음성 마스터, C08은 r2의 기립 탭과 점등음, 남은 저음을 그대로 사용했다. [C08 음원 기록](../../video/public/audio/film-sfx-20261206/C08-r3.wav.source.json)
- 영상은 `video/out/film-v5/candidates/V-07/{c04-r7,c08-r3}/`, 증거는 `docs/evidence/V-07/{c04-r7,c08-r3}/`에 있다. 장면마다 본편, 960판, 무풍선판, 앞뒤 각 15프레임의 이음판, 스테레오 소리가 있는 무작위 X·Y 두 편을 만들었다. 배정표는 각 `blind/.key.json`에 있다. [C04 블라인드](../../video/out/film-v5/candidates/V-07/c04-r7/blind/) · [C08 블라인드](../../video/out/film-v5/candidates/V-07/c08-r3/blind/)

## 직접 열어 본 참고 이미지

아래 파일을 `view_image`로 열었다. 참고 프레임의 공통 폴더는 `.agents/skills/xetopia-film-style/references/frames/`다.

| 사용 장면 | 공통 폴더 아래의 파일 |
|---|---|
| C04·C08 | `K01-v02-0229.5-shadow-planes.jpg`, `K02-v08-0431.6-dominant-hue.jpg`, `K04-v11-0140-size-contrast.jpg`, `K05-v07-1050-bubbles-by-speaker.jpg`, `K06-v09-0130-one-speaker-one-line.jpg`, `K13-v02-0217.5-bubble-fade-strip.jpg`, `K14-v09-0944-redrawn-run-strip.jpg`, `K18-v16-0250-freeze-then-fall-strip.jpg` |
| C04 | `K08-v02-0256-letter-insert.jpg`, `K09-v03-0138-wavy-document.jpg`, `K10-v10-0024-pencil-in-frame.jpg`, `K11-v05-0200.5-same-gauge-state.jpg` |
| C08 | `K03-v10-0116-meaning-colour.jpg`, `K15-v13-0428-symbol-reform-strip.jpg` |

프로젝트 이미지로 `docs/evidence/V-07-blind-review-2/{c04-r6_Y_t2.2,c04-r6_Y_t3.8,c08-r2_Y_t4.6}.jpg`, `docs/evidence/V-07/c08-r2/{rise,endframe-vs-boss}.jpg`, `video/public/art/film-v5/V06D/r4/{actor,chalk}.png`, `video/public/art/film-v5/V07D/fix1/arm.png`를 열었다. 두 장면에 사용한 스킬은 `.agents/skills/xetopia-film-style/SKILL.md`와 그 아래 `references/{game-link,shot-card,style-rules,delivery-rules,frames-index,image-gen,spec-checklist,review}.md`다.

## 테스트와 한계

| 최종 디코드 검사 | 본편 규격 | 본편 음량 / true peak | 본편 SHA-256 |
|---|---|---|---|
| [C04 45/45 통과](../evidence/V-07/c04-r7/verification.json) | 1920×1200, 30fps | −16.31 LUFS / −2.01 dBTP | `23a106a5653bfdb6f763744ad8f7d258ae1971e550ba3d0f2a9c1b6e1fc8b9ac` |
| [C08 60/60 통과](../evidence/V-07/c08-r3/verification.json) | 1920×1200, 30fps | −14.81 LUFS / −1.62 dBTP | `19cca09b3f1cf5ce126b9f03e6ffab9fae881e1a201bed231c66dddbe19331f8` |

- **C04 판독.** 풍선의 완전 불투명 구간은 f23–77, f92–146, f185–251로 각각 55·55·67프레임이다. 390px 폭에서 글자 높이는 17·16·16px다. f94·115·135에서 풍선 꼬리의 연장선이 팔 영역을 지난다. f146에는 세 구절과 물음표 셋이 모두 보인다. f147·157에서 윗팔 둘과 세로 눈 둘을 확인했다. 기존 세 겹의 홀, 높은 창 한 곳, 편지의 얼룩과 말린 면을 확대해 확인했다. [판독 크기](../evidence/V-07/c04-r7/sizes.jpg) · [풍선 측정](../evidence/V-07/c04-r7/subs-timing.json) · [배경·편지](../evidence/V-07/c04-r7/details.jpg)
- **C08 근접.** 960판 좌표에서 분필 끝은 (408, 414)다. f97의 빛 중심은 (408.03, 413.92), f127은 (408.17, 414.33)이다. 정착한 두 빛의 중심 간 거리를 1920px 폭으로 환산하면 **r2 202.859px, r3 428.693px**다. r3의 두 중심에는 약 154px의 높이 차가 있다. 정착한 중심색을 r2와 대조했다. 풍선 ①·②의 완전 불투명 구간은 f29–87, f113–174로 59·62프레임이며 390px 폭에서 두 문구의 글자 높이는 모두 16px다. [판독 크기](../evidence/V-07/c08-r3/sizes.jpg) · [풍선 측정](../evidence/V-07/c08-r3/subs-timing.json)
- **C08 끝 와이드.** f175–230은 **56프레임(1.867초)**이다. f175–185에 빛 크기와 화면 색이 정착하고 **f186–230의 45프레임(1.500초)**은 1920×1200 RGB 해시가 모두 같다. 숏 C 전체에서 본편과 무풍선판의 390px 화면 차이도 0이었다. 파수꾼의 망토색은 0.0초 전투층 888픽셀 표본의 평균을 반올림한 RGB(105, 67, 145)이며, 압축 본편 안쪽은 RGB(103, 66, 141)다. [숏 시트](../evidence/V-07/c08-r3/shots.jpg) · [모델 대조](../evidence/V-07/c08-r3/x-model-check.jpg)
- **보스 진입.** 0.0초 전투층 캡처와 본편의 두 점 중심 오차는 1920 기준 **0.545px·0.421px**, 바닥선 오차는 **2.5px**였다. 무손실 렌더와 게임 캡처의 중심색은 모두 `#ffe18b`다. 파수꾼 고리 중심은 모델 x1541.760, 캡처 x1541.771이다. C07 끝과 C08 시작의 좌우 축을 대조했고, 끝 화면과 보스 HUD 사이의 280ms 디졸브를 이음판에서 확인했다. [끝 화면과 보스](../evidence/V-07/c08-r3/endframe-vs-boss.jpg) · [좌우 축](../evidence/V-07/c08-r3/axis-c07-c08.jpg) · [디졸브](../evidence/V-07/c08-r3/dissolve-sim.jpg)
- **소리·블라인드.** MP4 12개에 48kHz 스테레오 AAC가 있다. 이음판의 true peak는 C04 −1.98, C08 −3.28 dBTP다. 블라인드는 C04 양쪽 −2.01, C08 양쪽 −1.62 dBTP다. C08 소스 세 개의 CC0 기록과 해시, 마스터의 음성 트랙 0개, f13·97·127의 큐를 확인했다. 두 장면 모두 익명 파일을 배정된 영상·음원과 대조했다. 소리 검증은 소스·파형·음량 측정 기준이다.

저장소 루트에서 다음 명령을 실행했다. 영상은 설치된 Remotion 4.0.542의 `renderMedia`와 로컬 Chrome 158.0.8127.108로 렌더했다. 프리뷰는 `renderStill`, 디코드와 음량 측정은 FFmpeg·ffprobe를 썼다.

```powershell
python -B video/src/film/v5/candidates/V07C/fix2/assets.py
node video/src/film/v5/candidates/V07C/render.mjs --fix2 preview
node video/src/film/v5/candidates/V07C/render.mjs --fix2
node video/src/film/v5/candidates/V07C/render.mjs --fix2 --refresh-c04
video/node_modules/.bin/tsc.cmd --ignoreConfig --noEmit --skipLibCheck --strict --target ES2022 --lib ES2022,DOM --module ESNext --moduleResolution Bundler --jsx react-jsx --esModuleInterop video/src/film/v5/candidates/V07C/entry.tsx
python -B video/src/film/v5/candidates/V07C/fix1/sheets.py --fix2
python -B video/src/film/v5/candidates/V07C/verify.py --fix2
```

엄격 TypeScript 검사와 최종 영상 검사의 종료 코드는 0이다. 첫 검사에서는 옅은 점등, 연한 종이 위 금색 꼬리, 익명판 검정 여백의 프레임 집계가 실패했다. 같은 납품본에서 분필의 반사광을 뺀 뒤 점등 중심을 재고, 무풍선판을 빼서 꼬리 끝을 분리하고, FFmpeg의 여백 디코드 타임스탬프를 0부터 맞춰 재검사했다. C08 비교 시트의 가운데 줄은 양쪽 빛이 모두 정착한 같은 진행률(r2 f142, r3 f156)에서 추출했다.

## 원본 보존

실행 직전 Master의 `node tools/control/cp.mjs check V-07` 기록은 전체 WARN, C04 승인·C05 실행·C06 경로 PASS였다. 명령이 허용 범위 밖의 기존 검사 파일을 갱신하므로 이 세션에서는 해당 결과를 읽고, 현재 HEAD ref, 체크포인트, 명세·dispatch·승인 범위 해시를 별도로 대조했다. 기준 HEAD는 `deed7fe0d78f8a689159e8da4a6774cc8f7a99c5`, 체크포인트는 `cp22-r2`, 승인 명세 본문 SHA-256은 `3bc9c53fa8afeb1a62c9b024f7888660bfc00bf8c3cde8782fbca896ad989694`다.

보호 입력 **315개**의 실행 전후 SHA-256이 일치했다. 이전 네 판의 영상·증거, V5 JSON, 체크포인트 명세, package·lock, Root.tsx와 Master 검사 기록을 포함한다. 외부 통신·설치·계정 인증·게시 작업은 수행하지 않았다. 렌더 세션 번들과 이번 임시 이미지를 정리했다. `_work`에 남은 것은 시작 시점의 11개 파일(1,135,573바이트)이다. [보호 경로와 해시](../evidence/V-07/c04-r7/protected-inputs.json)

## 자체 추론 · 명세 이탈 · 알려진 문제

- C08은 r2보다 **20프레임(0.667초)** 길다. r2 마스터의 원래 PCM 전체를 보존하고 자연 감쇠 뒤에 32,000샘플의 무음을 붙였다. 익명 비교에서는 r2의 원래 끝 정지 길이가 보이도록 재생이 끝난 뒤 검정·무음 20프레임을 붙여 두 파일의 길이를 맞췄다. 재생 시간 변화는 시안에만 적용했다. 게임의 영상 복귀는 `film-player.ts:144`의 `ended` 이벤트를 사용한다.
- C04의 왼쪽 아래 팔은 필기 도중 아래 행 일부를 잠시 가린다. f146에는 세 줄이 모두 드러난다. C04 반응 숏의 의미와 와이드의 작은 글씨는 2차 블라인드에서 남았던 항목이며 이번 수정 범위 밖이다.
- **명세 이탈.** 허용 경로 또는 수정 범위 이탈 없음. **TODO(design).** 두 빛을 처음 보는 관객이 어떻게 읽는지와 청취 품질은 Master의 독립 블라인드 검수로 남긴다. 실기기 게임 전환과 사용자 취향 판정은 미검증이다.
- **Commit 여부.** stage·commit·push 없음.
