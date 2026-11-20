# E-08 GPT-6.2 최소 동작 시험 (읽기 전용)

- 역할: engineering (Codex). 명세·판정: Master Claude. 하위: `E-08a`(gpt-6.2-sol / low), `E-08b`(gpt-6.2-astra / low).
- 목적: Codex CLI 0.170.0 + DispatchDock에서 새 모델이 실제로 실행되는지, 기록 형식과 Control Plane 판정이 그대로인지 확인한다. 게임·프로젝트 작업이 아니다.

## 할 일

1. 파일을 하나도 만들거나 고치지 않는다(sandbox read-only로 실행된다). 설치·네트워크·git 명령을 쓰지 않는다.
2. `AGENTS.md`의 첫 줄과 `docs/control/README.md`의 첫 줄을 그대로 읽어 보고한다.
3. 보고서에 다음을 적는다: 지금 쓰고 있는 모델 이름과 추리 강도를 알 수 있으면 그 값(모르면 “모름”), 읽은 두 줄, 실행 중 오류가 있었으면 그 원문.

## 금지

Fast·Ultrafast·Max·Ultra 설정 사용, 파일 쓰기, git add·commit·push.

<!-- cp:approval-end -->

## 실행 기록 (승인 대상 아님)

- 2026-11-20 작성: Master Claude.
