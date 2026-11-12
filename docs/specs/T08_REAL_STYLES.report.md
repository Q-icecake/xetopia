# T08 REAL 스타일 제작 보고서

역할: **engineering — 구현 책임자**. 작업일: 2026-11-12. 최종 후보: `c2`, 전달본: `video/out/film-v4/STYLES-REAL/r1/`.

사용자 원문: “다 다시 만들어줘. 좀더 현실풍으로 V00 draft-10 약간 이런 스타일.”

## 1. 완료 내용

**명세의 여덟 시안과 모든 필수 산출물을 제작했다. 최종 `verify.json`은 36개 검사 모두 PASS다.**

같은 연구실·같은 다섯 순간을 사용해 R1~R8의 현실감과 빛을 비교한다. 창·달·식물·책장·벽시계·달력·램프·머그·책상·종이 탑에 의자와 커튼을 더하고, 소실점 바닥, 앞/중간/뒤 깊이, 나뭇결과 종이 결, 유리 반사, 접촉 그림자, 초점 흐림을 SVG/CSS로 구현했다. X는 노란 만화 기호와 두 눈을 유지한다. 경기장과 릴레이는 넣지 않았다.

| 산출물 | 결과 |
|---|---|
| [R1](../../video/out/film-v4/STYLES-REAL/r1/R1.mp4) · [R2](../../video/out/film-v4/STYLES-REAL/r1/R2.mp4) · [R3](../../video/out/film-v4/STYLES-REAL/r1/R3.mp4) · [R4](../../video/out/film-v4/STYLES-REAL/r1/R4.mp4) | 각 675프레임 / 22.5초 |
| [R5](../../video/out/film-v4/STYLES-REAL/r1/R5.mp4) · [R6](../../video/out/film-v4/STYLES-REAL/r1/R6.mp4) · [R7](../../video/out/film-v4/STYLES-REAL/r1/R7.mp4) · [R8](../../video/out/film-v4/STYLES-REAL/r1/R8.mp4) | 각 675프레임 / 22.5초 |
| [REAL-ALL.mp4](../../video/out/film-v4/STYLES-REAL/r1/REAL-ALL.mp4) | 각 앞 1초 이름 카드, 총 5,640프레임 / 188초 / **18,515,157 bytes (18.52MB)** |
| [compare_all.png](../../video/out/film-v4/STYLES-REAL/r1/compare_all.png) | 8행 × 5열, 2400×2784 |
| [compare_M2.png](../../video/out/film-v4/STYLES-REAL/r1/compare_M2.png) · [compare_M4.png](../../video/out/film-v4/STYLES-REAL/r1/compare_M4.png) | 각 2열 × 4행, 1920×2576 |
| [compare_vs_draft10.png](../../video/out/film-v4/STYLES-REAL/r1/compare_vs_draft10.png) | 3×3, 왼쪽 위 B1c 원본, 나머지 M2, 1920×1320 |
| [notes.md](../../video/out/film-v4/STYLES-REAL/r1/notes.md) | 시안별 구현/전체 확장 난점/꿈 연결 3줄, SVG 현실감 한계 |
| [verify.json](../../video/out/film-v4/STYLES-REAL/r1/verify.json) | 36 PASS, 영상·PNG 해시와 상세 근거 |

모든 영상은 960×600, 30fps, H.264, 오디오 스트림 0개다. 비교 프레임은 각 순간 `floor(135 × 0.9) = 121`이다. 합본이 30,000,000 bytes 이하이므로 조건부 파일 `REAL-ALL-small.mp4`는 필요하지 않았다.

근거 파일도 함께 전달한다: `stills/` 264장, `stills.json`, `motion-*.json`, `r8-camera.json`, `render-timing.json`, `pixel-checks.json`, `inputs.json`, `inputs-parent.json`, `reuse.json`, `delivery.json` 및 이름 카드 MP4 8개.

## 2. 변경 파일

| 구분 | 파일 |
|---|---|
| 신규 공통 재질/방/연기 | `video/src/film/styles2/REAL/Materials.tsx`, `Room.tsx`, `RealStudy.tsx`, `model.ts` |
| 신규 등록/렌더/검증 | `video/src/film/styles2/REAL/registry.tsx`, `render-real.mjs`, `contact-sheets.py`, `pixel-checks.py` |
| 기존 파일에 추가만 | `video/src/film/styles2/Styles2.tsx`: REAL import·등록 블록. `video/scripts/render-styles2.mjs`: REAL 분기 블록 |
| 신규 산출물·근거 | `video/out/film-v4/STYLES-REAL/**` — p1/p2, c1/c2를 보존하고 r1을 새 경로에 전달 |
| 신규 보고서 | `docs/specs/T08_REAL_STYLES.report.md` |

`shared2.tsx`는 import만 했으며 수정하지 않았다. B·WIDE 기존 등록과 구현, 키트, 무대, 영화 뼈대, v00/shared, 대본, 게임, package/lock은 변경하지 않았다. 등록 블록을 제외하면 허용된 기존 파일의 원래 바이트도 그대로다.

## 3. 테스트와 한계

아래 명령의 작업 위치는 별도 표시가 없으면 `video/`다. 설치나 네트워크 다운로드 없이 기존 Chrome·Remotion·FFmpeg·Python/Pillow를 사용했다.

| 실제 명령 | 결과 |
|---|---|
| `npm.cmd run typecheck` / 루트의 `npm.cmd --prefix video run typecheck` | PASS |
| `node --check src/film/styles2/REAL/render-real.mjs` | PASS |
| `node scripts/render-styles2.mjs REAL preview p1` | 40장 및 31프레임 표본 3개. R8 근접 정지 진단 실패를 발견 |
| `node scripts/render-styles2.mjs REAL preview p2` | 수정 후 R1/R5/R8 표본 모두 PASS. 40장 비교표 직접 검수 |
| `python src/film/styles2/REAL/pixel-checks.py out/film-v4/STYLES-REAL/previews/p2` | 파랑 사용, R5 종이 가독성, 비교표 규격 PASS |
| `node scripts/render-styles2.mjs REAL render c1` | 여덟 영상·이름 카드·264개 검수 스틸 생성, 순차 렌더 |
| `node scripts/render-styles2.mjs REAL verify c1` | 개별 영상 등 34개 PASS, 재압축 합본의 근접 정지 검사 1개 FAIL |
| `node scripts/render-styles2.mjs REAL repack c2 c1` | 이름 카드 진행선만 12→24px로 보강해 다시 렌더. 개별 영상/스틸/비교표 277개는 해시가 같은 복사본으로 재사용. 합본은 영상 스트림 복사로 연결 |
| `node scripts/render-styles2.mjs REAL verify c2` | **36/36 PASS** |
| `node scripts/render-styles2.mjs REAL deliver c2` | PASS 후보를 r1에 배타적 새 파일 복사. 기존 파일 덮어쓰기 금지 검사 포함 |

최종 검사의 핵심 수치:

| 검사 | 실제 결과 |
|---|---|
| 길이·크기·프레임률·무음 | 개별 675프레임, 합본 5,640프레임; 960×600, 30/1 fps; 오디오 0 |
| 읽기 | f0 시작, 글자당 2.5프레임. 마지막 글자 뒤 M1~M5 각각 **64 / 74 / 71 / 49 / 74프레임** |
| 직접 입력한 대사 없음 | JSON의 모든 대사와 원문·AST 문자열/JSX/template 값을 대조, 누출 0 |
| 실제 화면 글자·X | 264개 렌더 DOM에서 타자기 내용/영역/X 하나 검증 |
| 자막 대비 | 실제 DOM `#efefef` / `#191919`, **15.29:1**, 요구 4.5:1 이상 |
| 정지·밝기 | 모든 개별 영상과 합본을 전 프레임 디코드. 자막을 제외한 y<470에서 완전 정지와 MAD≤0.1 근접 정지 모두 20프레임 미만 |
| 합본 정지 최대 | 완전 정지 **1프레임**, 근접 정지 **15프레임** |
| 합본 밝기 급변 | 평균 밝기 차이 >20/255, 이동 30프레임 창에서 최대 **1회/초**, 요구 3회 미만 |
| R8 흔들림 | 렌더한 675프레임 전체 DOM 변위. 중심에서의 최대 거리 **1.2711px**, 요구 ≤2px |
| 장면 의미 | 동일 물건 13종, 빈칸 중심 고정, 나이 0→1, AI 로컬 등속 8px/frame, R4 그림자 삭제, R5 발광 소멸, R2 냉각, R3 창빛 이동, R8 초점 변화 PASS |
| 색/가독성 픽셀 | 각 M1~M3 f121에서 AI 파랑 분류 픽셀 0. M4에서 약 **56.7~69.6%**. R5 M3 종이 ROI 평균 밝기 67.35, P90−P10=18 |

색 검사는 지정한 색차 임계값과 표본 프레임에 대한 검사이며 모든 프레임의 의미를 자동 증명하지는 않는다. 예술적 판단은 아래 검수 및 TODO(design)과 구분한다. 전체 MP4를 정상 속도로 끝까지 관람하는 수동 검수는 하지 않았다. 대신 직접 본 비교표/이벤트 프레임과 전체 디코딩 검사를 사용했다. 게임 캠페인 테스트는 게임 수정이 없어 실행하지 않았다.

### 렌더 시간

| 시안 | 원래 개별 영상 렌더 시간 | 프레임당 |
|---|---:|---:|
| R1 | 30.49초 | 0.0452초 |
| R2 | 33.38초 | 0.0494초 |
| R3 | 33.01초 | 0.0489초 |
| R4 | 32.75초 | 0.0485초 |
| R5 | 32.86초 | 0.0487초 |
| R6 | 34.29초 | 0.0508초 |
| R7 | 33.01초 | 0.0489초 |
| R8 | 28.23초 | 0.0418초 |

동시성은 1이었다. 위 시간은 영상 렌더 호출 기준이며 번들·스틸·해시 검사 시간은 포함하지 않는다. R6가 가장 길었지만 특정 필터 때문에 렌더가 심하게 느려진 시안은 없었다. 투영·초점 흐림·재질 필터가 쓰인 R6의 세부 필터별 성능 프로파일링은 하지 않았다. c2에서는 이 영상들을 다시 렌더하지 않았고, 해당 사실을 `render-timing.json`에 `reusedFrom`으로 기록했다.

## 4. 원본 보존

작업 전 `.codex-runs/pre-T08-protected.sha`를 대조해 **20,752개 기존 파일**의 현행 해시를 기록했다. 시작 시 차이 0개. 최종 검사에서도 허용 등록 파일 이외의 해시 불일치 0개다. `Styles2.tsx`, `shared2.tsx`, `render-styles2.mjs`는 T08 추가 블록을 제거했을 때 원래 바이트와 일치했다. 실제로 바뀐 기존 파일은 등록용 2개뿐이다.

기준 스냅샷: `video/out/film-v4/STYLES-REAL/preservation-before.json`. c1의 입력은 `inputs-parent.json`, 최종 카드/포장 입력은 `inputs.json`, 재사용 산출물은 `reuse.json`으로 구분했다. 재사용은 장면 소스가 전부 같고 카드 진행선 높이 외의 등록 내용이 같을 때만 허용하도록 검사했다.

| 기준 파일 | SHA-256 |
|---|---|
| `AGENTS.md` | `b05429bd6db7f3187785144df479c5e986602d186c91a62b6284170a686ae6ff` |
| `docs/roles/engineering.md` | `8e47984d4eef4b70f907624f2ea069ec3ee2059f4eee3e1d3a5b75a755686492` |
| `docs/specs/T08_REAL_STYLES.md` | `ed437d54170adf395fdd28ffeda32ccfd73a008f3396730dc5abc90e5e5bb756` |
| `video/src/story/story-v4.json` | `55bea42b9c73bfb15fe1c5b30c0d64fbfd75de2337599c9b57a2f0c790fd447e` |
| `XETOPIA_APPROVED_STORY.json` | `19210cfd50db04a0aea5f0f0aaaa92bc0c8acc2d84cf6bde5876c7bd13ec5aa9` |
| `XETOPIA_GEMINI_PRODUCTION.txt` | `e8857cd8709dee4c51973c4df17040dc32fc314d852b21e782536a13e8817fee` |

최종 합본 SHA-256: `7f7ab877b20f2633bb5dcd488136882c39ef5987dff3473f115da836ec85d9cf`.

## 5. TODO(design)

- 여덟 후보 중 최종 그림체/빛 선택과 각 장면의 예술적 승인.
- 선택된 스타일의 V00 전체 확장, 노트 계단/붕괴/꿈 진입/게임 시작 프레임 연결 명세.
- R6·R7의 더 높은 현실감이 필요할 때 SVG 표현 수준을 어느 정도까지 수용할지 결정. 이번 시안은 사진·물리 기반 3D 렌더가 아니다.

스타일 잠금 문서나 다음 제작 PHASE는 수정·시작하지 않았다.

## 6. 자체 추론 및 세 스킬 검수

명세가 정한 방향을 구현하기 위한 수치 선택: 빈칸의 투영 중심 `(520,184)`, M4 삽입 f88, 반응 f94부터, M3/M5의 고요함 f104~134. M4 마지막 글자는 f85이므로 정점이 타자기 출력과 겹치지 않는다. 조용한 구간에는 자세와 카메라를 고정하고 ±0.9% 숨쉬기, 먼지, 약한 필름 그레인, 벽시계의 미세한 시간 진행(0.09°/frame)을 남겼다. R8 카메라 호흡도 고요한 구간에는 고정된다.

`xetopia-cinematic-director`, `xetopia-drama`, `xetopia-visual`은 설계·검수 기준으로 읽었고 구현은 engineering 범위에서 수행했다. Remotion의 create/markup/render/studio 및 등록 지침을 참고했다.

| 검수 역할 | 컷 → 기대 → 실제 → 남은 판단 |
|---|---|
| 연출 | M1~M5 → 동일 빈칸을 중심으로 M4 정점 → 비교표에서 빈칸/파랑 전환/깨진 분필 확인, f87/f88 충돌 근거 확보 → V00 전체 숏 연결은 TODO(design) |
| 드라마 | M2/M3/M5 → 늙을수록 절제, 마지막 고요함 → 나이 변화, 늙은 X의 점프 없음, 분필 낙하 후 31f 자세 유지 → 감정 강도 최종 평가는 design |
| 비주얼 | 같은 방의 재질과 빛 비교 → 깊이·종이·나무·유리·벽 그림자/발광/모형/초점 차이 확인 → R6·R7은 실물/3D 수준의 승인으로 해석하지 않음 |

## 7. 시안별 명세 해석·차이와 이유

| 시안 | 실제 구현과 차이 | 이유 |
|---|---|---|
| R1 | draft-10의 X를 픽셀 그대로 import하지 않고 둥근 윤기·두 눈·진한 외곽선을 SVG로 다시 그렸다. 방의 배치도 고정 빈칸 중심으로 재구성했다 | SVG 직접 제작, 같은 공간광 반사와 연속 나이 변화, 비교용 공통 구도 충족 |
| R2 | 하나의 주광원은 램프이며 암부의 최소 재질 정보는 남겼다. 유리와 종이는 절차적 질감·반사 근사 | 물건 가독성을 유지하며 SVG 범위에서 구현 |
| R3 | 명세의 회청 밤빛을 저채도 중성 회색으로 표현했다. 포화 파랑은 AI 영향 이후만 사용 | ‘파랑은 AI 전용’ 규칙과 밤빛 표현의 충돌을 조정 |
| R4 | 같은 책상의 램프를 오른쪽 낮은 위치로 두고, 왼쪽 벽 그림자가 반대 AI 빛에 지워지게 했다 | 큰 그림자와 빈칸이 겹쳐 읽히지 않는 문제를 피하고 광원 방향을 분명하게 하기 위한 위치 선택 |
| R5 | X·분필 발광은 M5 f104에 0이 되지만 물건의 최소 윤곽과 AI 잔광은 남긴다 | T06 B6처럼 종이 탑이 완전히 묻히지 말라는 명세 적용 |
| R6 | 실제 모형 촬영 대신 같은 SVG 방의 사선 투영·두꺼운 단면·종이 적층·점토 질감·가장자리 흐림을 썼다 | 외부 이미지/이미지 생성/새 엔진 없이 모형 방향을 비교하기 위한 2.5D 근사 |
| R7 | 실제 3D 모델 대신 얇은 선, 입체 그라데이션, 림 라이트, 반사색으로 표현했다 | SVG/CSS 제작 범위. 자유 회전과 정확한 다중 반사는 구현하지 않음 |
| R8 | 전경 소품→책상으로 초점을 이동시키고 뒷벽은 역으로 흐려진다. 카메라 호흡은 고요한 구간 전에만 적용 | 다큐 느낌과 M3/M5 마지막 1초 고요함을 함께 지킴 |

전체 실험의 박자·대사·무음·규격은 명세 그대로다. X의 기본 모양을 SVG로 재구성한 것, 회청색의 중성화, R6/R7의 2.5D 한계는 숨기지 않고 위와 `notes.md`에 기록했다.

## 8. 알려진 문제·연결 상태

최종 기술 검사에서 미해결 실패는 없다. p1의 R8 정지 진단은 호흡/그레인 조정으로 해결했다. c1 합본은 다시 압축하면서 미세 움직임이 약해졌고 이름 카드의 진행선도 MAD≤0.1 기준에 걸렸다. c2는 기준을 낮추지 않고 카드 진행선을 보강하고 영상 스트림을 그대로 연결해 해결했다. 실패 후보는 삭제하거나 덮어쓰지 않았다.

`npm.cmd run studio -- --no-open`은 `http://localhost:3100` 서버 준비 메시지를 반환했다. 앱 내 브라우저는 “The browser access host is unavailable”로 열리지 않아 GUI 미리보기 검증은 못 했다. 기존 설치 Chrome을 쓰는 Remotion 로컬 스틸/영상 렌더는 성공했다. 읽기 전용 프로세스 명령줄 조회 한 번도 Windows 접근 거부였으며 제작이나 검사에는 사용하지 않았다. 인증·로그인·외부 업로드·외부 연결 변경은 수행하지 않았다.

설치된 Remotion은 package 기준 4.0.542, 참고 스킬 문서는 4.0.534였다. 기존 프로젝트 API와 실제 타입 검사/렌더를 기준으로 사용했으며 설치나 버전 변경을 하지 않았다. 작업 시작 시 `.codex-runs/`를 확인했고 진행 중인 T08은 현재 실행으로 확인해 중복 dispatch를 시작하지 않았다.

## 9. commit 여부

**커밋 없음. Git 명령 실행 없음.** 사용자 마지막 지시와 T08 금지사항을 적용했다. stage/push, 새 저장소/복제/worktree, 다른 에이전트, 동시 렌더, package/lock 변경, 설치, 외부 이미지/폰트 다운로드, 이미지 생성, 유료 API, 게임 연결은 하지 않았다. Git HEAD와 인증 상태를 새로 조회하지 않았으며, 명세의 기준 SHA를 현재 조회 결과로 주장하지 않는다.
