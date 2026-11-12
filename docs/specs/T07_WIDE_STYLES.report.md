# T07 F~M 전체 스타일 시안 — engineering 완료 보고

2026-11-12 · 역할: engineering — 구현 책임자 · **완료: 최종 c2 검증 33/33 PASS, r1 제출 파일 해시 대조 PASS.** Git 명령·stage·commit·push를 실행하지 않았다.

## 완료 내용

F 수채 그림책 / G 목판화 / H 미니어처 디오라마 / I 네온 선 / J 연필 스케치북 / K 픽셀 아트 / L 스테인드글라스 / M 수묵화, 여덟 스타일을 같은 다섯 순간으로 구현했다. 장르의 재료 표현을 사용했으며 특정 스튜디오·게임·작품을 모방하지 않았다.

각 시안은 135프레임 × 5 = **675프레임·22.5초·960×600·30fps·무음**이다. M4는 자막 마지막 글자 f85 뒤 f88에 블록이 들어가고, 재료별 파란 효과가 확장된다. 모든 대사는 기존 `StoryText` → `getCut` → `video/src/story/story-v4.json` 경로에서 읽는다.

제출 위치: `video/out/film-v4/STYLES-WIDE/r1/`.

| 산출물 | 실제 결과 |
|---|---|
| `F.mp4` ~ `M.mp4` | 여덟 개, 각각 675프레임·22.5초 |
| [WIDE-ALL.mp4](../../video/out/film-v4/STYLES-WIDE/r1/WIDE-ALL.mp4) | 각 시안 앞에 30프레임 이름 카드. 총 **5,640프레임·188초** |
| [compare_all.png](../../video/out/film-v4/STYLES-WIDE/r1/compare_all.png) | 8행 × 5열, 2400×2832 |
| [compare_M4.png](../../video/out/film-v4/STYLES-WIDE/r1/compare_M4.png) | 2열 × 4행, 1920×2616. 각 영상 프레임은 원래 960×600 크기 |
| [notes.md](../../video/out/film-v4/STYLES-WIDE/r1/notes.md) | 스타일마다 구현 / 전편 확장 과제 / 밝은 꿈 연결의 3줄 |
| [verify.json](../../video/out/film-v4/STYLES-WIDE/r1/verify.json) | 최종 검사 33개 모두 PASS |

두 비교표는 모두 순간의 `floor(135 × 0.9) = 121`프레임이다. G·K의 그림은 해당 시점의 4프레임 갱신 격자에 따라 f120 상태이며, 자막은 다른 후보와 동일하게 실제 f121이다.

보조 증거도 제출했다: `stills/` 264장, `stills.json`, `inputs.json`, `motion-*.json` 9개, `pixel-checks.json`, 이름 카드 MP4 8개, `event_checks.png`, `H_camera_orbit.png`, `delivery.json`, `delivery-complete.json`. 제출된 미디어·PNG 21개의 해시와 264개 확인 프레임은 검증 후보 c2와 일치한다.

## 구현 전 계획과 세 스킬 검수

지정된 AGENTS, engineering 역할, 06_ROLES_AND_SKILLS, T05, T06 보고서, T07 및 세 프로젝트 스킬을 먼저 읽었다. T06 명세, 디자인 바이블, V00 story/shotlist, 게임 아트 설명과 기존 구현도 읽었다.

**코드 작성 전에** [plan-before-code.md](../../video/out/film-v4/STYLES-WIDE/plan-before-code.md)에 후보별 `xetopia-visual`, `xetopia-cinematic-director`, `xetopia-drama` 계획을 기록했다. 공통 사건·읽기 시간은 유지하고 팔레트·선·질감·카메라·연기 강도를 후보별로 구체화했다. 최종 스타일을 확정하는 `07_STYLE_LOCK.md`는 만들지 않았다.

Remotion create/markup/render 로컬 지침을 구현 참고로 사용했다. 실제 설치된 Remotion **4.0.542**, 기존 Chrome, FFmpeg/ffprobe, Python/Pillow와 Windows 맑은 고딕을 재사용했다.

| 검수 역할 | 기대 → 실제 확인 → 처리 |
|---|---|
| 연출 | 같은 다섯 순간과 M4 정점 → 전체 비교표·M4 비교표·사건 전후 48개 프레임을 직접 확인 → f88 삽입, f76 분필 파손, f104~134 고요한 몸 자세 유지 |
| 연출: H | 모형 주위를 도는 카메라 → c1은 화면 기울임에 가까웠음 → c2에서 3차원 좌표를 SVG로 직교 투영하고 yaw를 0.09rad, 약 5.16도 이동. 실제 벽·바닥 경로와 소품 위치가 변함을 시작/끝 이미지와 DOM으로 확인. M3/M5 마지막 31프레임은 방 경로도 고정 |
| 드라마 | 어린 X → 노화 → 혼자 남음 → 지연 반응 → 공허 → 실제 나이 0→1, 노트 0→13권, 늙은 X 점프 없음. M4 사건 후 8프레임 지연 반응. AI는 얼굴 없는 다면체로 직선·등속 이동 → 유지 |
| 비주얼 | 재료가 분명히 다른 여덟 후보 → p1에서 F의 AI가 매끈하고 G의 선이 정돈됐으며 M의 먹 번짐이 원형 얼룩처럼 보였음 → p2에서 수채 가장자리, 거친 목판 외곽, 연결된 먹 덩어리와 마른 획으로 보정 |
| 비주얼: 색·픽셀 | 파랑은 AI 전용, K는 낮은 해상도 → 실제 PNG의 M1~M3 파란 영역 0, 모든 M4에서 파란 영역 확인. K의 실제 Canvas는 240×150, 화면은 정확히 4배, 관측 색은 최대 12색으로 16색 상한 내 → 유지 |

자세한 검수 기록: [review.md](../../video/out/film-v4/STYLES-WIDE/review.md). 검수는 실제 정지 프레임·DOM·전 프레임 자동 분석 범위다. 전편을 실시간 감상하며 예술적으로 승인한 것으로 보고하지 않는다.

## 변경 파일

기존 파일 3개에는 WIDE 코드만 **추가**했다. 추가 표시 블록을 제거한 내용이 작업 전 원문 바이트와 정확히 일치하는지 검사했다.

- `video/src/film/styles2/Styles2.tsx`: WIDE import와 등록 호출 추가.
- `video/src/film/styles2/shared2.tsx`: WIDE 이름 카드 추가. 기존 Study2와 B 카드·증거 수집 코드는 보존.
- `video/scripts/render-styles2.mjs`: WIDE 전용 helper로 보내는 분기 추가. 기존 B 실행 코드와 WIDE 예약 오류 원문도 보존했으며 새 분기가 먼저 처리한다.

신규 코드·도구 13개는 전부 `video/src/film/styles2/WIDE/` 안에 있다.

- `F.tsx`, `G.tsx`, `H.tsx`, `I.tsx`, `J.tsx`, `K.tsx`, `L.tsx`, `M.tsx`
- `common.tsx`, `registry.tsx`, `render-wide.mjs`, `contact-sheets.py`, `pixel-checks.py`

신규 보고서는 이 파일 하나다. 계획·노트·프리뷰·후보·검증·제출물은 모두 허용된 `video/out/film-v4/STYLES-WIDE/**`에 기록했다. `Root.tsx`, B 소스·산출물, T05, 키트, 기존 장면, 대본, 디자인 문서, 스킬, package/lock, 게임은 수정하지 않았다.

## 실제 실행 명령과 결과

아래 npm·렌더·검사 명령의 작업 디렉터리는 **video/**다. PowerShell에서는 `npm.cmd`를 사용했다. 렌더는 한 프로세스에서 `await`, `concurrency: 1`로 순차 실행했으며, 후보와 제출 파일은 덮어쓰기를 금지했다.

| 명령 | 결과 |
|---|---|
| `npm.cmd run typecheck` | 첫 구현 PASS; 각 최종 검증에서도 PASS |
| `node --check src/film/styles2/WIDE/render-wide.mjs` | 첫 helper 문법 검사 PASS |
| `node scripts/render-styles2.mjs WIDE preview p1` | 비교 프레임 40개·비교표 생성, 시각 검수 |
| `node scripts/render-styles2.mjs WIDE preview p2` | F/G/M 재료 보정 후 40개 프레임·비교표 생성 |
| `python src/film/styles2/WIDE/pixel-checks.py out/film-v4/STYLES-WIDE/previews/p2` | 색·K 픽셀 격자·후보 중복 방지·비교표 크기 모두 PASS |
| `node scripts/render-styles2.mjs WIDE render c1` | 확인 프레임 264개, 시안 8개, 카드 8개, 188초 합본 생성 |
| `node scripts/render-styles2.mjs WIDE verify c1` | 33/33 PASS. 별도 연출 검수에서 H 공전 표현 보완 필요를 판단 |
| `node scripts/render-styles2.mjs WIDE preview p3` | H 투영 공전 보정 후 프리뷰 생성, H M4 직접 확인 |
| `node scripts/render-styles2.mjs WIDE render c2` | 변경된 입력으로 전체 순차 재렌더 |
| `node scripts/render-styles2.mjs WIDE verify c2` | **33/33 PASS**, H 투영 변화·고요한 구간 검사 포함 |
| `node scripts/render-styles2.mjs WIDE deliver c2` | 검증본을 r1에 새 파일로 복사 |
| 제출 해시 대조 | 추가 사건/카메라 비교표까지 복사 후 검증 artifact 전체와 확인 프레임 264장 대조 PASS. `delivery-complete.json` 기록 |

검사 내부에서 `ffprobe -count_frames -show_streams -show_format -of json`, FFmpeg 전 프레임 grayscale 디코드, AST 문자열 검사, 실제 렌더 DOM 수집, `npm.cmd run typecheck`를 실행했다. Python/Pillow는 로컬 렌더 PNG의 비교표 조립·픽셀 검사에만 사용했다.

| 검사 | 최종 결과와 범위 |
|---|---|
| 개별 영상 8개·합본 | 프레임·길이·960×600·고정 30fps·오디오 스트림 0 모두 PASS |
| 읽기 시간 | f0 시작·2.5f/글자. 마지막 글자 뒤 M1~M5 각각 **64 / 74 / 71 / 49 / 74f** |
| 대사 직접 입력 | styles2 소스·스크립트의 원문과 디코딩된 AST 문자열을 전체 대본 대사와 비교. 누출 0 |
| 실제 자막·X | 264개 프레임에서 타자기 표시 일치, 넘침 0, X 1개. 자막 대비 **15.29:1** |
| 정지 | 자막 제외 y<470 영역의 모든 디코드 프레임. 완전 동일 연속 최대 2f, MAD≤0.1의 거의 정지 연속 최대 4f. G/K는 4f, 다른 후보는 1f. 20f 정지 없음 |
| 밝기 급변 | 전체 평균 휘도 차이 >20/255, 30f 이동 창. 개별 영상 최대 0회, 합본의 컷·카드 경계 포함 최대 **1회/초** |
| 의미·연기 | 노화·노트 누적·블록/분필 사건·지연 반응·AI 직선 이동·고요한 몸 자세·H 공전/정지 모두 PASS |
| K 해상도·팔레트 | 240×150 Canvas, 960×600 표시, `image-rendering: pixelated`. 모든 확인 PNG의 영상 부분이 정확한 4×4 픽셀 블록, 16색 이하 |
| 후보 구분 | M1의 28개 후보 쌍 RGB RMS >12/255. 이는 동일 이미지 중복 방지 검사이며 재료 표현의 시각 검수와 구분 |
| 입력·보존 | 렌더 시작/종료 입력 해시 일치. 보호 파일 및 기존 3개 파일의 추가 전용 검사 PASS |

c1과 p1/p2/p3, c2 모두 보존했다. 자동 검사를 통과한 첫 후보에도 구체적인 연출 미달을 보완한 뒤 다시 렌더했다.

## 원본 보존

작업 전 `.codex-runs/pre-T07-protected.sha`를 읽고 **4,742개 파일**의 실제 시작 해시와 기존 공통 파일 3개의 원문을 `preservation-before.json`에 기록했다. 최종 검사에서 **4,739개 파일은 전체 바이트가 그대로**이고, 허용된 3개 파일은 추가 코드 외의 원본 바이트가 그대로다. B 소스와 STYLES-B 산출물도 이 보호 검사에 포함됐다.

`video/src/story/story-v4.json`의 SHA-256은 처음과 끝 모두:

`55bea42b9c73bfb15fe1c5b30c0d64fbfd75de2337599c9b57a2f0c790fd447e`

사전 manifest와 실행 시작 사이에 이미 달라져 있던 파일은 `docs/design/00_START_HERE.md`, `docs/specs/T06_B_VARIANTS.md` 두 개다. 시작 시 실제 해시를 기준으로 보존했고 이 작업에서 수정하지 않았다. 이전/시작 해시는 `preservation-before.json`과 `verify.json`의 `priorManifestDifferences`에 모두 기록했다.

## 자체 추론과 스타일별 명세 구체화·차이

| 후보 | 구현에서 구체화하거나 다르게 한 부분 / 이유 |
|---|---|
| F | 실제 물감 이미지 대신 겹친 SVG 안료·가장자리 변형·흐림을 사용했다. 페이드는 컷 내부 안료에만 적용하고 순간 사이는 하드 컷으로 유지해 T05 공통 비교 계약을 지켰다 |
| G | 칼자국은 절차적 패턴과 거친 외곽, 인쇄 어긋남은 1~2px로 구현했다. 지정대로 4f 갱신(7.5회/초)이며 자막은 공통 속도다 |
| H | 새 3D 패키지 없이 3차원 좌표를 SVG로 투영해 실제 공전을 구현했다. X·AI는 카메라를 향한 평면 기호이고 원경/전경 블러로 틸트 시프트를 근사한다. 더 큰 공전에서의 옆모습·가림 처리는 전편 과제다 |
| I | 사물은 발광 윤곽 중심이며, 채워진 블록 안쪽에는 아주 어두운 파란 면을 두었다. 빈칸과 채워진 결과를 구분하면서 네온 선의 주도권을 유지하기 위한 선택이다 |
| J | 페이지 넘김은 M2 내부의 종이 모서리 움직임으로 제한했다. 순간 간 전환은 바꾸지 않았고 낙서는 비문자 곡선만 사용했다 |
| K | 영상 그림 전체는 240×150·4배·16색 상한이며, 자막은 동일한 StoryText 가독성을 위해 고해상도다. AI 좌표는 등속 이동을 픽셀 격자로 양자화해 최대 2 화면 픽셀 오차를 허용했다. 4f 갱신을 명시적으로 선택했다 |
| L | 유리 조각과 납선을 SVG로 그렸고 파란 유리는 AI가 비추는 M4/M5에만 나타난다. 실제 보스 맵이나 소품을 변경·재해석하지 않고 연결 아이디어만 notes에 적었다 |
| M | 실제 수묵 이미지 대신 먹 덩어리·마른 획·거친 가장자리를 절차적으로 구현했다. 정적인 여백을 유지하면서 호흡·재료의 미세 변화로 20f 정지 금지를 충족했다 |

공통으로 T07의 비교용 135프레임 계약을 적용했다. 전편 story/shotlist의 원래 길이·M4 사건 위치를 시안에 그대로 쓰지 않았으며, 원본은 수정하지 않았다. 이름 카드에는 움직이는 진행 막대를 추가했다.

기존 등록을 수정하지 않기 위해 WIDE는 현재 `T06-B-Variants` 폴더 안의 `T07-WIDE` 하위 등록으로 추가했다. 이는 등록 트리 이름의 차이이며 B 영상 내용·ID·길이는 그대로다. 요청에 따라 선택/확인 팝업은 사용하지 않았다.

## TODO(design), 명세 이탈, 알려진 문제와 한계

- 최종 스타일 선택, 스타일 잠금, 60.5초 V00 전편 제작·검수, 꿈의 실제 게임 화면 연결은 **TODO(design)**이다. 다음 단계로 자동 진입하지 않았다.
- 필수 산출물이나 최종 자동 검사에서 남은 실패는 없다. 절차적 수채/목판/유리/먹은 재료를 표현하는 시안이며 실물 촬영이나 수작업 원화 완성본을 주장하지 않는다.
- 프레임과 사건 순서를 직접 확인했지만 전체 영상을 실제 속도로 감상하거나 재생 기기별로 검수하지 않았다. 예술적 최종 승인과 실제 게임 연결은 검증 범위 밖이다.
- 초기 helper 준비 명령에서 Python의 기본 GBK 디코딩으로 읽기 오류가 한 번 발생했다. 출력/소스 작성 전에 멈췄고, UTF-8을 명시해 해결했다. Pillow의 `getdata` 폐기 예정 경고는 검사 결과에 영향을 주지 않았다.
- 대화형 Studio 대신 기존 로컬 Chrome의 headless 렌더를 사용했다. 외부 네트워크·업로드·이미지 생성·다운로드·패키지 설치·다른 에이전트·실제 DispatchDock 전달을 실행하지 않았다.
- 인증·로그인·계정 설정은 사용·변경·검증하지 않았다. 유료 API, TTS·음성·음악도 사용하지 않았다. 게임 실행과 게임 회귀 검사는 이번 영상 시안 범위에 포함하지 않았다.

## Commit 여부

**없음. Git 명령 자체를 실행하지 않았고 stage·commit·push도 하지 않았다.** Git HEAD의 현재 값은 조회하지 않았다.
