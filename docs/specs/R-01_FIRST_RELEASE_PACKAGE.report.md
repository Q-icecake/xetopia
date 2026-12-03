# I-02 · I-02-r1

## 완료 내용

cp21-r3로 초판 v0.1.0 웹 폴더와 Windows x64 ZIP을 만들었다. 웹에서는 하위 경로에서 첫 상자까지 플레이했고, Windows에서는 탐색기로 압축을 푼 뒤 실행 파일을 더블클릭해 기본 Edge가 게임을 여는 것을 확인했다. 실제 사용자 바탕 화면에서 띄운 검은 창 하나는 종료 권한이 없어 열려 있다.

| 배포물 | 크기 | 사용 방법 |
|---|---:|---|
| [웹 폴더](../../release/v0.1.0/web/) | 79,694,064바이트 · 110개 파일 | 이 폴더의 내용을 정적 사이트에 올린다. |
| [Windows ZIP](../../release/v0.1.0/XETOPIA-v0.1.0-Windows.zip) | 116,167,068바이트 · 110.79 MiB | 압축을 풀고 최상위의 **XETOPIA 시작.exe**를 두 번 누른다. 200 MB 이하다. |
| [Windows 폴더](../../release/v0.1.0/windows/) | 185,160,813바이트 · 112개 파일 | 최상위에는 실행 파일과 `자료` 폴더가 있다. 게임과 5줄 안내문은 `자료`에 들어 있다. |

ZIP SHA-256은 `cd03b01211d18dc0e1a780c00c15b31fd9645dab442760140572b6ab60f25142`다. 실행 파일 SHA-256은 `dcaf8dfa0f68d02252a559e5df3ad29bd6b128d5f91e8a8c8db1f9265e39830b`다.

## 변경 파일

- [README](../../README.md) 상단에 두 가지 시작 방법을 놓고 개발자 실행 주소를 cp21-r3로 갱신했다. 이전 고정본의 검사·이력·스토리 자료를 보존했다.
- [초판 폴더](../../release/v0.1.0/)에 웹·Windows 배포물, [5줄 안내문](../../release/v0.1.0/시작하기.txt), [릴리스 본문 초안](../../release/v0.1.0/RELEASE_NOTES_KO.md), 실제 캡처 PNG 3장을 넣었다.
- [빌드·검사 도구](../../tools/release/)에 `build.mjs`, `launcher.cjs`, `zip.mjs`, `playtest.mjs`, `check-windows.mjs`, `audit.mjs`를 추가했다. 제작은 Node v26.12.1 기본 기능, 브라우저 검사는 기설치 Playwright를 사용했다.
- [검사 증거](../evidence/R-01/)에 JSON, 화면 캡처, SEA 설정을 저장했다. `unpacked/`는 탐색기가 실제로 압축을 푼 시험 사본이며 이 디렉터리의 `.gitignore`에 적었다.

## 테스트와 한계

| 검사 | 실제 명령 또는 조작 | 관찰 결과 |
|---|---|---|
| 빌드 | `node tools/release/build.mjs build`, `node tools/release/build.mjs zip` | `node --build-sea`로 x64 EXE 생성. 새 설치 0건. |
| 웹 한 판의 시작 | `node tools/release/playtest.mjs` | Edge 158.0.4370.45에서 `/xetopia/`만 제공하는 정적 서버로 접속했다. 첫 오프닝을 끝까지 보고 갸루에서 키보드로 열쇠 획득 → 발판 → E → ‘왕이 넘어지면?’ 문제 창을 확인했다. 콘솔·페이지 오류, HTTP 400 이상, 외부 요청 모두 0건. 서로 다른 로컬 응답 경로 38개. [기록](../evidence/R-01/web-playtest.json) · [첫 맵](../evidence/R-01/web-first-map.png) · [첫 상자](../evidence/R-01/web-first-puzzle.png) |
| 새로고침과 뒤로 가기 | 위 Playwright 검사 | 스도쿠 단독 페이지를 새로고침해 퍼즐이 다시 열렸다. 뒤로 가서 첫 맵을 열고 D로 다시 걸었다. |
| 가로 화면 | 위 Playwright 검사 | 터치가 있는 휴대폰 844×390, 태블릿 1024×768 조건에서 첫 영상의 재생 시간이 진행됐다. 화면에 ‘PC에서 해 주세요’ 안내는 없었다. README와 릴리스 안내문에 키보드가 필요하다고 적었다. [휴대폰](../evidence/R-01/phone-landscape.png) · [태블릿](../evidence/R-01/tablet-landscape.png) |
| Windows 실제 실행 | Windows 탐색기에서 ZIP 오른쪽 클릭 → ‘압축 풀기…’ → 새 폴더 → EXE 더블클릭 | 새 검은 창과 기본 Edge에 ‘XETOPIA · 갸루의 두 상자’ 탭이 열렸다. 이 실행에서는 SmartScreen 경고가 뜨지 않았다. [관찰 기록](../evidence/R-01/windows-desktop.json) |
| 설치된 Node 없이 실행하는 조건 | `node tools/release/check-windows.mjs` | 추출본 EXE의 PATH를 빈 문자열로 두고 다른 작업 폴더에서 실행했다. 5173이 사용 중인 상태에서 5174가 응답했다. 첫 HTML 200, 영상 일부 요청 206 및 바이트 일치, 실제 첫 영상 재생, 콘솔 오류 0건. 시험 프로세스 종료 뒤 연결 실패도 확인했다. [ZIP 검사](../evidence/R-01/windows-zip.json) · [첫 화면](../evidence/R-01/windows-opening.png) |
| ZIP 무결성 | 탐색기 추출본 전체 SHA-256 대조 및 Node로 ZIP 중앙 목록·CRC32 별도 확인 | 112개 항목이 Windows 폴더와 바이트 단위로 일치했다. 웹 파일 110개도 추출본과 일치했다. |
| 안내문 | `node tools/release/build.mjs notes` 및 Node 경로 검사 | ZIP 안팎의 시작 안내문 일치, 5줄. 릴리스 본문의 상대 PNG 3개가 실제 파일로 열리고, `notes` 출력에서는 v0.1.0 태그의 그림 주소 3개로 변환된다. |
| 문자열 | `node tools/release/audit.mjs` | Windows 파일 112개와 공개 안내·그림 5개에서 계정 홈 경로·휴대폰 번호·새 인증정보 패턴이 검출되지 않았다. Node 기본 실행 파일에 이미 있는 문자열은 대조하여 구분했다. [항목별 결과](../evidence/R-01/package-audit.json) |

**서버 의존성.** 고정본이 별도로 가져오는 `/audio/runtime.mjs`는 `events.mjs`와 선택 음원 40개의 OGG·MP3 파일을 읽는다. 배포 사본에서 모듈 경로를 `../audio/runtime.mjs`로 바꾸고 음원 80개의 원본 해시를 검사했다. 서버가 정답을 채점하거나 진행을 저장하는 API 의존성은 발견하지 못했다. 웹은 HTML·스크립트·영상·음원을 정적 파일로 제공한다. Windows 실행 파일은 루프백에만 연결하고 그림·소리·영상의 부분 읽기를 지원한다.

**외부 주소 검사.** 파일 안에는 외부 주소 문자열이 있다. React·Remotion·Phaser의 도움말, W3C 식별자, 그림의 제작 인증서, 영상 인코더 정보가 해당한다. 이메일 형태의 후보에는 라이브러리·인증서 연락처와 압축 데이터에서 우연히 맞은 바이트열이 있었다. 릴리스 안내문에는 ZIP 주소와 Microsoft 그림 출처가 있다. 게임 실행 중 외부 요청은 0건이었다. 문자열 검사는 정해 둔 패턴을 대상으로 했다.

**경고 그림.** 압축 풀기 메뉴와 게임 첫 화면은 이번 실행에서 직접 촬영했다. 경고 그림은 Microsoft Learn이 예제 프로그램으로 촬영한 영문 원본이며 ‘추가 정보’의 위치와 다음 ‘실행’ 단계를 한국어로 설명했다. 원본 PNG SHA-256은 `fc8d71bfcc6f06ffaad4dd39b1b455ad7c25c443e4a34ec7914ebb836122ef3e`다. [Microsoft의 원본 안내](https://learn.microsoft.com/ko-kr/power-automate/desktop-flows/dynamics365-cs-rpa)

다른 PC, 실제 휴대폰·태블릿, macOS, Windows ARM, 공개 호스팅과 실제 다운로드 후의 경고 동작은 미검증이다. 이번 배포 검사는 첫 상자까지의 경로를 다뤘다.

## 원본 보존

승인 기준 커밋 `3ef5c4669710192219985e29feb143a9fc98ffba`, 체크포인트 `cp21-r3`, 승인 명세 해시와 전달 문장이 일치했다. Master의 실행 직전 `cp.mjs check I-02` 기록은 FAIL 0건, 종합 WARN이었다. C01 unset, C08 검사 항목 수 제한, C13 디자인 선호·제목 누락이 경고 사유였다. 샌드박스에서는 Git이 소유자 차이로 HEAD 조회를 거절해 `.git/HEAD`의 참조 파일을 읽어 같은 커밋을 확인했다. 사전 검사 결과는 허용 경로 밖이라 기존 기록을 읽었다.

`node tools/release/build.mjs preserve` 결과 cp21-r3의 매니페스트 포함 25개 파일이 전후 모두 일치했다. 정렬한 상대 경로와 SHA-256 쌍 전체의 SHA-256은 `96d262cb9715b9d7dfd1be406080bd97b2a4296c4ee8cc9df357ca6041713f64`다. [제작 전](../evidence/R-01/checkpoint-before.json) · [제작 후](../evidence/R-01/checkpoint-after.json)

## TODO(design)

공개 URL은 Master가 배포할 때 README와 릴리스 본문의 `{{PAGES_URL}}`에 넣는다. 게시용 본문은 `node tools/release/build.mjs notes`로 출력한다.

## 자체 추론

원본의 `/dev/` 링크는 저장소의 옛 점검본 목록을 연다. 초판에서는 배포 사본의 두 링크를 포함된 퍼즐 목록으로 연결하고, 단독 페이지의 중복 점검 링크를 뺐다. 원본이 페이지를 떠날 때 게임을 정리하므로, 브라우저가 뒤로 가기 캐시에서 정리된 페이지를 복구하면 사본을 다시 열게 했다. 게임 규칙·영상·질문·정답은 보존했다.

재생성은 같은 저장소에서 Windows x64 Node 26으로 `node tools/release/build.mjs build rebuild-check` → `node tools/release/build.mjs zip rebuild-check` → `node tools/release/build.mjs preserve rebuild-check` 순서로 할 수 있다. `release/rebuild-check/`와 별도의 증거 폴더를 사용한다. 이번 검증에 실제로 사용한 출력은 `v0.1.0`이다.

## 명세 이탈과 알려진 문제

실제 탐색기의 메뉴 표시는 ‘압축 풀기…’였다. 안내에는 ‘모두 압축 풀기’와 이 표기를 함께 실었다. 경고 안내에는 Microsoft의 실제 예시를 사용했다. 보호 경고가 이 게임에 뜬 상태에서 ‘실행’을 누르는 단계는 확인하지 못했다.

빈 PATH에서 띄운 자동 검사 사본과 정적 검사 서버는 종료했다. 별도로 실제 사용자 계정에서 더블클릭한 검은 창은 Computer Use의 앱 접근 제한과 샌드박스의 종료 권한 거절로 남았다. 이 창은 `XETOPIA 시작.exe`이며 사용자가 닫으면 해당 로컬 서버가 종료된다.

## 커밋·인증·연결

커밋 없음. Git stage·push, GitHub 로그인·업로드·Pages 설정, 도구 설치·서명·시스템 설정 변경을 수행하지 않았다.
