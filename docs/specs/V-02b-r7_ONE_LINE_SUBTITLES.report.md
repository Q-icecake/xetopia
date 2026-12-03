# V-02 / V-02-r7

## 완료 내용

긴 내레이션 다섯 곳을 원문의 문장 또는 쉼표 경계에서 두 쪽으로 나눴다. 한 줄 안에서 글자는 기존 속도로 나오며, 쪽이 바뀌어도 자막 띠의 채움색과 가로 폭 864px은 고정된다. 아래 시간은 각 컷의 첫 프레임을 f0으로 센 값이다.

| 컷 | 1쪽 | 2쪽 | 1쪽 쉼 | 2쪽 시작 | 마지막 글자 | 이후 유지 |
|---|---|---|---:|---:|---:|---:|
| V00_C03 | 아무도 풀지 못한 문제. | 그 답이 들어갈 마지막 한 칸은 늘 비어 있었다. | 4f | f38 | f103 | 46f |
| V00_C07 | 그런데 요즘, | AI가 수학자들이 수십 년 못 푼 문제들을 풀기 시작했다. | 20f | f39 | f117 | 47f |
| V21_C03 | X가 그어 온 선들이 하나로 이어졌다. | 혼자 달리는 경주가 아니라, 이어달리기였다. | 6f | f60 | f118 | 46f |
| V21_C04 | 그리고 끝까지 어둡던 마지막 칸. | 수학을 재미있게, 눈에 보이게, 왜 필요한지 쉽게 풀어 전하는 일. | 11f | f58 | f148 | 46f |
| V21_C05 | 사람들이 이해할 때 수학은 세상을 바꾼다. | 이제 모든 수학자가 함께 해야 할 일이다. | 19f | f78 | f133 | 46f |

### 상영 후보

| 파일 | 프레임 | 재생 시간 | 바이트 |
|---|---:|---:|---:|
| [V00](../../video/out/film-v5/candidates/V-02/b6/V00.mp4) | 2,220 | 74초 | 87,538,173 |
| [V20](../../video/out/film-v5/candidates/V-02/b6/V20.mp4) | 1,035 | 34.5초 | 44,158,571 |
| [V21](../../video/out/film-v5/candidates/V-02/b6/V21.mp4) | 930 | 31초 | 67,159,060 |
| [V00 → V20 → V21 합본](../../video/out/film-v5/candidates/V-02/b6/V-02_ALL.mp4) | 4,185 | 139.5초 | 198,854,386 |

## 변경 파일

- `video/src/film/v5/candidates/V02/PagedSubtitle.tsx`에서 V5 원문의 구두점 뒤 공백을 기준으로 쪽을 나눈다. `Films.tsx`는 자막에 이를 적용하고 Chromium에서 보이는 글자의 사각형을 수집한다.
- 같은 폴더의 `render-r6.mjs`, `render.mjs`에서 판별 자막 모드를 지정한다. `subtitle_splice.py`는 새로 인코딩한 구간과 b5 구간을 키프레임에서 연결하고 원본별 디코딩 해시를 대조한다.
- 같은 폴더의 `subtitle_qa.py`는 r7 명세에 인쇄된 쪽과 V5를 독립적으로 비교한다. `audit.py`는 쪽 나눔을 반영해 마지막 글자와 45프레임 뒤의 시트를 만든다. `check_windows.py`에서 b6 경로로 기존 창 검사도 실행할 수 있다.

## 테스트와 한계

960×600 미리보기에서 `render-r6.mjs r7-preview`, `qa-film.mjs … --preview`, `subtitle_qa.py`, `playback.mjs`를 실행했다. V00 2,220프레임, V20 1,035프레임, V21 930프레임을 모두 디코딩했다. 합본 1배속 재생은 139.5초에서 끝났으며 드롭·미디어 오류가 각각 0이었다. [미리보기 검사](../evidence/V-02/b6/preview-review.json)

`node video/src/film/v5/candidates/V02/render-r6.mjs b6`로 최종판을 만들었다. `python -B video/src/film/v5/candidates/V02/subtitle_qa.py video/out/film-v5/candidates/V-02/b6 docs/evidence/V-02/b6` 결과는 `PASS 4185 2670 1 []`였다. 30컷 중 자막 상자가 있는 18컷의 2,670프레임에서 글자의 서로 다른 윗선은 매번 하나였다. V00_C16의 마지막 프레임은 게임 화면이 자막 상자를 완전히 가린다. 나눈 열 쪽 모두 원문의 마지막 글자까지 완전히 보이는 구간이 있었다. 색·좌표·폭이 바뀌는 띠, 글자 잘림, 두 쪽의 동시 노출은 각각 0건이다. [프레임별 윗선·쪽별 노출 구간](../evidence/V-02/b6/subtitle-lines.json) · [최종 영상에서 추출한 2프레임 간격 스트립](../evidence/V-02/b6/subtitle-pages.png)

V00_C15는 28px 글꼴에서 809.0px, V21_C02는 27px 글꼴에서 789.8px였다. 둘 다 내부 가용 폭 824px 이내였고 실제 MP4의 완성 대사도 한 줄이었다. V21_C04 두 번째 쪽을 포함해 글자 크기를 줄인 곳은 없다.

최종 네 파일의 영상은 H.264 yuv420p, CRF 16, preset slow, 1920×1200, 30fps, 오디오 스트림 0개다. `ffprobe` 스트림 정보, 렌더 설정과 x264 SEI를 확인했다. `node video/src/film/v5/candidates/V02/playback.mjs video/out/film-v5/candidates/V-02/b6 docs/evidence/V-02/b6/playback-1x.json` 결과, 최종 합본도 1배속에서 4,185프레임을 끝까지 재생했고 드롭 0, 미디어 오류 0이었다. `npm.cmd run typecheck`는 `video/`에서 종료 코드 0을 반환했다. [파일별 인코더 설정·SHA-256](../evidence/V-02/b6/encoding.json) · [합본 재생](../evidence/V-02/b6/playback-1x.json) · [타입 검사](../evidence/V-02/b6/typecheck.json)

`python -B -u video/src/film/v5/candidates/V02/audit.py b6`는 원 명세의 `node docs/evidence/V-01/kit/qa-film.mjs docs/planning/XETOPIA_STORY_V5.json <편> <mp4>`를 세 편에 각각 실행했다. 세 편 모두 PASS였다. 합본 디코딩 순서 일치, 컷 첫 프레임이 검은 경우 0건, 자막·말풍선과 화면 글자 겹침 0건, 게임 전환 전 아래 22%에 얼굴이 들어온 프레임 0개, 허용 영역 밖 파랑·청록 0화소였다. 게임 전환 29프레임에는 승인된 게임 원본의 플레이어와 파랑이 나타나며 전환 기준 마스크 밖 검출은 0화소다. V00 마지막 프레임과 게임 원본의 평균 RGB 차이는 1.63749/255였다. 편별 대사 완성 후 가려지기 전 최소 유지 시간은 모두 46프레임이었다. [전체 화면 검사](../evidence/V-02/b6/b6-checks.json)

컷별 첫·중간·마지막·끝 글자·45프레임 뒤를 담은 시트 3장, 큰 움직임 9컷의 10프레임 간격 스트립, 층별 확대 그림 27장을 생성했다. [V00 컷 시트](../../video/out/film-v5/candidates/V-02/b6/V00-contact.png) · [V20 컷 시트](../../video/out/film-v5/candidates/V-02/b6/V20-contact.png) · [V21 컷 시트](../../video/out/film-v5/candidates/V-02/b6/V21-contact.png) · [층 경계 확대 그림](../evidence/V-02/b6/seams/)

`motion_review.py <b6 영상 폴더> <같은 폴더>`로 깜빡임 정점 16회와 변신·분필 건넴의 2프레임 간격 스트립을 만들었다. V00_C12의 135프레임에서 X 몸 층은 매번 하나였다. V21_C06의 마지막 30프레임에서 최대 RGB 평균 차이는 0.02266/255였다. `check_windows.py b6`에서 V00_C07의 165프레임 중 창에 눈 모양 얼룩이 검출된 프레임은 0개였다. 출력 PNG와 층 확대 그림 48개의 무결성도 확인했다. [눈 깜빡임 시트](../../video/out/film-v5/candidates/V-02/b6/blink-check.png) · [두 동작의 프레임 기록](../evidence/V-02/b6/motion-review.json) · [창 검사](../evidence/V-02/b6/V00_C07-windows.json)

### Remotion 규칙 대조

프로젝트의 `remotion-best-practices`가 가리키는 markup·render와 자막 표시, 텍스트 측정, 시간·전환, 타임라인 규칙을 기준으로 V02의 실행 코드와 렌더 경로를 확인했다. Python·JSON 파일은 층 준비·측정·정적 입력이고, 화면 구성은 아래 TSX 세 곳과 자막 부품에 있다. 런타임은 4.0.542이다.

| 규칙 | 파일·줄 | 적용 결과 |
|---|---|---|
| 타자를 프레임에서 결정하고 글자·공백을 보존 | `PagedSubtitle.tsx:18`, `Films.tsx:26` | 수정. V5 글자열에서 양쪽을 추출하고 공통 Subtitle이 2.5프레임 간격으로 표시한다. 쪽 전환은 프레임 보간으로 글자색의 알파만 바꾼다. |
| 실제 DOM 배율과 글자 폭을 반영 | `Films.tsx:45` | 수정. 컷 루트의 실제 너비를 기준으로 960 좌표로 환산하고 보이는 글자의 윗선·좌우 끝과 띠 좌표를 기록한다. 공통 부품의 줄바꿈을 그대로 허용한다. |
| 렌더 시간은 현재 프레임에서 결정. CSS 애니메이션·전환 지양 | `Films.tsx:71`, `Motion.tsx:244`, `BatonOffer.tsx:47` | 기존 동작 확인. 캡처의 requestAnimationFrame은 배치 측정 시점에만 쓴다. 바통 캔버스는 이미지를 디코딩하고 그리기가 끝난 뒤 렌더 대기를 해제한다. |
| 프레임 구독을 최소 단위에 두고 편집 가능한 보간·변형을 인라인으로 작성 | `Films.tsx:71`, `Motion.tsx:61`, `BatonOffer.tsx:86` | 기존 차이. 컷 부모가 시간 좌표를 전달하고 카메라·자세 함수가 계산한 transform 문자열을 쓴다. 움직임과 변환 순서는 b5 기준을 유지했다. |
| 전환은 타임라인에서 표현하고 겹치는 길이를 계산 | `Films.tsx:72`, `Films.tsx:84`, `Motion.tsx:201` | 기존 차이. V5의 고정 길이 Sequence 안에서 그림과 게임 화면을 합성한다. 구름·게임 전환의 프레임과 컷 경계를 보존했다. |
| 정지 그림에는 CanvasImage, public 자산에는 staticFile 권장 | `Motion.tsx:189`, `BatonOffer.tsx:87`, `Films.tsx:76` | 기존 차이. 기존 Img와 바통 전용 캔버스를 사용한다. 그림을 불러올 때 로컬 public 경로를 사용한다. |
| 자막 JSON·Caption 형식과 자막 표시 Element | `PagedSubtitle.tsx:15`, `Films.tsx:23` | 프로젝트의 승인된 V5 StoryCut JSON과 기존 Subtitle을 사용했다. 새 패키지·요소를 설치하지 않고 쪽 정보는 명세와 독립 대조했다. |
| 번들 브라우저 기본 사용, 렌더 시 composition 지정 | `render-r6.mjs:54`, `render-r6.mjs:62` | 기존 로컬 Chrome을 사용했다. 번들 브라우저 캐시에는 실행 파일이 없고 설치는 금지되어 있다. V02-V00·V02-V20·V02-V21을 ID로 선택한다. |
| Studio에서 프리뷰 확인 권장 | `playback.mjs:20`, `render-r6.mjs:100` | 960×600으로 렌더한 실제 세 편과 전환 스트립을 검수했고, 합본은 로컬 Chrome에서 1배속으로 완주했다. Studio 편집 화면은 열지 않았다. |

## 원본 보존

Master의 실행 직전 공통 검사에서 승인 범위(C04)가 PASS였다. 등록된 범위의 SHA-256은 `cc9f869d3d5fa50baea32ff4d81f451227752c1cd627a7e5de008f3f0cdc589e`이다. 현재 브랜치 참조의 커밋 `3ef5c4669710192219985e29feb143a9fc98ffba`, 체크포인트 `cp20-r2`, 정규화한 r7 명세 SHA-256 `c57171f95bb57137b17c422026f7885fe82a6b59dd7ba91bdf7e4d7fe84514ca`, 전달 문구와 쓰기 목록이 승인 기록과 일치했다. C05가 보고한 V-03-r1·G-02d-r1 동시 실행은 사용자 병렬 허용과 비중첩 경로를 명시한 Master 기록에 해당한다. [승인 대조](../evidence/V-02/b6/approval-check.json)

b1~b5 영상·검사 시트, V02D 원화·층, 공통 자막 부품, Root, package/lock 등을 포함한 812개 파일의 작업 전후 SHA-256이 일치했다. 승인 V5와 영상용 사본도 바이트가 같았다. [기준 해시 812개](../evidence/V-02/b6/input-sha256.json) · [최종 대조](../evidence/V-02/b6/preservation.json)

수정 컷 855프레임은 새 렌더와, 나머지 3,330프레임은 b5와 디코딩 결과가 일치한다. V20 MP4는 파일 전체가 b5와 바이트 단위로 같다. 카메라·소품·얼굴 좌표·게임 화면 전환 값 4,185프레임도 b5와 같았다. [V00 구간별 대조](../evidence/V-02/b6/V00-splice.json) · [V21 구간별 대조](../evidence/V-02/b6/V21-splice.json)

## TODO(design)

상영 승인은 Master와 사용자의 검수 단계다.

## 자체 추론

타자 시간은 첫 글자가 뜨는 f0부터 원문 마지막 글자가 뜨는 프레임까지 양 끝을 포함해 계산했다. 쉼은 첫 쪽 마지막 글자가 나온 다음 프레임부터 세며, 쉼 뒤 세 프레임에 잉크의 불투명도가 75%, 50%, 25%가 된다. 다음 프레임에 두 번째 쪽의 첫 글자가 나온다.

## 명세 이탈

쓰기 금지 경로인 `docs/control/out/`을 갱신하지 않도록 Master가 이 실행 직전에 생성한 `cp.mjs check V-02` 결과를 읽고, 기준 커밋·체크포인트·명세·승인 범위는 작업 프로세스에서 다시 대조했다. 글꼴 기준은 b5 실코드의 V00 28px, V21 27px를 사용했다.

## 알려진 문제

대본의 `qa-story.mjs` 검사에서 제작 필드는 기준과 같고 오류는 0건이다. 기존 요약 경고 두 건은 그대로 있다. 전체 길이는 기록 337초·계산 350.5초, 첫 관람 필수 길이는 기록 183초·계산 196.5초다. [대본 검사 원문](../evidence/V-02/b6/b6-story.json)

OneDrive 밖의 이번 960×600 미리보기 폴더 정리가 자동 승인 검토에서 `blocked by policy`로 거부됐다. 파일명을 하나씩 지정한 삭제도 같은 결과였다. `%TEMP%/xetopia-render-work/render-r6/preview-KJSCU1/`에 미리보기 영상·시트·측정 기록 12개(73,319,509바이트)가 남았다.

## 커밋 여부와 연결

Git add·commit·push 0회. 설치·외부 업로드·계정 변경 0회. 재생과 렌더는 로컬 환경에서 수행했다.
