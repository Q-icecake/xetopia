# E-07a Project Health Audit — 결정론적 인벤토리 스크립트

- 역할: engineering (Codex). 명세·검수: Master Claude(design). 상위 작업 `E-07`.
- 대상: 메인 저장소(`수과탐게임`)와 가이드 저장소(`../XETOPIA_가이드_원본/XETOPIA_GUIDE_CODEX_WORKSPACE`). 그 밖의 폴더·개인 파일은 보지 않는다.
- 먼저 읽기: `AGENTS.md`, `docs/roles/engineering.md`, `docs/control/README.md` 1·8절, `docs/control/config.json`.
- 이 작업은 **읽기 전용 진단**이다. 프로젝트 파일의 삭제·이동·이름 변경·압축·권한 변경·Git 조작을 하지 않는다.

## 1. 목표

AI 판단 없이 같은 입력이면 같은 결과를 내는 스크립트 하나로 두 저장소의 파일·용량·Git 상태 통계를 모은다. 결과는 E-07b(구조 분석)와 Master의 보고서가 쓴다. Codex 샌드박스에서는 git·일부 파일 권한이 막히므로, **Master가 사용자 계정에서 같은 스크립트를 다시 실행한 결과를 최종값으로 쓴다.**

```
node tools/audit/inventory.mjs [--main <dir>] [--guide <dir>] [--out <dir>]
```

기본 `--out`은 `docs/control/out/audit/`.

## 2. 허용·금지

- 쓰기 허용: `tools/audit/**`(스크립트, 테스트, 분류 규칙 파일), `docs/control/out/audit/**`(실행 결과), 보고서 `docs/specs/E-07a_HEALTH_AUDIT_INVENTORY.report.md`.
- 그 밖은 쓰지 않는다. 의존성 0(Node 내장 모듈 + 필요하면 PowerShell `-NoProfile -NonInteractive` 한 번에 묶은 호출).
- 파일 내용은 다음 경우만 읽는다: (a) 크기가 같은 중복 후보의 해시, (b) 텍스트 확장자 2MB 이하의 줄 수. **클라우드 전용 속성(Offline 0x1000, RecallOnOpen 0x40000, RecallOnDataAccess 0x400000)인 파일은 절대 열지 않는다**(OneDrive 강제 다운로드 금지). 해시는 합계 최대 5GB, 넘으면 남은 후보는 `unhashed`로 표시.
- 접근이 거부된 파일은 건너뛰고 경로와 오류 종류를 기록한다. 링크·junction은 따라가지 않는다. 비밀값·PC 이름을 출력하지 않는다.

## 3. 수집 항목

저장소마다:

1. 파일 수, 디렉터리 수, 논리 크기 합계. 클라우드 전용·로컬 고정(Pinned 0x80000)·일반 파일의 개수와 논리 크기(로컬 디스크 사용량의 추정 근거, 값은 “추정”으로 표시).
2. 깊이 1·2 디렉터리별 파일 수·크기. 확장자별 파일 수·크기. 크기 상위 30개 파일.
3. Git: `git ls-files -z`(추적), `git ls-files -o --exclude-standard -z`(미추적), `git ls-files -o -i --exclude-standard -z`(무시), `git status --porcelain=v1 -z`(변경), `git count-objects -vH`, HEAD SHA. 파일마다 `tracked|untracked|ignored`. git을 쓸 수 없으면 `unavailable`과 이유 종류만(원문 오류·경로 노출 최소).
4. 범주 태그(규칙 파일 `tools/audit/categories.json`, 경로 glob → 태그): `node_modules`, `build`(dist, build, .vite 등), `cache`, `temp`, `test-evidence`(docs/evidence, test-results, playwright 결과), `run-log`(.codex-runs), `video-render`(video/out), `video-source`(video/src, video/public), `audio`(video/public/audio, game-audio-staging, 오디오 inbox), `checkpoint`(game/checkpoints/*), `handoff`(docs/handoff), `spec-report`(docs/specs), `design-doc`(docs/design), `control`(docs/control, tools/control), `archive`(_보관_필요없음, docs/archive), `preserved`(AGENTS.md 보존 목록: 1차수집, 보충자료, xetopia_sudoku_starter, game/reference, story_handoff_cp15), `source`(game/world/src, game/minigames, game/boss, 가이드 저장소 src 등). 한 파일에 여러 태그 가능. 규칙에 안 걸리면 `untagged`. 태그는 **역할 분류(ACTIVE 등)가 아니다** — 역할 분류는 E-07b가 근거와 함께 한다.
5. 체크포인트: `game/checkpoints/<id>/`별 파일 수·크기, 체크포인트 사이 같은 크기·같은 해시 파일 수(독립 체크포인트라 중복 제거 대상이라는 뜻이 아님을 결과에 적는다).
6. 중복 후보: 1MB 이상이고 크기가 같은 파일 묶음 → 로컬 파일만 SHA-256 → 같은 해시 묶음. 묶음마다 경로, 태그, Git 상태.
7. 줄 수: 소스 확장자(.ts .tsx .js .mjs .cjs .css .html .py .ps1)와 문서(.md .json .txt)별 파일 수·줄 수·바이트. 토큰 추정은 `바이트 ÷ 3`(한글·영문 혼합 대략값)으로 계산하고 “추정”이라고 적는다.
8. 재생성 가능 비중: `node_modules`, `build`, `cache`, `temp`, `video-render`, `test-evidence` 태그의 크기 합 / 전체(“태그 기준 상한 추정”이라고 적는다. 실제 재생성 가능 여부는 E-07b·Master 판단).
9. 접근 불가·제외 경로 목록과 개수.

## 4. 출력

- `docs/control/out/audit/inventory.json`: 위 통계(파일 목록 제외). 머리에 생성 시각(시간대 포함), 도구 버전, 실행 계정 종류(`sandbox|user`는 판정 가능하면, 아니면 `unknown`), 실행 시간.
- `docs/control/out/audit/inventory-files.ndjson`: 파일당 한 줄 `{repo, path, size, mtime, ext, attrs, git, tags, sha256?}`. 보고서·HTML에 붙이지 않는 상세 자료.
- 둘 다 임시 파일에 쓴 뒤 교체. 콘솔은 ASCII 요약만.

## 5. 테스트 (`node --test tools/audit/inventory.test.mjs`)

임시 폴더 fixture와 주입 제공자로: 집계 합계, 확장자·디렉터리 집계, 상위 N, 태그 규칙(다중 태그·untagged), Git 분류(가짜 git 출력)·git 불가, 클라우드 전용 파일은 열지 않음(읽기 함수 호출 0회 확인), 접근 거부 기록, 해시 상한, 크기 같은데 내용 다른 파일, 링크 미추적, 출력 원자성, 콘솔 ASCII.

## 6. 실제 실행과 보고

샌드박스에서 실제 두 저장소로 한 번 실행하고 걸린 시간, 접근 불가 수, git 상태를 보고서에 그대로 적는다(제한은 숨기지 않는다). 보고서 `docs/specs/E-07a_HEALTH_AUDIT_INVENTORY.report.md`: 만든 파일, 테스트 결과 원문 요약, 실제 실행 결과 수치, 확인하지 못한 것. 결론·정리 추천은 쓰지 않는다(E-07b와 Master 몫).

<!-- cp:approval-end -->

## 실행 기록 (승인 대상 아님)

- 2026-11-20 명세 작성: Master Claude. 승인 대기.
