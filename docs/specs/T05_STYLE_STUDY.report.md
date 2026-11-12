# T05 STYLE STUDY — engineering 완료 보고

- 역할: engineering — 구현 책임자 (Codex)
- 결과: **완료. 최종 `verify.json` 21 PASS / 0 FAIL.**
- 최종 출력: [`video/out/film-v4/STYLES/r1/`](../../video/out/film-v4/STYLES/r1/)
- 기준: `AGENTS.md`, `docs/roles/engineering.md`, `06_ROLES_AND_SKILLS.md`, 지정된 세 스킬, 디자인 바이블, `T05_STYLE_STUDY.md`.
- 입력 대본: `video/src/story/story-v4.json`, SHA-256 `55bea42b9c73bfb15fe1c5b30c0d64fbfd75de2337599c9b57a2f0c790fd447e`.
- HEAD `93f5e9feec69dc9066000d43fe975b0ba82daf01`은 명세에서 제공된 값이다. Git 명령으로 조회하지 않았다.

## 완료 내용

비주얼·연출·드라마 스킬을 읽고 코드 작성 전에 `style_notes.md`에 스타일별 계획을 기록했다. 이후 engineering 역할로 허용된 경로에서 구현했다. 다섯 스타일 모두 M1=C01, M2=C03, M3=C05, M4=C07, M5=C09를 각각 135프레임으로 사용한다. 대사는 모두 기존 `StoryText` → `getCut` → `story-v4.json` 경로에서 읽는다. 순간 사이에는 효과 없는 하드 컷을 사용한다.

| 산출물 | 실제 확인 결과 |
|---|---|
| [STYLE-A.mp4](../../video/out/film-v4/STYLES/r1/STYLE-A.mp4) — 분필 만화 | 675f / 22.5초 / 960×600 / 30fps / 오디오 스트림 0 |
| [STYLE-B.mp4](../../video/out/film-v4/STYLES/r1/STYLE-B.mp4) — 빛과 그림자 | 동일 |
| [STYLE-C.mp4](../../video/out/film-v4/STYLES/r1/STYLE-C.mp4) — 종이 콜라주 | 동일, 시각 포즈는 2프레임마다 갱신 |
| [STYLE-D.mp4](../../video/out/film-v4/STYLES/r1/STYLE-D.mp4) — 만화책 액션 | 동일 |
| [STYLE-E.mp4](../../video/out/film-v4/STYLES/r1/STYLE-E.mp4) — 미니멀 벡터 | 동일 |
| [STYLE-ALL.mp4](../../video/out/film-v4/STYLES/r1/STYLE-ALL.mp4) | 각 시안 앞 30f 이름 카드. 3525f / 117.5초 / 960×600 / 30fps / 오디오 0 |
| [compare_all.png](../../video/out/film-v4/STYLES/r1/compare_all.png) | 5행=스타일 × 5열=순간. 2400×1770 |
| `compare_M1.png` … `compare_M5.png` | 각 2400×354. 동일 local f121=`floor(135×0.9)`에서 다섯 스타일을 나란히 비교 |
| [style_notes.md](../../video/out/film-v4/STYLES/r1/style_notes.md) | 스타일별 3줄 구현 요약, 계획 표, 60.5초 확장 난점, 원본 게임 무대 연결 방법, 세 스킬 검수 |
| [verify.json](../../video/out/film-v4/STYLES/r1/verify.json) | 21개 검사 통과, 상세 수치·해시·한계 포함 |

추가 근거: `stills/`의 PNG 135장, `stills.json`의 실제 DOM 기록, `motion-A.json` … `motion-ALL.json`의 모든 프레임 수치, `inputs.json`, `delivery.json`, `final-artifacts.json`. 이름 카드 MP4 5개와 합본 연결 목록도 보존했다.

## 변경 파일

기존 파일 수정은 `video/src/Root.tsx`의 import 1줄·등록 1줄 추가뿐이다. 두 줄을 제거하면 기존 파일과 바이트 단위 문자열이 같음을 확인했다.

신규 소스:

- `video/src/film/styles/A/ChalkStudy.tsx`
- `video/src/film/styles/B/LightStudy.tsx`
- `video/src/film/styles/C/PaperStudy.tsx`
- `video/src/film/styles/D/InkStudy.tsx`
- `video/src/film/styles/E/VectorStudy.tsx`
- `video/src/film/styles/shared.tsx`
- `video/src/film/styles/Styles.tsx`
- `video/src/film/styles/StyleEvidence.tsx`
- `video/src/film/styles/contact-sheets.py`
- `video/scripts/render-styles.mjs`

문서·산출물: 이 보고서와 `video/out/film-v4/STYLES/**`만 생성했다. 세 스킬은 설계·검수 지침으로만 사용했다. 키트·무대·영화 뼈대·기존 장면·대본·디자인 문서·스킬·`game/`에는 변경이 없다.

## 테스트와 한계

다음 명령은 모두 **`video/`에서 실행**했다. 패키지를 설치하지 않고 기존 Node / Remotion 4.0.542 / Chrome / FFmpeg / Python Pillow를 사용했다.

```powershell
npm.cmd run typecheck
node scripts/render-styles.mjs preview p1
node scripts/render-styles.mjs render c1
node scripts/render-styles.mjs verify c1
node scripts/render-styles.mjs deliver c1
node scripts/render-styles.mjs render c2
node scripts/render-styles.mjs verify c2
```

- 초기 typecheck exit 0. 최종 검증에서도 `npm.cmd run typecheck` exit 0.
- `preview p1`: 비교용 25프레임·6개 비교표 생성. 각 표본의 X 1개, 자막 넘침 0.
- `render c1`: 개별 5개·이름 카드 5개를 **한 번에 하나씩**, Remotion concurrency=1로 렌더하고 FFmpeg 무음 stream-copy로 합본 생성.
- `verify c1`: 최초의 완전 정지 조건은 통과했지만, 함께 기록한 기존 프로젝트의 보수적인 MAD≤0.1 기준에서 E가 최대 130프레임 거의 정지했다. 따라서 c1을 최종 결과로 확정하지 않았다.
- E의 희미한 격자 이동과 이름 카드 진행 막대를 보정하고, **완전 정지와 MAD≤0.1 근정지를 둘 다 필수 조건**으로 강화한 뒤 `render c2` / `verify c2` 실행. 21 PASS / 0 FAIL, exit 0.
- c2 검증 후 로컬 Node 복사 절차로 r1을 확정했다. 먼저 초기 r1의 모든 산출물이 c1/초기 delivery 해시와 같은지 확인하고 `archives/r1-c1/`에 복사·해시 검증했다. 이번 작업이 만든 파일만 갱신했다(38개 교체, 6개 추가, 118개 동일 파일 보존). c1 후보 원본도 남아 있다. 외부 사용자 파일은 덮어쓰지 않았다.

| 검사 | 결과 |
|---|---|
| 실제 MP4 프레임·길이·해상도·fps·무음 | ffprobe로 6개 모두 통과 |
| 읽기 시간 | M1 64f / M2 74f / M3 71f / M4 **49f** / M5 74f. 전부 마지막 글자 뒤 ≥45f |
| 소스에 대사 직접 입력 없음 | 신규 JS/TS 소스의 원문 및 AST의 문자열·JSX·템플릿 값을 대본 전체 대사와 비교. 일치 0 |
| 실제 타자기·안전 영역·단일 X | source still 135개 DOM 검사. 모든 프레임에서 기대 글자 수·대사 일치, 넘침 0, X 1개 |
| 자막 대비 | 실제 DOM 색 `#f3efe6` / `#171b19`, **15.16:1** |
| 20프레임 이상 정지 없음 | 아래 표 참조. 자막을 제외한 y<470 그림 영역으로 검사하여 자막 타이핑을 움직임으로 세지 않음 |
| 밝기 급변 | 전체 960×600 평균 밝기 차이 >20/255, 연속 30프레임 창. 개별 시안 0회/초, 합본 최대 1회/초 |
| 입력 무결성 | 렌더 시작·종료·검증 때 소스 해시 일치 |
| 보호·수정 범위 | 보호 목록 3,322개 확인. Root 등록 두 줄을 제외하고 작업 시작 시점과 불일치 0 |

| 영상 | MAD≤0.1 최대 연속 프레임 | 허용 기준 |
|---|---:|---|
| A | 16 | <20 |
| B | 1 | <20 |
| C | 2 | <20; 2프레임 갱신과 일치 |
| D | 1 | <20 |
| E | 2 | <20 |
| 합본 | 16 | <20, 이름 카드 포함 |

완전 동일한 디코딩 그림의 최대 연속 길이는 모두 1프레임이었다. 압축 잡음만으로 통과하는 것을 막기 위해 MAD≤0.1 검사도 함께 요구했다. 밝기 검사는 컷·이름 카드 경계를 포함한다.

시각 검수는 전체 비교표 및 충격·파손·노화·보정 E의 확대 표본을 직접 본 결과다. 전체 영상을 실시간으로 처음부터 끝까지 사람처럼 감상한 검수로 표현하지 않는다. 꿈의 게임 무대·실제 게임 시작 마지막 프레임·게임 플레이·전체 60.5초 V00는 이 작업 범위가 아니며 검증하지 않았다. 자동 정답 금칙어 목록은 사용하지 않았고, 신규 도형과 표본 화면에 실제 퍼즐 답·뉴스·로고·인간 형태를 넣지 않았는지 소스와 화면으로 확인했다.

## 원본 보존

- 최초 확인한 `.codex-runs/pre-T05-protected.sha`는 3,322개를 포함했다. `docs/design/00_START_HERE.md` 1개가 **작업 시작 전에** 이미 달랐다. 이 문서를 수정하지 않고 현재 값을 별도 기준으로 기록했다.
- 해당 문서의 이전 목록 값: `1c668163461336553b0f71498039991e6e157b557f47238eacf1792afc13d4b9`.
- 작업 시작·종료 값: `5c084bfe031c59b9536a5eb0e92259af0fb1f3477265b99a53571c3b8e379b0c`.
- `preservation-before.json` / `preservation-live-before.json`에 이전 목록·현재 기준·Root 원문을 보존했다. 최종 보호 검사는 현재 기준에서 불일치 0이다.
- 대본 SHA-256은 명세 값과 일치하며 유지됐다. 원본 A 장면은 import만 했고, 추가 시안용 조립은 styles/A 안에 있다.
- `previews/p1`, `candidates/c1`, `candidates/c2`, `archives/r1-c1`은 이번 작업의 중간 근거다. 기존 사용자 결과·서버·게임 evidence는 삭제하거나 이동하지 않았다.

## TODO(design)

스타일 또는 그림체·색/빛·카메라/속도·연기 축별 조합을 고르는 결정은 남아 있다. 선택 후 design 역할이 `07_STYLE_LOCK.md`와 전체 60.5초 V00 명세를 작성해야 한다. 이 작업에서는 스타일 확정이나 다음 제작 단계에 진입하지 않았다.

## 자체 추론

- 명세 C의 “12fps처럼(2프레임마다 갱신)”에서 명시된 2프레임 갱신을 우선했다. 30fps 출력에서 포즈 갱신은 **15fps**이며 자막은 2.5프레임 규칙을 별도로 지킨다.
- 어두운 A/B와 밝은 C/D/E 사이 공정한 가독성을 위해 같은 불투명 자막 바탕을 썼다. 대사·타자기·글꼴 크기는 바꾸지 않았다.
- 느린 연기·긴 정지는 인물과 카메라의 정지로 해석하고 재질·먼지·격자의 작은 움직임을 남겼다.
- 스타일 스터디는 M5에서 끝나므로 V00 전체의 꿈 진입·게임 시작 프레임 일치 규칙은 적용 대상이 아니다.
- 별도 질문이나 선택 팝업 없이 작은 해석 차이는 위와 같이 처리했다.

## 명세 이탈 및 스타일별 차이

| 스타일 | 실제 조정과 이유 |
|---|---|
| A | 원본 120f인 C01/C05/C09를 135f에 비례 배치. M2는 생략된 C04 없이 노년까지 보이도록 age 0→0.6을 0→1로 확장하고 기존 키트·칠판 소품으로 조립. 원본의 빠른 풀아웃·f20 삽입·후반 탈색은 비교 기준으로 보존 |
| B | 긴 정지는 큰 몸짓과 카메라의 정지이며 먼지·필름 입자는 움직임. 초점 표현은 전경 흐림 변화로 구현한 2D 근사이며 광학 렌즈 시뮬레이션은 아님 |
| C | 12fps 대신 명시된 2프레임 갱신=15fps. 자막에는 포즈 양자화를 적용하지 않음 |
| D | 순간 사이 칸 전환은 공통 하드 컷으로 유지. 칸이 깨지는 효과는 M4 내부에만 사용. 흰 플래시 대신 선·테두리·4px 이하 흔들림으로 충격 표현 |
| E | 모핑은 순간 내부에 한정하고 순간 사이는 하드 컷. AI는 등속. 엄격한 정지 검사에 맞춰 배경 격자만 x 0.8px/f·y 0.3px/f로 이동시켰으며 카메라는 고정 |

B~E M4의 AI는 순간 처음부터 오른쪽으로 등속 통과하고, 블록이 f66–88에 AI 쪽에서 빈칸으로 이동한다. 계획 표의 짧은 진입 구간보다 긴 통과를 택해 대상이 잘 보이게 했다. 대사 완료 f85 뒤 f88에 삽입한다. A의 기존 f20 정점은 그대로라서 박자 비교의 차이가 남는다.

최종 필수 산출물·길이·대사·허용 파일 범위에 미완료 항목은 없다. 스킬의 일반 Studio 먼저 열기 지침 대신 이번 사용자의 오프라인·지정 산출물 범위를 우선해 로컬 source still과 MP4 검수를 사용했다. 외부 네트워크·이미지 생성·패키지 설치·추가 에이전트는 사용하지 않았다.

## 알려진 문제 / 인증·연결 상태

최종 필수 검사 실패는 없다. 예술적 최종 승인·스타일 잠금은 하지 않았다. A의 탈색은 원본 유지에 따른 의도된 차이이며 노랑의 채도까지 다섯 스타일에서 같게 맞추지는 않았다.

Windows 상세 프로세스 조회는 권한 거부되어 `.codex-runs` 현재 실행 로그와 로컬 렌더 잠금 파일을 확인했다. 별도의 DispatchDock 실행은 시작하지 않았다. 인증·로그인·외부 연결 상태는 조회하거나 변경하지 않았으며 이번 로컬 렌더에는 사용하지 않았다. 기존 서버도 종료하지 않았다.

## commit 여부

**Git 명령 실행 0회. stage / commit / push 없음.** 저장소·worktree·복제본·패키지·전역 설정을 만들거나 변경하지 않았다.

최종 합본 SHA-256: `e04513c3c39cc5f04c090200cbad2fe5dc530db14f043bd527f33f36bd211b9b`.
