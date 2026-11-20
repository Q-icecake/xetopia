# E-01 ACL 최소 복구 (Codex 샌드박스 읽기·쓰기 누락 파일)

- 저장소: 메인(`수과탐게임`)만. 가이드 저장소는 측정 결과 누락 0이라 대상이 아니다.
- 실행: 사용자 계정 PowerShell에서 `tools/env/e01-acl-apply.ps1 -Mode Apply` 한 번. 실행자는 승인 문장에 따른다(사용자 또는 Master Claude). Codex는 실행하지 않는다.
- 대상: `docs/specs/E-01_ACL_TARGETS.json`의 112개 파일. `.git` 아래는 넣지 않았다.
  - 유형 A 18개: 상속 꺼짐. 명시 항목은 SYSTEM·Administrators·사용자 FullControl 3개이며 모두 같다. 조치는 `icacls <파일> /inheritance:e`로 상속만 다시 켠다. 명시 항목은 그대로 남는다.
  - 유형 B 94개: 상속은 켜져 있지만 예전 위치의 상속 항목이 남아 있다. 명시 항목은 0개다. 조치는 `icacls <파일> /reset`으로 상위 폴더 기준 상속을 다시 계산한다. 지워지는 명시 항목은 없다.
- 순서는 스크립트에 고정했다.
  1. 112개의 현재 ACL이 측정값과 한 글자라도 다르면 아무것도 바꾸지 않고 멈춘다(exit 3).
  2. 접근 SDDL과 내용 SHA-256을 OneDrive 밖 `%LOCALAPPDATA%\xetopia-acl-backup\E-01-<시각>.json`에 저장한다. 같은 이름이 있으면 새로 만들지 않는다.
  3. 유형별 icacls를 실행한다.
  4. 파일마다 다시 확인한다: 샌드박스 읽기·쓰기 가능, 상속 켜짐, 유형 A 명시 항목 유지, 내용 해시 동일. 결과는 `.result.json`에 남긴다.
- 실패하면 `-Mode Restore -BackupFile <백업 파일>`로 되돌린다.
  - 유형 A는 원래 DACL로 돌아간다.
  - 유형 B의 예전 상속 항목은 Windows가 상위 폴더 기준으로 다시 계산하므로 그대로 되살릴 수 없다. 대신 같은 계정·같은 권한을 명시 항목으로 기록해 접근 결과를 같게 만든다.
- 바꾸지 않는 것:
  - 저장소 루트 ACL
  - Everyone Deny 항목
  - Codex capability SID 2개
  - 폴더 ACL(누락 0)
  - `.git` 내부 101개(사용자 계정 git은 정상이고 Codex는 git을 쓰지 않는다)
  - `.git/index-RBP14`
  - 파일 내용
- 보존 대상 영향: `game/checkpoints/cp16-r1`·`cp16-r2`의 48개와 `index.json`은 권한만 바뀌고 내용은 바뀌지 않는다. 해시로 확인한다.
- 완료 조건: `tools/env/acl-measure.ps1`로 두 저장소를 다시 측정해 `.git`을 뺀 누락이 0개이고, 결과 JSON의 실패가 0개다.

<!-- cp:approval-end -->

## 실행 기록 (승인 대상 아님)

- 2026-11-20 측정(읽기 전용, 사용자 계정, 39초)
  - 메인: 64,947개 중 누락 213개. `.git` 101개를 빼면 112개다.
  - 가이드: 9,020개 중 0개.
  - 기존 E-01 목록 107개와 추가 후보 4개는 모두 다시 확인됐다. 새로 발견된 것은 `README.md`(유형 A) 1개다.
- 시험 실행(DryRun): drift 0, 변경 없음.
- 임시 폴더 자체 시험(스크래치, 프로젝트 아님)
  - Apply: exit 0, 실패 0.
  - 같은 대상에 Apply 재실행: drift로 멈춤(exit 3).
  - Restore: 불일치 0.
  - 파일 내용: 그대로.
