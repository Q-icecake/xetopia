# I-04 · 두 번째 배포 꾸러미 v0.2.0 (cp22-r2, 셀 영상 25편)

- 역할: Codex engineering(꾸러미 생성·검사). 커밋·push·GitHub Release 올리기는 Master가 한다.
- 작성: 2026-12-05. 사용자: **“좋아, 끝나면 github에 올려줘. 그리고 release도 갱신해줘.”**
- 기준: 초판 R-01(`docs/specs/R-01_FIRST_RELEASE_PACKAGE.md`·보고서, `release/v0.1.0`, `tools/release/build.mjs`). 새 내용은 체크포인트 `cp22-r2`(I-03: 셀 영상 25편 연결 + 가이드 시간 멈추기, Master 점검 통과).
- 모델 `gpt-6.2-astra`, 강도 `high`.

## 1. 할 일

1. `tools/release/build.mjs`(필요하면 `tools/release/*.mjs`)를 고쳐 **버전과 체크포인트를 인자로** 받게 한다. `v0.1.0`/`cp21-r3`은 지금과 똑같이 다시 만들 수 있어야 한다(기존 digest 검사 유지). `v0.2.0`은 `cp22-r2`에서 만들고, 그 체크포인트의 digest를 같은 방식으로 고정한다.
2. `release/v0.2.0/`을 만든다: `web/`(Pages용), `windows/`, `XETOPIA-v0.2.0-Windows.zip`, `guide/`, `RELEASE_NOTES_KO.md`, `시작하기.txt`. 구성과 문구는 v0.1.0을 따르고, 링크의 버전은 v0.2.0으로 바꾼다. `release/v0.1.0/`은 한 바이트도 바꾸지 않는다.
3. 릴리스 노트에 바뀐 점을 쉬운 말로 적는다: 오프닝이 셀 그림으로 바뀜(소리 있음), 상자·연습→실전·맵 이동·보스·엔딩에 짧은 영상 24편, 처음 한 번은 꼭 봐야 하는 영상 6편(오프닝·맵 이동 3편·보스 입장·엔딩), 나머지는 바로 건너뛰기 가능(오른쪽 아래 버튼·Esc). 퍼즐 답은 적지 않는다.
4. `.github/workflows/pages.yml`의 업로드 경로와 감시 경로를 `release/v0.2.0/web`으로 바꾼다.
5. 크기: GitHub는 한 파일 100MB를 넘으면 push를 거부한다. `release/v0.2.0/web/**`의 모든 파일이 50MB 이하인지 확인한다. Windows ZIP은 Git에 넣지 않고(v0.1.0과 같이 `.gitignore` 또는 추적 제외 상태 확인) GitHub Release 첨부용으로만 둔다. ZIP 크기를 적는다.

## 2. 검사

1. `node tools/release/build.mjs ...`로 v0.2.0 생성, R-01과 같은 검사(웹 파일 = 체크포인트 manifest, 해시 대조, ZIP 내용 목록).
2. v0.1.0 재생성 검사: 임시 이름(`rebuild-…` 형식)으로 다시 만들어 기존 `release/v0.1.0`과 바이트가 같은지 확인한 뒤 임시 폴더는 OneDrive 밖에서 만들거나 확인 후 지운다(새로 만든 임시 폴더만).
3. 웹판을 로컬 서버(루프백, 다른 포트)로 열어 브라우저에서: 오프닝 소리 재생(자동 재생 막힘 → 버튼), 첫 상자 영상, 건너뛰기가 동작하는지. 영상 25개가 웹판에 모두 있고 경로가 맞는지.
4. Windows 꾸러미: `XETOPIA 시작.exe`가 v0.2.0 웹 파일을 띄우는지 R-01과 같은 방법으로 확인.
5. 기존 비덮어쓰기 회귀(AGENTS.md 6절) 185/187 유지(실패 2건은 이전부터 있던 `quiz-theme.test.mjs`).
6. 퍼즐 보호: 로그·노트·보고서에 퍼즐 답·배치·초기 상태 값 없음. 검사 소스를 읽을 때 값 부분은 가려서 출력한다.

## 3. 산출물

`release/v0.2.0/**`, 고친 `tools/release/**`, `.github/workflows/pages.yml`, 증거 `docs/evidence/I-04/**`, 보고 `docs/specs/I-04_RELEASE_V020.report.md`(파일 크기 표, Git에 넣을 파일 목록과 넣지 않을 파일 목록, 검사 결과).

## 4. 허용 경로

쓰기: `tools/release/**`, `release/v0.2.0/**`, `.github/workflows/pages.yml`, `docs/evidence/I-04/**`, `docs/specs/I-04_RELEASE_V020.report.md`, OneDrive 밖 `C:/Users/q_ice/AppData/Local/XetopiaTools/i04-work/**`.
읽기: 저장소 전체(단 `game/minigames/data/**`와 `.env`는 출력하지 않는다).
금지: `release/v0.1.0/**`·`game/**`·`docs/evidence/R-01/**` 변경, 설치, package·lock 변경, git add·commit·push·tag, GitHub Release 만들기, 외부 업로드.

<!-- cp:approval-end -->
