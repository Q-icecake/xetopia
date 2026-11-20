# PHASE 2 읽기 전용 연결 검사

상태: prepared, **실행 대기**. 담당: engineering. 사용자 인증 및 승인된 최초 커밋 이후 Claude design이 한 번만 전달한다. 이 문서는 자동 실행 승인이 아니다.

## 목표와 범위

루트 AGENTS.md 및 docs/roles/engineering.md를 읽고 현재 저장소가 XETOPIA CP15-r1 기준임을 읽기 전용으로 확인한다. 수정 소유 파일 없음. DispatchDock wrapper의 `.codex-runs/phase2-readonly*` 기록 생성만 허용되는 실행 산출물이다.

1. 현재 경로, Git HEAD/브랜치/작업 트리 상태를 조회한다. ignored 캐시를 광범위하게 읽지 않는다.
2. game/world/package.json과 game/package.json에서 엔진/실행 명령을 보고한다.
3. 승인 JSON의 version/status/장면 수/합계 길이와 SHA-256, 제작 TXT SHA-256을 확인한다. 대사나 정답을 보고서에 복사하지 않는다.
4. 어떤 파일도 수정하지 않았는지 마지막 Git 상태로 확인하고 표준 출력으로 최종 보고한다.

금지: 코드/설정/문서 편집, 패키지/모델 설치, 네트워크 조회/API 호출, stage/commit/push, 다른 agent 실행, 테스트/빌드 실행, 게임 상태 주입, 전역 설정 읽어 토큰 출력. 메타데이터 조회와 승인 기준 두 파일의 해시 계산만으로 충분하다.

## 수락 기준

exit=0, Git HEAD가 전달 전과 동일, 프로젝트 파일 해시 변동 없음, 결과에 요청한 네 항목과 미검증 범위 포함. wrapper의 시작·진행 로그·종료 이벤트·최종 `.md` 보고서가 있어야 한다. Claude design이 결과를 직접 읽고 판정한다. 단순 dry-run이나 Codex 단독 검수로 전체 연결 합격 처리하지 않는다.

## 실행 기록 (Claude design, 2026-11-11)

상태: prepared → dispatched → running → reported → **reviewed (조건부 합격)**.

- 전달: 데스크톱 앱 Claude Code 세션(설계 역할)에서 `codex-task.mjs ... --role engineering --sandbox read-only --name phase2-readonly`. 사용자 터미널의 Claude CLI는 여전히 `loggedIn:false`이며, 사용자가 이번 대화에서 실제 연결 시험을 직접 지시했다.
- DispatchDock 호스트 인수 출력 확인("任务已交给 DispatchDock"). 시작 07:21:16 → 종료 exit=0, 1.5분. `.codex-runs/phase2-readonly.{md,progress.log,log,events.jsonl}` 생성.
- Claude 외부 검증: HEAD `93f5e9f` 동일, `git status --porcelain` 해시 및 `git diff` 해시 전후 동일, 승인 JSON/TXT SHA-256 동일. Codex 직접 변경 0개.
- 보고서 수락: 엔진/실행 명령, 승인 JSON(version/status/25장면/150초), 두 해시, 미검증 범위 포함.
- 결함: Codex 샌드박스 계정 `CodexSandboxOffline`이 저장소 소유자와 달라 Git 조회가 `dubious ownership`(exit 128)로 실패. 명세 항목 1·4는 Codex가 아닌 Claude가 외부에서 확인했다. 보안 설정은 변경하지 않았다.
- 판정: Claude→DispatchDock→Codex 전달·진행·종료·보고 경로는 **실제 동작 확인**. Codex 내부 Git 사용은 미해결 — 후속 작업에서 Git 전후 확인과 커밋은 Claude가 사용자 계정으로 수행하는 것을 기본으로 한다.
