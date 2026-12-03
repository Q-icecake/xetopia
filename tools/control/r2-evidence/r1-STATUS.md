# XETOPIA Control Plane
generatedAt: 2026-11-20T00:11:14.799Z
version: 1.0.0
생성물 — 손으로 고치지 말 것
원본 99개 / 최신 mtime 2026-11-20T00:10:00.521Z
원본 목록 SHA-256: f55ef24531c50b604cc7ed02074676e7afc0ea77651fef424708ecc78dfe80b2

## 막는 실행 (두 저장소)
- v00-style-draft4 | main | UNKNOWN | progress-after-end
- v00-style-draft6 | main | UNKNOWN | progress-after-end
- v00-style-draft7 | main | UNKNOWN | progress-after-end
- v00-style-draft8 | main | UNKNOWN | progress-after-end
- v00-style-draft9 | main | UNKNOWN | progress-after-end
- v00-style-draft10 | main | UNKNOWN | progress-after-end
- animatic-v4 | main | UNKNOWN | progress-after-end
- t02-map-stages | main | UNKNOWN | progress-after-end
- t07-wide-styles | main | UNKNOWN | progress-after-end
- t10-concept-frames | main | UNKNOWN | progress-after-end
- t16-dc-r3 | main | UNKNOWN | progress-after-end
- g02a-feedback-survey | main | UNKNOWN | progress-after-end
- g03b-sudoku-composition | guide | UNKNOWN | progress-after-end
- g03d-sudoku-wonder-first | guide | UNKNOWN | progress-after-end
- E-03-r1 | main | UNKNOWN | progress-after-end
해결된 기록: 2

## 사용자 승인·결정 대기
- D-01: 축제 날짜와 영상 제작 등급(가~라)
- D-02: 커밋 범위와 마일스톤(미커밋 문서·산출물, Control Plane 파일)
- D-04: 게임 런타임 작업 우선순위 (I-01, G-02 후속, A-11, G3 보스 대사)
- E-01: Windows ACL 복구: Codex 샌드박스 읽기 권한 누락 파일
- E-02: 노출된 SFXMint MCP 토큰 폐기·재발급
- E-03: Control Plane Phase 1: tools/control/cp.mjs (status, check) 구현
- E-04: 백업 범위·위치 결정과 실행
- E-05: 실행 PC 표시 환경변수와 OneDrive 로컬 유지 설정
- E-06: AGENTS.md·역할 문서에 Control Plane 포인터 추가
- E-07a: Health Audit 인벤토리 스크립트 (결정론적 수집)
- E-07b: Health Audit 구조·문서·코드·테스트 분석
- I-01: 확정 오프닝 V00을 게임에 연결 (cp17-r1)

## 작업
| ID | 상태 | 소유 세션 | 다음 | 차단 | 최근 실행 |
|---|---|---|---|---|---|
| A-11 | unknown | XETOPIA 오디오 준비 작업 | 오디오 세션에서 A11 실행 결과를 Claude가 검수했는지 확인(명세 상태 줄은 dispatched에 멈춤). 게… | decision:게임 연결(83개 파일 복사·훅 연결)은 승인 전. 병합 직전 해시 기준 재확인 필요(MERGE_P… | a11-game-audio-staging:EXECUTED |
| D-01 | awaiting_approval | 게임 개발 환경 종합 진단 | 사용자 결정 대기. 에이전트가 정하지 않는다. 결정 전 V01~V24 제작은 시작하지 않는다(00_START_HER… | 미해결 실행 15 | 없음 |
| D-02 | awaiting_approval | 게임 개발 환경 종합 진단 | 사용자 결정 대기. 커밋은 마일스톤마다 사용자 승인 후 Master가 정확한 파일만 stage한다. | 미해결 실행 15 | 없음 |
| D-04 | awaiting_approval | 게임 개발 환경 종합 진단 | 사용자 결정 대기. 같은 파일(story-main.ts 등)과 체크포인트 번호를 쓰므로 직렬이 기본. 설계서 권장안… | 미해결 실행 15 | 없음 |
| E-00 | accepted | 게임 개발 환경 종합 진단 | 보완 사항(README 개정 2, LESSONS 4단계, PREFERENCES 참조 규칙, config·run-re… | 미해결 실행 15 | 없음 |
| E-01 | awaiting_approval | 게임 개발 환경 종합 진단 | 사용자가 범위를 확인하고 직접 실행하면, Phase 1 이전에는 같은 Get-Acl 방식으로 다시 측정해 0개인지 … | 미해결 실행 15 | 없음 |
| E-02 | awaiting_approval | 게임 개발 환경 종합 진단 | 사용자가 폐기·재발급 완료를 알려 주면 accepted로 바꾼다. | 미해결 실행 15 | 없음 |
| E-03 | awaiting_approval | 게임 개발 환경 종합 진단 | 사용자 r2 재승인 → Master 사전 검사(C05는 r1 결함으로 수동 판정) → E-03-r2 전달(gpt-6… | 미해결 실행 15 | E-03-r1:UNKNOWN |
| E-04 | awaiting_approval | 게임 개발 환경 종합 진단 | 사용자가 백업 위치(외장·로컬 다른 폴더)와 주기를 정한다. | 미해결 실행 15 | 없음 |
| E-05 | awaiting_approval | 게임 개발 환경 종합 진단 | 사용자 설정 뒤 Phase 1 점검에서 사용한다. | 미해결 실행 15 | 없음 |
| E-06 | awaiting_approval | 게임 개발 환경 종합 진단 | 사용자 승인 뒤 수정. 이번 Phase 0에서는 바꾸지 않았다. | 미해결 실행 15 | 없음 |
| E-07 | draft | 게임 개발 환경 종합 진단 | E-03-r2 완료(C05 정상화) → E-07a → Master가 사용자 계정에서 인벤토리 재실행 → E-07b … | 미해결 실행 15 | 없음 |
| E-07a | awaiting_approval | 게임 개발 환경 종합 진단 | 사용자 승인 대기. 모델은 Codex CLI 확인 결과에 따라 정한다(대안 참고). 모델을 바꾸면 scope를 다시… | 미해결 실행 15 | 없음 |
| E-07b | awaiting_approval | 게임 개발 환경 종합 진단 | 사용자 승인 대기. 모델은 Codex CLI 확인 결과에 따라 정한다(대안 참고). 모델을 바꾸면 scope를 다시… | 미해결 실행 15 | 없음 |
| G-02 | draft | 미니게임 작업 인수인계 | 가이드(1~4)는 G-03에서 진행 중. 나머지(5~13)를 작업 단위로 나눠 명세화. 순서는 D-04. | env-acl:G-02a 조사 공백 3개(5번 통과 후 순서, 9번 스타일 원인, 13번 오답 화면); decisi… | g02a-feedback-survey:UNKNOWN |
(+2 more)
완료/취소: D-03:done

## 레지스트리·실행 기록 경고
없음

## 원본 목록 (경로 / mtime / bytes / 작업 SHA-256)
- docs/control/config.json | 2026-11-19T23:54:46.920Z | 1396
- docs/control/run-resolutions.json | 2026-11-19T23:23:07.243Z | 2862
- ../../../../AppData/Roaming/codex-dispatch/config.json | 2026-10-25T04:16:54.288Z | 197
- docs/control/tasks/A-11.json | 2026-11-19T23:26:54.714Z | 3073 | sha256=09f275eb9b25d07dab3884b026dd35d30f355098385f8097ed283ce2a7bd361a
(+95 more)

## 한계
검사 도구이며 접근 제어가 아니다. 협조 규칙이다. 다른 PC·다른 폴더 실행은 보지 못한다. ACL·OneDrive는 check에서만 검사한다. 축약된 목록은 (+N more)로 표시한다.
