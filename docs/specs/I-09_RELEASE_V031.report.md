# I-09 · I-09-r1

## 완료 내용

cp24-r3 고침판 v0.3.1의 웹판과 Windows x64 꾸러미를 만들었다. Pages 워크플로의 버전 주석, push 감시 경로, 업로드 경로를 v0.3.1로 갱신했다. 릴리스 노트에는 시작 전 소리 확인, 영상 뒤 상자·보상음, 스도쿠 모서리 안내를 반영했다. [한국어 릴리스 노트](../../release/v0.3.1/RELEASE_NOTES_KO.md) · [Pages 설정](../../.github/workflows/pages.yml)

**GitHub Release 첨부물**은 [XETOPIA-v0.3.1-Windows.zip](../../release/v0.3.1/XETOPIA-v0.3.1-Windows.zip) 한 개다. SHA-256은 `0a6339fc2215aa4bd4cbc088690f59241d5f48aed3f34cad9ed9811ecb455ad4`다.

| 파일 또는 폴더 | 파일 수 | 바이트 |
|---|---:|---:|
| Pages 웹판 | 135 | 106,421,058 |
| 웹판 최대 파일 V00.mp4 | 1 | 10,833,220 |
| Windows 폴더 | 137 | 211,887,807 |
| Windows ZIP | 1 | 142,420,071 |
| 안내 PNG | 3 | 697,691 |
| RELEASE_NOTES_KO.md | 1 | 4,641 |
| 시작하기.txt | 1 | 565 |
| 배포 폴더 .gitignore | 1 | 38 |

웹 파일은 모두 50,000,000바이트 이하이고 ZIP은 2,000,000,000바이트 이하다. Windows EXE의 SHA-256은 `dcaf8dfa0f68d02252a559e5df3ad29bd6b128d5f91e8a8c8db1f9265e39830b`다. [크기와 해시](../evidence/I-09/package-audit.json)

## 변경 파일과 Git 인계

| Git에 넣을 경로 | 내용 |
|---|---|
| `release/v0.3.1/web/**` | 숨김 파일 .nojekyll을 포함한 135개 전체 |
| `release/v0.3.1/guide/{extract,smartscreen,opening}.png` | v0.3.0에서 바이트 그대로 복사한 그림 3개 |
| `release/v0.3.1/{.gitignore,RELEASE_NOTES_KO.md,시작하기.txt}` | Git 제외 규칙, 한국어 노트, 5줄 안내 |
| `.github/workflows/pages.yml` | 배포 경로 |
| `tools/release/{build,verify-web,audit,playtest,check-windows}.mjs` | 버전 등록, 과거 재생성, 웹·Windows 검사 |
| `tools/release/playtest-v031.mjs`, `tools/release/verify-windows-zip.py` | 새 판의 조작·소리·겹침 검사와 독립 ZIP 판독기 |
| `docs/evidence/I-09/.gitignore`, `regression.mjs`, `regression-output.mjs` | 작업용 경로 제외 규칙과 회귀 재현 도구 |
| `docs/evidence/I-09/`의 최상위 JSON과 PNG | 체크포인트 전후, SEA 설정, 세 판 재생성, 웹·ZIP·회귀·브라우저 측정과 실행 화면 |
| `docs/specs/I-09_RELEASE_V031.report.md` | 이 보고서 |

| Git에서 제외할 경로 | 용도 |
|---|---|
| `release/v0.3.1/XETOPIA-v0.3.1-Windows.zip` | GitHub Release 첨부 전용 |
| `release/v0.3.1/windows/**` | ZIP과 대조한 Windows 실행 트리 |
| `docs/evidence/I-09/work/**` | 회귀 임시 산출물과 로컬 브라우저 작업 경로 |

## 테스트와 한계

저장소 루트에서 Node v26.12.1로 실행했다. 실행 전 HEAD ref가 `e740d85700670bb6e9e1bc9bc4ce167e338cb9ec`였고, `node game/world/scripts/verify-checkpoint.mjs cp24-r3`가 49개 파일을 통과했다. Git 추적 상태는 명세 첫머리의 Master 확인을 적용했다.

| 검사 | 결과 |
|---|---|
| 웹 무결성 | manifest 49개 중 45개가 원본과 동일하다. HTML·JS 4개는 배포 경로와 뒤로 가기 보정을 역적용한 SHA-256이 원본과 같다. 추가 파일 86개와 안내 그림 3개를 바이트 대조했다. V00~V24는 웹판·cp24-r3 manifest·영상 provenance의 SHA-256이 모두 일치했다. [웹 무결성](../evidence/I-09/web-integrity.json) |
| 배포 안내와 문자열 | 시작 안내는 ZIP 원본 트리 안팎이 같은 5줄이다. 릴리스 본문의 ZIP 링크 1개와 그림의 태그 링크 3개를 오프라인으로 확인했다. Windows 파일 137개와 공개 안내 파일 5개의 문자열 검사에서 새 인증정보·로컬 사용자 경로·전화번호 패턴 검출 0건. [패키지 검사](../evidence/I-09/package-audit.json) |
| 회귀 | 공통 회귀와 첫 행동 시범을 합쳐 247건 중 245건 통과. 실패 2건은 I-08과 같은 `quiz-theme.test.mjs` 11행·21행이다. 취소·건너뜀 0건, 종료 코드 1. 원래 단언을 실행하고 결과 두 경로만 이번 작업의 제외 폴더로 돌렸다. [명령과 집계](../evidence/I-09/regression.json) |

### 웹과 Windows 실행

설치된 Edge 158.0.4370.45로 루프백 서버의 `/xetopia/` 하위 경로를 열었다. 데스크톱 소리 확인 카드에서 **소리 들어 보기**를 눌러 영상·음악·효과음 세 구간의 표시와 마스터 출력 미터 반응을 확인했다. **시작하기**를 클릭하자 별도 재생 버튼 없이 V00이 음소거 해제 상태로 진행했고 오디오 디코딩 바이트가 증가했다. 첫 시청에서 Esc를 눌러도 오프닝이 유지됐다. 별도의 브라우저 컨텍스트에서는 첫 영상 재생에만 `NotAllowedError`를 모의해 **▶ 오프닝 보기**를 실제 클릭하고 소리 재생이 복구되는지 확인했다. [시작 화면](../evidence/I-09/web-sound-check.png) · [웹 실행 증거](../evidence/I-09/web-playtest.json)

| 배포본에서 실행한 경로 | 실측 |
|---|---|
| 첫 상자 V01 | Esc와 화면 단추 각각으로 건너뛴 뒤 퀴즈가 열렸다. 두 회차 모두 영상 중 맵 음악의 최저 이득이 0.316228(−10 dB)이었고, 0.5초 풀림 뒤 1로 복구됐다. 같은 보이스의 재생 위치가 진행했고 `film` 정지 사유 관측은 0건이었다. |
| 첫 상자 정답 뒤 V02 | 실제로 한 번 틀려 하트가 줄어든 뒤 다시 풀었다. `film-restored` 뒤 P07·W10은 각각 11ms, X03은 161ms에 한 번씩 재생됐다. 세 효과 모두 자연 종료 이벤트까지 확인했다. |
| 스도쿠 가이드 | 1366×768에서 앞선 규칙 단계를 거쳐 `corner`에 처음 들어갔다. 칸을 누르기 전에 말풍선 몸통과 꼬리를 애니메이션 두 위치에서 측정했다. 각 위치에서 모서리 16칸과의 최대 겹침이 **0px²**였고 꼬리까지 화면 안에 있었다. |
| 크기·이동·요청 | 휴대폰 844×390과 태블릿 1024×768 가로 뷰포트에서 소리 확인 뒤 오프닝이 진행됐다. 퍼즐 페이지 새로고침과 뒤로 가기 뒤 게임 복귀, 영상 URL 25개의 응답 바이트를 확인했다. 콘솔·페이지·HTTP 오류와 외부 요청은 각각 0건이었다. [휴대폰](../evidence/I-09/phone-landscape.png) · [태블릿](../evidence/I-09/tablet-landscape.png) |
| Windows ZIP | Python 표준 ZIP 판독기로 중앙 목록, CRC32, SHA-256과 원본 파일 바이트를 검사했다. 137개 모두 일치했다. 별도 압축 해제 사본은 0바이트다. [ZIP 파일별 목록](../evidence/I-09/zip-list.json) |
| Windows EXE | 바이트를 대조한 Windows 폴더에서 PATH를 비우고 실행했다. 5173을 피해 5174에서 응답했다. HTML 200과 MP4 206 범위 응답이 웹판과 일치했다. 소리 확인 세 구간 → 시작 클릭 → 추가 버튼 없이 소리 있는 오프닝을 확인했다. 콘솔·페이지·HTTP 오류와 외부 요청은 0건이었고 EXE 종료 후 연결도 닫혔다. [EXE 실행](../evidence/I-09/windows-zip.json) · [브라우저 기록](../evidence/I-09/windows-playtest.json) |

### 실행 명령

```powershell
node game/world/scripts/verify-checkpoint.mjs cp24-r3
node tools/release/build.mjs build v0.3.1 cp24-r3
node tools/release/build.mjs zip v0.3.1 cp24-r3
node tools/release/verify-web.mjs v0.3.1
node tools/release/audit.mjs v0.3.1
node tools/release/build.mjs verify-rebuild v0.1.0 cp21-r3
node tools/release/build.mjs verify-rebuild v0.2.0 cp22-r2
node tools/release/build.mjs verify-rebuild v0.3.0 cp24-r1
node tools/release/build.mjs notes v0.3.1 cp24-r3
node tools/release/build.mjs preserve v0.3.1 cp24-r3
node docs/evidence/I-09/regression.mjs
$scratch = New-Item -ItemType Directory -Path docs/evidence/I-09/work/browser -Force
$env:TEMP = $scratch.FullName
$env:TMP = $scratch.FullName
node tools/release/playtest.mjs v0.3.1
node tools/release/check-windows.mjs v0.3.1
```

## 원본 보존

cp24-r3의 manifest를 포함한 50개 파일의 경로·내용 digest는 전후 모두 `181f8ec2ec0be0a57d094e6e3519b2eee4da082b8ac14153b00815fe4b138284`였다. 세 이전 배포 폴더는 읽기 전용 입력으로만 사용했다. 지정된 Git 밖 파일과 기존 배포의 제외 폴더·ZIP은 비교 대상에서 제외했다. [작업 전](../evidence/I-09/checkpoint-before.json) · [작업 후](../evidence/I-09/checkpoint-after.json)

| 메모리에서 다시 만든 판 | 기존 웹·안내 바이트 대조 | Windows 파일 수 | 재생성 ZIP SHA-256 |
|---|---:|---:|---|
| [v0.1.0](../evidence/I-09/v0.1.0-rebuild.json) | 115 | 112 | `cd03b01211d18dc0e1a780c00c15b31fd9645dab442760140572b6ab60f25142` |
| [v0.2.0](../evidence/I-09/v0.2.0-rebuild.json) | 140 | 136 | `c102402a084fefdf4b9bb0194326e02101f4daf6be5db33cd544994b93ac2db0` |
| [v0.3.0](../evidence/I-09/v0.3.0-rebuild.json) | 140 | 136 | `1c7d807a0d0af48f0acd89b8443d2a6bbe38b1de0c123c7fa613f40d095d5873` |

세 ZIP 모두 당시 기록과 일치했다. 기존 판의 외부 오디오 모듈은 각 판의 보관본과 고정 SHA-256을 사용하고, 번들에 포함된 연결 코드와 가이드 파일은 각 체크포인트 digest로 고정했다. 재생성에 쓰는 실행 파일은 이번에 만든 v0.3.1의 SEA다. Phaser 라이선스는 저장소에 보존된 초판 웹 크레딧을 사용했다.

## TODO(design)

이번 꾸러미에 미정인 설계 항목은 없다. 부스 스피커에서의 체감 음량과 실물 휴대폰·태블릿에서의 시청은 현장 확인 범위다.

## 자체 추론

Windows 검사는 명세가 허용한 원본 실행 폴더에서 진행했다. 소리 확인 뒤 정상 시작이 성공하므로, 차단 대비 버튼은 별도 컨텍스트에서 첫 재생 거부만 모의해 확인했다. 브라우저 검사의 오디오는 디지털 재생과 계측 결과다.

## 명세 이탈

기존 가이드 드라이버의 소스를 조회할 때 일부 보호 대상 입력값이 도구 출력에 노출됐다. 이후 조회에서는 해당 값을 가렸다. 릴리스 노트·보고서·검증 JSON 등 인계 텍스트 15개를 점검했다. 수수께끼 정답 문구, 전체 스도쿠 해답 배열, 입력값 선택자 패턴은 각각 0건이었다.

## 알려진 문제

기존 회귀 실패 2건이 남아 있다. 첫 브라우저 검사에서 재시도를 별도 버튼으로 가정해 대기 시간이 초과됐다. 이어서 가이드 시작 직후 모서리 단계에 도달한다고 가정한 검사도 시간 초과로 끝났다. 두 지점 모두 실제 진행 순서에 맞춰 검사기를 고쳤고 최종 웹 전체 실행이 통과했다. 다른 PC의 SmartScreen·기본 브라우저 동작, 실제 음향 장치, 공개 Pages 접속은 미검증이다.

## Commit 여부와 연결

커밋 없음. Git stage·push·tag와 GitHub Release 생성은 Master 단계다. 설치·인증·외부 업로드·package/lock 변경은 0건이다. 실행 검사는 루프백만 사용했다.

## I-09 · I-09-r2

### 완료 내용과 변경 파일

v0.3.1 시작 안내의 네 번째 줄에서 “열리면 오프닝을 보세요.”를 “열리면 소리 크기를 맞추고 ‘시작하기’를 누르세요.”로 교체했다. 뒤의 이동 안내와 나머지 네 줄은 원본과 바이트가 같다. 안내문은 UTF-8(BOM 없음), LF 5개, 마지막 줄 끝 개행을 유지했다. 배포 폴더, Windows 폴더, ZIP에 들어 있는 안내문은 모두 604바이트이며 SHA-256이 같다. [전후 비교](../evidence/I-09/r2-comparison.json)

Master가 첨부할 최종 파일은 [XETOPIA-v0.3.1-Windows.zip](../../release/v0.3.1/XETOPIA-v0.3.1-Windows.zip)이다. **142,420,085바이트**, SHA-256 **`8add5c8a3eee148b4e50614e8dbc6cd1f7fb41f92ae455ecd9ee371f6739b1fd`**. 위쪽 r1 크기와 해시는 이전 ZIP의 기록이다.

| 경로 | r2 결과 |
|---|---|
| `tools/release/build.mjs` | v0.3.1의 시작 안내를 만들 때에만 지정 구절을 한 번 교체 |
| `release/v0.3.1/시작하기.txt` | 565 → 604바이트 |
| `release/v0.3.1/windows/` | 137개, 211,887,846바이트. EXE와 웹 파일 135개는 동일하고 안내문 1개만 변경 |
| `release/v0.3.1/XETOPIA-v0.3.1-Windows.zip` | r1보다 14바이트 증가 |
| `docs/evidence/I-09/`, 이 보고서 | 비교 근거 추가, 패키지·ZIP·EXE 검사 기록 갱신, r1 보고서 뒤에 r2 추가 |

Git 인계에는 빌드 스크립트, 배포 폴더의 안내문, 검사 근거와 보고서를 포함한다. Windows 폴더와 ZIP은 기존 제외 규칙을 따른다.

### 테스트와 원본 보존

| 검사 | 실측 결과 |
|---|---|
| 기준 | HEAD ref `e740d85700670bb6e9e1bc9bc4ce167e338cb9ec`. cp24-r3 검사는 전후 49개 통과. manifest를 포함한 50개 파일 digest는 전후 `181f8ec2ec0be0a57d094e6e3519b2eee4da082b8ac14153b00815fe4b138284` |
| 웹판 | r1 실파일·별도 빌드·최종 배포 폴더에서 경로와 개별 SHA-256이 135개 모두 일치. 전후 목록 digest는 `e3d1722d635db077ea5bfedad00bb7e123d16575acc58d9152d3dc25859ae94c`. verify-web 통과, 영상 provenance 25개 일치. [웹 무결성](../evidence/I-09/web-integrity.json) |
| Windows ZIP | 독립 ZIP 판독기가 항목 목록 137개, CRC32, 압축 해제한 바이트 전부를 최종 Windows 폴더와 대조했다. 패키지 audit 통과. [ZIP 목록](../evidence/I-09/zip-list.json) · [audit](../evidence/I-09/package-audit.json) |
| Windows EXE | 새로 만든 EXE가 5174에서 응답했다. 소리 확인 화면에서 영상·음악·효과음 세 구간을 확인했다. 시작하기 클릭 뒤 별도 재생 버튼 없이 V00 시간이 진행됐고 음소거 해제와 오디오 디코딩을 확인했다. 브라우저 오류·HTTP 오류·외부 요청 각 0건. [실행 기록](../evidence/I-09/windows-zip.json) · [브라우저 측정](../evidence/I-09/windows-playtest.json) |
| 이전 판 | v0.1.0·v0.2.0·v0.3.0을 메모리에서 재생성했다. 공개 파일 각 115·140·140개와 세 ZIP의 SHA-256 모두 기존 기록과 일치했다. [v0.1.0](../evidence/I-09/v0.1.0-rebuild.json) · [v0.2.0](../evidence/I-09/v0.2.0-rebuild.json) · [v0.3.0](../evidence/I-09/v0.3.0-rebuild.json) |
| 회귀 | AGENTS.md 6절과 first-action-pilot을 합쳐 247건 중 245건 통과. 기존 `quiz-theme.test.mjs` 11행·21행 두 건만 실패했고, 종료 코드는 1이다. r1과 같은 집계·실패 위치다. [회귀 기록](../evidence/I-09/regression.json) |

실행한 명령은 아래와 같다. 빌드·ZIP·원본 보존 검사는 Git 제외 임시 폴더에서 수행하고 바이트 대조를 통과한 Windows 폴더·ZIP·안내문만 최종 경로에 반영했다.

```powershell
node game/world/scripts/verify-checkpoint.mjs cp24-r3
node tools/release/build.mjs build v0.3.1 cp24-r3 rebuild-i09-r2
node tools/release/build.mjs zip v0.3.1 cp24-r3 rebuild-i09-r2
node tools/release/build.mjs preserve v0.3.1 cp24-r3 rebuild-i09-r2
node tools/release/verify-web.mjs v0.3.1
node tools/release/audit.mjs v0.3.1
$env:TEMP = (Resolve-Path docs/evidence/I-09/work/browser).Path
$env:TMP = $env:TEMP
node tools/release/check-windows.mjs v0.3.1
node tools/release/build.mjs verify-rebuild v0.1.0 cp21-r3
node tools/release/build.mjs verify-rebuild v0.2.0 cp22-r2
node tools/release/build.mjs verify-rebuild v0.3.0 cp24-r1
node docs/evidence/I-09/regression.mjs
node game/world/scripts/verify-checkpoint.mjs cp24-r3
```

**자체 판단과 명세 이탈.** Master의 전달 전 `cp check` 결과는 WARN이었다. 작업 중 같은 명령을 다시 호출해 허용 경로 밖의 자동 검사 파일 `docs/control/out/check-I-09.json`이 일시 갱신됐다. 해당 파일을 Master 기록의 원래 바이트로 복원했다. 재호출의 FAIL 사유는 샌드박스에서 기준 커밋을 확인하지 못한 C04와 현재 실행 I-09-r2의 프로세스를 조회하지 못한 C05였다. 명세에 따라 HEAD ref와 체크포인트를 직접 검증했고, 현재 실행명은 작업 레지스트리와 대조했다.

**알려진 문제와 한계.** 기존 회귀 실패 두 건이 남아 있다. 오디오는 브라우저에서 재생·디코딩까지 확인했다. 실물 스피커 음량과 공개 Pages는 미검증이다. 파일 비교 결과를 출력할 때 콘솔 문자 인코딩 오류가 한 번 발생해, 저장된 비교 JSON을 UTF-8로 다시 읽고 수치와 해시를 확인했다.

**TODO(design)·커밋·연결.** 미정 설계 항목과 커밋은 없다. stage·push·tag·GitHub Release 생성·설치·외부 업로드·인증·package/lock 변경 없이 로컬 검사를 마쳤다.

Git 제외 경로 `docs/evidence/I-09/work/`에 r1 꾸러미와 r2 빌드 대조본(두 폴더 합계 461,444,561바이트)을 보관했다. 임시 트리의 재귀 삭제 명령이 차단되어 인계·배포 대상에서 제외했다.
