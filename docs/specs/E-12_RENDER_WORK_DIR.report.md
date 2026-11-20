# E-12 · E-12-r1

## 완료 내용

지정된 6개 스크립트의 직접 번들링 경로를 공통 모듈로 옮겼다. `XETOPIA_RENDER_WORK`가 설정되어 있으면 해당 경로를 쓰고, 미설정이면 `os.tmpdir()/xetopia-render-work`를 쓴다. OneDrive나 `video/out`을 가리키는 경로는 출력 폴더나 렌더 잠금을 만들기 전에 거부한다. 기존 상위 디렉터리의 실제 경로도 검사한다.

각 번들은 `<작업 폴더>/<스크립트 이름>/<실행 폴더 이름>-<임의 6자>/bundle`에 생성한다. 실행 폴더의 `bundle-location.json`은 `wx`로 기록한다. 경로, 선택 방식, 입력 SHA-256, 기록 시각을 담는다. 기존 렌더 옵션, 산출물 경로, 덮어쓰기 방지와 잠금 동작을 유지했다.

## 변경 파일

| 파일 | 요지 |
|---|---|
| `video/scripts/render-work.mjs` | 작업 경로 검사, 번들 폴더 할당, 소스 해시, Remotion 번들 생성, 위치 기록 |
| `video/scripts/render-scene.mjs` | 장면 및 GALLERY 렌더를 공통 모듈에 연결 |
| `video/scripts/render-v5.mjs` | V5 프리뷰와 최종 렌더를 공통 모듈에 연결 |
| `video/scripts/render-animatic.mjs` | 고정 출력 폴더의 animatic 번들을 공통 모듈에 연결 |
| `video/scripts/render-styles.mjs` | 스타일 프리뷰와 렌더를 공통 모듈에 연결 |
| `video/scripts/render-styles2.mjs` | 스크립트가 직접 렌더하는 B 분기를 공통 모듈에 연결 |
| `video/scripts/compare-stage.mjs` | STAGES의 렌더 분기를 공통 모듈에 연결 |
| `docs/specs/E-12_RENDER_WORK_DIR.report.md` | 실행 및 검증 기록 |

## 실제 작업 폴더 및 시험 렌더

- 기본 작업 폴더는 `C:\Users\q_ice\AppData\Local\Temp\xetopia-render-work`였다.
- GALLERY 번들 경로는 `C:\Users\q_ice\AppData\Local\Temp\xetopia-render-work\render-scene\r5-6S0Evx\bundle`이다.
- `video/`에서 `node scripts/render-scene.mjs GALLERY`를 1회 실행했다. 실행 전 다음 폴더가 GALLERY r5이고, 해당 폴더와 영화 렌더 잠금이 존재하지 않으며, KIT-GALLERY가 300프레임임을 확인했다.
- 전체 실행 시간 **66.677초**, MP4 렌더 단계 **35.6초**, 종료 코드 **0**. 출력 위치는 `video/out/film-v4/GALLERY/r5`다.

## 검증 1~5

1. **통과.** 위 스크립트 7개에 각각 `node --check`를 실행했다. 보조 검사에서 기본값, 환경변수 지정, `video/out` 경로와 대소문자가 섞인 OneDrive 경로 거부를 확인했다.
2. **통과.** `RENDER PASS out\film-v4\GALLERY\r5 300 frames, 6 stills`와 `render-result.json`의 `PASS`를 확인했다.
3. **통과.** r5에 `bundle` 디렉터리가 없고, 위 임시 경로에 번들의 `index.html`과 `public` 디렉터리가 있다. r5의 `bundle-location.json`에는 `workSource: default`, 생성 시각 `2026-11-20T16:10:15.089Z`, 입력 SHA-256 `5d221f1e7e093c6694e9dd7bb21af39445aa57e45bc631a9eddb82f9e610ebc6`이 기록됐다. r5의 별도 `render-inputs.json`에서 번들 입력 926개를 골라 경로순으로 정렬해 다시 해시한 결과와 일치했다.
4. **통과.** 두 MP4를 `ffprobe -count_frames`로 읽었다. 두 파일 모두 H.264, **300프레임, 960×600, 30 fps, 10.000초**다. MP4 파일 SHA-256도 `65d7a46d5db788e3f8b3024511ff7009ffe87aa16f838120e86ea69d08278bbc`로 일치했다. 동일한 파일명과 프레임 번호의 스틸 6쌍을 Pillow로 RGBA 픽셀 비교했다. 6쌍 모두 PNG 바이트도 일치했다.
5. **통과.** `video/out`의 기존 파일 36,806개와 폴더 1,638개를 조사했다. 새 경로는 r5 하위의 파일 15개와 폴더 2개(r5 및 stills)였고, 종료 시 영화 렌더 잠금은 해제됐다.

| 스틸 | 프레임 | 변경 픽셀 / 전체 |
|---|---:|---:|
| `stills/cut-001.png` | 15 | 0 / 576,000 |
| `stills/cut-002.png` | 75 | 0 / 576,000 |
| `stills/cut-003.png` | 135 | 0 / 576,000 |
| `stills/cut-004.png` | 165 | 0 / 576,000 |
| `stills/cut-005.png` | 225 | 0 / 576,000 |
| `stills/cut-006.png` | 285 | 0 / 576,000 |

## 원본 보존 근거

- 기존 파일의 상대 경로, 바이트 크기, 나노초 수정 시각을 포함한 목록의 작업 전후 SHA-256은 모두 `086fd33b0dc5aadf3316fd0323c9f7a1bf73b173152f2e0a8bcdf58b70e68f6f`이었다. 전체 크기는 18,651,410,580바이트였다.
- 기존 폴더 경로 목록의 작업 전후 SHA-256은 모두 `785cc805ebc62bec397540dd574ae582533cac919ff0af0ad6f3854d9a53dbba`였다.
- CP15 승인 JSON·TXT, V4·V5 기획 JSON, `video/package.json`, `video/package-lock.json`의 작업 전후 파일 SHA-256이 일치했다. 잠금 파일의 SHA-256은 `e2d33c2102cda16223326d1942b929a8292f029df7f21569124807c28c0d7f79`다.
- 기준 커밋 `712214efacfa90ed6d9087a73fc39467920691ad`은 Master가 전달 직전 실행한 `cp.mjs check E-12` 결과의 C04 통과와 작업 레지스트리로 확인했다. C05도 통과했다. 사전 검사 전체 상태는 C01 `unset`으로 WARN이었다. 현재 명세의 승인 범위 해시가 승인 기록과 일치하는지 별도로 확인했다. 이 세션의 Git ref 직접 읽기는 샌드박스에서 거부됐다.

## 자체 판단 및 알려진 문제

- `src/film/v5/render.lock`은 V5의 임시 잠금으로 보고, 기존 V5 입력 기록 방식에 맞춰 공통 입력 해시에서도 제외했다. 나머지 `src/`·`public/` 파일 및 `package-lock.json`은 상대 경로와 파일 SHA-256을 기록용 해시에 반영한다.
- Animatic은 `--stills`와 `--media`가 같은 `out/animatic-v4`를 공유한다. 두 번째 실행은 작업 경로와 입력 해시가 일치할 때 기록된 외부 번들을 재사용한다. 임시 폴더에서 번들이 사라졌으면 기록된 경로에 다시 생성한다. 입력이나 경로가 달라지면 기존 위치 기록을 보호하기 위해 오류를 낸다.
- `render-styles2.mjs`의 REAL·WIDE는 `video/src/film/styles2`에서 별도 렌더러를 실행한다. 두 렌더러는 명세의 쓰기 금지 경로에 있어 기존 방식대로 OneDrive 아래에 번들을 만든다.
- r4와 r5의 역사적 입력 목록에는 그 사이 추가·수정된 소스와 에셋이 있다. 이번 대조에서는 MP4 전체와 대응 스틸 6장의 바이트가 모두 일치했다.

## 확인하지 못한 것

- GALLERY 이외의 실제 렌더, 환경변수 지정 경로의 실제 번들 생성, animatic의 모드 간 재사용은 실행하지 않았다. 실제 렌더는 명세가 허용한 GALLERY 1회로 마쳤다.
- 기존 출력 전체의 보존 검사는 파일 목록·크기·수정 시각 기준이다. r4 MP4와 스틸 및 위 승인 원본은 별도로 내용 SHA-256도 확인했다.

별도 디자인 결정 사항 없음. 명세 밖 쓰기 없음. 계정 인증, 외부 전송, 네트워크 조회, 설치, Git 명령, stage·commit·push 없음.
