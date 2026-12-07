# I-06 · 세 번째 배포 꾸러미 v0.3.0 임시 최종판 (cp24-r1)

- 역할: Codex engineering(꾸러미 생성·검사). 커밋·push·태그·GitHub Release·Pages 확인은 Master가 한다.
- 작성: 2026-12-07.
- 사용자 원문:
  - “그리고 다 끝나면 현재의 임시최종판으로 github에 올리자. 그리고 release도 하고.”
  - 계획 확인: “이대로 진행”. 순서는 I-05 검수 → v0.3.0 꾸러미 → 커밋·push·Release·웹판 주소 변경이다.
- 기준:
  - 앞선 배포: I-04(`docs/specs/I-04_RELEASE_V020.md`·보고서, `release/v0.2.0`, `tools/release/build.mjs`), R-01(v0.1.0).
  - 새 내용: 체크포인트 `cp24-r1`. I-05 결과로, 첫 행동 시범(G-04)과 영상 소리판 25편, 맵 음악 이어 깔기가 들어 있다. Master 검수 뒤 커밋된다.
  - 기준 커밋: `cba78bdc12f4d26b4002bbd1b69e392eacc31068`(I-05, cp24-r1).
  - **기준 확인은 Master가 했다**(2026-12-07, 실행 직전, 실제 사용자 계정 Git):
    - HEAD가 위 커밋이다.
    - `git status --porcelain --untracked-files=no game tools/release release .github`가 0줄이다. 추적 파일에는 바뀐 것이 없다.
    - 무시 대상이 아닌 Git 밖 파일은 `game/browser-tests/film-guide-comparison.mjs`(I-03b), `release/v0.1.0/windows/`와 그 ZIP(R-01) 셋뿐이다.
  - **Codex가 다시 확인할 것**: HEAD ref가 위 커밋인지, `node game/world/scripts/verify-checkpoint.mjs cp24-r1`이 통과하는지, 이 둘뿐이다.
    - 샌드박스에서 Git CLI나 일부 Git 객체를 읽지 못하는 것은 중단 사유가 아니다(권한 문제이며 위 Master 확인으로 대신한다).
  - **비교하지도 바꾸지도 않는 것**: `.gitignore`에 걸린 파일 전부(`node_modules/`, `.npm-cache/`, `dist/`, 서버 로그, `release/v0.2.0/windows/`와 ZIP 등)와 위의 Git 밖 파일 셋.
- 모델 `gpt-6.2-astra`, 강도 `high`. I-04와 같다.

## 1. 할 일

1. `tools/release/build.mjs`에 `v0.3.0` ← `cp24-r1`을 더하고, 그 체크포인트의 digest를 I-04와 같은 방식으로 고정한다. `v0.1.0`과 `v0.2.0`은 지금과 똑같이 다시 만들 수 있어야 한다(기존 digest 검사 유지).
2. `release/v0.3.0/`을 만든다.
   - 들어갈 것: `web/`(Pages용), `windows/`, `XETOPIA-v0.3.0-Windows.zip`, `guide/`, `RELEASE_NOTES_KO.md`, `시작하기.txt`, `.gitignore`(`/windows/`, ZIP).
   - 구성과 문구는 v0.2.0을 따르고, 링크의 버전만 v0.3.0으로 바꾼다.
   - `guide/opening.png`는 새 오프닝(V00 M3)의 한 장면으로 바꾼다. 퍼즐 화면은 쓰지 않는다.
   - `release/v0.1.0/`·`release/v0.2.0/`은 한 바이트도 바꾸지 않는다.
3. **릴리스 노트**(`RELEASE_NOTES_KO.md`)
   - 맨 위에 이 판이 “임시 최종판”임을 한 줄로 밝힌다.
   - “이번 판에서 달라진 점”은 쉬운 말로 짧게 쓴다.
     - 영상 25편이 새 그림(종이를 겹친 듯한 화풍)과 새 이야기로 바뀌었다. 아래 자막이 더 크고 읽기 쉬워졌다.
     - 영상 소리를 새로 만들었다. 화면에서 움직이는 것에서만 소리가 난다.
     - 영상이 나오는 동안 맵 음악이 멈추지 않고 작게 이어진다. 맵이 바뀌는 영상에서는 음악도 다음 맵으로 넘어간다.
     - 소리를 꺼 두면(M) 영상도 소리 없이 나온다.
     - 갸루 첫 퀴즈(보기 고르기와 정답 확인 표시)와 아카리 안내(도움 위치, 빛과 숫자벽 반응)를 다듬었다.
     - 처음 한 번은 꼭 봐야 하는 영상 6편(오프닝, 맵 이동 3편, 보스 입장, 엔딩)은 그대로다. 나머지는 오른쪽 아래 버튼이나 Esc로 건너뛸 수 있다.
   - 퍼즐 답, 배치, 대사 원문은 적지 않는다.
4. `.github/workflows/pages.yml`의 업로드 경로와 감시 경로를 `release/v0.3.0/web`으로 바꾼다. 맨 위 주석의 버전도 바꾼다.
5. **크기**:
   - `release/v0.3.0/web/**`의 모든 파일이 50MB 이하인지 확인한다. GitHub는 100MB가 넘는 파일의 push를 거부한다.
   - Windows ZIP은 Git에 넣지 않고 GitHub Release 첨부용으로만 둔다. ZIP 크기를 적는다(2GB 이하).

## 2. 검사

1. `node tools/release/build.mjs ...`로 v0.3.0을 만든다. R-01·I-04와 같은 검사를 한다: 웹 파일이 체크포인트 manifest와 같은지, 해시 대조, ZIP 내용 목록.
2. **v0.1.0·v0.2.0 다시 만들기 검사**: 임시 이름으로 다시 만들어 기존 폴더와 바이트가 같은지 확인한다. 임시 폴더는 OneDrive 밖에 만들고, 끝나면 이번에 새로 만든 것만 지운다.
3. **영상 파일**: 웹판 `media/film/s1/` 25개의 해시가 `game/media/film/s1/provenance.json`과 같은지 확인한다.
4. **웹판 브라우저 검사**: 로컬 서버(루프백, 다른 포트)에서 연다.
   - 오프닝 소리 재생: 자동 재생이 막히면 버튼이 나오는지
   - 첫 상자 영상과 건너뛰기
   - 영상 동안 오디오 정지 사유 `film`이 없는지
   - 맵 음악이 낮아졌다가 영상 뒤에 이어지는지(I-05 검사 하나를 웹판에서 다시)
   - 콘솔 오류 0, 외부 요청 0
5. **Windows 꾸러미**: `XETOPIA 시작.exe`가 v0.3.0 웹 파일을 띄우는지 R-01과 같은 방법으로 확인한다.
6. **회귀 검사**: 기존 비덮어쓰기 회귀(AGENTS.md 6절)와 `first-action-pilot.test.mjs`가 I-05 끝난 기준선보다 나빠지지 않는다. 이전부터 있던 실패는 `quiz-theme.test.mjs` 2건뿐이다.
7. **퍼즐 보호**: 로그·노트·보고서에 퍼즐 답·배치·초기 상태 값이 없어야 한다. 검사 소스를 읽을 때 값 부분은 가려서 출력한다.

## 3. 산출물

- `release/v0.3.0/**`, 고친 `tools/release/**`, `.github/workflows/pages.yml`, 증거 `docs/evidence/I-06/**`
- 보고서 `docs/specs/I-06_RELEASE_V030.report.md`. 다음을 적는다.
  - 파일 크기 표
  - Git에 넣을 파일 목록과 넣지 않을 파일 목록
  - 검사 결과
  - GitHub Release에 첨부할 파일과 SHA-256

## 4. 허용 경로

쓰기:
- `tools/release/**`, `release/v0.3.0/**`, `.github/workflows/pages.yml`
- `docs/evidence/I-06/**`, `docs/specs/I-06_RELEASE_V030.report.md`
- OneDrive 밖 임시 폴더 `C:/Users/q_ice/AppData/Local/XetopiaTools/i06-work/**`

읽기: 저장소 전체. 단 `game/minigames/data/**`와 `.env`는 출력하지 않는다.

금지:
- `release/v0.1.0/**`·`release/v0.2.0/**`·`game/**`·`docs/evidence/R-01/**`·`docs/evidence/I-04/**` 변경
- 설치, package·lock 변경
- git add·commit·push·tag
- GitHub Release 만들기, 외부 업로드, 네트워크

<!-- cp:approval-end -->
