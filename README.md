# XETOPIA · CP15-r1

**[전체 게임 실행](http://127.0.0.1:5173/checkpoints/cp15-r1/)** · **[다른 컴퓨터용 인수인계](XETOPIA_HANDOFF.md)** · [최종 검사](docs/CP15_VERIFICATION.md)

갸루 → 무인도 → 아이스 → 공포 → 보스 → 엔딩. 소예·승한의 이미지로 만든 맵 속 장치에서 강희 스도쿠·초이 전력망·유연 아카리를 플레이한다. CP15는 **말랑형 X, 직접 지우며 배우는 스도쿠, 세 퍼즐의 연습→새 실전**을 포함한다. 실제 실전 정답만 장치를 해제한다.

## 실행

이 폴더를 완전히 다운로드한 뒤 **START_XETOPIA.cmd**를 더블클릭한다. 또는 프로젝트 루트 터미널에서:

~~~powershell
node .\game\server.mjs
~~~

[CP15 전체 한 판](http://127.0.0.1:5173/checkpoints/cp15-r1/)을 연다. 터미널은 열어 두고 종료는 Ctrl+C. 고정본은 Node만 있으면 npm 설치·빌드 없이 실행한다. 검수 환경은 Windows·Node26.12.1·Chrome이다. file://로 열지 않는다.

[스도쿠 점검](http://127.0.0.1:5173/checkpoints/cp15-r1/puzzles.html?puzzle=sudoku) · [전력망](http://127.0.0.1:5173/checkpoints/cp15-r1/puzzles.html?puzzle=grid) · [아카리](http://127.0.0.1:5173/checkpoints/cp15-r1/puzzles.html?puzzle=akari) · [이전 고정본/개발실](http://127.0.0.1:5173/dev/)

A/D·좌우 이동, Space 점프, E 상호작용, F 스윙, W/S·상하 사다리, Esc/P 일시정지. 보스는 Q 합친 빛도 사용한다. 새로고침/새 게임은 초기화하며 같은 페이지에서 닫기·재개·사망·재도전 상태를 유지한다.

## 이번 변경

- X 몸의 반복 점멸을 없애고 작은 기울기와 도약·착지 탄성을 적용했다. 충돌/속도/공격/보스 규칙은 유지했다.
- 스도쿠는 네 단위와 네 열을 고르고 같은 칸을 양쪽에서 지워 원리를 배운다. 새 판 적용, 같은 합/개수/위치의 차이까지 체험한다. 첫 완료 후 강제 반복하지 않는다.
- 기존 세 퍼즐은 연습, 새 문제는 실전이다. 스도쿠는 공개된 고리 일부를 빼는 복합 질문, 전력망은12길/예산18, 아카리는6×6이다.
- 연습의 말풍선·은은한 호흡 빛길·미리보기를 유지한다. 실전에는 미리보기·함께 풀기를 연결하지 않고 요청형 규칙/구역 힌트만 제공한다.
- 짧은 퀴즈5개, 기존 맵·이야기·보스 무기/난이도는 이번에 변경하지 않았다. 임시 문제와 인터뷰 없는 기본안은 팀 최종 확정이 아니다.

## 검사와 다음 점검

스도쿠18개 수학 검사군+45개 단위 테스트, 통합57개 테스트, 빌드가 통과했다. CP15에서 실제 키·포인터로 새 실전3개를 거쳐 보스2패/재도전/F·Q 승리/엔딩/새 게임을 확인했다. QA9묶음, DPR2 코스, 터치/작은 화면 증명, 닫기·재개·중복·외부 정리도 통과했다.

원본30파일, 보충자료 갸루 JPG, 보스 비교본, 고정본17폴더의 해시가 일치한다. 다른 이름의 폴더/포트에 서버와 고정본만 옮겨 실행하는 검사도 통과했다. **실제 다른 PC/OneDrive 실행, 초보자의 이해도·재미·난이도·약10분 자연 완주 시간은 미검증**이다.

다음은 사용자 플레이 피드백이다. X의 움직임, 같은 칸을 지우는 원리 체험, 실전의 도움 수준을 확인한다. 설치·개발·검사 명령과 코드 위치는 [인수인계](XETOPIA_HANDOFF.md), 기록은 [CP12](docs/CP12_VERIFICATION.md) · [CP13](docs/CP13_VERIFICATION.md) · [CP14](docs/CP14_VERIFICATION.md) · [CP15](docs/CP15_VERIFICATION.md)에 있다.

OneDrive는 파일을 옮긴다. 켜진 서버·브라우저 진행·Goal 실행 상태는 옮기지 않는다. 원본 `1차수집`, `xetopia_sudoku_starter`, `보충자료`, 보스 비교 HTML과 기존 고정본을 수정하지 않는다.

![현재 스도쿠 원리 체험](docs/evidence/cp15/qa/sudoku-four-units.png)

## Gemini·Claude 스토리 자료

[이미지 내장 HTML](XETOPIA_STORY_BRIEF.html) · [전체 전달 ZIP](XETOPIA_STORY_PACKAGE.zip)을 **CP15 기준으로 갱신**했다. 말랑형 X, 스도쿠 필수 원리 체험, 세 코스의 연습→실전, 현재 화면/검사와 영상 후보25곳을 포함한다. 분리형 자료는 `story_handoff_cp15/`, 이전 CP10 자료는 `docs/archive/story-brief-cp10/` 및 `story_handoff/`에 보존한다.

Gemini에는 HTML과 [01 요청문](story_handoff_cp15/01_GEMINI_PROMPT.txt)을 보내 주제·컨셉부터 협의한다. 승인한 대본/결정표가 생기면 Claude에 [02 요청문](story_handoff_cp15/02_CLAUDE_PROMPT.txt)과 필요한 이미지를 전달해 한 장면 샘플부터 확인한다. HTML 사진이 읽히지 않으면 ZIP을 직접 풀어03 TXT·07 변경 요약·필요 PNG를 첨부한다. 영상/최종 대본은 아직 없고 게임 내 재생 기능도 별도 작업이다. 사용 순서는 HTML의12번과 `00_READ_FIRST.txt`에 있다.
