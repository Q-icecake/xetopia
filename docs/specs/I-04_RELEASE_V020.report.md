# I-04 · I-04-r1

## 완료 내용

cp22-r2로 [웹판](../../release/v0.2.0/web/)과 [Windows ZIP](../../release/v0.2.0/XETOPIA-v0.2.0-Windows.zip)을 만들었다. 로컬 배포 검사와 초판 재생성 검사를 통과했다. 검사 사본 정리는 실행 환경의 삭제 거절로 남았다.

| 배포물 | 파일 수 | 바이트 |
|---|---:|---:|
| Pages용 web | 134 | 97,217,122 |
| 가장 큰 웹 파일 · V00 오프닝 | 1 | 10,202,761 |
| Windows 폴더 | 136 | 202,683,871 |
| Windows ZIP | 1 | 133,312,219 (127.14 MiB) |
| 안내 그림 | 3 | 538,006 |
| 한국어 릴리스 노트 | 1 | 3,730 |
| 시작하기.txt | 1 | 565 |

ZIP SHA-256은 `c102402a084fefdf4b9bb0194326e02101f4daf6be5db33cd544994b93ac2db0`이다. Windows 실행 파일 SHA-256은 `dcaf8dfa0f68d02252a559e5df3ad29bd6b128d5f91e8a8c8db1f9265e39830b`이다.

## 변경 파일과 Git 인계

| Master가 Git에 넣을 경로 | 내용 |
|---|---|
| `release/v0.2.0/web/**` | 숨김 파일 `.nojekyll`을 포함한 웹 파일 전체 |
| `release/v0.2.0/guide/{extract,smartscreen,opening}.png`, `release/v0.2.0/{.gitignore,RELEASE_NOTES_KO.md,시작하기.txt}` | Windows 안내 그림 2장, 새 오프닝 본편에서 뽑은 그림 1장, 한국어 안내와 추적 제외 규칙 |
| `.github/workflows/pages.yml` | 감시 경로와 업로드 경로 모두 v0.2.0 웹 폴더로 변경 |
| `tools/release/{build,playtest,check-windows,audit,verify-web}.mjs` | 버전·체크포인트별 빌드, 웹·Windows 실행 검사, 배포 무결성 검사 |
| `docs/evidence/I-04/` 최상위 파일 21개 | `.gitignore`, `checkpoint-{before,after}.json`, `v010-{before,after,rebuild}.json`, `sea-config.json`, `web-integrity.json`, `zip-list.json`, `git-exclusion.json`, `package-audit.json`, `regression.json`, `opening-levels.txt`, `{web,windows}-playtest.json`, `windows-zip.json`, `{web-opening,windows-opening,first-chest-film,phone-landscape,tablet-landscape}.png` |
| `docs/specs/I-04_RELEASE_V020.report.md` | 이 보고서 |

| Git에서 제외할 경로 | 용도 |
|---|---|
| `release/v0.2.0/XETOPIA-v0.2.0-Windows.zip` | GitHub Release 첨부 전용 |
| `release/v0.2.0/windows/**` | ZIP과 대조한 압축 전 사본 |
| `docs/evidence/I-04/{rebuild-i04,unpacked,browser-work,windows-browser-work}/` | 로컬 검사 임시 경로 |

Git이 샌드박스 계정의 저장소 소유권 차이로 상태 조회를 거절했다. 현재 인덱스의 서명·버전·체크섬과 경로 2,917개를 읽기 전용으로 검사했다. v0.2.0 아래 추적 중인 파일은 0개였고, 배포 폴더의 전용 `.gitignore`에서 Windows 폴더와 ZIP의 정확한 경로를 확인했다. [Git 제외 검사](../evidence/I-04/git-exclusion.json)

## 테스트와 한계

| 검사 | 실행과 관찰 결과 |
|---|---|
| 제작 | Windows x64 Node v26.12.1에서 `node tools/release/build.mjs build v0.2.0 cp22-r2` 실행 후 같은 인자로 `zip`, `preserve`를 실행했다. 기존 FFmpeg로 오프닝 안내 그림을 생성했다. |
| 웹 파일 | `node tools/release/verify-web.mjs` 통과. manifest의 48개 중 45개가 원본과 바이트 일치했다. HTML 2개와 음원 경로를 쓰는 JS 1개는 R-01의 링크·뒤로 가기 보정만 역으로 적용해 원본 해시와 대조했다. 음원·크레딧 등을 포함한 추가 파일 86개는 초판과 일치했다. 웹 파일 모두 50,000,000바이트 이하다. [파일 검사](../evidence/I-04/web-integrity.json) |
| 영상과 웹 실행 | `node tools/release/playtest.mjs v0.2.0` 통과. Edge 158.0.4370.45에서 임의 루프백 포트의 `/xetopia/`로 실행했다. 자동 재생을 제한한 새 브라우저 세션에서 첫 오프닝에 Esc를 눌러도 계속 시청해야 했고, 재생 버튼을 누르자 음소거 해제·양의 볼륨·오디오 디코딩과 영상 시간 진행을 확인했다. V00을 끝까지 본 후 실제 키 입력으로 첫 상자를 열었다. V01을 첫 실행에서 Esc, 새 캠페인에서 오른쪽 아래 버튼으로 넘겼고 두 번 모두 퍼즐 창이 열렸다. 단독 페이지 새로고침·뒤로 가기, 휴대폰·태블릿 가로 크기의 첫 화면도 확인했다. 콘솔·페이지 오류, HTTP 오류, 외부 요청은 모두 0건이었다. [브라우저 검사](../evidence/I-04/web-playtest.json) |
| 영상 25편 | V00~V24 각각에 대해 번들에 들어 있는 상대 URL을 확인하고, 웹 하위 경로에서 받은 HTTP 200 응답 본문 전체를 패키지 파일과 대조했다. FFprobe에서 V00의 H.264와 AAC를 확인했다. FFmpeg로 74초 전체를 읽었을 때 평균 −18.6 dB, 최대 −1.7 dB였다. 스피커 청취 및 25편 전체의 게임 내 도달·완주는 미검증이다. [오디오 측정](../evidence/I-04/opening-levels.txt) |
| ZIP과 EXE | Python 표준 `zipfile`로 중앙 목록과 Windows 폴더를 대조한 뒤 136개 항목의 CRC32·바이트를 확인해 새 폴더에 풀었다. `node tools/release/check-windows.mjs v0.2.0` 통과. 빈 PATH에서 추출본이 5173을 피해 5174로 열렸고, HTML 200 본문과 영상 206 응답 바이트가 배포판과 일치했다. Edge에서 오프닝 영상·오디오 재생을 확인하고 EXE 종료 후 연결 종료도 확인했다. 이 실행은 자동 검사이며 다른 PC에서의 더블클릭·SmartScreen 표시는 미검증이다. [ZIP 목록](../evidence/I-04/zip-list.json) · [Windows 검사](../evidence/I-04/windows-zip.json) |
| 안내와 문자열 | ZIP 안팎의 시작 안내가 같은 5줄이었다. `node tools/release/build.mjs notes v0.2.0 cp22-r2`의 ZIP 링크와 그림 3개 태그 주소를 확인했다. `node tools/release/audit.mjs v0.2.0`에서 Windows 파일 136개 및 안내·그림 5개에 대한 계정 경로·전화번호·새 인증정보 패턴 검출은 0건이었다. 라이브러리 및 안내에 포함된 외부 주소 문자열은 집계했다. [문자열 검사](../evidence/I-04/package-audit.json) |
| 비덮어쓰기 회귀 | 아래 명령의 종료 코드는 1이었다. 총 187개 중 185개 통과, 기존 `quiz-theme.test.mjs` 실패 2건으로 명세 기준과 일치한다. 테스트 원문 출력은 저장하지 않고 집계와 실패 파일명만 남겼다. [회귀 결과](../evidence/I-04/regression.json) |

```powershell
node --test game/verification/session.test.mjs game/verification/guide.test.mjs game/verification/learning.test.mjs game/verification/video-proof.test.mjs game/verification/sudoku-challenge.test.mjs game/world/tests/*.test.mjs
```

## 원본 보존

승인 기준 커밋 `64e5c7741819e9d9ec4b34833e4a00aab20849ed`을 HEAD 참조 파일에서 확인했다. I-04 명세·승인 범위·전달 문장 해시가 일치했다. Master가 실행한 `cp.mjs check I-04` 기록은 FAIL 0건, 종합 WARN이었다. 경고는 C01 미설정, C08 검사 범위 제한, C09 충돌 사본 후보, C13 디자인 선호·검수 표제 누락이었다. 검사기가 보호된 `docs/control/out/`에 쓰므로 기존 기록을 읽었다.

cp22-r2의 manifest 포함 49개 파일 전체 digest는 작업 전후 `5b8f7ccd8f75d6fe776dfcec6ae5d0cfdf9a1862dd31976046d2b47ff1e418b7`이었다. [제작 전](../evidence/I-04/checkpoint-before.json) · [제작 후](../evidence/I-04/checkpoint-after.json)

초판 검사는 `node tools/release/build.mjs build v0.1.0 cp21-r3 rebuild-i04`에 이어 같은 인자로 `zip`, `preserve`를 실행했다. cp21-r3 기준 digest가 일치했다. 기존 v0.1.0 전체의 작업 전·후 및 독립 재생성 결과는 모두 228개 파일, 경로·파일 SHA-256 쌍의 digest `41634563009beb7e2e581b6758b1aae364babbe185fd2a8849f6c6c030669cf6`으로 같았다. ZIP·EXE·안내 그림도 비교 대상에 포함했다. [작업 전](../evidence/I-04/v010-before.json) · [작업 후](../evidence/I-04/v010-after.json) · [재생성 대조](../evidence/I-04/v010-rebuild.json)

## TODO(design)

Master의 공개 릴리스 본문 검수와 게시가 남았다. 본문에 첫 시청 필수 6편과 새로고침 시 첫 시청 기록이 초기화되는 동작을 안내했다. [한국어 릴리스 노트](../../release/v0.2.0/RELEASE_NOTES_KO.md)

## 자체 추론

초판 브라우저 검사의 ‘뒤로 간 뒤 오프닝을 즉시 건너뛴다’는 가정을 cp22-r2에서 재검토했다. 뒤로 가면 새 캠페인에서 다시 첫 시청이 시작되어 첫 시도에서는 버튼 대기가 시간 초과됐다. 검사를 실제 동작에 맞춰 오프닝을 다시 완주하도록 고친 후 통과했다.

## 명세 이탈과 알려진 문제

임시 생성은 명세 4절이 허용하고 샌드박스가 쓸 수 있는 `docs/evidence/I-04/` 안에서 진행했다. 자동 실행 정책이 확인된 임시 경로의 삭제 명령을 거절해 `rebuild-i04/`와 `unpacked/`가 남았다. 두 브라우저 작업 폴더는 비어 있다. 이 네 경로 모두 증거 폴더의 `.gitignore`로 제외했다. 다른 PC, 실제 모바일 기기, 공개 Pages와 GitHub 다운로드 경로는 미검증이다.

## 커밋·인증·연결

커밋 없음. Git stage·push·tag, GitHub Release 생성·인증·외부 업로드, 설치, package·lock 변경은 수행하지 않았다. 배포 실행 검사는 로컬 루프백에서 마쳤다.
