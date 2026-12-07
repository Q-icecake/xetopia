# I-09 · 고침판 v0.3.1 꾸러미 (cp24-r3)

- 역할: Codex engineering(꾸러미 생성·검사). 커밋·push·태그·GitHub Release·Pages 확인은 Master가 한다.
- 작성: 2026-12-07.
- 사용자 원문(2026-12-07): “첫번째 맵에서 소리가 이상하고 그리고 그맵의 퀴즈부분에서 모서리 4칸이 다 표시가 안된 상황이 있어. 알아서 수정해서 다시 github에 올려줘.”
  - 이 말이 이 작업과 다음 Master 단계(커밋·push·Release v0.3.1·웹판 주소 변경)의 승인이다.
- 사용자 원문(2026-12-07, 이어서): “그리고 처음 시작하기 전에 먼저 음량 크기 괜찮은지 플레이어가 테스트 할 수 있게 하고 기다려 주는 무언가 있으면 좋겠어. github에 올리기 전에 먼저 이거 까지 만들어서 해줘.”
- 기준:
  - 앞선 배포: I-06(`docs/specs/I-06_RELEASE_V030.md`·보고서, `release/v0.3.0`, `tools/release/*.mjs`), I-04(v0.2.0), R-01(v0.1.0).
  - 새 내용: 체크포인트 `cp24-r3`.
    - I-07(cp24-r2): 퀴즈를 푼 뒤 영상이 나올 때 보상 소리가 잘리던 것과, 스도쿠 안내의 말풍선이 모서리 칸을 가리던 것을 고쳤다.
    - I-08(cp24-r3): 시작 전 소리 확인 화면을 더했다.
  - 기준 커밋: `e740d85700670bb6e9e1bc9bc4ce167e338cb9ec`(I-08, cp24-r3).
  - **기준 확인은 Master가 했다**(실행 직전, 실제 사용자 계정 Git):
    - HEAD가 위 커밋이다.
    - `git status --porcelain --untracked-files=no game tools/release release .github`가 0줄이다.
    - 무시 대상이 아닌 Git 밖 파일은 `game/browser-tests/film-guide-comparison.mjs`(I-03b), `release/v0.1.0/windows/`와 그 ZIP(R-01)뿐이다.
  - **Codex가 다시 확인할 것**: HEAD ref가 위 커밋인지, `node game/world/scripts/verify-checkpoint.mjs cp24-r3`가 통과하는지, 이 둘뿐이다. 샌드박스에서 Git CLI나 일부 Git 객체를 읽지 못하는 것은 중단 사유가 아니다.
  - **비교하지도 바꾸지도 않는 것**: `.gitignore`에 걸린 파일 전부(`node_modules/`, `.npm-cache/`, `dist/`, 서버 로그, `release/v0.2.0/windows/`·`release/v0.3.0/windows/`와 각 ZIP, `docs/evidence/I-06/unpacked/`·`browser-work/` 등)와 위의 Git 밖 파일.
- 모델 `gpt-6.2-astra`, 강도 `high`. I-06과 같다.

## 1. 할 일

1. `tools/release/build.mjs`에 `v0.3.1` ← `cp24-r3`을 더하고, 그 체크포인트의 digest를 I-06과 같은 방식으로 고정한다.
   - **v0.1.0·v0.2.0·v0.3.0은 지금과 똑같이 다시 만들 수 있어야 한다.**
   - I-07·I-08로 `game/audio/runtime.mjs`·`link.mjs`와 가이드 연결 파일이 바뀌었다. 그래서 v0.3.0 빌드가 지금의 `game/` 파일을 읽으면 결과가 달라질 수 있다.
   - v0.3.0도 I-06이 앞 두 판에 한 것처럼 그때의 파일(커밋된 `release/v0.3.0/web`의 같은 파일)을 고정 digest로 읽게 한다.
2. `release/v0.3.1/`을 만든다.
   - 들어갈 것: `web/`(Pages용), `windows/`, `XETOPIA-v0.3.1-Windows.zip`, `guide/`, `RELEASE_NOTES_KO.md`, `시작하기.txt`, `.gitignore`(`/windows/`, ZIP).
   - 구성과 문구는 v0.3.0을 따르고, 링크의 버전만 v0.3.1로 바꾼다.
   - `guide/*.png` 세 장은 v0.3.0과 같은 그림을 그대로 복사한다(바이트 같음).
   - `release/v0.1.0/`·`release/v0.2.0/`·`release/v0.3.0/`은 한 바이트도 바꾸지 않는다.
3. **릴리스 노트**(`RELEASE_NOTES_KO.md`)
   - 맨 위 한 줄: “v0.3.1은 v0.3.0을 고친 임시 최종판입니다.”
   - 그다음에 “v0.3.1에서 달라진 점”을 쉬운 말로 둔다.
     - 게임을 열면 먼저 소리 크기를 맞추는 화면이 나온다. 게임 소리를 들어 보고 크기를 맞춘 뒤 “시작하기”를 누르면 오프닝이 시작된다.
     - 퀴즈를 맞힌 뒤 영상이 나올 때 상자·보상 소리가 뚝 끊기던 것을 고쳤다. 이제 영상이 끝나고 맵으로 돌아오면 들린다.
     - 스도쿠 안내에서 “클릭해 보세요” 말풍선이 모서리 칸을 가리던 것을 고쳤다.
   - Windows 안내 3번의 “인터넷 창(크롬·엣지 등)이 열리면 오프닝을 보세요”는 “인터넷 창(크롬·엣지 등)이 열리면 소리 크기를 맞추고 시작하기를 누르세요”로 바꾼다. 그림 안내의 “게임이 열렸을 때” 문단도 소리 확인 화면에 맞게 한 줄 고친다(그림은 그대로).
   - **`시작하기.txt`(r2 추가, Master 검수 2026-12-07)**: v0.3.1에서만 4번 줄의 “열리면 오프닝을 보세요.”를 “열리면 소리 크기를 맞추고 ‘시작하기’를 누르세요.”로 바꾼다(줄의 나머지 “첫 거리에서 A와 D로 움직여요.”는 그대로). 줄 수(5줄)와 나머지 줄, 인코딩·줄바꿈은 그대로다. ZIP 안의 `자료/시작하기.txt`도 같다. v0.1.0–v0.3.0의 파일은 그대로 다시 만들어져야 한다.
   - 나머지(웹에서 하기, Windows에서 하기, 그림 안내, v0.3.0에서 달라진 점, 할 수 있는 것, 조작, 미리 알아 두기)는 v0.3.0 그대로 둔다. 링크와 버전 표기만 v0.3.1로 바꾼다. v0.3.0의 “이번 판에서 달라진 점”은 “v0.3.0에서 달라진 점”으로 제목만 바꾼다.
   - 퍼즐 답, 배치, 대사 원문은 적지 않는다.
4. `.github/workflows/pages.yml`의 업로드 경로와 감시 경로를 `release/v0.3.1/web`으로 바꾸고, 맨 위 주석의 버전도 바꾼다.
5. **크기**:
   - `release/v0.3.1/web/**`의 모든 파일이 50MB 이하인지 확인한다.
   - Windows ZIP은 Git에 넣지 않고 GitHub Release 첨부용으로만 둔다. ZIP 크기를 적는다(2GB 이하).

## 2. 검사

1. `node tools/release/build.mjs build v0.3.1 cp24-r3`과 같은 인자의 `zip`으로 만든다. I-06과 같은 검사를 한다(`verify-web`·`audit`·ZIP 내용 목록·해시 대조).
2. **v0.1.0·v0.2.0·v0.3.0 다시 만들기 검사**: `verify-rebuild`로 다시 만들어 기존 배포물과 바이트가 같은지 확인한다. v0.3.0 ZIP의 SHA-256은 `1c7d807a0d0af48f0acd89b8443d2a6bbe38b1de0c123c7fa613f40d095d5873`이다.
   - 임시 파일은 메모리나 `docs/evidence/I-09/` 아래 Git 제외 폴더에만 둔다. OneDrive 밖 임시 폴더는 샌드박스 쓰기 범위가 아니다(I-06 보고서).
3. **영상 파일**: 웹판 `media/film/s1/` 25개의 해시가 `game/media/film/s1/provenance.json`과 같은지 확인한다.
4. **웹판 브라우저 검사**: 로컬 서버(루프백, 5173이 아닌 포트, `/xetopia/` 하위 경로)에서 연다.
   - 소리 확인 화면이 먼저 나오고, 들어 보기가 세 부분을 내며, 시작하기를 누르면 “▶ 오프닝 보기” 단추 없이 오프닝이 소리와 함께 시작되는지 확인한다. 드라이버는 사람처럼 단추를 누른다.
   - I-06의 `playtest.mjs` 항목: 오프닝 소리 재생 버튼(자동 재생이 막힌 경우의 대비 경로), 첫 상자 영상과 건너뛰기, `film` 정지 사유 0, 맵 음악 −10 dB → 영상 뒤 0.5초 복구, 휴대폰·태블릿 가로 크기 오프닝, 콘솔 오류 0, 외부 요청 0
   - I-07 확인 하나를 웹판에서 다시 한다: 첫 상자 수수께끼를 풀고 V02가 나올 때, `P07`·`W10`·`X03`이 영상 뒤(`film-restored` 뒤)에 한 번씩 울린다.
   - I-07 확인 하나 더: 스도쿠 가이드 `corner` 단계 첫 화면에서 말풍선과 모서리 16칸의 겹침이 0이다(1366×768).
5. **Windows 꾸러미**: ZIP을 CRC·바이트 대조로 검사하고, `XETOPIA 시작.exe`가 v0.3.1 웹 파일을 띄우고 소리 확인 화면 → 시작 → 오프닝이 되는지 I-06과 같은 방법으로 확인한다.
   - 이미 바이트를 대조한 `release/v0.3.1/windows/`에서 EXE를 실행해도 된다. 압축을 따로 풀었다면 그 폴더는 Git에서 제외하고 크기를 보고한다.
6. **회귀 검사**: AGENTS.md 6절 명령과 `first-action-pilot.test.mjs`가 I-08 끝난 기준선보다 나빠지지 않는다. 이전부터 있던 실패는 `quiz-theme.test.mjs` 2건뿐이다.
7. **퍼즐 보호**: 로그·노트·보고서에 퍼즐 답·배치·초기 상태 값, 수수께끼 정답이 없어야 한다.

## 3. 산출물

- `release/v0.3.1/**`, 고친 `tools/release/**`, `.github/workflows/pages.yml`, 증거 `docs/evidence/I-09/**`
- 보고서 `docs/specs/I-09_RELEASE_V031.report.md`. 다음을 적는다.
  - 파일 크기 표
  - Git에 넣을 파일 목록과 넣지 않을 파일 목록
  - 검사 결과
  - GitHub Release에 첨부할 파일과 SHA-256

## 4. 허용 경로

쓰기:
- `tools/release/**`, `release/v0.3.1/**`, `.github/workflows/pages.yml`
- `docs/evidence/I-09/**`, `docs/specs/I-09_RELEASE_V031.report.md`

읽기: 저장소 전체. 단 `game/minigames/data/**`와 `.env`는 출력하지 않는다.

금지:
- `release/v0.1.0/**`·`release/v0.2.0/**`·`release/v0.3.0/**`·`game/**`·`docs/evidence/R-01/**`·`docs/evidence/I-04/**`·`docs/evidence/I-06/**` 변경
- 설치, package·lock 변경
- git add·commit·push·tag
- GitHub Release 만들기, 외부 업로드, 네트워크

<!-- cp:approval-end -->
