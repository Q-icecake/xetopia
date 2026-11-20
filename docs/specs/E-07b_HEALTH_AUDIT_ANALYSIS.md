# E-07b Project Health Audit — 구조·문서·코드·테스트 분석 (읽기 전용)

- 역할: engineering (Codex). 명세·판단·최종 보고서: Master Claude(design). 상위 작업 `E-07`. 선행: E-07a와 Master의 사용자 계정 인벤토리 재실행.
- 대상: 메인 저장소와 가이드 저장소. 입력: `docs/control/out/audit/inventory.json`, `inventory-files.ndjson`(Master가 사용자 계정에서 만든 최종본).
- 먼저 읽기: `AGENTS.md`, `docs/roles/engineering.md`, `docs/control/README.md`, `docs/design/PREFERENCES.md`(비교 가능성 W4, 장점 보존 M6), `XETOPIA_HANDOFF.md`는 권한상 읽지 못할 수 있음(E-01) — 못 읽으면 그렇게 적는다.
- **읽기 전용.** 파일 삭제·이동·이름 변경·압축·리팩토링·권한 변경·Git 조작·게임 실행 설정 변경 금지. 증거 파일을 덮어쓰는 검사(`npm --prefix game test`, build, 보존·브라우저 검사)는 실행하지 않는다.

## 1. 쓰기 범위

`docs/control/out/audit/analysis.json`, `docs/control/out/audit/analysis.md`, 보고서 `docs/specs/E-07b_HEALTH_AUDIT_ANALYSIS.report.md`. 일회성 분석 스크립트가 필요하면 `docs/control/out/audit/scripts/`에만 두고 끝에 목록을 적는다. 그 밖은 쓰지 않는다. 의존성 설치 금지.

## 2. 원칙

- 모든 판단에 근거(경로, 줄, 수치, 참조 검색 결과, git 로그 수치)를 붙인다. **측정값과 추정값을 구분한다.**
- 파일 수·크기·줄 수만으로 “비대”, “리팩토링 필요”, “미사용”을 결론 내지 않는다. 동적 import·런타임 경로·문자열 경로·HTML 참조·체크포인트 독립성을 고려한다. 정적 참조가 없으면 “참조 미발견(후보)”까지만 쓴다.
- 바이트가 같아도 체크포인트 독립성, 재현성, 원래 것·이전 것·이번 것 비교 용도라면 중복 제거 대상으로 분류하지 않는다.
- 사용자 선호·설계 결정·승인 기록을 요약하다 잃지 않는다. 승인 원문은 인용만 하고 새로 만들지 않는다.

## 3. 분석 항목

**B. 역할 분류** — 폴더(필요하면 파일) 단위로 `ACTIVE, CANONICAL, GENERATED, HISTORICAL, PROTECTED, SUPERSEDED, REDUNDANT, UNKNOWN` 중 해당하는 것을 모두 붙이고 근거를 적는다. 대상은 최소한 인벤토리 깊이 2 디렉터리 전부.

**C. 문서·AI Context** — `AGENTS.md`, `CLAUDE.md`, 역할 문서, `docs/design`, `docs/specs`, `docs/control`, `docs/handoff`, `docs/setup`, `.agents/skills`, `.claude/`, 가이드 저장소의 AGENTS·roles·docs. 문서마다 바이트·줄·토큰 추정, 마지막 수정, 현재 유효성(현재/과거/대체됨/불명), 다른 문서와 중복·충돌(특히 모델 정책, 역할, 커밋 규칙, 보호 경로, 상태 표기). 자동 로드 범위: Claude Code는 `CLAUDE.md`와 그 `@` 참조, Codex는 `AGENTS.md`(가이드 저장소 포함)를 실제 파일로 계산하고, auto memory처럼 저장소 밖이라 볼 수 없는 것은 “Master 측정 필요”로 둔다. 새 세션의 최소 필수 파일 목록과 HISTORICAL 문서를 현재 지침으로 오인할 위험 지점을 적는다.

**D. 소스 아키텍처** — Phaser/TS(`game/world/src`), JS 퍼즐(`game/minigames`), 보스(`game/boss`), 서버(`game/server.mjs`), Remotion(`video/src`), 오디오 준비본, 가이드 저장소 소스. 전체 줄 수, 큰 파일 20개, 함수·클래스 수와 긴 함수(줄 수)·중첩 깊이 상위(간단한 정적 측정이면 충분, 방법을 적는다), import 그래프와 순환 후보, 중복 구현 후보, 참조 미발견 후보, TODO/FIXME/HACK, 하드코딩 상수(경로·크기·시간·포트), deprecated 표시. `story-main.ts` 등 여러 책임을 지는 핵심 파일은 책임 목록, 외부 결합(무엇을 import·export하는지), 테스트 유무, `git log --follow` 변경 횟수(샌드박스에서 git 불가면 Master 측정 필요로 표시)를 상세히 적는다.

**E. 에셋·버전** — 이미지·음원 원본과 생성 프롬프트·출처 sidecar의 대응, 가공본, 영상 시안·확정본(V00 r3), 가이드 round별 빌드, 체크포인트별 빌드, 비교 자료, 런타임에서 실제 참조하는 에셋(코드·HTML·JSON의 경로 문자열 검색). 각 묶음을 대체 불가 / 조건부 재생성(필요 조건 적기) / 재생성 가능으로 구분.

**F. 테스트** — 테스트 파일 목록과 종류(단위·통합·Playwright·캠페인·보존·영상·오디오·Control Plane), 대상 버전(현재 체크포인트인지 과거인지), 중복 후보, 덮어쓰는 출력 위치. 실행 시간은 AGENTS.md의 비덮어쓰기 회귀 명령과 `node --test tools/control/cp.test.mjs`만 실제로 재고, 나머지는 기록에서 찾거나 “미측정”. 자동 검사가 통과했는데 사용자가 불만이었던 사례(LESSONS L11·L12)에 대응하는 검수 구조 개선안 근거.

**G. Git·백업·보안** — 인벤토리의 Git 수치로: 저장소 크기, 추적·미추적·무시 비율, 미커밋 변경, Git으로 복구할 수 없는 파일 묶음(미추적 + 무시 중 대체 불가 태그), 가이드 저장소 미커밋. 비밀값 모양 검색(토큰 패턴, `cp.mjs` C11과 같은 패턴)을 두 저장소 텍스트 파일 2MB 이하에 실행하고 **파일·줄·종류만** 적는다(값 금지).

**H. Control Plane 복잡도** — `tools/control` 코드 크기, `docs/control` 문서·작업 파일 크기, 작업 파일과 명세의 중복 필드, STATUS.md 크기, 승인 대기 항목 수, 분야 세션이 추가로 해야 하는 일, 줄이거나 합칠 수 있는 규칙·파일 후보.

## 4. 출력

- `analysis.json`: `{generatedAt, inputs:{inventorySha256}, roles:[{path, tags, roles, evidence}], docs:[...], code:{...}, assets:[...], tests:[...], git:{...}, secrets:{count, items:[{file,line,kind}]}, controlPlane:{...}, cleanupCandidates:[{path, role, size, files, references, refEvidence, git, backup, protected, recommendation, effect, risk, needsApproval}]}`. `recommendation`은 `keep | merge-docs | pointer | regen-policy | separate-storage | refactor-candidate | delete-review` 중 하나.
- `analysis.md`: 위 내용을 사람이 읽는 표로(전체 파일 목록·원본 로그를 붙이지 않는다, 근거는 경로·수치로).
- 우선순위 구분(지금 / 개발 중 / 게임 완성 후 / 유지)은 **제안**으로 적고 근거를 붙인다. 최종 판단은 Master가 한다.

## 5. 보고

`docs/specs/E-07b_HEALTH_AUDIT_ANALYSIS.report.md`: 분석 방법, 읽지 못한 파일(권한·클라우드 전용), 샌드박스 제한, 측정/추정 구분, 확인하지 못한 것. 성공을 부풀리지 않는다.

<!-- cp:approval-end -->

## 실행 기록 (승인 대상 아님)

- 2026-11-20 명세 작성: Master Claude. 승인 대기.
