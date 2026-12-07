# XETOPIA

**[▶ 웹에서 바로 하기](https://q-icecake.github.io/xetopia/)**  
**[Windows용 ZIP 받기 · 최신 배포판](https://github.com/Q-icecake/xetopia/releases/latest)**: ZIP의 압축을 풀고 **XETOPIA 시작.exe**를 두 번 누르세요. 그림으로 보는 시작 안내와 조작 방법도 그 페이지에 있습니다.

갸루의 거리에서 출발해 사라진 빛을 찾는 수학 퍼즐 게임입니다. 갸루 → 무인도 → 아이스 → 공포 → 보스 → 엔딩 순서로 진행하며 스도쿠·전력망·아카리 퍼즐을 풉니다. 키보드와 마우스가 있는 컴퓨터에서 플레이해 주세요.

## 개발자용 안내

월드는 Phaser 3.90.0·TypeScript·Vite, 퍼즐은 JavaScript, 영상은 Remotion으로 만들었습니다. 현재 고정본·배포판·대본은 [docs/INDEX.md](docs/INDEX.md) 0절 ‘현재 기준’ 표 한 곳에만 적습니다.

| 위치 | 내용 |
|---|---|
| `game/checkpoints/<id>/` | 바로 실행할 수 있는 고정본. 목록은 `game/checkpoints/index.json` |
| `game/world/`, `game/minigames/`, `game/boss/`, `game/audio/` | 월드·퍼즐·보스·소리 소스 |
| `game/verification/`, `game/world/tests/` | 자동 검사 |
| `video/` | 영상 25편 Remotion 프로젝트 |
| `release/<버전>/` | 배포판 웹 폴더와 안내문. 만들기·검사 도구는 `tools/release/` |
| `docs/` | 규칙·작업 기록·명세·증거. 안내는 [docs/INDEX.md](docs/INDEX.md) |

### 실행

Node만 있으면 됩니다(npm 설치·빌드 불필요). 저장소 루트에서 `START_XETOPIA.cmd`를 두 번 누르거나 다음을 실행합니다.

~~~powershell
node game/server.mjs
~~~

터미널에 나오는 전체 게임 주소(`http://127.0.0.1:5173/checkpoints/<고정본 ID>/`)를 엽니다. file://로 열지 않습니다. 포트가 사용 중이면 기존 서버를 끄지 말고 `PORT` 환경 변수로 다른 포트를 씁니다. 고정본은 같은 서버의 `game/audio/`를 함께 읽습니다. 퍼즐만 보려면 고정본 주소 뒤에 `puzzles.html`, 이전 고정본 목록은 `http://127.0.0.1:5173/dev/`입니다.

### 테스트

결과 파일을 덮어쓰지 않는 회귀 검사 명령은 [AGENTS.md](AGENTS.md) 6절에 있습니다. `npm --prefix game test`는 규칙 검사까지 돌리지만 `js-report.json`을 덮어씁니다. `*.playwright.js`는 브라우저 검사입니다.
