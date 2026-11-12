# T11 — V5 공통 틀과 K8 오프닝 구현 보고

역할: engineering — 구현 책임자. 완료: 2026-11-12. 범위: T11만. 최종 자동 검증 **20/20 PASS**. 사용자 미술 승인과 기술 검증은 구분한다.

## 완료 내용

V5 JSON을 직접 읽는 공통 V00 틀과 K8 세계를 구현했다. `V5-V00-K8`는 16컷, 2220프레임, 74초, 960×600, 30fps, 무음이다. 생성 이미지는 12회/허용 24회이며 성공 원본 12개를 그대로 보관했다. 실패·폐기된 생성 결과는 없다.

K8에는 방·책상·앞 흐림·도시 두 상태·칠판 흔적 두 상태·노트·X 세 상태·분필을 분리해 사용했다. 노트 붕괴 두 번, 노쇠한 X 근접, 아래부터 켜지는 도시, 완성된 칠판 앞의 기상, 고요한 C09, 분필의 바닥 낙하, 종이 소용돌이를 구현했다. 공통부는 x→X 탄생, 어둠을 거친 세계 진입, 제목 카드, 갸루 맵 착지와 게임 화면 인계를 담당한다. 대사는 소스에 복제하지 않았다.

모든 최종 산출물은 `video/out/film-v5/V00/K8/r1/`에 있다.

| 산출물 | 결과 |
|---|---|
| [V00-K8.mp4](../../video/out/film-v5/V00/K8/r1/V00-K8.mp4) | 고화질 원본, 50,837,049바이트 |
| [V00-K8-small.mp4](../../video/out/film-v5/V00/K8/r1/V00-K8-small.mp4) | 감상용, 5,053,127바이트. 원본이 30MB를 넘어 추가 생성 |
| [contact.png](../../video/out/film-v5/V00/K8/r1/contact.png) | 16컷의 70% 지점, 4×4 |
| [beats.png](../../video/out/film-v5/V00/K8/r1/beats.png) | 지정 6컷의 90% 지점 확대 |
| [last.png](../../video/out/film-v5/V00/K8/r1/last.png) | 프레임 2219의 신규 캡처. 기준 SHA와 일치 |
| [plates.png](../../video/out/film-v5/V00/K8/r1/plates.png) | 번호가 붙은 생성 원본 12개 |
| [notes.md](../../video/out/film-v5/V00/K8/r1/notes.md) | 연출·드라마·비주얼 자체 검수와 후속 작업 계약 |
| [verify.json](../../video/out/film-v5/V00/K8/r1/verify.json) | 최종 20개 검사 PASS, 2026-11-12T01:20:10.231Z |

### T12~T14에서 세계 추가하기

1. `video/src/film/v5/worlds/<ID>/`에 `OpeningWorld` 구현을 만든다. `scenes`에는 C03·C04·C05·C06·C07·C08·C10·C12가 필요하다. 각 장면은 전달된 V5 `cut`, 컷 내부 `frame`, `durationInFrames`를 사용한다.
2. `backgrounds.C09`와 `backgrounds.C11`은 `sourceFrame`을 받아 각각 C08·C10 마지막 장면을 고정해서 그린다. C09 먼지와 C11 질문·분필 조각은 Shell에서 그린다.
3. `worlds/index.ts`에 import와 항목을 추가한다. `Root.tsx`, 공통 Shell, 기존 키트는 다시 수정하지 않는다. `V5-V00-<ID>`가 자동 등록된다.
4. 세계 자산과 전체 프롬프트·출처 기록을 `video/public/art/film-v5/<ID>/`에 둔다. `originals/`, `prompts.json`, `provenance.json`의 구조는 K8을 참고한다. `save-asset.mjs`는 K8 전용 수집 도우미다.
5. 아래 명령을 저장소 루트에서 실행한다. `<ID>`는 K1~K8 중 실제 등록한 ID로 바꾼다. 기존 최종 파일은 덮어쓰지 않으며 재제작에는 `--run r2`처럼 새 실행 번호를 사용한다. 후속 작업의 출력 허용 범위는 해당 명세를 따른다.

```text
node video/scripts/render-v5.mjs <ID> --preview
node video/scripts/render-v5.mjs <ID>
node video/scripts/verify-v5.mjs <ID>
```

공통 잠금과 `concurrency: 1`로 V5 렌더를 한 번에 하나만 실행한다. 설치된 Chrome을 사용하며 브라우저 다운로드·Git 소스 탐색을 비활성화했다. 소스·자산이 렌더 도중 변경되면 입력 해시 검사에서 실패한다.

## 변경 파일

출력 폴더를 제외하면 **신규 29개, 기존 수정 1개**다. 정확한 경로와 SHA-256은 산출물의 [FILES.json](../../video/out/film-v5/V00/K8/r1/FILES.json)에 기록한다.

| 경로 | 변경 |
|---|---|
| `video/src/Root.tsx` | V5 import와 등록 요소 두 줄 추가. 기존 45줄 → 47줄, LF 유지 |
| `video/src/film/v5/` | `story5.ts`, `world.ts`, `TitleCard.tsx`, `Common.tsx`, `Evidence.tsx`, `V00Shell.tsx`, `compositions.tsx`, `worlds/index.ts`, `worlds/K8/K8.tsx`, `save-asset.mjs`, `sheets.py`, `inspect-assets.py` 신규 12개 |
| `video/scripts/` | `render-v5.mjs`, `verify-v5.mjs` 신규 |
| `video/public/art/film-v5/K8/` | 생성 원본 PNG 12개와 `prompts.json`, `provenance.json` 신규 |
| `video/out/film-v5/V00/K8/r1/` | 명세 산출물, 실제 프레임 증거, 검사 데이터, 보존된 프리뷰·중간 출력 |
| `docs/specs/T11_V5_SHELL_K8.report.md` | 이 보고서 신규 |

렌더용 임시 `render.lock`은 정상 종료 후 제거됐다. 다른 작업의 잠금을 해제하거나 프로세스를 종료하지 않았다.

## 테스트와 한계

실행한 핵심 명령과 결과:

| 명령 | 결과 |
|---|---|
| `npm.cmd run typecheck` (`video/`) | PASS |
| `node video/scripts/render-v5.mjs K8 --preview` | 프리뷰 1·2·4 생성, 16컷 및 확대 컷 시각 확인 |
| `node video/scripts/render-v5.mjs K8 --pilot` | 프리뷰 3에 C09 75프레임 시험 출력. 최종 74초 파일과 구분 |
| `node video/scripts/render-v5.mjs K8` | 최종 2220프레임 원본·감상용 MP4 및 캡처 생성 PASS |
| `node video/scripts/verify-v5.mjs K8` | 최종 20/20 PASS |

최종 검사는 실제 Chrome DOM 캡처, ffprobe, 전체 영상 디코딩, 기존 `verify-scene.mjs`의 `motionMetrics`, Pillow 이미지·알파 검사, 로컬 TypeScript 컴파일러로 수행했다.

| 검증 대상 | 최종 근거 |
|---|---|
| 영상 계약 | 2220프레임, 74초, 960×600, 30/1fps, 오디오 스트림 0 |
| V5 컷·텍스트 | 실제 캡처 102프레임에서 컷 시작·끝, 글자 노출, 줄바꿈, 안전 영역 확인 |
| 읽기 | 첫 글자 0프레임, 글자당 2.5프레임, 마지막 글자 이후 최소 49프레임 |
| 마지막 말풍선 | C16은 마지막 글자 뒤 71프레임 동안 완전히 보인 다음 페이드. 최종 프레임에는 없음 |
| 대비 | 불투명 자막·제목·말풍선 98개 표본의 최소 대비 14.859:1 |
| 정지 | 전체 해상도 인접 프레임, MAD ≤ 0.1 기준. 16컷 모두 통과, 최장 17프레임, C09 최장 1프레임 |
| 밝기 | 컷 경계를 포함한 30프레임 이동 구간에서 급변 최대 1회. 기준 3회 미만 |
| 감정 근접 | C06 X 높이 322.947px, C10 341.893px. 투명 여백 20%를 보수적으로 제외해도 180px 이상 |
| 생성·원본 | 호출 12/24, 원본 12개 SHA 일치, 요청한 투명 이미지의 실제 알파 확인 |
| 구현 | 대사 리터럴 없음, typecheck 통과, 렌더 입력·출력 해시 일치 |
| 감상용 파일 | 별도 ffprobe로 2220프레임·74초·해상도·fps·무음 확인 |

`last.png`는 과거 PNG의 대체 복사가 아니라 현재 컴포지션의 신규 캡처다. 정확한 SHA-256:

```text
9a2592d83403d49f6a311b184b8ca925d6ac04cc00be357458550319b74c4da7
```

추가 압축 품질 검사도 수행했다. PNG 중간 프레임, H.264 CRF 10, YUV 4:2:0, BT.601을 사용했다. 최종 MP4 마지막 프레임의 원본 대비 휘도 MAE는 1.878, 같은 색차 축소를 거친 PNG 대비 RGB MAE는 2.189로 각각 기준 3 미만이다. 원본 RGB와의 직접 MAE 3.636도 숨기지 않고 기록했다. YUV 색차 축소만으로 생기는 기준 오차는 2.939다. 정확한 PNG 해시와 손실 MP4 비교를 혼동하지 않는다.

Studio는 기존 로컬 Remotion 4.0.542로 아래 명령을 실행했으며 `http://127.0.0.1:3100/`의 HTTP 200 응답을 확인했다.

```text
node node_modules/@remotion/cli/remotion-cli.js studio src/index.ts --port=3100 --no-open --disable-git-source --disable-telemetry
```

전용 브라우저 도구의 탐색 호출은 `MCP tool call requires approval, but approval policy is never`로 차단됐다. 확인 팝업을 요청하지 않고 설치된 Chrome을 사용하는 Remotion 직접 렌더로 검증했다. Studio UI의 상호작용 및 실제 연속 재생 조작 검사는 미검증이다. 실제 영상 전체의 자동 디코딩 검사와 102개 렌더 캡처를 검증 근거로 삼는다. 게임 코드 변경·게임 통합·전체 캠페인 회귀는 이번 범위에서 수행하지 않았다.

## 원본 보존

작업 전 보호 목록 22,970개를 기준으로 확인했다. 허용된 `Root.tsx`를 제외한 **22,969개 기존 파일의 SHA-256이 유지**됐고, `Root.tsx`는 등록 두 줄을 제거하면 작업 전 내용과 일치한다. 게임·키트·기존 V00/공유 코드·기존 아트/출력·대본·디자인 문서·스킬·package/lock을 수정하지 않았다. 기존 서버를 종료하지 않았다.

| 입력 | SHA-256 |
|---|---|
| `AGENTS.md` | `b05429bd6db7f3187785144df479c5e986602d186c91a62b6284170a686ae6ff` |
| `docs/roles/engineering.md` | `8e47984d4eef4b70f907624f2ea069ec3ee2059f4eee3e1d3a5b75a755686492` |
| `docs/specs/T11_V5_SHELL_K8.md` | `fe26af26b73d18041de4c82e3c17c6e6e50c0d9b9ecc665471c33ba5a54b50d7` |
| `docs/design/09_V00_EIGHT_WORLDS.md` | `790e59a6bb061928c275652366b5d5e77c23078b1d98ec4bc04b04137875fa5e` |
| `docs/design/01_DESIGN_BIBLE.md` | `d20ca306a9a15c9aff94433d313327a6a2a5594c2a6cb93e759a31c6fef0bcad` |
| V5 원본과 영상 사본 각각 | `2ab3d13e3f8ecaedc1db0a910369aba15da2114c0e9036d32c0ab0d1f28443fb` |

T10 참조와 생성 원본의 개별 해시는 `provenance.json`에 남겼다. 이미지 재가공 없이 생성 파일을 복사했고 실제 SHA를 대조했다. `plates.png` 등은 별도의 검수 시트다.

중간 실패와 수정 전 결과도 이번 작업의 `r1/qa/` 안에 보존했다.

- 첫 출력: 기존 MAD 0.1 검사에서 8컷 실패. `first-render/`와 `first-full-resolution-motion.json` 보존. 조용한 장면의 카메라·X 대신 전경 먼지를 보완했다.
- 두 번째 출력: 추가 압축 품질 검사 실패. `second-render/verify.json`과 출력 보존. PNG 입력과 CRF 10으로 품질을 높이고 YUV 색차 축소 오차와 코덱 오차를 분리했다.
- 세 번째 출력: 20개 검사 PASS였으나 콘티 대조에서 C02→C03 어둠 전환과 C10 바닥 구도를 보완했다. `third-render/`에 보존했다.
- 최종 출력: 위 보완을 반영해 새로 렌더한 `r1/`의 파일. 재검증 20/20 PASS.

## TODO(design)

K8의 최종 미술·연기·장면 승인 및 후속 세계와의 선택 판단은 design 검수 사항이다. 연출·드라마·비주얼 세 스킬의 기준을 적용한 이번 자체 검수는 최종 사용자 승인을 대체하지 않는다. T12~T14의 다른 세계 제작은 시작하지 않았다.

## 자체 추론

- 공통부는 대사·길이와 공유 장면을 소유하고 세계는 8개 장면·2개 배경만 제공하도록 나눴다. 후속 세계 추가 시 기존 Root와 Shell 수정이 필요하지 않게 했다.
- C09는 직전 카메라·X·배경을 고정하고 먼지만 움직였다. 정지 검사 기준은 기존 MAD 0.1을 그대로 사용했다.
- 마지막 화면을 보존하면서 느린 카메라 규칙을 맞추기 위해 C16 복귀를 195프레임 전체에 나눴다. 마지막에는 기존 `shared/Comic`의 정적인 X를 사용했다.
- V4 키트의 타입·텍스트 렌더러를 재사용하되 V5 cut 객체를 직접 전달했다. V4 대본 싱글턴으로 대사를 조회하지 않는다.

## 명세 이탈

필수 산출물·V5 컷 길이·대사·최종 PNG 해시 계약은 충족했다. 충돌 및 작은 환경 차이는 다음과 같이 처리했다.

- V5 JSON의 C08 화면 설명에는 벽시계가 있으나, 디자인 바이블 11절은 시계를 보스 맵에서만 허용하고 이번 K8 콘티도 시계를 요구하지 않는다. C08에서 시계를 빼고 창빛·파란 칠판으로 아침을 표현했다. JSON은 수정하지 않았다.
- 감독 스킬이 참조하는 `07_STYLE_LOCK.md`가 없어 이번 명세가 직접 지정한 T10 K8·K3 원본과 09 콘티를 적용했다.
- Remotion 스킬 문서 버전 4.0.534와 설치 버전 4.0.542의 차이는 기존 설치와 로컬 API를 확인해 처리했다. 설치·업그레이드는 하지 않았다.
- `actions.png`, 실제 프레임·알파·모션 증거, 압축 비교 및 프리뷰 보존 파일은 허용된 출력 폴더 안에 추가했다. 75프레임 pilot을 최종 영상으로 제출하지 않았다.

## 알려진 문제

최종 자동 검증 실패는 없다. Studio 전용 도구의 UI 확인 제한, H.264 손실 압축에 따른 PNG와의 픽셀 차이, 최종 미술 승인 미실시는 위의 검증 한계와 TODO에 구분했다. 인증·로그인·계정 설정·유료 API·외부 업로드·음성 제작을 수행하지 않았다. 사용자 승인된 내장 이미지 생성 이외의 외부 서비스 호출은 하지 않았다.

## commit 여부

**Git 명령·stage·commit·push를 실행하지 않았다.** 새 저장소·복제본·worktree·다른 에이전트·새 DispatchDock 전달도 만들지 않았다. 기존 T11 실행 기록을 확인한 뒤 같은 폴더에서 순차 작업했다. 이 작업은 T11 산출물과 검증·보고서 제출로 종료한다.
