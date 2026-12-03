# XETOPIA · 초판 v0.1.0

**[▶ 웹에서 바로 하기](https://q-icecake.github.io/xetopia/)**  
**[Windows에서 하기 · ZIP 받기](https://github.com/Q-icecake/xetopia/releases/tag/v0.1.0)** — ZIP의 압축을 풀고 **XETOPIA 시작.exe**를 두 번 누르세요.

갸루의 거리에서 출발해 사라진 빛을 찾는 수학 퍼즐 게임입니다. 키보드와 마우스가 있는 컴퓨터에서 플레이해 주세요. [그림으로 보는 시작 안내](release/v0.1.0/RELEASE_NOTES_KO.md)

## 개발자용 안내

**[로컬에서 전체 게임 실행](http://127.0.0.1:5173/checkpoints/cp21-r3/)** · [인수인계](XETOPIA_HANDOFF.md) · [CP20 검사 기록](docs/CP20_VERIFICATION.md)

## 이 저장소

축제용 수학 퍼즐 게임 XETOPIA입니다. 플레이어는 갸루 → 무인도 → 아이스 → 공포 → 보스 → 엔딩 순서로 진행하며 스도쿠·전력망·아카리 퍼즐을 풉니다. 월드는 Phaser 3.90.0·TypeScript·Vite, 퍼즐은 JavaScript, 영상은 Remotion으로 만들었습니다.

| 위치 | 내용 |
|---|---|
| `game/checkpoints/<id>/` | 바로 실행할 수 있는 고정본. 초판은 `cp21-r3`. `cp20-r2`에서 오프닝 V00·하트 규칙·타격감·효과·게임 소리를 제공했다. |
| `game/world/`, `game/minigames/`, `game/boss/` | 월드·퍼즐·보스 소스 |
| `game/verification/`, `game/world/tests/` | 자동 검사 |
| `video/` | 영상 V00 Remotion 프로젝트 |
| `deliverables/XETOPIA_Game_Review_Studio.html` | 사용자 검수 도구 (cp16-r2 → cp20-r2 변경 이력, 장면별 체험, 평가 기록) |
| `docs/` | 규칙·작업 기록·명세·증거. 안내는 [docs/INDEX.md](docs/INDEX.md) |

### 실행

Node만 있으면 됩니다(npm 설치·빌드 불필요). 저장소 루트에서:

~~~powershell
node game/server.mjs
~~~

브라우저에서 `http://127.0.0.1:5173/checkpoints/cp21-r3/`를 엽니다. 포트를 바꾸려면 `PORT` 환경 변수를 씁니다.

### 테스트

결과 파일을 덮어쓰지 않는 회귀 검사:

~~~powershell
node --test game/verification/session.test.mjs game/verification/guide.test.mjs game/verification/learning.test.mjs game/verification/video-proof.test.mjs game/verification/sudoku-challenge.test.mjs game/world/tests/*.test.mjs
~~~

`npm --prefix game test`는 규칙 검사(`test_rules.mjs`)까지 돌리지만 `js-report.json`을 덮어씁니다. `*.playwright.js`는 브라우저 검사입니다.

### 사용자 검수 도구

`deliverables/XETOPIA_Game_Review_Studio.html`을 Edge 등에서 엽니다(위 서버를 켜 두면 “직접 해 보기” 링크가 동작). 단계 10개와 최종 통합 플레이마다 변경 전·후 실제 화면, 변경 이유, 체험 방법, 평가 양식이 있습니다. 평가는 브라우저에 자동 저장되고 “검수 결과 저장”으로 JSON을 받을 수 있으며 외부로 전송하지 않습니다. 다시 만들기: `python docs/evidence/E-13/build_studio.py`, 검증: `node docs/evidence/E-13/verify-studio.mjs`.

원칙: 사용자가 직접 확인하고 평가하기 전에는 AI의 구현 완료를 사용자 승인으로 보지 않습니다. cp17-r1~cp20-r2의 변경(I-01·G-02b·G-02c·A-11)은 아직 사용자 검수 전입니다.

월드·퍼즐·보스에서 사용자가 고른 음악과 효과음이 재생된다. 키보드 M 또는 일시정지 화면의 소리 버튼으로 켜고 끈다. 고정본을 옮길 때는 같은 서버의 `game/audio/`도 함께 둔다.

첫 접속에는 74초 무음 오프닝 V00 감독판 r3가 재생된다. 끝나면 갸루에서 바로 움직일 수 있다. 다른 창을 사용 중이어도 탭이 보이면 재생하고, 첫 프레임에서 2초간 멈추면 ‘▶ 오프닝 보기’가 나타난다. 게임 화면에서는 목표 줄부터 보이며 동작 줄이기 설정에서는 HUD가 즉시 보인다. 끝까지 본 탭에서 새 게임을 열면 ‘건너뛰기’나 Esc로 시작할 수 있다.

갸루 → 무인도 → 아이스 → 공포 → 보스 → 엔딩. 맵 장치에서 E를 누르면 확정된 스도쿠·전력망·아카리 가이드의 소개 → 규칙 → 연습 → 실전을 플레이한다. 게임 쪽 검증기로 확인한 실전 정답만 장치를 해제한다.

## 실행

폴더를 내려받은 뒤 **START_XETOPIA.cmd**를 더블클릭하거나 프로젝트 루트에서 실행한다.

~~~powershell
node .\game\server.mjs
~~~

[초판 전체 한 판](http://127.0.0.1:5173/checkpoints/cp21-r3/)을 연다. 터미널의 전체 게임 주소는 `cp21-r3/`로 끝난다. 터미널 종료는 Ctrl+C. 고정본 실행은 Node만 필요하며 npm 설치·빌드는 필요 없다. file://로 열지 않는다. 포트가 사용 중이면 기존 서버를 종료하지 말고 PORT 환경 변수로 다른 포트를 사용한다.

[스도쿠 점검](http://127.0.0.1:5173/checkpoints/cp21-r3/puzzles.html?puzzle=sudoku) · [전력망 점검](http://127.0.0.1:5173/checkpoints/cp21-r3/puzzles.html?puzzle=grid) · [아카리 점검](http://127.0.0.1:5173/checkpoints/cp21-r3/puzzles.html?puzzle=akari) · [이전 고정본/개발실](http://127.0.0.1:5173/dev/)

A/D·좌우 이동, Space 점프, E 상호작용, F 스윙, W/S·상하 사다리, Esc/P 일시정지. 보스는 Q 합친 빛도 사용한다. 가이드 안에서 Esc 또는 닫기를 누르면 입력을 보관한다. 같은 페이지에서 다시 열면 이어가고 새로고침/새 게임은 초기화한다.

## CP16-r2 변경과 검증

- 세 가이드의 단독본 페이지 틀을 그대로 재사용한다. 60개 화면 비교와 규칙 정답 후 12개 추가 비교에서 좌표·스크롤 높이 차이 0px, 1280×800·960×600의 주 버튼은 스크롤 없이 보인다.
- 퀴즈 장치 애니메이션을 복원했다. 동작 줄이기에서는 멈춘다. 갸루 위치 칩 중복을 제거하고 651px 이상에서는 질문과 본문을 칩 아래 가운데에 둔다.
- 회귀·통합 124개, 퀴즈 20개 시나리오·100개 상태, 애니메이션 20개 조합과 60개 동작 줄이기 조합을 통과했다.
- 새 고정본에서 실제 키·포인터로 세 가이드와 다섯 퀴즈, 보스 재도전·승리·엔딩·새 게임을 확인했다. 상태·위치·체력·정답 결과를 주입하지 않았다.

[T15 상세 보고](docs/specs/T15_GUIDE_FRAME_QUIZ_POLISH.report.md) · [화면 비교 모음](docs/evidence/cp16-r2/comparison.html) · [검증 결과](docs/CP16_VERIFICATION.md)

가이드 사본·문항·판정·보스·승인 이야기·원본 아트·package/lock·기존 dist와 cp16-r1을 포함한 이전 18개 고정본을 보존했다. 실제 학생 이해도·난이도·소요 시간, 실제 휴대폰과 다른 OS/PC는 미검증이다. 이번 검수는 Windows의 기존 Edge에서 수행했으며 설치·외부 업로드·Git stage·commit·push는 하지 않았다.

![CP16-r2 아카리 단독본 비교](docs/evidence/cp16-r2/layout-r2/akari-intro-1280x800-pair.png)

## Gemini·Claude 스토리 자료

[이미지 내장 HTML](XETOPIA_STORY_BRIEF.html) · [전체 전달 ZIP](XETOPIA_STORY_PACKAGE.zip)을 **CP15 기준으로 갱신**했다. 말랑형 X, 스도쿠 필수 원리 체험, 세 코스의 연습→실전, 현재 화면/검사와 영상 후보25곳을 포함한다. 분리형 자료는 `story_handoff_cp15/`, 이전 CP10 자료는 `docs/archive/story-brief-cp10/` 및 `story_handoff/`에 보존한다.

Gemini에는 HTML과 [01 요청문](story_handoff_cp15/01_GEMINI_PROMPT.txt)을 보내 주제·컨셉부터 협의한다. 승인한 대본/결정표가 생기면 Claude에 [02 요청문](story_handoff_cp15/02_CLAUDE_PROMPT.txt)과 필요한 이미지를 전달해 한 장면 샘플부터 확인한다. HTML 사진이 읽히지 않으면 ZIP을 직접 풀어03 TXT·07 변경 요약·필요 PNG를 첨부한다. 영상/최종 대본은 아직 없고 게임 내 재생 기능도 별도 작업이다. 사용 순서는 HTML의12번과 `00_READ_FIRST.txt`에 있다.
