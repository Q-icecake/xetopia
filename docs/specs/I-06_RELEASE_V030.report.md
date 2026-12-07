# I-06 · I-06-r3

## 완료 내용

cp24-r1을 축제용 임시 최종판 v0.3.0으로 묶었다. Pages가 감시하고 업로드할 경로를 `release/v0.3.0/web`으로 바꿨다. Windows 배포 첨부물은 **XETOPIA-v0.3.0-Windows.zip** 한 개다. [웹판](../../release/v0.3.0/web/) · [Windows ZIP](../../release/v0.3.0/XETOPIA-v0.3.0-Windows.zip) · [한국어 릴리스 노트](../../release/v0.3.0/RELEASE_NOTES_KO.md)

| 파일 또는 폴더 | 파일 수 | 바이트 |
|---|---:|---:|
| Pages 웹판 전체 | 134 | 106,329,110 |
| 웹판 중 가장 큰 파일인 V00.mp4 | 1 | 10,833,220 |
| Windows 폴더 | 136 | 211,795,859 |
| Windows ZIP | 1 | 142,341,125 (135.75 MiB) |
| 안내 그림 | 3 | 697,691 |
| 한국어 릴리스 노트 | 1 | 4,072 |
| 시작하기.txt | 1 | 565 |
| 배포 폴더의 .gitignore | 1 | 38 |

**GitHub Release 첨부용 ZIP SHA-256**  
`1c7d807a0d0af48f0acd89b8443d2a6bbe38b1de0c123c7fa613f40d095d5873`

ZIP은 2 GB 미만이고, 웹판의 모든 파일은 50,000,000바이트 이하다. ZIP을 풀어서 실행한 EXE의 SHA-256은 `dcaf8dfa0f68d02252a559e5df3ad29bd6b128d5f91e8a8c8db1f9265e39830b`다. [배포물 크기·해시](../evidence/I-06/package-audit.json)

## 변경 파일과 Git 인계

| Master가 Git에 넣을 경로 | 내용 |
|---|---|
| `release/v0.3.0/web/**` | 숨김 파일 `.nojekyll`을 포함해 웹판 전체 134개 |
| `release/v0.3.0/guide/{extract,smartscreen,opening}.png`, `release/v0.3.0/{.gitignore,RELEASE_NOTES_KO.md,시작하기.txt}` | 새 V00 본편의 3초 지점에서 뽑은 오프닝 한 장, Windows 안내 그림 두 장, 안내문과 추적 제외 규칙 |
| `.github/workflows/pages.yml` | 버전 주석, push 감시 경로, 아티팩트 업로드 경로 |
| `tools/release/{build,zip,verify-web,audit,playtest,check-windows}.mjs` | 버전·digest 고정, 과거 재생성, 웹·영상·ZIP·오디오와 실행 검사 |
| `docs/evidence/I-06/` 최상위 파일 | `.gitignore`, `checkpoint-{before,after}.json`, `v0.1.0-rebuild.json`, `v0.2.0-rebuild.json`, `sea-config.json`, `web-integrity.json`, `zip-list.json`, `package-audit.json`, `regression.json`, `{web,windows}-playtest.json`, `windows-zip.json`, `{web-opening,windows-opening,first-chest-film,phone-landscape,tablet-landscape}.png` |
| `docs/specs/I-06_RELEASE_V030.report.md` | 이번 r3 보고서 |

| Git에서 제외할 경로 | 용도 |
|---|---|
| `release/v0.3.0/XETOPIA-v0.3.0-Windows.zip` | GitHub Release 첨부 전용 |
| `release/v0.3.0/windows/**` | ZIP과 바이트를 대조한 원본 |
| `docs/evidence/I-06/{unpacked,browser-work}/**` | ZIP 압축 해제 검사 사본, 로컬 Edge 검사 작업 폴더 |

위 제외 경로는 각 폴더의 전용 `.gitignore` 규칙에서 확인했다.

## 테스트와 한계

| 검사 | 실제 실행과 결과 |
|---|---|
| 기준과 빌드 | `.git/HEAD`가 가리키는 master ref에서 `cba78bdc12f4d26b4002bbd1b69e392eacc31068`을 확인했다. `node game/world/scripts/verify-checkpoint.mjs cp24-r1` 종료 0. Windows x64와 Node v26.12.1에서 `node tools/release/build.mjs build v0.3.0 cp24-r1`과 같은 인자의 `zip`을 실행했다. |
| 웹판 무결성 | `node tools/release/verify-web.mjs v0.3.0` 통과. manifest 48개 중 44개는 바이트 일치, HTML 2개와 JS 2개는 배포용 경로·뒤로 가기 보정을 역으로 적용한 뒤 원본 SHA-256과 일치했다. 추가 86개는 기준 파일과 같았다. 이 중 오디오 실행 모듈은 I-05의 현재 게임 파일과 대조했다. [웹 무결성](../evidence/I-06/web-integrity.json) |
| 영상과 안내 | V00~V24 각각을 cp24-r1 manifest 및 `game/media/film/s1/provenance.json`의 같은 ID에 대조했다. 웹판 영상 25/25개 SHA-256 일치. 시작 안내는 ZIP 안팎이 같은 5줄이다. `node tools/release/build.mjs notes v0.3.0 cp24-r1`의 ZIP 링크와 태그 기준 안내 그림 주소 3개를 오프라인에서 확인했다. |
| 웹 브라우저 | `node tools/release/playtest.mjs v0.3.0` 통과. 루프백 하위 경로 `/xetopia/`를 Edge 158.0.4370.45로 열었다. 자동 재생 차단 시 버튼을 눌러 V00의 실제 영상 진행과 음소거 해제·AAC 디코딩을 확인했다. 첫 시청의 Esc는 오프닝을 유지했다. 첫 상자 V01은 Esc와 버튼 각각으로 건너뛴 뒤 퀴즈가 열렸다. 두 실행에서 영상 중 음악 이득은 0.3162(−10 dB)까지 낮아졌고 0.5초 복구 후 1이었다. `film` 정지 사유가 관측된 횟수는 0이었고 같은 음악 소스의 재생 위치가 진행했다. 25개 영상 URL의 HTTP 200 본문이 배포 파일과 같았다. 새로고침·뒤로 가기 및 휴대폰·태블릿 가로 크기에서 오프닝을 확인했다. 콘솔·페이지 오류, HTTP 오류, 외부 요청 각 0건. [웹판 실행 증거](../evidence/I-06/web-playtest.json) |
| Windows ZIP과 EXE | Python 표준 `zipfile`에서 중앙 목록 136개, 각 CRC32와 모든 바이트를 대조해 새 검사 폴더에 풀었다. `node tools/release/check-windows.mjs v0.3.0`로 추출본 EXE를 빈 PATH에서 실행했다. 5173을 피해 5174에서 응답했다. HTML 200 본문과 MP4 206 구간 응답 바이트가 웹판과 일치했고, Edge에서 오프닝의 소리가 디코딩됐다. EXE 종료 뒤 연결도 종료됐다. [ZIP 내용 목록](../evidence/I-06/zip-list.json) · [EXE 실행](../evidence/I-06/windows-zip.json) · [Windows 브라우저](../evidence/I-06/windows-playtest.json) |
| 문자열 검사 | `node tools/release/audit.mjs v0.3.0` 통과. Windows 파일 136개와 노트·안내·그림 5개에서 새 인증정보·로컬 계정 경로·전화번호 패턴 검출 0건. 문서와 라이브러리에 들어 있는 URL 문자열은 집계했다. |
| 회귀 | 아래 명령으로 226건 중 224건 통과, 2건 실패, 건너뜀 0건, 종료 코드 1. 실패 파일과 위치는 `quiz-theme.test.mjs`의 11행·21행으로 I-05 기준과 같았다. 원시 TAP은 메모리에서 집계했다. [회귀 검사](../evidence/I-06/regression.json) |

```powershell
node --test --test-reporter=tap game/verification/session.test.mjs game/verification/guide.test.mjs game/verification/learning.test.mjs game/verification/video-proof.test.mjs game/verification/sudoku-challenge.test.mjs game/verification/first-action-pilot.test.mjs game/world/tests/*.test.mjs
```

## 원본 보존

`game/`, v0.1.0, v0.2.0은 읽기 전용 입력으로 사용했다. cp24-r1의 manifest 포함 49개 파일을 빌드 전후 비교했다. `node tools/release/build.mjs preserve v0.3.0 cp24-r1`에서 전체 경로와 내용의 digest가 `49d1aaa4af21c4c89f2e8bd38a69e68705284d2e9031859068b5fe9eed34446c`로 같았다. 추적 파일 기준 확인은 명세 0절에 있는 Master의 실제 계정 Git 기록을 따랐다. [작업 전](../evidence/I-06/checkpoint-before.json) · [작업 후](../evidence/I-06/checkpoint-after.json)

과거 두 판은 `node tools/release/build.mjs verify-rebuild v0.1.0 cp21-r3` 및 `node tools/release/build.mjs verify-rebuild v0.2.0 cp22-r2`로 재생성했다. 기존 체크포인트 digest를 확인하고 웹·안내 파일을 기존 폴더와 바이트 단위로 대조했다. Windows에는 같은 Node와 진입 코드로 이번에 생성한 EXE를 썼다. 재생성 ZIP의 SHA-256을 이전 배포 기록과 대조해, 명세 0절에서 제외한 기존 Windows 폴더·ZIP을 열지 않고도 압축 내용과 목록의 동일성을 확인했다.

| 버전 | 웹·안내 파일 | Windows 파일 | 재생성 ZIP SHA-256 |
|---|---:|---:|---|
| v0.1.0 | 115 | 112 | `cd03b01211d18dc0e1a780c00c15b31fd9645dab442760140572b6ab60f25142` |
| v0.2.0 | 140 | 136 | `c102402a084fefdf4b9bb0194326e02101f4daf6be5db33cd544994b93ac2db0` |

두 해시 모두 당시 배포 ZIP과 일치했다. [v0.1.0 재생성](../evidence/I-06/v0.1.0-rebuild.json) · [v0.2.0 재생성](../evidence/I-06/v0.2.0-rebuild.json)

## TODO(design)

공개 릴리스 노트 검수, GitHub Release 게시, 실제 Pages 주소에서의 확인은 Master 담당이다.

## 자체 추론

cp24-r1은 Vite가 붙인 파일명으로 영상 25개를 `assets/`에 둔다. 배포판에서는 명세가 지정한 `media/film/s1/V00.mp4`~`V24.mp4`에 한 벌만 담고 게임 번들의 URL 25개를 바꿨다. 이전 두 판의 오디오 실행 모듈은 I-05 적용 전의 SHA-256을 고정해 초판 보관본에서 읽는다.

## 명세 이탈과 알려진 문제

- §2의 OneDrive 밖 임시 폴더는 이번 샌드박스 쓰기 범위 밖이다. 두 과거 버전은 RAM에서 같은 빌드 변환과 ZIP 압축을 실행했고 프로세스 종료로 임시 내용이 해제됐다.
- Windows 검사에 사용한 `docs/evidence/I-06/unpacked/`는 자동 실행 정책이 삭제를 거절해 로컬에 남았다. 파일을 하나씩 해시 확인 후 지우는 명령도 거절됐다. 이 폴더는 Git에서 제외했다.
- 첫 웹 검사에서는 교차 전의 곡과 교차 뒤 다른 곡의 재생 위치를 비교해 실패했다. I-05의 기준대로 같은 소스의 영상 중·복구 후 재생 위치를 비교하도록 검사기를 고쳤다. Esc 실행에서 0.027초 → 0.867초, 버튼 실행에서 0.017초 → 0.547초로 진행했다.
- 기존 회귀 실패 2건이 남아 있다. 이 PC의 로컬 Edge에서 디지털 오디오 재생을 확인했다. 실제 스피커 청음, 다른 PC에서의 기본 브라우저 더블클릭·SmartScreen, 실제 휴대폰·태블릿, 공개 Pages 접속은 미검증이다.

## 커밋·인증·연결

커밋 없음. Git stage·push·tag, GitHub Release 생성, 인증·외부 업로드, 설치, package·lock 변경은 수행하지 않았다. 실행 검사의 연결은 로컬 루프백만 사용했다.
