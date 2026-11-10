# XETOPIA 인수인계 — CP15-r1

2026-11-09. **최신 실행본은 cp15-r1**이다. 말랑형 X, 스도쿠의 필수 원리 체험, 스도쿠·전력망·아카리의 연습→새 실전, 전체 경로 검사까지 마쳤다. [검증 보고](docs/CP15_VERIFICATION.md)와 실제 JSON/화면이 이 문서의 근거다. 이전 인수인계는 [archive](docs/archive/XETOPIA_HANDOFF_PRE_CP15.md)에 보존했다. 현재 폴더는 Git 저장소가 아니며 원격 저장소·외부 배포는 없다.

## 1. 다른 컴퓨터에서 실행

1. OneDrive 동기화 후 이 폴더를 **항상 이 장치에 유지**로 내려받는다. 온라인 전용 파일의 다운로드까지 끝나야 한다.
2. Node.js를 설치한다. 이번 검수는 Windows / Node26.12.1 / npm11.20.0 / Chrome에서 했다. 다른 버전·OS에서 직접 실행하지 않았다.
3. 루트의 **START_XETOPIA.cmd**를 더블클릭한다. 또는 이 폴더를 터미널의 현재 위치로 열고 실행한다.

~~~powershell
node .\game\server.mjs
~~~

4. [최신 전체 한 판](http://127.0.0.1:5173/checkpoints/cp15-r1/)을 연다. 터미널은 열어 두고, 종료는 Ctrl+C다. **고정본 실행에는 npm 설치·빌드·Python·이미지 생성 도구가 필요 없다.**

HTML을 file://로 열지 않는다. localhost는 각 컴퓨터 자신이므로 새 컴퓨터에서 서버를 다시 실행한다. 포트5173이 사용 중이면 기존 프로세스를 임의 종료하지 말고 다른 포트를 쓴다.

~~~powershell
$env:PORT = '5176'
node .\game\server.mjs
~~~

이때 주소는 `http://127.0.0.1:5176/checkpoints/cp15-r1/`이다. 서버는127.0.0.1에만 열린다.

**OneDrive는 파일을 동기화한다. 서버 프로세스·브라우저 세션·Goal 실행 상태·플레이 진행은 동기화되지 않는다.** 같은 페이지에서는 퍼즐 닫기·사망·재도전 후 이어가며, 새로고침/새 게임은 초기화한다. 두 PC에서 같은 소스를 동시에 수정하지 않는다. 실제 다른 PC와 OneDrive 동기화 완료 여부는 아직 검수하지 않았다.

## 2. 바로 확인할 주소와 조작

| 주소 | 용도 |
|---|---|
| [CP15 전체 게임](http://127.0.0.1:5173/checkpoints/cp15-r1/) | 갸루→무인도→아이스→공포→보스→엔딩 |
| [스도쿠](http://127.0.0.1:5173/checkpoints/cp15-r1/puzzles.html?puzzle=sudoku) | 실제 코스의 독립 점검 |
| [전력망](http://127.0.0.1:5173/checkpoints/cp15-r1/puzzles.html?puzzle=grid) | 실제 코스의 독립 점검 |
| [아카리](http://127.0.0.1:5173/checkpoints/cp15-r1/puzzles.html?puzzle=akari) | 실제 코스의 독립 점검 |
| [개발실](http://127.0.0.1:5173/dev/) | CP01–15 고정본 목록, 소스 스도쿠, 보스 제출본 비교 |
| [개발 빌드](http://127.0.0.1:5173/world/dist/) | 새로 빌드하면 바뀌는 주소 |
| [소스 스도쿠](http://127.0.0.1:5173/) | 연습·실전 호스트/시간/결과 확인 |

구간만 보려면 전체 주소 뒤에 `?inspectStage=island`, `ice`, `horror`를 붙인다. **구간 점검과 독립 퍼즐은 본편 진행에 합치지 않는다.** 구간 출구는 점검 완료로 끝나며 보스로 이어지지 않는다. 개발실의 보스 열기는 보존한 제출본12HP/피해1이다. 실제30HP/피해4 보스는 전체 한 판의 공포 게이트에서 열린다.

A/D·좌우 이동, Space 점프, E 상호작용, F 스윙, W/S·상하 사다리, Esc/P 일시정지. 보스에서 Q는 빛2개를 합친 투사체다. 접속 즉시 맵을 보여 주며 큰 시작 페이지가 없다. 상자에서 Esc로 닫아도 같은 페이지에서 입력과 학습 단계를 보관한다.

사용자 점검 순서: X 걷기/착지 → 스도쿠의 같은 칸 양쪽 지우기 → 새 실전에서 연습 왕복/닫기/재개. 실전에는 미리보기와 함께 풀기가 없다.

## 3. 현재 전체 게임

친구의 퍼즐은 메인 스토리 장치에 들어간다. 강희 스도쿠와 초이 전력망을 독립 큰 게임으로 연달아 붙인 구조가 아니다.

| 구간 | 실제 동선·요소 | 문제와 통과 조건 |
|---|---|---|
| 갸루 | 보충자료의 소예 지도. 오른쪽 용암/열쇠1→왼쪽 버튼·탑승 승강기→첫 상자→오른쪽 사다리→적4/열쇠2→왼쪽 작은 계단→밀기 돌→스도쿠/출구 | 넌센스 선택형 + 스도쿠 연습/실전. 키·문제·장치 조건을 각각 확인. 불명확한 상층 접근 발판은 점프 가능한 임시 보완. |
| 무인도 | 소예 이미지의3층 유적. 왕복 통나무·물길→열쇠1→오른쪽 계단→첫 상자/열쇠2/돌 적2→왼쪽 계단→둘째 상자→석비/다리 | 첫 상자 유적의 저울, 둘째 초이 전력망. 두 실제 정답의 AND로 다리 연결. |
| 아이스 | 소예 이미지의3층 동굴. 빙판→열쇠1→오른쪽 발판→첫 상자/열쇠2/고드름3→왼쪽 발판→둘째 상자/눈사람2 | 첫 상자 온도 장치, 둘째 유연 아카리. 두 실제 정답 뒤 조명3개 동시 점등·출구 개방. |
| 공포 | 승한 이미지의5개 높이 성당. 초록 용암, 좌우 발판2/상하1, 열쇠2/상자2,3초 버튼/다리, 박쥐/유령, 가시3, 진자2, 사다리, 게이트 | 선택형2개. 2→3 바람은 첫 정답+다리,3↔4 사다리,4→꼭대기 바람은 둘째 정답. 두 정답이 보스 게이트 조건. |
| 보스 | 제출 전투를 모듈화. 보라색 망토/공격 예고, 성당 배경, 공통 X, 좌우 이동과 후반 가시 | HP30/피해4, 플레이어HP8/스윙1. 실제 전투 승리만 엔딩. |

무인도/아이스의 열쇠1은 첫 상자, 열쇠2는 둘째에 대응한다. 두 적은HP2/접촉 피해1이며 처치를 추가 출구 조건으로 삼지 않는다. 공포 일반 적HP3/피해2. 장애물 피해1, 피격 무적1초. 맵 진입·사망 복귀HP8이며 완료 퍼즐·열쇠·해제 장치는 유지한다. 보스 패배는 게이트로 복귀하고 재시도 시 보스HP30으로 초기화한다.

보스는 스윙당1회 피해, 재공격 간격,2초 빈틈,1초 무적, 반복 패배 도움을 유지한다. CP10에서 추가한 Q는 빛2개를 소비해1+1=2 투사체를 쏘며 실제 빈틈 명중에 피해2, 보호막에는 막힌다. 무피격 회피/유효 F 명중으로 빛을 회복한다. HP15 이하 후반 가시 예고도 유지한다. **CP12–15에서는 무기·난이도·스토리를 변경하지 않았다.**

## 4. 이번에 바뀐 X와 퍼즐

X는 같은 기준 프레임을 유지한다. 이동 시 작은 기울기, 도약/착지 시 짧은 탄성으로 표현하고 반복 alpha 점멸을 없앴다. 피격은 실제 피해 수치와 보호 테두리로 알린다. 발 기준점/충돌/속도/점프/공격 범위는 유지한다. 정지·퍼즐·일시정지에는 애니메이션 시계도 멈추며 동작 줄이기 설정을 반영한다.

스도쿠 첫 학습: 예제002 복사본의 세로→가로→3×3 빈칸 채우기, 숫자9 직접 세기, 가려진 숫자2 개수 예상 → 새 필수 원리 체험 → 기존 예제001 연습 → 새 실전. 첫 필수 학습에는 건너뛰기가 없고 완료 뒤 같은 진행에서는 강제 반복하지 않는다. 연습 다시 보기로 재체험할 수 있다.

영상 원리 체험은 주황36칸(3행·7행·중간 좌우3×3)과 파랑36칸(1·2·8·9열)을 고르는 방식이다. 숫자마다4개임을 토큰으로 센다. 공통20칸의 **동일 좌표**를 양쪽에서 지워 고리16칸/모서리16칸을 남긴다. 한쪽만 지웠을 때의 불균형, 새 유효 판에 적용, 같은 합과 같은 개수의 차이, 개수를 알아도 위치는 모른다는 결론까지 직접 선택한다. 본 문제의 숨은 숫자는 공개하지 않는다.

| 퍼즐 | 연습 | 새 실전 |
|---|---|---|
| 스도쿠 | 기존 예제001의 세 숫자 개수 | 별도 유효 판, 고리4칸 공개/12칸 숨김. 전체9, 남은2, 남은1+3을 질문. 단일0–4/복합0–8 입력. |
| 전력망 |6노드9길, 기존 제출 데이터 |7노드12길, 시설6개, 예산18. 공유 연결/우회 비용을 비교.4096조합 검산. |
| 아카리 |5×5, 기존 제출 데이터 |6×6/흰 칸25개, 유일해8전구. 벽/숫자벽/전구 충돌 규칙 동일. |

연습에는 대상 옆 말풍선·은은한3.8초 호흡 빛길·미리보기·함께 풀기를 유지한다. 실전은 한 줄 목표와 실제 입력, 요청형 규칙/넓은 구역 힌트만 제공한다. 미리보기 컨트롤러/예상값 계산 이벤트를 만들지 않는다. 클릭 후 실제 전류·조명·벽 개수는 보인다. 오답은 벌점 없이 수정하며 정답을 자동 입력하지 않는다.

짧은 선택형5개는 그대로다. 넌센스·저울·온도·시계·구슬의 조작 장난감/힌트와 답 제출을 유지한다. **짧은 퀴즈의 연습/실전 분리나 무작위 문제 묶음은 이번에 하지 않았다.** 새 실전 데이터와 기존 임시 퀴즈는 검산한 시제품이며 팀의 최종 문제 확정이 아니다. 스도쿠 기획 인터뷰를 했다고 기록하지 않는다.

## 5. 변경하면 안 되는 것과 상태 계약

- 원본 `1차수집/`, `xetopia_sudoku_starter/`, `보충자료/`는 수정·삭제·이동하지 않는다. 원본 안의 생성/검사 스크립트가 원본 출력을 덮어쓸 수 있으므로 실행하지 않는다.
- 비교용 `game/reference/seunghan-boss.html`과 `game/checkpoints/cp*-r*/`는 보존한다. 수정판은 새 ID로 만든다.
- 퍼즐의 외부 호출은 기존 `mountMinigame(container, options, onComplete)`와 결과/snapshot 방식이다. 내부 `course.mjs`가 연습/실전을 소유한다.
- snapshot은 `courseVersion:1, courseId, phase, practice, challenge, practiceResult, timing`. 구형 snapshot은 연습으로만 복원하고 실전 성공으로 해석하지 않는다.
- 연습 실제 정답은 코스 내부의 통과 증거다. 월드는 연습 결과를 받지 않는다. 연습과 현재 실전의 판정·문제 ID·stage/slot/attempt·증거를 재검증한 실전 성공만 장치를 해제한다.
- 늦은/중복/정리 후 콜백은 무시한다. 연습 성공 전환 중 닫으면 실전 진입 상태를 보관한 cancelled를 반환한다. 실전의 검증된 성공 중 닫으면 solved를1회만 반환한다. 외부destroy는 예약·리스너를 정리하고 결과를 추가로 만들지 않는다.
- 실전↔연습 왕복과 닫기/재개는 단계별 답·힌트·학습 상태를 유지한다. 이미 통과한 학습/연습은 재도전 시 강제 반복하지 않는다. 새 게임만 전체 초기화한다.
- 퍼즐/일시정지 중 월드 이동·적·피해·발판·가시·진자·시간을 정지한다. 닫기·초점 상실·장면 전환에서 눌린 키를 해제한다.
- `guideMs`는 학습/증명, `practiceMs`는 학습을 포함한 연습 전체, `practiceSolveMs=practiceMs-guideMs`는 연습 풀이, `challengeMs`는 실전 활성 시간이다. 전력망/아카리는 별도 강의 화면이 없어 guideMs=0이다. 힌트도 단계별로 보관한다.
- 읽기 전용 `xetopiaInspect()`는 검수 관찰용이다. 실제 캠페인 자동 검사는 이를 읽어 키·포인터를 조작하며 상태·위치·체력·완료를 주입하지 않는다.

## 6. 주요 코드와 자료

| 위치 | 역할 |
|---|---|
| game/world/src/story-main.ts | 실제 게임 호스트, HUD/입력/장면, 퍼즐·보스 mount/cleanup |
| game/world/src/campaign.ts, bridge.ts | 공통 진행·현재 시도와 결과 검증 |
| game/world/src/*-model.ts | 맵 순수 물리·장치·이동·피해·정답 조건 |
| game/world/src/*-scene.ts, art.ts | Canvas 맵/공통 X 표현 |
| game/art/x-motion.mjs, game/boss/renderer.mjs | 말랑형 X와 보스에서의 공통 표현 |
| game/minigames/course.mjs | 연습→실전, 단계 snapshot/시간/결과 검증 |
| game/minigames/sudoku-course.mjs | 스도쿠 코스 및 호스트 검증기 |
| game/logic/video-proof.mjs, minigames/video-proof-ui.mjs | 네 단위/공통20칸, 새 판/개수·합·위치 체험 |
| game/sudoku.mjs, logic/learning.mjs, session.mjs | 기존 스도쿠 연습 UI·학습·수명주기 |
| game/minigames/sudoku-challenge.mjs, sudoku-challenge-ui.mjs | 새 스도쿠 데이터/문항/검증/UI |
| game/minigames/board-courses.mjs | 전력망·아카리 코스/검증기 |
| game/minigames/grid-ui.mjs, akari-ui.mjs, challenge-style.mjs, course.css | 연습/실전 UI 분리, 실전은 표현만 연결 |
| game/minigames/data/*challenge.json, akari-solver.mjs | 새 실전 데이터·오프라인 해 탐색 |
| game/minigames/scene-guidance.*, scene-adapters.mjs | 연습의 말풍선·호흡 빛길·미리보기 |
| game/minigames/choice.mjs, toys.mjs, *-questions.mjs | 변경하지 않은 짧은 퀴즈/조작 장난감/임시 문항 |
| game/world/src/guidance.ts, guidance.css | 맵 목표 물체 안내·짧은 시제품 이야기 |
| game/boss/ | 제출본에서 분리한 실제 전투·그리기·수명주기·출처 |
| game/art/reference/, generated/, runtime/ | 원본 복사본, 생성 배경/아틀라스, 프레임 JSON |
| game/art/provenance.json, README.md, *prompts.json | 원본/파생 해시·편집 내용·생성 크기 |
| game/world/puzzles.html, src/puzzle-preview.ts | 본편과 같은 번들의 독립 코스 점검 |
| game/browser-tests/run.mjs, game/verification/*.playwright.js | 재현용 Chrome/Playwright 검사 |
| docs/evidence/cp15/ | 최종 JSON·로그·실제 화면·보존 근거 |
| docs/references/sudoku-video/ | Downloads 영상/자막의 변경 없는 휴대용 복사본 |

월드는 Phaser3.90.0·TypeScript7.0.2·Vite8.3.6, Canvas 맵 + DOM HUD/퍼즐이다. 의존성은 잠금 파일로 고정하고 고정 실행본에 번들했다. 외부 CDN이 필요 없다.

해상도: 월드 논리960×600/버퍼1920×1200, 보스 논리1000×560/버퍼2000×1120. 생성된 맵 배경은1586×992, 보스 배경1499×1049이므로 네이티브1920×1200 원화라고 주장하지 않는다. 주요 소품은 표시 크기2배 이상이며 기존 이미지의 글자/HUD/작동 오브젝트를 분리해 실제 게임 상태로 표시한다. 이번 CP12–15에서 새 미술 생성은 하지 않았다.

## 7. 개발·검사·새 고정본

아래 명령은 프로젝트 루트 기준이다. 고정본 실행만 할 때는 필요 없다. 개발 PC에서는 동기화된 node_modules에 의존하지 말고 잠금 파일로 설치한다.

~~~powershell
npm --prefix game/world ci --cache ./game/.npm-cache
npm --prefix game/browser-tests ci --cache ./game/.npm-cache
npm --prefix game test
npm --prefix game/world test
npm --prefix game/world run build
~~~

개발 빌드는 `/world/dist/`, Vite 직접 실행은 `npm --prefix game/world run dev`로127.0.0.1:5174이다. 자동 검사는 설치된 Chrome을 사용한다. Playwright는1.65.0-alpha-2026-10-30으로 고정했다.

~~~powershell
# 별도 터미널에서 서버를 실행해 둔 상태
$env:XETOPIA_URL = 'http://127.0.0.1:5173/checkpoints/cp15-r1/'
$env:XETOPIA_EVIDENCE = 'docs/evidence/my-review'
node game/browser-tests/run.mjs all
~~~

선택 검사: `campaign`, `qa`, `courses`, `course-sudoku`, `course-boards`, `course-lifecycle`, `scene`, `motion`, `visual`, `regressions`, `puzzles`, `experience`. `campaign`은 동일 페이지의 맵 전체→보스 승패/재도전/엔딩을 실행한다. `all`은 코스→캠페인→회귀 등을 모두 실행한다. 일부 수명주기 검사만 가짜 콜백을 사용하며 실제 캠페인 증거와 구분한다.

`XETOPIA_HEADLESS='0'`은 보이는 브라우저, `XETOPIA_DPR='2'`, `XETOPIA_WIDTH='1280'`, `XETOPIA_HEIGHT='800'`은 화면 설정이다. 스크립트별 작은 화면 검사 중 뷰포트가 바뀔 수 있다. `XETOPIA_BROWSER`는 기본chrome이며 다른 채널은 별도 설치·검수가 필요하다. 결과 폴더는 다시 실행하면 갱신하므로 보존할 기록은 다른 폴더를 지정한다.

~~~powershell
node game/world/scripts/verify-checkpoint.mjs cp15-r1
node game/verification/verify-preservation.mjs cp15-r1
node game/browser-tests/portable.mjs cp15-r1
~~~

보존 검사는 지정 CP의 evidence를 갱신한다. 휴대성 검사는 서버와 고정본을 별도 임시 경로/포트에서 실행하고 자신의 임시 파일만 정리한다. **같은 PC에서의 경로 이동 검사이며 실제 다른 컴퓨터 검사는 아니다.** Python은 기존 자료 분석/이미지 메타데이터 생성 때만 필요하다. 원본 생성기를 다시 실행할 필요는 없다.

다음 수정은 새 ID로 만든다. 아래 cp16-r1은 예시이며 아직 만들지 않았다.

~~~powershell
npm --prefix game/world run build
npm --prefix game/world run checkpoint -- cp16-r1
node game/world/scripts/verify-checkpoint.mjs cp16-r1
~~~

새 고정본에서 실제 검사를 마친 뒤 `game/checkpoints/index.json`, 개발실 안내, 서버 출력, README/인수인계를 갱신한다. 기존 ID는 생성기가 거부한다. 구형8단위 증명·원본 연습 모듈·CP09 경로 스크립트는 호환/역사 기록으로 남아 있다. 현재 공개 호스트의 기본 흐름은 course 모듈이다.

## 8. 검사 결과와 남은 확인

- 스도쿠18개 수학 검사군 +45개 단위 테스트, 통합57개 테스트, TypeScript/Vite 빌드 통과.
- 실전 전력망4096조합, 아카리 제약 탐색 유일해, 스도쿠 새225답 벡터를 검산했다. 아카리 전체2^25 배치를 모두 나열한 검사는 아니다.
- CP15-r1 실제 키/포인터로8장치 문제(이 중3개는 연습+실전),4맵,보스2패/재도전/F·Q 승리/엔딩/새 게임 통과. 실제 정답·전투 결과만 진행했다.
- QA9묶음, DPR2 코스3묶음, 최종 터치2묶음, 작은 화면 증명 추가 검사 통과. 미리보기/힌트만으로 성공하지 않음, 닫기/재개/중복/성공 중 종료/destroy/초점 상실 회귀 포함.
- 960×600·1280×800, DPR1·2,320/390px 메뉴·퍼즐·증명·엔딩 조작 접근과 자원/콘솔 오류를 확인했다.
- 원본30파일·갸루 JPG·보스 비교본·고정본17폴더 보존. 기존 물리/보스/짧은 퀴즈/자산/lockfile23개와 첨부/복사본4개 해시 일치.
- 서버와 고정본만 복사한 다른 경로/포트에서 로드·이동 통과. 원본 경로와 node_modules에 의존하지 않는다.

사람의 이해도·재미·실전 난이도·자연 완주 시간과 약10분 목표는 아직 검증하지 않았다. 자동 입력은 정답을 알고 진행하며 학습/풀이 시간이 인간보다 훨씬 짧다. 전체 자동 검사 벽시계 시간은 `docs/evidence/cp15/timed-campaign/run-summary.json`의 wallMs이고 고의 패배·스크린샷·회귀 조작도 포함한다. 코스별 활성 시간은 campaign의 최종 코스 결과에 분리 기록한다.

실제 다른 PC/OS/브라우저, 실제 휴대폰, OneDrive 동기화 완료, 실제 OS 창 전환은 미검증이다. blur/visibility/pagehide는 이벤트 모사로 검사했다. 모바일 전투 터치·영구 저장·음원·외부 배포·새 영상 삽입은 범위 밖이다.

## 9. 이전 개발 단계와 스토리 전달

| 단계 | 결과 |
|---|---|
| 최초 점검/스도쿠 | MD·이미지·보스HTML·starter 분류, 스도쿠 독립 실행/학습/검증. `docs/INTAKE_AUDIT.md`, `SUDOKU_HANDOFF.md`는 당시 기록. |
| CP01–06 | 작은 공간 장치부터 전력망/아카리, 갸루→무인도→아이스→공포→보스·엔딩 통합. |
| CP07–09 | 제출 이미지로3층 무인도/아이스,5높이 성당, 공통 X/보스 표현, 두 상자 AND 조건. |
| CP10 | 보충자료 갸루 지도, 큰 퍼즐창/동적 조작 장난감/맵 시선 안내, 기존 Q 무기·움직이는 보스·시제품 이야기. |
| CP11-r2 | 대상 옆 말풍선 + 은은한 호흡 빛길 + 조작 전 미리보기. |
| CP12-r1 | 말랑형 X, 반복 점멸 제거. |
| CP13-r1 | 영상 원리 필수 체험 + 별도 스도쿠 실전. |
| CP14-r2 | 전력망/아카리 새 실전, 작은 창 높이 보완. r1은 초기 후보로 보존. |
| CP15-r1 | 위 변경을 담은 최종 고정본, 전체 경로/회귀/보존/휴대성/인수인계. |

임시 이야기: 이름이 비어 있는 X가 꺼진 길을 밝히며 역할을 찾는다. 파수꾼은 빛을 잃을까 두려워 혼자 가뒀고 X는 모은 빛을 나눈다. **사용자가 확정한 대본이 아니다.** Gemini와 주제·컨셉을 상의하고 승인 대본을 Claude 영상 제작에 전달하는 작업은 별도다.

- `XETOPIA_STORY_BRIEF.html`: **CP15-r1 갱신판**, 실제 이미지 내장 HTML. 서버 없이 열린다.
- `XETOPIA_STORY_PACKAGE.zip`: 분리형 HTML·텍스트·현재 이미지·원본 참고·두 AI용 프롬프트·미승인 템플릿·출처/검사. 게임 실행본은 아니다.
- 최신 분리 자료는 `story_handoff_cp15/`. `01_GEMINI_PROMPT.txt`로 주제·컨셉부터 협의하고 승인 대본/결정표를 `02_CLAUDE_PROMPT.txt`와 함께 Claude에 전달한다. 한 장면 샘플 확인 후 나머지를 제작한다.
- `07_CP15_CHANGES.txt`에 말랑형 X·필수 원리 체험·연습→실전을 요약했다. `08_APPROVED_STORY_TEMPLATE.txt`와 `04_SCENE_HANDOFF_TEMPLATE.json`은 미승인 빈 틀이다.
- 기존 V00–V21은 유지, 연습→실전 후보 V22–V24를 추가해25곳이다. 순서는 V03→V22→V04, V08→V23→V09, V13→V24→V14. 세 코스의 성공 복귀는 실전 정답 뒤에만 일어난다.
- 영상 트리거/재생기는 구현하지 않았고, 실제 Gemini/Claude 첨부 해석·영상 렌더는 미검증이다. 원리 체험/연습/영상 완료를 월드 장치 성공으로 사용하지 않는다. 대본·영상 형식·반복 정책은 사용자와 정한다.
- 이전 내장 HTML/ZIP/생성기는 `docs/archive/story-brief-cp10/`, 이전 분리 자료는 `story_handoff/`에 보존했다.
- `python docs/build_story_brief.py`는 최신 HTML/TXT/템플릿/ZIP을 다시 쓴다. 승인 대본은 별도 이름으로 저장한다. `node docs/check_story_brief_cp15.mjs`로 오프라인·이미지·복사·모바일 검사를 재현한다. 결과는 `docs/evidence/story-brief-cp15/`에 있다.

## 10. 다음 작업

먼저 초보자에게 설명 없이 새 학습을 플레이하게 한다. 세 스도쿠 규칙, 모서리가 주는 단서, 고리 전체/남은 칸 개수를 자신의 말로 설명하게 하고 학습·연습·실전 시간을 따로 기록한다. 사용자의 X 움직임·힌트 수준·난이도 피드백을 반영하되 새 수학/강제 시간제한을 임의로 추가하지 않는다. 팀의 임시 퀴즈 확정과 Gemini/Claude 이야기 작업은 별도 범위로 정한다.

새 대화에 붙일 요청:

> XETOPIA_HANDOFF.md와 docs/CP15_VERIFICATION.md를 읽고 실제 파일과 최신 cp15-r1을 확인해 줘. 말랑형 X, 첫 스도쿠 원리 체험, 세 퍼즐의 연습→실전까지 구현했다. 원본 세 폴더·보스 비교본·기존 고정본을 보존하고, 실전의 실제 정답만 본편 장치를 해제하는 계약을 유지해. 먼저 내가 주는 플레이 피드백을 반영할 범위를 정한 뒤 새로운 점검본과 검사 결과를 남겨 줘. 기존 기록의 자동 통과를 사람의 이해도나 재미 검증으로 해석하지 마.

![현재 스도쿠 원리 체험](docs/evidence/cp15/qa/sudoku-four-units.png)
![실제 경로의 엔딩](docs/evidence/cp15/campaign/campaign-ending.png)