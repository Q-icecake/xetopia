# E-12 Remotion 번들을 OneDrive 밖 작업 폴더로

- 역할: engineering (Codex). 명세·검수: Master Claude.
- 저장소: 메인. 기준 커밋 `712214e`.
- 모델: `gpt-6.2-sol` / `high`.
- 목적: 앞으로 렌더할 때 Remotion 번들이 `video/out` 안(OneDrive)에 쌓이지 않게 한다.
  - 지금은 렌더 스크립트 6개가 실행마다 `video/out/<실행>/bundle`(또는 `bundle-<hash>`)에 번들 전체를 새로 만든다.
  - 그 결과 번들 폴더가 96개, 12.46GB다.

## 할 일

1. `video/scripts/`의 `render-scene.mjs`, `render-v5.mjs`, `render-animatic.mjs`, `render-styles.mjs`, `render-styles2.mjs`, `compare-stage.mjs`를 고친다.
   - `bundle()`의 `outDir`와 렌더에 쓰는 `serveUrl`을 작업 폴더 아래로 옮긴다: `<작업 폴더>/<스크립트 이름>/<실행 폴더 이름>-<짧은 무작위값>/bundle`.
   - 작업 폴더는 환경변수 `XETOPIA_RENDER_WORK`로 정한다. 없으면 `path.join(os.tmpdir(), 'xetopia-render-work')`를 쓴다.
   - 작업 폴더가 `video/out` 안이거나 OneDrive 경로(경로에 `OneDrive`가 들어감) 안이면 시작하지 말고 오류로 멈춘다.
2. 공통 부분은 새 파일 `video/scripts/render-work.mjs` 하나에 둔다. 다른 새 파일은 만들지 않는다.
3. 각 실행 폴더(`video/out/...`)에 `bundle-location.json`을 새로 쓴다(`wx`). 내용:
   - 번들 절대 경로
   - 작업 폴더를 정한 방법(환경변수인지 기본값인지)
   - 번들 입력 해시: `src/`·`public/`·`package-lock.json`의 파일 경로와 SHA-256을 정렬해 만든 해시
   - 생성 시각
4. 바꾸지 않는 것:
   - 최종 MP4, render-plan, 검사 JSON, 대조표, 정지 프레임(`stills`·`qa`)의 위치와 이름. 지금처럼 `video/out`에 남긴다.
   - 기존 덮어쓰기 금지 동작(`overwrite:false`, `wx`)과 잠금 파일 동작.
   - `video/src/**`, `video/public/**`, package/lock, 렌더 설정값(해상도·fps·코덱·concurrency).
5. 작업 폴더의 번들을 지우는 코드는 넣지 않는다. 정리는 사용자 결정이다.

## 검증

1. `node --check`로 바뀐 스크립트 7개의 문법을 확인한다.
2. 실제 렌더는 **한 번만** 한다: `video/`에서 `node scripts/render-scene.mjs GALLERY`(KIT-GALLERY, 300프레임). 새 실행 폴더는 `video/out/film-v4/GALLERY/r5`여야 한다. 다른 번호가 나오면 렌더하지 말고 멈춰 보고한다. 걸린 시간을 보고하고, 기존 파일을 덮어쓰지 않는다.
3. 렌더 뒤 다음을 확인한다.
   - 새 실행 폴더 안에 `bundle` 폴더가 없다.
   - 작업 폴더에 번들이 있다.
   - `bundle-location.json`이 있다.
4. 기존 `video/out/film-v4/GALLERY/r4`와 결과를 비교한다: 프레임 수, 해상도, 길이, 같은 이름의 정지 프레임 2장 이상의 픽셀 차이(같으면 0). 차이가 있으면 원인 추정과 함께 그대로 보고한다.
5. 작업 전후로 `video/out`의 기존 파일 목록·크기·수정 시각이 바뀌지 않았음을 확인한다. 새 실행 폴더만 늘어야 한다.

## 허용·금지

- 쓰기 허용:
  - 위 6개 스크립트와 `video/scripts/render-work.mjs`
  - 새 실행 폴더 `video/out/film-v4/GALLERY/r5/**`와 렌더 잠금 파일 `video/out/film-v4/render.lock`(만들고 지우는 기존 동작)
  - 작업 폴더(OneDrive 밖)
  - `docs/specs/E-12_RENDER_WORK_DIR.report.md`
- 금지:
  - 기존 `video/out` 파일·폴더 수정·삭제·이동(기존 번들 포함)
  - `video/src`·`video/public`·package/lock 수정, 설치
  - `game/**`, `docs/control/**`, 규칙 문서
  - git 명령, 네트워크, 설정 변경
  - 렌더 2회 이상

## 보고서 (`docs/specs/E-12_RENDER_WORK_DIR.report.md`)

다음 항목을 나눠 적는다.

- 바꾼 파일과 요지
- 작업 폴더 실제 경로
- 시험 렌더 명령·시간
- 검증 1~5 결과
- 기존 파일 보존 근거
- 확인하지 못한 것

첫 줄에 작업 ID와 실제 기록명을 적는다.

<!-- cp:approval-end -->

## 실행 기록 (승인 대상 아님)

- 2026-11-20 개정: 사전 검사 C11이 쓰기 범위 `video/out/**` 안의 옛 번들 JS(라이브러리 변수 `token = createToken(` 등, 실제 비밀값 아님)에 걸렸다. C11은 경고 무시로 넘길 수 없으므로 쓰기 범위를 새 실행 폴더 하나로 좁히고 시험 렌더를 GALLERY r5로 고정했다. 범위가 바뀌어 재승인이 필요하다.

- 2026-11-20 작성: Master Claude. 사용자 승인 “네 가지 모두 승인”(E-06·E-12·세션 전환·새 세션 시험).
- 기본 작업 폴더를 `%LOCALAPPDATA%`가 아니라 OS 임시 폴더로 정했다. Codex 샌드박스가 쓸 수 있는 곳이 작업 공간과 임시 폴더이기 때문이다.
  - 사용자 계정에서는 `XETOPIA_RENDER_WORK`로 다른 곳을 지정할 수 있다.
  - 임시 폴더는 Windows가 정리할 수 있다. 번들은 소스에서 다시 만들 수 있고 입력 해시를 기록하므로 재현에는 지장이 없다.
