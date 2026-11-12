# T06 B 세부 시안 — engineering 완료 보고

2026-11-12 · 역할: engineering — 구현 책임자 · **완료, 최종 검증 24/24 PASS**. 제출본은 `c2`에서 검증 후 복사한 `video/out/film-v4/STYLES-B/r1/`이다. Git 명령·stage·commit·push를 실행하지 않았다.

## 완료 내용

B1 램프 하나 / B2 창문 달빛 / B3 그림자 극장 / B4 명암 회화 / B5 흑백 느와르 + 두 색 / B6 X가 빛을 같은 다섯 순간으로 구현했다. 각 시안은 135프레임 × 5, 675프레임·22.5초·960×600·30fps·무음이다. 빈칸 중심은 전부 `(490, 214)`다.

- [합본 B-ALL.mp4](../../video/out/film-v4/STYLES-B/r1/B-ALL.mp4): 여섯 시안 앞에 각각 30프레임 이름 카드, 총 4,230프레임·141초.
- [전체 비교표](../../video/out/film-v4/STYLES-B/r1/compare_all.png): 6행 × 5열, 2400×2124.
- [M4 비교표](../../video/out/film-v4/STYLES-B/r1/compare_M4.png): 2열 × 3행, 1920×1962. 각 프레임을 960×600 그대로 배치.
- 두 비교표 모두 순간의 `floor(135 × 0.9) = 121`프레임을 사용했다.
- [notes.md](../../video/out/film-v4/STYLES-B/r1/notes.md): 시안별 구현 / 전편 확장 과제 / 밝은 꿈 연결 방법의 3줄.
- [verify.json](../../video/out/film-v4/STYLES-B/r1/verify.json), `inputs.json`, `stills.json`, `stills/` 198장, `motion-*.json`, 이름 카드 원본 6개, 추가 `B5-neutral-palette.json`, `delivery-complete.json`을 함께 보존했다.

## 구현 전 계획과 세 스킬 검수

요청된 AGENTS, engineering 역할, 06_ROLES_AND_SKILLS, T05, T06와 세 스킬을 읽었다. 바이블·V00 원문·기존 shotlist·게임 아트 설명·T05 B 원본도 읽었다. 세 스킬을 각 시안에 적용한 계획을 **코드 작성 전에** [plan-before-code.md](../../video/out/film-v4/STYLES-B/plan-before-code.md)에 기록했다. Remotion 로컬 create/markup/render 지침은 구현·검증 참고로 사용했다. 설치된 Remotion 4.0.542와 기존 Chrome, FFmpeg, Python/Pillow, Windows 맑은 고딕을 재사용했다.

| 검수 역할 | 기대 → 실제 확인 → 처리 |
|---|---|
| 연출 | 빈칸 앵커·M4 정점·M3/M5 고요함 → 198개 실제 렌더 DOM에서 중심 오차 최대 0.000013px. M4 자막 마지막 글자 f85 뒤 f88 삽입. M3/M5 f104~134의 31프레임은 고정 카메라·같은 몸 위치/기울기 → 유지 |
| 드라마 | 노화·절제·무심한 AI → 나이 0→1, 늙은 X 점프 없음. 사건 뒤 8프레임 지연 반응, AI는 오른쪽으로 1.7px/frame 등속. B3 그림자는 f88~104 소멸, B6 따뜻한 발광은 f104부터 0 → 실제 사건 프레임과 DOM으로 확인 |
| 비주얼 | 여섯 조명 방식 구분·X 식별·자막 가독성 → 비교표와 사건 연속 프레임 직접 확인. B4의 처음 각진 빛 경계를 넓은 부드러운 그러데이션으로 수정, B6 노화 시 본체 밝기도 낮춤. B5는 M1~M3 f121에서 X 영역 밖 RGB 채널 차이 0 → 최종 반영 |

전편을 실시간으로 재생하며 예술적 승인하는 검수는 수행하지 않았다. 정지 화면 시각 검수, 실제 렌더 DOM, 전 프레임 자동 분석의 범위를 구분한다.

## 변경 파일

기존 파일 수정은 `video/src/Root.tsx`의 `Styles2` import와 등록 2줄뿐이다.

신규 코드·도구 11개:

- `video/src/film/styles2/B/B1.tsx` ~ `B6.tsx` (6개)
- `video/src/film/styles2/B/common.tsx`
- `video/src/film/styles2/B/contact-sheets.py`
- `video/src/film/styles2/Styles2.tsx`
- `video/src/film/styles2/shared2.tsx`
- `video/scripts/render-styles2.mjs`

신규 문서는 이 보고서 1개다. 출력·계획·해시·후보·검증 기록은 모두 허용된 `video/out/film-v4/STYLES-B/**` 안에 있다. T05의 `styles/shared.tsx`, `styles/StyleEvidence.tsx`를 import했으며 `styles/**`는 수정하지 않았다. 실제 `StoryText` 위치는 `video/src/kit/text.tsx`이고, 기존 `getCut` → `story-v4.json` 경로로 모든 대사를 읽었다.

## 실제 실행 명령과 결과

아래 명령의 작업 디렉터리는 모두 `video/`다. Remotion 렌더는 한 프로세스 안에서 `await`로 순차 실행했으며 `concurrency: 1`, 덮어쓰기 금지, 로컬 브라우저 고정이다. npm 스크립트는 `npm.cmd`만 사용했다.

| 명령 | 결과 |
|---|---|
| `npm.cmd run typecheck` | 최초 구현 PASS; 최종 검증 과정에서도 PASS |
| `node --check scripts/render-styles2.mjs` | PASS |
| `node scripts/render-styles2.mjs B preview p1` | 30개 비교 프레임·비교표 생성 후 시각 검수 |
| `node scripts/render-styles2.mjs B render c1` | 6개 시안·6개 카드·합본·198개 확인 프레임 생성 |
| `node scripts/render-styles2.mjs B verify c1` | 23/24 PASS. 이름 카드만 MAD≤0.1의 보수적 거의 정지 기준에 실패 |
| `node scripts/render-styles2.mjs B render c2` | 카드 진행 막대 8→16px 및 B5 방의 완전 무채색 보정 후 전체 순차 재렌더 |
| `node scripts/render-styles2.mjs B verify c2` | **24/24 PASS** |
| `node scripts/render-styles2.mjs B deliver c2` | 검증본을 `r1/`에 새 파일로 복사. 기존 notes 보존 |

렌더 스크립트 내부에서 `ffprobe -count_frames -show_streams -show_format -of json`, FFmpeg 전 프레임 grayscale 디코드, AST 문자열 검사, 실제 DOM 캡처, `npm.cmd run typecheck`를 실행했다. Python/Pillow는 로컬 렌더 프레임의 비교표 조립에만 사용했다. 제출 후 이름 카드·보조 검증 자료도 배타적 신규 파일 모드로 복사하고, 검증 목록과 제출 파일의 SHA-256을 대조했다. 세부 결과는 `delivery-complete.json`에 있다.

| 최종 검사 | 결과와 범위 |
|---|---|
| 개별/합본 미디어 7개 | 길이·프레임·해상도·고정 30fps·오디오 스트림 0 모두 PASS |
| 읽기 시간 | f0 시작, 글자당 2.5f. 마지막 글자 뒤 M1~M5 각각 64 / 74 / 71 / 49 / 74f |
| 대사 직접 입력 | 신규 styles2 코드와 렌더 스크립트의 원문·디코딩 AST 문자열을 story-v4 모든 대사와 비교, 누출 0 |
| 자막·X | 실제 DOM 198개, 타자기 표시 일치, 넘침 0, 실제 X는 항상 1. 자막 대비 15.29:1 |
| 정지 | 자막을 제외한 y<470 영상 영역. 모든 개별 영상과 합본에서 완전 반복 및 MAD≤0.1 연속 구간 최대 1프레임 |
| 밝기 | 평균 휘도 변화 >20/255를 모든 프레임과 컷·카드 경계에 적용. 30프레임 이동 창 내 최대 1회, 기준 3회 미만 충족 |
| 시안 의미 검사 | 고정 빈칸, 블록 삽입, 분필 파손, AI 등속, 고요한 몸 자세, 노화, B2/B4/B5 빛 이동, B3 그림자 소멸, B6 발광 소멸 PASS |
| 소스/보존 | 렌더 전후 입력 해시 일치, 보호 파일 검사 PASS, Root 등록만 추가 PASS |

`c1`의 실패 기록은 삭제하거나 PASS로 바꾸지 않았다. `previews/p1`, `candidates/c1`, `candidates/c2`를 모두 보존했다. 완전 정지 금지와 1초 고요함은 큰 동작·카메라 정지와 미세한 호흡·먼지·잔광을 함께 사용해 충족했다.

## 원본 보존

시작 전 `.codex-runs/pre-T06-protected.sha`를 읽고 실제 현재 파일 4,017개의 SHA-256 및 Root 원문을 `preservation-before.json`에 기록했다. 최종 비교에서 Root의 허용된 등록을 제외한 **4,016개 파일이 모두 그대로**다. 게임, 키트, 무대, 영화 뼈대, 기존 장면, T05, 승인 이야기, 스킬, package/lock을 변경하지 않았다.

`video/src/story/story-v4.json`의 SHA-256은 처음과 끝 모두 `55bea42b9c73bfb15fe1c5b30c0d64fbfd75de2337599c9b57a2f0c790fd447e`다.

사전 manifest와 실행 시작 시점 사이에 이미 달랐던 파일은 `docs/design/00_START_HERE.md` 하나다. 이전 해시는 `5c084bfe031c59b9536a5eb0e92259af0fb1f3477265b99a53571c3b8e379b0c`, 시작/종료 해시는 `0a86e44c02aeb47270af1951652d9e31502443f1ddab0b41ef088a03da7a27da`다. 이 실행에서는 수정하지 않았으며, 차이를 별도로 기록했다.

## 자체 추론과 시안별 명세 해석

| 시안 | 다르게 한 곳 또는 구체화 / 이유 |
|---|---|
| B1 | 원본 Actor를 그대로 import하고 방의 윤곽을 새로 그렸다. 깜빡임은 램프 광량의 작은 하강으로 제한하고 M4 방 전체 냉광은 f88 삽입 후 시작한다. 읽기와 밝기 급변 기준을 함께 지키기 위한 구현 선택 |
| B2 | 회청색 바닥·달빛은 거의 무채색으로 낮춰 AI 파랑과 구분했다. 램프 영역 안에 X를 두고, 떨어져 나간 분필은 중성 반사색으로 처리. 색 독점 규칙과 창문/램프 명세를 함께 적용 |
| B3 | 큰 벽 그림자는 검은 투사 형태로 별도 표시하고 실제 인물 수에 넣지 않았다. 노란 테두리 X와 벽의 범위가 서로 다르므로 두 인물로 표시하지 않음. 그림자 소멸을 냉광의 상징적 효과로 구현 |
| B4 | 실제 회화 이미지 대신 겹친 SVG 반투명 획과 부드러운 측광으로 붓질을 표현했다. 외부 이미지·생성 도구 금지 범위의 절차적 회화 시안이며, 손으로 그린 유화 완성본으로 주장하지 않음 |
| B5 | 공통 소품의 노란 분필을 흰색으로 바꿨다. 이 후보의 ‘색은 X 노랑과 AI 파랑 둘뿐’이라는 더 구체적인 요구를 우선 |
| B6 | 파손 뒤 따뜻한 발광은 0이지만 X의 희미한 표면 윤곽과 이미 채워진 AI 블록의 냉광은 남긴다. X 식별·정지 금지와 발광 소멸을 동시에 충족. 남색 암부는 아주 낮은 채도 |

T05/T06의 비교용 135프레임 계약을 적용했으며, 원래 전편 story/shotlist의 컷 길이와 배치는 수정하지 않았다. 이름 카드에는 정지 검사에 맞는 진행 막대를 더했다. 이는 여섯 시안 본문의 내용이나 길이를 바꾸지 않는다.

## TODO(design), 명세 이탈과 알려진 한계

- 최종 스타일 선택, `07_STYLE_LOCK.md`, 60.5초 V00 전체 설계·제작·게임 꿈 장면 연결의 예술적 승인은 TODO(design)이다. 이번 작업은 여섯 비교 시안으로 끝난다.
- B3는 큰 그림자의 오인이 없는지 실제 감상 검토가 필요하다. B4 붓질은 절차적 표현이다. B6 암부는 실제 재생 기기의 밝기에 따른 감상 검토가 필요하다.
- 최종 B 산출물의 필수 검사 실패는 없다. 첫 후보 카드 검사 실패는 수정 후 재렌더했고, 이전 실패 기록은 보존했다.
- `render-styles2.mjs`는 `B` 또는 `WIDE` 인자를 인식한다. T06에는 WIDE 구성이 없으므로 WIDE는 파일 생성 전에 T07 미등록 오류로 종료한다. T07 장면을 임의로 만들거나 다음 단계로 진입하지 않았다.
- 외부 네트워크·이미지 생성·다운로드·패키지 설치·외부 업로드·다른 에이전트·실제 DispatchDock 전달을 실행하지 않았다. 대화형 Studio 서버 대신 로컬 headless 렌더 결과로 검수했다.
- 인증·로그인·계정 설정은 사용·변경·검증하지 않았다. 게임 실행/회귀검사, 전편 렌더, 실제 기기별 재생 검수는 이번 시안 범위 밖이다. 렌더는 로컬 파일과 기존 브라우저만 사용했다.
- **commit 없음. Git 명령 자체를 실행하지 않았다.**
