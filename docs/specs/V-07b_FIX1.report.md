# V-07 / V-07-r2

## 완료 내용

첫 번째 집중 수정의 납품본이다. C04는 X가 편지에 직접 표시하는 동작을, C08은 X가 든 분필에서 두 빛이 생기는 동작을 보여 준다.

| 시안 | 본편 | 같은 진행률의 이전 판 대조 | 집중 수정 증거 |
|---|---|---|---|
| C04 r6 | [252f · 8.400초](../../video/out/film-v5/candidates/V-07/c04-r6/C04_r6.mp4) | [r5와 r6](../evidence/V-07/c04-r6/compare.jpg) | [분필과 팔](../evidence/V-07/c04-r6/who-marks.jpg) · [반응 숏](../evidence/V-07/c04-r6/reaction-strip.jpg) |
| C08 r2 | [211f · 7.033초](../../video/out/film-v5/candidates/V-07/c08-r2/C08_r2.mp4) | [r1과 r2](../evidence/V-07/c08-r2/compare.jpg) | [일어서기 10f](../evidence/V-07/c08-r2/rise.jpg) · [빛의 발생과 정착](../evidence/V-07/c08-r2/details.jpg) |

두 장면 모두 1920×1200·30fps 본편, 960×600판, 무풍선판, 전후 15f씩을 붙인 이음판을 만들었다. 블라인드용 X·Y는 별도 MP4이며 모두 960×600·30fps, 스테레오 48kHz AAC다. 배정표는 각 폴더의 `blind/.key.json`에 있다. [C04 블라인드](../../video/out/film-v5/candidates/V-07/c04-r6/blind/) · [C08 블라인드](../../video/out/film-v5/candidates/V-07/c08-r2/blind/)

| 최종 디코드 검사 | 본편 음량 / true peak | 블라인드 true peak | 본편 SHA-256 |
|---|---|---|---|
| [C04 40/40 통과](../evidence/V-07/c04-r6/verification.json) | −16.31 LUFS / −2.01 dBTP | 양쪽 −2.01 dBTP | `606512bdffad800719eafce4afd8d081143ae380c4d54489e4f48071c474f51a` |
| [C08 49/49 통과](../evidence/V-07/c08-r2/verification.json) | −15.09 LUFS / −1.62 dBTP | −1.73, −1.62 dBTP | `9ec0d1fbc74555f9aac5eb656488be297bd2c81b2ace9dafee9c0024c2abd850` |

TypeScript 엄격 검사 종료 코드는 0이다. 최종 MP4 12개를 검증 기록의 해시와 대조했다. 렌더 번들과 이번 프리뷰 임시 파일을 정리했고, `_work`에는 기존 11개 파일(1,135,573바이트)이 남았다.

### C04 r6

- **숏 B, f78–146**. 점선 네모와 물음표의 기존 획을 따라 흰 분필 끝이 움직인다. 오른쪽 아래에서 들어오는 머스터드 팔은 X 원화의 오른쪽 위 팔 끝을 돌려 썼다. 풍선 ②의 꼬리를 접점 방향으로 돌렸다. 가장자리 홈을 메우고 오른쪽 프레임 끝까지 종이 면을 연장했다. f90·115·135에서 각각 팔과 분필의 접점을 확인했다. [팔 끝 확대](../evidence/V-07/c04-r6/x-model-check.jpg)
- **숏 C, f147–170**. 종이 앞으로 걸친 물음표와 뒤로 기운 X를 함께 담았다. f147과 f157에서 윗팔 끝 둘과 세로 눈 둘이 각각 분리된다. f146→147에 몸과 분필이 기울고, f156→157에 시선이 관객 쪽으로 옮겨간다. [숏의 첫·중간·끝](../evidence/V-07/c04-r6/shots.jpg)
- **판독과 연속성**. 숏 경계 f0·78·147·171과 대사 셋을 유지했다. 풍선의 완전 불투명 구간은 f23–77, f92–146, f185–251로 각각 55·55·67f다. 390px 폭 글자 높이는 17·16·16px다. B 끝과 D에 물음표가 셋 남는다. 홀의 세 겹 실루엣, 높은 창 하나, 편지의 얼룩과 말린 면을 확인했다. 이음판에는 c9 C03 끝과 C05 시작을 썼다. [풍선 측정](../evidence/V-07/c04-r6/subs-timing.json) · [크기별 화면](../evidence/V-07/c04-r6/sizes.jpg) · [배경·종이 확대](../evidence/V-07/c04-r6/details.jpg)

### C08 r2

| 숏 | 프레임 | 디코딩 결과 |
|---|---|---|
| A | f0–87 | f0–12 움츠림, f13 한 프레임에 기립, f14–15 반동, f16 정착. 390px 폭에서 머스터드 몸의 높이는 순서대로 78→113→109→112→114px다. 풍선 ①은 f29–87에 59f 완전 불투명이다. |
| B | f88–174 | 빛 ①은 f97에서 태어나 f106에, ②는 f127에서 태어나 f136에 정착한다. 각각 9프레임 간격으로 0.300초다. 960판 좌표계에서 발생 중심은 (407.74, 413.50)과 (407.95, 413.55), 분필 끝은 (408, 414)다. 정착한 두 원의 중심·영역·중심색을 r1과 대조했다. 풍선 ②는 f113–174에 62f 완전 불투명이다. |
| C | f175–210 | 본편·무풍선판은 전체 36f가 같은 390px 디코드 화면이다. f187–210의 24f는 1920×1200 RGB 프레임 해시가 모두 같다. |

풍선 둘은 완전 불투명 58f 기준을 충족하며 390px에서 글자 높이 16px다. 인물과 분필은 무광 색면이고, 빛의 후광과 흰 분필 끝의 가루를 구분할 수 있다. c9 C07 마지막과 새 A에서 X가 왼쪽, 파수꾼이 오른쪽이다. [풍선 측정](../evidence/V-07/c08-r2/subs-timing.json) · [크기별 화면](../evidence/V-07/c08-r2/sizes.jpg) · [좌우 축](../evidence/V-07/c08-r2/axis-c07-c08.jpg)

**파수꾼 색.** 보스 0.0초 전투층 원본(1280×800)에서 얼굴·눈·장식·고리를 피한 망토 좌우 직사각형 (978,584)–(996,605), (1060,585)–(1077,615)을 측정했다. 오른쪽·아래 끝을 제외한 888픽셀 평균은 **RGB(105, 67, 145), `#694391`**이다. 이 색을 C의 몸 면에 쓰고 그림자 면 하나는 RGB(74, 47, 111)로 옮겼다. 알파 실루엣과 얼굴·눈 색은 r1과 같다. 압축 본편의 몸 안쪽 표본은 RGB(103, 66, 141)이다. [모델 대조](../evidence/V-07/c08-r2/x-model-check.jpg) · [측정 좌표와 자산 해시](../../video/public/art/film-v5/V07D/fix1/provenance.json)

**게임 연결.** 1920 좌표계로 재측정한 끝 프레임과 전투층의 두 빛 중심 오차는 0.545px·0.421px(기준 6px), 바닥선 오차는 2.5px(기준 10px)다. 파수꾼 고리 중심은 모델 x1541.760, 게임 캡처 x1541.771이다. 무손실 렌더와 게임 캡처의 점 중심은 모두 RGB(255, 225, 139)다. 이음판은 C07 끝 15f와 280ms 디졸브를 포함하며, HUD가 나타날 때 영상 풍선은 이미 사라져 있다. 게임 코드는 출구 확인 뒤 진행하고 영상 플레이어는 `ended` 이벤트로 끝난다. 시안의 첫 시청 대기는 r1보다 7f(0.233초) 늘었다. [끝 화면 대조](../evidence/V-07/c08-r2/endframe-vs-boss.jpg) · [디졸브 세 순간](../evidence/V-07/c08-r2/dissolve-sim.jpg)

## 변경 파일과 실행

- 합성과 렌더는 `video/src/film/v5/candidates/V07C/{C04.tsx,C08.tsx,entry.tsx,render.mjs,verify.py}`와 새 `fix1/{Grip.tsx,assets.py,sheets.py,checks.py,common-ending.mjs}`에 있다.
- 새 파생 그림은 `video/public/art/film-v5/V07D/fix1/{arm,guardian,page,scroll}.png`다. 기존 원화를 사용해 신규 생성·재생성 각각 0회다. [프롬프트 기록](../../video/public/art/film-v5/V07D/fix1/prompts.json) · [C04 원화·자산·합성](../evidence/V-07/c04-r6/stages.jpg) · [C08 원화·자산·합성](../evidence/V-07/c08-r2/stages.jpg)
- 새 소리는 `video/public/audio/film-sfx-20261206/C08-r2.wav`와 그 출처 sidecar다. r1의 음성 없는 마스터 앞에 11,200샘플을 더해 기립 탭과 두 점등음을 f13·97·127에 맞췄다. C04는 기존 마스터를 그대로 썼다. 소스와 CC0 기록을 대조했다. [C08 음원·큐](../../video/public/audio/film-sfx-20261206/C08-r2.wav.source.json)
- 납품 영상은 `video/out/film-v5/candidates/V-07/{c04-r6,c08-r2}/`, 검사 자료는 `docs/evidence/V-07/{c04-r6,c08-r2}/`에 있다.

저장소 루트에서 실행한 주요 명령이다. 설치된 Remotion 4.0.542의 `renderMedia`, 로컬 Chrome 158.0.8127.108, FFmpeg·ffprobe를 사용했다.

```powershell
node tools/control/cp.mjs check V-07
python -B video/src/film/v5/candidates/V07C/fix1/assets.py
node video/src/film/v5/candidates/V07C/render.mjs --fix1 preview
node video/src/film/v5/candidates/V07C/render.mjs --fix1
node video/src/film/v5/candidates/V07C/render.mjs --fix1 --refresh-c04
node video/src/film/v5/candidates/V07C/fix1/common-ending.mjs
python -B video/src/film/v5/candidates/V07C/fix1/sheets.py
python -B video/src/film/v5/candidates/V07C/fix1/sheets.py c08
python -B video/src/film/v5/candidates/V07C/fix1/sheets.py c04
python -B video/src/film/v5/candidates/V07C/verify.py --fix1
python -B video/src/film/v5/candidates/V07C/verify.py --fix1 c08
python -B video/src/film/v5/candidates/V07C/verify.py --fix1 c04
video/node_modules/.bin/tsc.cmd --ignoreConfig --noEmit --skipLibCheck --strict --target ES2022 --lib ES2022,DOM --module ESNext --moduleResolution Bundler --jsx react-jsx --esModuleInterop video/src/film/v5/candidates/V07C/entry.tsx
```

## 직접 연 참고 이미지와 읽은 스킬

아래 파일을 `view_image`로 열어 그림을 확인했다. 참고 프레임의 공통 경로는 `.agents/skills/xetopia-film-style/references/frames/`이다.

| 적용 장면 | 해당 경로 아래의 파일 |
|---|---|
| C04·C08 | `K01-v02-0229.5-shadow-planes.jpg`, `K02-v08-0431.6-dominant-hue.jpg`, `K04-v11-0140-size-contrast.jpg`, `K05-v07-1050-bubbles-by-speaker.jpg`, `K06-v09-0130-one-speaker-one-line.jpg`, `K13-v02-0217.5-bubble-fade-strip.jpg`, `K14-v09-0944-redrawn-run-strip.jpg`, `K18-v16-0250-freeze-then-fall-strip.jpg` |
| C04 | `K08-v02-0256-letter-insert.jpg`, `K09-v03-0138-wavy-document.jpg`, **`K10-v10-0024-pencil-in-frame.jpg`**, `K11-v05-0200.5-same-gauge-state.jpg` |
| C08 | **`K03-v10-0116-meaning-colour.jpg`**, **`K15-v13-0428-symbol-reform-strip.jpg`** |

프로젝트 참고 이미지도 직접 열었다.

- 공통 모델은 `video/public/art/film-v5/V02D/cel/model-sheet.png`, `video/public/art/film-v5/V06D/r4/actor.png`, `video/public/art/film-v5/V06D/r4/chalk.png`다.
- C04는 `docs/evidence/V-07/c04/shots.jpg`, `video/public/art/film-v5/V07D/c04/scroll.png`, `video/public/art/film-v5/V07D/c04/foreground.png`, `video/public/art/film-v5/V07D/c04/key-reaction.png`를 열었다.
- C08은 `docs/evidence/V-07/c08/shots.jpg`, `video/public/art/film-v5/V07D/c08/guardian.png`, `video/public/art/film-v5/V07D/c08/key-light.png`, `docs/evidence/V-06/game/d-boss-zero-isolated.png`를 열었다.

두 장면에 사용한 스킬은 `.agents/skills/xetopia-film-style/SKILL.md`다. 같은 폴더의 `references/{game-link,shot-card,style-rules,delivery-rules,frames-index,image-gen,spec-checklist,review,approvals}.md`를 확인했다. 장면별 참고 문법과 본편을 같은 줄에 놓았다. [C04 참고 대조](../evidence/V-07/c04-r6/ref-vs-ours.jpg) · [C08 참고 대조](../evidence/V-07/c08-r2/ref-vs-ours.jpg)

## 원본 보존 · 자체 추론 · 명세 이탈 · 알려진 문제

- 기존 보호 목록 163개에 r5·r1의 원화·납품·블라인드·증거·오디오를 더한 224개 파일의 전후 SHA-256이 일치했다. V5 JSON, cp22-r2 명세, 이전 영상, `video/package.json`, lock, `Root.tsx`가 포함된다. 게임 적용·계정 로그인·설치·외부 통신은 수행하지 않았다. [보호 파일별 해시](../evidence/V-07/c04-r6/protected-inputs.json)
- **기준과 경로 이탈.** 승인 명세 본문 해시는 `3ee9ec20072894023239f80eb51e5b8443b3e3faea550098cde8cca56ad5b9e2`이고 HEAD ref는 `deed7fe0d78f8a689159e8da4a6774cc8f7a99c5`이다. Master의 직전 검사에서 C04 승인·C05 실행·C06 경로가 PASS였다. 이 세션이 공통 규칙의 사전 검사 명령을 실행하면서 **허용 경로 밖인 `docs/control/out/check-V-07.json`이 자동 갱신**됐다. 새 결과는 FAIL이다. 샌드박스 계정의 Git 소유권 검사로 C04가 기준을 조회하지 못했고, C05는 현재 실행 `V-07-r2`의 프로세스를 조회하지 못했다. 승인된 명세 해시·HEAD ref·체크포인트를 읽기 전용으로 대조했고 별도 dispatch는 시작하지 않았다.
- **자체 추론.** f0–12를 양 끝 포함으로 해석해 f13에 일으켰다. C08 블라인드의 r1 쪽은 기존 동작과 소리를 원속도로 둔 채 마지막 정지와 무음만 7f 연장해 양쪽 길이를 맞췄다. 배정은 장면별 무작위다. 출력 전체를 소수로 비교하던 이전 마감 검사는 211/30초에서 실패해 트랙의 정수 타임스탬프와 압축 패킷 해시를 검사하도록 고쳤다.
- **검사 중 보정.** C04 블라인드의 AAC 재인코딩으로 피크가 올라가 원본 AAC 패킷을 보존하는 리먹스로 교체했다. C08 C 첫 구간의 두 인코딩 사이에 최대 RGB 6 차이가 검출돼, 두 판이 같은 렌더의 C 숏 36f를 공유하게 했다. 앞 175f의 무풍선 화면, 끝 36f의 본편 화면, 오디오 패킷이 각각 동일함을 검사했다.
- **TODO(design)·한계.** 독립 검수자의 무맥락 의미 판독·청취와 사용자 취향 판정은 남아 있다. 게임 연결은 실제 전투층 캡처와 이음판에서 확인했다. 실기기 플레이어 전환은 이번 시안의 검증 범위 밖이다.
- **Commit 여부.** stage·commit·push 없음.
