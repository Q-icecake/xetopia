# T02_MAP_STAGES — engineering 구현 보고

- 역할: **engineering — 구현 책임자**
- 범위: `T02_MAP_STAGES.md`의 다섯 맵 영상 무대, 상태별 PNG, 게임 캡처 비교, 10초 갤러리.
- 실행: 단일 담당자, 동일 작업 폴더. Git·설치·외부 네트워크·다른 에이전트·게임 서버 시작/종료 없음.
- 전달 기준 HEAD: 명세의 `93f5e9feec69dc9066000d43fe975b0ba82daf01`. 사용자 지시에 따라 Git으로 재조회하지 않음.
- 최종 산출물 폴더: [`video/out/film-v4/STAGES/r1/`](../../video/out/film-v4/STAGES/r1/).
- 결과: 구현·렌더·검증·보존 감사 완료. 실제 게임에 없는 표현은 아래 `TODO(design)`으로 명시.

## 완료 내용

`video/src/kit/stage`에 `Stage`를 구현했다. 갸루·무인도·아이스·공포·보스가 실제 아틀라스와 배경을 쓰며, 게임 파일을 import해 실행하지 않는다. 기존 kit의 `Camera`, `Guardian`, `XSprite`와 기존 `X`를 읽기 전용으로 재사용했다. `Stage` 자체에는 X가 없고, 호출 장면이 children으로 올린다.

기본 시점은 960×600, 확대 1, 초점 (480,300), `mood=0`이다. 확대 시 초점은 보이는 영역이 맵 경계를 벗어나지 않게 제한한다. `mood`는 0~1이며 환경의 채도와 밝기를 낮춘다. 게임 시작 위치는 `STAGE_START`로 제공한다.

게임 코드에 없는 중간 문양·창문 점등·버튼 숨김·창문 개방 그림은 새로 디자인하지 않았다. 해당 차이와 제한은 아래 `TODO(design)`에 남겼다. 이 보고서는 이 항목들의 미술 승인이나 후속 장면 제작 승인을 뜻하지 않는다.

| 산출물 | 내용 |
|---|---|
| [StageGallery.mp4](../../video/out/film-v4/STAGES/r1/StageGallery.mp4) | 다섯 맵 × 2초, 총 10초, 300프레임, 30fps, 960×600, H.264, 무음 |
| [stage-contact.png](../../video/out/film-v4/STAGES/r1/stage-contact.png) | 기본 상태와 주요 상태 2~3개씩, 총 18개 무대 PNG의 연락시트 |
| [gallery-contact.png](../../video/out/film-v4/STAGES/r1/gallery-contact.png) | 실제 MP4에서 추출한 맵당 0·30·59프레임, 총 15장 |
| `gyaru/island/ice/horror/boss_comparison.png` | 기존 CP15 캡처와 기본 무대를 원래 960×600 크기로 좌우 배치한 비교 5장 |
| [gyaru_reference_x.png](../../video/out/film-v4/STAGES/r1/gyaru_reference_x.png) | 시작 위치에 X를 올린 기준 일치 프레임 |
| [gyaru_reference_comparison.png](../../video/out/film-v4/STAGES/r1/gyaru_reference_comparison.png) | 시안 6, 719프레임과 새 무대의 비교 |
| [gyaru_reference_diff_x8.png](../../video/out/film-v4/STAGES/r1/gyaru_reference_diff_x8.png) | 차이 ×8 이미지. 최종 결과는 차이 0이므로 검정 |
| [ice_camera_mood.png](../../video/out/film-v4/STAGES/r1/ice_camera_mood.png) | 확대 2, 요청 초점 (790,188), 실제 초점 (720,188), mood 0.6 검사 |

상태별 파일: `gyaru_{base,half,complete}.png`, `island_{base,half,waiting,complete}.png`, `ice_{base,half,lit,complete}.png`, `horror_{base,bridge,wind,complete}.png`, `boss_{base,no_guardian,open}.png`. 위 18장과 기준·카메라 검사 2장을 합쳐 20개 샘플이다.

## 변경 파일

기존 파일 수정은 `video/src/Root.tsx`의 import 1줄과 `<StageCompositions />` 등록 1줄뿐이다. package/lock과 기존 kit는 수정하지 않았다.

신규 소스 11개:

- `video/src/kit/stage/state.ts` — 맵별 상태 타입, 시작 좌표, 카메라 경계, 실제 상태 제약.
- `video/src/kit/stage/art.tsx` — 복사한 아틀라스·색조·발판·배경·SVG 효과·분위기 공용 표현.
- `video/src/kit/stage/GyaruStage.tsx` — 갸루 무대.
- `video/src/kit/stage/TerraceStage.tsx` — 공통 Terrace 좌표를 사용하는 무인도·아이스 무대.
- `video/src/kit/stage/HorrorStage.tsx` — 공포 무대와 두 진자 위상.
- `video/src/kit/stage/BossStage.tsx` — 실제 보스 배경 정렬과 기존 kit 파수꾼.
- `video/src/kit/stage/Stage.tsx` — 맵 선택, 카메라, mood, 호출 장면의 children.
- `video/src/kit/stage/index.ts` — 공개 API.
- `video/src/kit/stage/samples.ts` — 20개 검수 샘플.
- `video/src/film/gallery/StageGallery.tsx` — 갤러리·정지 화면 composition 및 등록 묶음.
- `video/scripts/compare-stage.mjs` — 순차 렌더·상태 검사·비교 PNG·영상 검증·보존 검사.

신규 아트 13개는 `video/public/art/stages/`에 원본 그대로 복사했다: 네 맵의 `*-atlas-v1.png` 4개, `*-frames.json` 4개, 배경 4개(공포는 **v2**, 나머지 v1), `boss-background-v1.png` 1개. 전체 경로와 SHA-256은 [art-provenance.json](../../video/out/film-v4/STAGES/r1/art-provenance.json)에 있다.

그 밖의 신규 파일은 이 보고서와 허용된 `video/out/film-v4/STAGES/**` 산출물이다.

## 사용법

```tsx
import {Stage, STAGE_START} from '../../kit/stage';
import {XSprite} from '../../kit/chars';

<Stage map="ice"
  state={{chests: [true, true], lights: 'on', wallOpen: false}}
  camera={{zoom: 1, focus: {x: 480, y: 300}}}
  mood={0}>
  <XSprite {...STAGE_START.ice} showEmote={false}/>
</Stage>
```

위 예시는 실제 게임의 두 상자 해결 후 조명 세 개가 함께 켜지고 얼음벽은 잠깐 닫혀 있는 상태다. 영상 props는 게임의 solved/victory 상태를 바꾸지 않는다.

| 맵 | 공개 상태와 의미 |
|---|---|
| gyaru | `chests: [boolean,boolean]`, `exitGroove: 0\|0.5\|1`, `gateOpen`. 문 색조는 두 상자 해결 여부와 일치해야 한다. 홈 단계는 기존 밀기 돌의 x=450/561/672 위치로 표현한다. |
| island | `chests`, `stele: 0\|0.5\|1`, `bridgeProgress: 0..1`, `litWindows: 0`. 석비 단계는 해결 상자 수와 일치한다. 진행도는 원본 600ms 대기를 나타내며 1에서 다리가 생긴다. |
| ice | `chests`, `lights: 'off'\|'on'`, `wallOpen`. 결정별 배열은 제공하지 않는다. 두 상자 해결 전 조명·벽 개방은 거부한다. |
| horror | `chests`, `button: 'raised'`, `bridge`, `wind`, `pendulumPhase: [number,number]`. 기본 진자 위상은 [0,1.3]. 아래 바람은 다리+첫 상자, 위 바람은 둘째 상자가 조건이다. |
| boss | `windows: 'closed'\|'open'`, `guardian`. 다섯 창문은 단일 상태다. open은 원본 승리 배경의 따뜻한 색 덮기를 뜻하며 파수꾼이 없어야 한다. |

`STAGE_START`: 갸루 (84,558), 무인도/아이스 (84,548), 공포 (70,558), 보스 (225.6,482.4). x는 중심, foot은 발 위치다. 보스 값은 원본 1000×560 좌표를 0.96배하고 위쪽 여백 31.2px를 더한 값이다. 보스의 실제 X 크기 44.16×46.08은 호출 장면에서 처리해야 하며 무대에 X를 내장하지 않았다.

## 실행 명령, 테스트와 한계

모든 아래 명령의 작업 디렉터리는 `video/`다.

```powershell
npm.cmd run typecheck
node scripts/compare-stage.mjs --run r1
node scripts/compare-stage.mjs --run r1 --audit-only
```

새 렌더는 `node scripts/compare-stage.mjs`로 다음 r번호에 생성한다. 기존 산출물을 덮어쓰지 않는다. `--compare-only`는 아직 비교 결과가 없는 렌더의 비교 생성용이다. 이 작업에서 package scripts는 추가하지 않았다.

| 검사 | 실제 결과 / 증거 |
|---|---|
| TypeScript | 최종 소스에 `npm.cmd run typecheck`, exit 0 |
| 상태 계약 | 16개 PASS. 조명 동시성, 출구 선행 개방 금지, 석비/다리 대기, 바람 조건, 두 진자 위상, 창문 단일 상태, 입력 불변, 카메라 경계. `state-checks.json` |
| 정지 화면 선택 | 20개 모두 서로 다른 이미지 해시. 샘플별 `selectComposition`의 resolved props도 확인. `still-selection-checks.json` |
| 갸루 픽셀 | 576,000픽셀 중 차이 **0**. PNG 파일 SHA-256도 기준과 동일: `9a2592d83403d49f6a311b184b8ca925d6ac04cc00be357458550319b74c4da7` |
| 비교 캡처 | `docs/evidence/cp15/timed-campaign/{gyaru,island,ice,horror,boss}-entry.png` 5개 사용. 각 원본 해시를 `comparison-results.json`에 기록 |
| 갤러리 | ffprobe 및 실제 MP4 디코드: 960×600, H.264, 30/1fps, 300프레임, 정확히 10초, audio stream 0. `media-verification.json` |
| 움직임/밝기 | 실제 MP4를 240×150으로 내려 검사. 평균 RGB 차이 0.1/255 미만의 최장 연속 구간 1프레임. 평균 밝기 20/255 초과 변화는 프레임 60·180·282이며, 임의 30프레임 내 최대 1회. `comparison-results.json` |
| 브라우저 | 로컬 설치 Chrome, Remotion 4.0.542 사용. 최종 browser error 0. `browser-errors.json` |
| 입력 고정 | 최종 렌더 입력 128개 해시 변경 0, 렌더 lock 정상 해제. `final-input-checks.json` |
| 렌더 순서 | STAGES 내부 소유권 lock, 기존 film lock 확인, `concurrency:1`, 모든 렌더 await 순차 실행 |
| 시각 검토 | 다섯 좌우 비교, 18상태 연락시트, MP4 추출 연락시트, 확대/mood 샘플을 확인 |
| 소스 경계 | 신규 Stage/갤러리 소스에서 게임 runtime import, 외부 URL/fetch, Math.random, timer, CSS animation/transition 없음 |

게임 서버를 실행하거나 기존 서버에 접속하지 않았고 게임 플레이·회귀 테스트는 수행하지 않았다. 기존 캡처는 HUD·플레이어·가이드가 포함된 당시 화면이며, 새 무대와 시각/좌표 비교용이다. 갸루 기준 PNG 외의 게임 캡처와 픽셀 일치를 주장하지 않는다. 압축 영상의 축소 프레임 측정은 미술 검수나 실제 속도 재생 검수를 대체하지 않는다.

## 원본 보존과 입력 해시

시작 시 `.codex-runs/pre-T02-protected.sha`의 **2,706개가 모두 일치**했다. 추가로 `.git`, `.codex-runs`, `node_modules`, 새 STAGES 출력 영역을 제외한 작업 폴더 **13,976개 기존 파일**의 SHA-256을 기록했다.

**최종 보존 검사 PASS** — 기존 13,976개 중 변경 1개(`video/src/Root.tsx`), 신규 25개(소스 11·복사 아트 13·보고서 1). Root의 등록 2줄을 제거한 내용은 작업 전 SHA-256과 일치한다. 허용 범위 밖 기존 파일 변경·삭제·신규 추가는 모두 0이다. STAGES 산출물은 허용 출력 영역으로 별도 관리한다. [preservation.json](../../video/out/film-v4/STAGES/r1/preservation.json)에 경로 목록과 아트 재검증 결과를 기록했다.

전달 전 보호 목록 2,706개에서도 차이는 허용된 `Root.tsx` 한 개뿐이며 나머지 **2,705개는 그대로**다.

- 원본 아트 13개와 복사본은 각각 SHA-256 일치.
- 기존 `game/`, 승인 이야기, 기획/디자인 문서, kit, v00/shared/animatic/story, package/lock, 기존 렌더를 보존한다.
- `.codex-runs/`는 이번 T02 wrapper의 실행 로그가 갱신되는 경로라 보존 감사에서 제외했다. 새 dispatch를 만들지 않았고 T01 종료 기록을 확인했다.
- 비교/렌더 중 생긴 이 작업의 시도본만 STAGES 내부의 검증된 절대 경로 `r1/attempt1`~`attempt3`로 보관했다. 작업 전 파일을 삭제·이동하거나 별도 파일로 대체하지 않았다. 기존 파일 내용 변경은 승인된 Root 등록 2줄뿐이다.

| 기준 파일 | SHA-256 |
|---|---|
| `AGENTS.md` | `b05429bd6db7f3187785144df479c5e986602d186c91a62b6284170a686ae6ff` |
| `docs/roles/engineering.md` | `8e47984d4eef4b70f907624f2ea069ec3ee2059f4eee3e1d3a5b75a755686492` |
| `docs/design/01_DESIGN_BIBLE.md` | `1cc220451fbc9be51ef644f6f020807dc7494a7b071742b53ae64e05188a9735` |
| `docs/specs/T02_MAP_STAGES.md` | `ed96b01950c75dd0c733ea14a6e38e5001909520748729284dc3827ec68da573` |

추가 기준·소스·package 해시는 `spec-inputs.json`, 렌더 입력은 `render-inputs.json`, 아트 복사 출처는 `art-provenance.json`, 전체 사전 목록은 `workspace-before.json`에 있다.

최종 `StageGallery.mp4` SHA-256: `3404cbba010b3c2203c635c6fba17d497319ed9b29973d7d05b8876e3ab617de`.

## 맵별 게임과 다른 점 / TODO(design)

| 맵 | 근거 파일과 차이 | 영향 / 처리 |
|---|---|---|
| 공통 | 게임은 Phaser/Canvas, 무대는 DOM/SVG. HUD·가이드·조작·공격·피해·전투 시뮬레이션은 무대에 없음. | 아틀라스·좌표·색을 옮겼지만 래스터화와 캡처 시각의 동적 위상은 다를 수 있다. 플레이어는 호출 장면이 올린다. |
| gyaru | `gyaru-scene.ts`에는 용암·버튼 배선·승강기 줄·적 HP·돌 홈 윤곽이 있지만 승인 기준 `Gyaru.tsx`/시안6 마지막 프레임에는 없음. | **기준 프레임 일치를 우선**해 기본 무대에도 추가하지 않았다. 라이브 게임과 이 효과까지 맞출지 `TODO(design)`. |
| gyaru | 명세의 “출구 홈 0·반·완성”에 대응하는 독립 문양은 없음. 실제 돌은 x=440~672에서 밀린다. 문은 별도 열린 아틀라스 없이 색조만 변함. | 초기 x450→561→672로 매핑했다. 기본은 기준 PNG와 동일. 문은 잠김 `#bd94cc`, 완료 `#fff1bd`. 별도 홈 완성 그림은 `TODO(design)`. |
| island | `island-model.ts`는 `TerraceModel`을 상속. 석비는 `powerRestored` boolean의 색조만 사용하고 반완성 프레임이 없음. | 0·반은 같은 비활성 색조, 두 상자 완료 시 원색. 반완성 문양은 `TODO(design)`. |
| island | `TerraceModel.bridgeMs`는 600ms 대기, `IslandScene`은 완료 시에만 다리 타일을 그림. 솟는 중간 좌표는 없음. | `bridgeProgress<1`은 기존 점선 빈 구간, 1은 완성 타일. 별도 솟아오르는 연출은 `TODO(design)`. |
| island | 육지 창문 점등 수는 실제 모델/렌더러에 없고 배경 그림에 포함됨. | `litWindows`는 0만 허용하며 다른 값은 명시적 오류. 해당 기능을 구현했다고 보고하지 않음. `TODO(design)`. |
| island | 통나무와 적은 초기 위치로 표현, 파도는 프레임 기반으로 움직임. | 실제 플레이 시각의 통나무/적 위치와 다를 수 있음. 이동 시뮬레이션은 복제하지 않음. |
| ice | 조명은 세 개 모두 동일한 `pathLit`, 얼음벽은 `gateOpen`; 고드름은 실제 그리기 좌표식 사용. | 개별 조명 상태는 없음. 두 상자 후 조명 ON/벽 닫힘 대기와 완료를 각각 제공. 적·열쇠는 기본 자세라 캡처의 움직임과 차이가 있음. |
| horror | `HorrorScene`은 버튼을 항상 (628,414)에 그림. 없는 상태나 솟는 전환이 없음. | `button:'raised'`만 제공. 없는 상태는 구현하지 않고 `TODO(design)`. 3초 버튼 UI 글자는 무대에 넣지 않음. |
| horror | 점선 다리→실선은 실제 타일 사용. 두 진자와 가시·독·바람은 순수한 프레임 기반 그림. 이동 발판과 적은 초기 위치. | 캡처 시간과 위상/동적 위치 차이가 있음. 진자는 2개 각각 위상 지정 가능. 실제 게임 상태 변경은 없음. |
| boss | `renderer.mjs`의 이미지 로드 분기는 5개 창문 그림을 열지 않고 승리 시 화면 전체 `#ffe5a836`을 덮음. | windows open은 이 원본 색 변화를 재현한다. 창짝/창살이 열리는 별도 그림은 미구현 `TODO(design)`. |
| boss | 기존 kit `Guardian`은 원본보다 타원 보호막 중심이 원본 좌표 10px 아래이고, 양옆 촛불 2개를 추가하며 Canvas glow를 생략함. | kit 수정 금지에 따라 그대로 재사용. 960px 출력에서 보호막 차이는 9.6px. 수정은 `TODO(design)`. |
| boss | 원본 arena 비율은 1000×560이며 960×600 캡처에는 세로 여백이 있음. | 0.96배, 위아래 31.2px로 정렬. 시상대·기록판은 넣지 않음. |

## 자체 추론

1. T02의 “등록 줄”은 기존 `Root.tsx`에 새 composition 묶음을 import하고 등록하는 두 줄로 해석했다. 기존 film 등록 파일은 수정하지 않았다.
2. `island-model.ts`와 `ice-model.ts`의 실좌표 기준은 두 파일이 상속하는 `terrace-model.ts`여서 이를 추가로 읽었다. 게임 상태를 바꿔 명세와 맞추지 않았다.
3. 상자 props는 게임의 quiz 해결 후 보이는 열린 상자 아틀라스를 뜻한다. 출구·조명·다리 조건과 충돌하는 입력은 오류로 드러낸다.
4. 갸루 픽셀 계약에서는 숨쉬기/픽셀 샘플링을 추가하는 `XSprite` 대신 동일한 기존 `shared/Comic.X`를 기준 검사에서만 사용했다. 갤러리의 X는 `XSprite`이며 무대 밖 호출자가 올린다.
5. 기본 시점의 정확성을 위해 게임 무대는 하나의 좌표 공간으로 이동한다. 배경·캐릭터·분필의 별도 시차 연출은 이후 장면 구성 범위다.
6. Remotion 스킬 지침 중 새 프로젝트/설치/Studio 상시 실행 절차는 이번 기존 프로젝트·오프라인 산출물 작업에 적용하지 않았다. 로컬 CLI/renderer와 기존 Chrome을 사용했다.

## 명세 이탈 및 알려진 문제

- 원문 명세와 실제 CP15 표현이 충돌하는 항목은 위 `TODO(design)`처럼 실제 코드 쪽으로 제한했다. 따라서 “모든 단계에 독립 아트가 존재한다”거나 “5개 창문이 실제로 열리는 새 애니메이션을 만들었다”고 주장하지 않는다.
- 첫 정지 화면 렌더는 `renderStill`에 `inputProps`만 전달해 기본 composition props가 남았다. 모두 갸루 기본 화면인 것을 크기·시각 검사에서 발견했다. `selectComposition`을 샘플마다 호출하고 resolved props/서로 다른 20개 해시를 검사하도록 수정했다. `attempt1`은 **검수 탈락 시도본**이다.
- `attempt2`는 갤러리 완료 라벨이 무인도 다리·아이스 벽보다 6프레임 빨랐다. 최종 라벨은 실제 48프레임 완료와 일치한다.
- `attempt3`의 확대 검사에서 맵 오른쪽 밖 여백이 드러났다. 최종 카메라는 맵 경계로 초점을 제한한다. 기본 프레임/갤러리 중심 카메라 값은 유지한다.
- Node v26.12.1은 `.ts` 직접 import 시 `MODULE_TYPELESS_PACKAGE_JSON` 경고를 냈다. 정상 실행되며 package의 type을 바꾸지 않았다. 오류로 숨기거나 설치 작업으로 확대하지 않았다.
- 첫 텍스트 읽기의 PowerShell 기본 인코딩으로 한글이 깨져 UTF-8로 다시 읽었다. 원문 파일 인코딩을 변경하지 않았다.
- 실제 속도로 전 영상을 수동 재생하는 미술 검수는 하지 않았다. 최종 영상의 전 프레임 디코드와 연락시트·비교 이미지 검토를 수행했다.

## 인증·연결·commit 여부

Git 명령, stage, commit, push, 외부 업로드, 결제, 로그인, 인증 설정 변경, 패키지 설치, 다른 에이전트 실행은 모두 하지 않았다. 외부 URL이나 네트워크 조회를 사용하지 않았다. Remotion 렌더러의 로컬 번들 제공만 사용했으며 게임 서버와 분리되어 있다. Claude/DispatchDock 인증 상태를 새로 확인하거나 실제 전달하지 않았다. **commit 없음.** 다음 PHASE로 진행하지 않았다.
