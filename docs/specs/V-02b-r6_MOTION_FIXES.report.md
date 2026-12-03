# V-02 / V-02-r6

## 완료 내용

30컷의 움직임 결함 네 가지를 수정하고 b4 검수 뒤 허용된 보완 1회로 b5를 만들었다. 최종 상영 후보는 V00 → V20 → V21 순서의 139.5초 무음 영상이다. [최종 합본](../../video/out/film-v5/candidates/V-02/b5/V-02_ALL.mp4) · [깜빡임 검사 시트](../../video/out/film-v5/candidates/V-02/b5/blink-check.png)

| 수정 항목 | 최종 영상에서 확인한 결과 |
|---|---|
| 눈 깜빡임 | 눈 자리를 주변 몸의 명암과 결로 메우고 원화에서 분리한 눈을 같은 몸 좌표에 얹었다. 감은 순간 두 눈에 모델 시트의 짙은 갈색 가로선이 하나씩 남는다. 11컷의 16회 정점을 확대해 확인했다. 첫 정점은 컷에 따라 f64~90, 두 번째가 있는 컷의 간격은 65~82프레임이다. C06은 한 번만 깜빡이고 C09·C11·C12는 기존 정적·수면 규칙을 유지한다. |
| V00_C07 창 앞 얼룩 | X 오른눈의 투명한 구멍을 메우고 창 여섯 곳에서 실제로 빛을 내는 화소만 점등했다. 165프레임 모두를 카메라 위치에 맞춰 비교했다. 같은 검사에서 어두운 얼룩이 잡힌 프레임은 b3 102개, b5 0개였다. [검사 수치](../evidence/V-02/b5/V00_C07-windows.json) |
| V00_C12 변신 | 회색 X를 줄이면서 f66~70에 소용돌이 빛을 올렸다. 가장 밝은 f68에 꿈 X로 교체한다. 135프레임 모두 X 몸 층이 정확히 하나였고, 마지막 15프레임의 구름 전환을 보존했다. [전체 컷 2프레임 스트립](../../video/out/film-v5/candidates/V-02/b5/V00_C12-2f-full.png) |
| V21_C06 분필 건넴 | 발과 얼굴의 대응점을 따라 두 자세를 이어 붙였다. f48~55에 몸이 뒤로 기울고, 앞으로 내밀 때 분필 끝의 빛이 f65~69에 커진다. 마지막 30프레임의 자세·분필·먼지는 고정된다. 디코딩 뒤 이 구간의 최대 RGB 평균 차이는 0.02266/255였다. [전체 컷 2프레임 스트립](../../video/out/film-v5/candidates/V-02/b5/V21_C06-2f-full.png) |

### 파일 크기

네 영상 모두 H.264 yuv420p, CRF 16, preset slow, 1920×1200, 30fps다. 합본 크기는 b3의 4,064,009,099바이트에서 95.17% 줄었다. [파일별 SHA-256·인코더 기록](../evidence/V-02/b5/encoding.json)

| 영상 | 초 | 프레임 | 바이트 |
|---|---:|---:|---:|
| [V00](../../video/out/film-v5/candidates/V-02/b5/V00.mp4) | 74 | 2,220 | 87,136,625 |
| [V20](../../video/out/film-v5/candidates/V-02/b5/V20.mp4) | 34.5 | 1,035 | 44,158,571 |
| [V21](../../video/out/film-v5/candidates/V-02/b5/V21.mp4) | 31 | 930 | 65,157,022 |
| [합본](../../video/out/film-v5/candidates/V-02/b5/V-02_ALL.mp4) | 139.5 | 4,185 | 196,451,051 |

## 변경 파일

- [V02 코드](../../video/src/film/v5/candidates/V02/)의 장면 구현은 `Motion.tsx`, `Films.tsx`, `BatonOffer.tsx`, `offer-mesh.json`, `blink-timing.json`이다. 층 생성과 마감은 `repair_plates.py`, `rim_paint.py`, `refine_handoff.py`에 있다. 기존 `finish.py`에는 b3 전용이라는 설명을 추가했다.
- [같은 코드 폴더](../../video/src/film/v5/candidates/V02/)의 렌더·검사 파일은 `render.mjs`, `render-r6.mjs`, `audit.py`, `motion_review.py`, `check_windows.py`, `playback.mjs`다.
- [r6 층과 출처](../../video/public/art/film-v5/V02D/motion/r6/provenance.json)에는 PNG 59장의 원본·상위 판·SHA-256을 추적할 수 있는 기록이 있다. b4 렌더 당시의 출처 기록도 보존했다. [b4 출처 사본](../evidence/V-02/b4/provenance-at-render.json)
- 각 판 폴더에 MP4 4개, 편별 접촉 시트, 움직임 큰 9컷의 10프레임 스트립, 깜빡임 시트, 두 전환의 2프레임 스트립을 저장했다. 검사용 확대 그림과 검사 JSON은 판별 증거 폴더에 있다. [b4 영상](../../video/out/film-v5/candidates/V-02/b4/) · [b5 영상](../../video/out/film-v5/candidates/V-02/b5/) · [b4 증거](../evidence/V-02/b4/) · [b5 증거](../evidence/V-02/b5/)

## 테스트와 한계

| 실제 명령 | 결과 |
|---|---|
| `node video/src/film/v5/candidates/V02/render-r6.mjs preview`와 `playback.mjs` | 960×600 세 편 완주. 합본 1배속에서 4,185프레임, 드롭 0, 미디어 오류 0. [미리보기 증거](../evidence/V-02/b4/preview.json) |
| 같은 렌더러에 `b4`, 이어서 `b5` 전달 | b4에서 30컷 전체 렌더. b5는 V00 마지막 195프레임과 V20을 새로 인코딩했다. V00 앞 2,025프레임의 압축 영상 데이터와 V21 MP4 전체는 b4와 동일하다. [V00 비교](../evidence/V-02/b5/V00-prefix.json) |
| `node docs/evidence/V-01/kit/qa-film.mjs docs/planning/XETOPIA_STORY_V5.json <편> <MP4>` | b4·b5에서 V00·V20·V21 각각 PASS. 디코딩 프레임 수, 크기, 30fps, 무음, 길이 일치. |
| `python -B -u video/src/film/v5/candidates/V02/audit.py b4` 및 `b5` | b5 전체 4,185프레임을 디코딩하고 Chromium 배치와 대조했다. 글자 누락·겹침 0, 첫 프레임이 검은 컷 0, 게임 전환 전 아래 22%에 얼굴이 들어간 프레임 0. 대사가 모두 보이는 최단 유지 시간은 편별 49·46·46프레임. 합본 디코딩 순서 일치, 층 경계 확대 그림 27개. [b4 검사](../evidence/V-02/b4/b4-checks.json) · [b5 검사](../evidence/V-02/b5/b5-checks.json) |
| `motion_review.py`, `check_windows.py b5`, `playback.mjs` | 깜빡임 정점 전후, 전환 직전·정점·직후와 전체 컷을 검토했다. 최종 합본 1배속 139.5초 재생에서 드롭 0, 미디어 오류 0. [시트 자료](../evidence/V-02/b5/motion-review.json) · [재생 기록](../evidence/V-02/b5/playback-1x.json) |
| `npm.cmd run typecheck` (`video/`) | b4·b5 종료 코드 0. [최종 타입 검사](../evidence/V-02/b5/typecheck.json) |

b4는 게임 전환 전 V20_C07·C08에서 AI 영역 밖 파랑·청록 3,056화소가 나왔다. b5에서는 기록판 조각과 X 가장자리 층 8장의 색을 복원했다. RGB가 바뀐 입력 텍셀은 126,814개이며 알파는 8장 모두 원래 값과 일치한다. 최종 영상의 게임 전환 전 비허용 색 검출은 0화소다. [층별 측정](../evidence/V-02/b5/rim-paint.json)

b4의 게임 전환 마지막 3프레임에서는 보라색 테두리 78화소가 인코딩 후 원본 허용 영역 밖의 파랑으로 분류됐다. b5에서 왼쪽 테두리의 원본 텍셀 689곳에 대응하는 인코더 입력만 조정했다. 5프레임에 걸친 수정 합계는 출력 해상도에서 13,780화소이며, 회색으로 중성화한 화소는 0개다. 최종 전환에서 원본 색 영역 밖 검출은 0화소다. 마지막 프레임과 `handoff.png` 2배 정수 확대본의 RGB 평균 절대 차이는 **1.63749/255**로 목표 2 이하다. [마감 기록](../evidence/V-02/b5/V00-finish.json)

## 원본 보존

승인 커밋 `3ef5c4669710192219985e29feb143a9fc98ffba`, 체크포인트 `cp20-r2`, 정규화한 r6 명세 해시 `55af2da7f2a2de5ce924efafd32da51118ee9d749edfde9c4067356624e9f4f4`가 일치했다. b1~b3 영상 12개를 포함한 기준 해시 606개에서 차이가 없었다. `Root.tsx`와 이전 시트 45장도 다시 대조했다. 승인 대본과 영상용 대본 사본의 바이트가 일치했다. [기준 검증](../evidence/V-02/b4/input-integrity.json) · [최종 대조](../evidence/V-02/b5/input-integrity.json)

## TODO(design)

Master의 장면별 연출 검수와 사용자의 상영 승인이 남는다.

## 자체 추론

닫힌 선의 갈색은 X 모델 시트의 눈에서 추출했다. 창의 어두운 얼룩은 카메라와 정렬한 여섯 창에서 점등 전후 양쪽보다 휘도가 18 넘게 낮아지는지 측정하고 실제 프레임과 함께 확인했다. 마지막 프레임의 질감을 보존하기 위해 CRF 16·slow에 grain 튜닝을 사용하고 마지막 게임 화면을 독립 프레임으로 인코딩했다.

## 명세 이탈

공통 규칙의 필수 명령 `node tools/control/cp.mjs check V-02`가 허용 산출물 밖의 `docs/control/out/check-V-02.json`을 자동 갱신했다. 종료 코드는 1이었다. C04는 샌드박스 Git 조회 실패, C05는 현재 실행의 프로세스 조회 실패였다. 브랜치 참조·승인 해시·체크포인트를 직접 읽어 대조했고, 차단 목록의 유일한 실행 `V-02-r6`는 DispatchDock 등록 PID 45612와 실제 시작 시각이 일치했다. 렌더에는 기존 로컬 Chrome을 사용했다. [공통 검사](../control/out/check-V-02.json) · [교차 확인](../evidence/V-02/b4/input-integrity.json)

## 알려진 문제

승인된 게임 화면으로 전환하는 29프레임에는 게임 원본의 파랑과 아래쪽 플레이어 얼굴이 있다. 대본 자체 검사 `qa-story.mjs`는 제작 필드 일치와 오류 0을 반환했고, 기존 요약 경고 두 건을 유지했다. `totalDurationSec`은 기록 337초·합산 350.5초, `firstViewRequiredSec`은 기록 183초·합산 196.5초다. [대본 검사](../evidence/V-02/b5/b5-story.json)

OneDrive 밖 검사용 PNG·JPG와 임시 동영상 등 검수 파일을 삭제했고 두 임시 경로의 남은 파일 수는 0이다. 빈 폴더 정리 명령은 자동 승인 검토에서 `blocked by policy`로 거부되어 폴더만 남았다.

## 커밋 여부와 연결

Git add·commit·push 0회. 새 설치·외부 업로드·계정 변경 0회. 재생 검사는 로컬 Chrome과 루프백 HTTP에서 수행했다. 원격 Git 인증과 게임 내 통합 재생은 검사 범위 밖이다.
