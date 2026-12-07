# V-03 · V-03-c5c

## 완료 내용

V-03i 1절의 V14_C02, V15_C02, V18_C01을 고쳤다. V14·V15·V18의 무음 그림본과 믹스본은 1920×1200, 30fps로 렌더했다. 합본도 같은 로컬 Chrome과 `@remotion/renderer`의 `renderMedia`로 만들었다.

| 납품본 | 해상도 | 프레임 | 길이 | 바이트 | LUFS-I | dBTP | AI 영역 밖 파랑·청록 |
|---|---|---:|---:|---:|---:|---:|---:|
| [묶음 2](../../video/out/film-v5/candidates/V-03/a5c/V-03-batch2_MIX-phone.mp4) | 960×600 | 3,105 | 103.5초 | 20,043,832 | -16.05 | -1.94 | 0 픽셀·프레임 |
| [22편 전체](../../video/out/film-v5/candidates/V-03/a5c/V-03-all22_MIX-phone.mp4) | 864×540 | 6,330 | 211초 | 21,926,215 | -16.01 | -1.81 | 0 픽셀·프레임 |

### 컷별 결과

- **V14_C02**. V10_C03의 책 표지·종이와 나무·막대·그림자 원화를 같은 소스에서 그렸다. 갈색 본문은 한 줄에 한 글자열로 유지해 위에서부터 늘이며 옅어지게 했다. 세로 확대 최댓값 1.58배, 블러 0px, 조각화 0프레임, 이전 본문과 새 그림이 각각 20% 이상 겹친 시간 0프레임이다. 기존 글씨가 20% 이상인 마지막 프레임은 +88, 첫 도형 획은 +95, 새 글씨가 20%에 도달한 프레임은 +115였다. 물방울이 떨어진 자리에서 삼각형과 화살표를 획으로 그렸다. 틈은 +116에 0px가 되고 금빛 이음선이 남는다. 세 조명은 c5b와 같은 +32에 켜진다. 책과 X의 최소 가로 간격은 8.78px다. [+55·+75·+95 포함 비교](../evidence/V-03/c5c/V14_C02-c5b-c5c.jpg)
- **V15_C02**. 기존 월계수 시상대와 계단 윤곽을 유지하고, 창 쪽 상단·옆면·움푹한 단차를 성당의 보랏빛 회색으로 칠했다. V18 받침과 같은 팔레트와 단계를 나눈 창빛을 썼다. [세 시점 비교](../evidence/V-03/c5c/V15_C02-c5b-c5c.jpg)
- **V18_C01**. X가 성당 바닥 무늬와 접지 그림자 위를 걸어 네모 돌 단 앞에서 몸을 기울인다. 실루엣 키는 186px다. c5b V15와 V16의 전체 프레임 실루엣 중앙값에 대한 비율은 각각 1.0449, 0.9894다. 120프레임에서 접지 오차 최댓값 0.5px, X 가림과 구슬 겹침은 각각 0픽셀이다. 구슬 각각의 지름은 X 키의 27.96%다. +18·+38·+58·+78·+98에서 다섯 구슬 모두 같은 반사광 정점을 보였다. [다섯 박자 비교](../evidence/V-03/c5c/V18_C01-c5b-c5c.jpg)

반복 물건을 같은 프레임 시트에서 비교했다. [교과서](../evidence/V-03/c5c/recurring-textbook.jpg) · [돌 단](../evidence/V-03/c5c/recurring-stone.jpg) · [V04·V15·V21 시상대](../evidence/V-03/c5c/recurring-podium.jpg)

| 컷 | 대표 대상 | 측정 프레임 | 화면 점유율 | X 겹침 | 잘림 | 긴 변 / X 키 | 실측 글자 높이 | 핵심 자세 | 끝 자세 유지 |
|---|---|---:|---:|---:|---|---:|---|---:|---:|
| V14_C02 | 결정 조명 셋 | +130 | 2.34% | 0.0% | 없음 | 2.531 | 24–28px | 79f | 73f |
| V15_C02 | 1인용 돌 시상대 | +112 | 3.27% | 0.0% | 없음 | 1.040 | 24–27px | 136f | 111f |
| V18_C01 | 중성 구슬 다섯 | +88 | 2.13% | 0.0% | 없음 | 3.351 | 해당 없음 | 8f | 21f |

화면 점유율과 글자 높이는 대표 프레임의 격리 마스크로 측정했다. V18의 대표 프레임은 보행 중인 +88이며 핵심 자세 측정은 +78–+85다. 전 프레임의 접지·깊이 검사와 컷별 이동 거리, 마지막 자세, 글씨 측정은 원자료에 담았다. [컷별 측정](../evidence/V-03/c5c/shot-measurements.json) · [수정 항목](../evidence/V-03/c5c/fix-specific-measurements.json) · [120프레임 접지](../evidence/V-03/c5c/V18-ground-frames.json)

### 소리

| 편 | 게임 곡 | 낮은 사건 / 전체 | 낮은 소리 비율 | 최종 AAC LUFS-I | dBTP | 최대 어택 오차 |
|---|---|---:|---:|---:|---:|---:|
| V14 | B02 | 15/24 | 62.5% | -15.82 | -3.76 | 0f |
| V15 | B02 → B04 | 12/13 | 92.3% | -16.03 | -3.06 | 0f |
| V18 | B04 | 13/15 | 86.7% | -16.02 | -4.09 | 0f |

중심 주파수 1.5kHz 미만을 낮은 소리로 집계했다. 사건의 편집 프레임과 원음의 PCM 어택을 대조했다. V14의 C01·C03은 a5b 원본과 PCM 샘플이 일치하고 V15는 a5b와 최종 AAC 페이로드 해시가 일치한다. 게임 곡은 `game/audio/events.mjs`의 M03·B02와 M04·B04 등록을 확인했다. SFXMint 키는 .env에서 읽기만 했고 계정 조회는 HTTP 401이었다. 기존 CC0 파일과 출처를 해시로 확인했고 목소리 트랙·다운로드·구매는 0건이다. [사건 표](../evidence/V-03/a5c/sound-events.md) · [출처](../evidence/V-03/a5c/credits.md) · [기존 음원 보존](../evidence/V-03/a5c/audio-continuity.json)

### 퍼즐 보호

| 편 | 처리 | 근거 파일 |
|---|---|---|
| V15 | 그리지 않음 | game/minigames/toys.mjs |
| V18 | 같은 중성 그림 | game/minigames/toys.mjs |

## 변경 파일

V03C에 해빙·돌 재질·보행·렌더·검사 소스를, V03A에 믹스·음향·납품 검사를 두었다. 기존 V03C/V03A 파일 여섯 개에서 책 원화와 조명·계단·합본 구성요소를 공유하고 검사 그림의 판본 표기를 출력 폴더에 맞췄다. 새 V14·V18 WAV와 출처 sidecar는 `video/public/audio/film-sfx-20261204/v03i-batch2/`에 있다. 등록 전용 진입점을 사용했고 Root.tsx의 해시는 보존했다. [파일별 크기·SHA-256](../evidence/V-03/c5c/file-inventory.json) · [그림본·컷 스트립](../../video/out/film-v5/candidates/V-03/c5c/) · [믹스본·합본](../../video/out/film-v5/candidates/V-03/a5c/)

## 테스트와 한계

- `npm.cmd --prefix video run typecheck` 통과. `node video/src/film/v5/candidates/V03C/render-chapter-revision.mjs`의 picture·mix·batch·all 모드로 최종 MP4 8개를 생성했다. renderer 4.0.542와 로컬 `C:/Program Files/Google/Chrome/Application/chrome.exe`를 사용했다. masks 모드에서는 Chrome의 renderStill로 비교용 마스크를 그렸다. [렌더 로그](../evidence/V-03/c5c/render.log)
- `python -B -X utf8 video/src/film/v5/candidates/V03C/chapter-revision-qa.py`의 편별·sheets·measure 검사와 `node docs/evidence/V-01/kit/qa-film.mjs`에서 세 편 모두 PASS. V5 기준 1,005프레임, 컷별 원문·한 줄 자막·마지막 15프레임 이상 유지, 화면 가장자리와 22% 자막 보호대를 검사했다. 첫 글자 튐·빈 자막·잘림·반복 섬광·AI 영역 밖 파랑은 각각 0건이다. 얼굴 하단 최댓값은 399.11px, 자막 보호선은 468px다. [편별 QA](../evidence/V-03/c5c/qa-film.json)
- 대표 일곱 프레임에서 검정·흰 바탕을 바꿔 인물 내부 투과를 검사했고, 일곱 컷 전체에서 글씨가 한 프레임만 사라지거나 앞으로 튀는 사례는 0건이었다. V18은 디코딩한 MP4에서 1,621,637개 인물 내부 픽셀·프레임도 대조했다. [깊이](../evidence/V-03/c5c/depth-checks.json) · [글씨 연속성](../evidence/V-03/c5c/text-continuity.json) · [화면 글씨와 수학](../evidence/V-03/c5c/text-inventory.json)
- 비수정 네 컷은 540프레임의 인물·소품·자막 타이밍이 c5b와 같다. 디코딩 영상을 192×120으로 줄여 비교한 최대 프레임 평균 휘도차는 0.06545/255였다. [컷별 비교](../evidence/V-03/c5c/unchanged-cuts.json)
- `python -B -X utf8 video/src/film/v5/candidates/V03A/chapter-revision-delivery.py`의 편별·batch·all 검사에서 길이·오디오·전 프레임 색 영역을 대조했다. 22편 순서는 V01–V19, V22–V24다. V14·V15·V18은 c5c·a5c, V10·V16은 c5b·a5b, V11·V13·V17·V19·V24는 c5·a5, 묶음 1은 c4b·a4b, V03·V05·V12는 c3·a3다. 편별 그림·소리 해시와 프레임 수, 구간별 오디오 상관과 영상 표본을 대조했다. [22편 출처](../evidence/V-03/c5c/all-assembly.json) · [22편 검사](../evidence/V-03/a5c/all-measurements.json) · [묶음 2 검사](../evidence/V-03/a5c/batch-measurements.json)

## 원본 보존

승인 범위·명세·전달문 해시, 기준 커밋 `64e5c7741819e9d9ec4b34833e4a00aab20849ed`, 체크포인트 `cp21-r3`를 대조했다. 공유 소스에서 분리한 책 도형을 원래 위치로 되조립한 V10 소스의 SHA-256도 c5 등록값과 일치한다. 보존 도구 `chapter-revision-preserve.py`에서 기존 판본·V5 원본 등 보호 파일 2,593개의 SHA-256이 일치했다. [보존 검사](../evidence/V-03/c5c/preservation.json)

## TODO(design)

Master의 실제 휴대폰과 축제 스피커 검수가 남아 있다. 특히 V14의 줄별 해빙 속도와 V18의 다섯 박자를 실제 재생 환경에서 확인한다.

## 자체 추론

성당 바닥의 원래 무늬를 전경 바닥에 투영하고 옆으로 이어지는 한 단의 석재를 그렸다. V18 키 비교는 V15·V16의 모든 동작에서 얻은 실루엣 키 중앙값을 기준으로 했다. 비교 그림의 프레임 번호는 컷 시작을 +0으로 센다.

## 명세 이탈

공통 규칙에 따라 실행한 `node tools/control/cp.mjs check V-03`가 §5 허용 경로 밖의 `docs/control/out/check-V-03.json`을 자동 갱신했다. 이 경로는 공통 검사의 자동 출력이며 위 파일별 납품 목록과 구별했다.

## 알려진 문제

공통 검사는 FAIL이었다. 샌드박스 계정에서 Git 소유권 검사(C04)와 운영체제 프로세스 조회(C05)가 제한됐다. 실제 Git 참조 파일 및 현재 실행 기록을 대조했다. C11이 지목한 세 소스에는 실제 SFXMint 키 바이트가 없었다. 실제 사용자 계정의 Git 인증은 확인하지 않았다.

## Commit 여부

stage·commit·push 0건. 패키지 설치 및 package/lock 변경 0건.
