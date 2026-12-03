# G-02d · G-02d-r1

## CP21-r1 실행과 검수

프로젝트 루트에서 `node game/server.mjs`를 실행하고 고정본을 연다. 두 판의 보스와 열쇠를 비교하는 페이지는 서버 없이 파일로도 열 수 있다. [게임 실행](http://127.0.0.1:5173/checkpoints/cp21-r1/) · [전후 비교](evidence/cp21-r1/compare/index.html) · [네 맵 퀴즈 4×3 시트](evidence/cp21-r1/quiz-compare.png)

| 실제 브라우저 검사 | cp21-r1 결과 |
|---|---|
| 네 맵의 열쇠와 장치 | 열쇠 8개 획득, 자물쇠 8개 준비 표시, 퍼즐 8개 해결. E 입력부터 퍼즐 창이 열리기까지 305.6~621.1ms |
| 열쇠 없이 E | 기존 문구와 해당 자물쇠 흔들림. 열린 퀴즈 0개 |
| 열쇠 사용 중 일시정지 | 연출 취소, 준비 상태 복원. 650ms 후에도 퀴즈 0개 |
| 동작 줄이기 | E 입력을 처리하는 같은 이벤트 안에서 퀴즈 열림. 날아가는 열쇠 0개, HUD에 ‘사용함’ 표시 |
| 보스 | 하트 4개로 입장. HP 20·10에서 각각 부하 2마리와 보호막. 전투 시계 70.150초, 하트 2개로 승리, Q 적중 9회 |
| 캠페인 | V00 자연 종료, 퍼즐 8개, 보스 승리 1회, 엔딩, 새 게임 복귀까지 5분 25.712초. 페이지 오류·외부 요청 0건 |
| 파일 비교 페이지 | 네트워크를 끊고 프레임 21쌍을 전환. 원본 크기 960×600, 비교 시트 4038×1969. 390px 폭에서 가로 넘침 0 |

[캠페인 결과](evidence/cp21-r1/browser/cp21-r1/report.json) · [열쇠별 시각](evidence/cp21-r1/browser/cp21-r1/keys.json) · [보스 단계별 실제 프레임](evidence/cp21-r1/browser/cp21-r1/battle-frames.json) · [동작 줄이기·잠김](evidence/cp21-r1/browser/lock-input/report.json) · [파일 열기 검사](evidence/cp21-r1/compare/offline-check.json)

봇은 반격 기회마다 F 한 번과 충전된 Q 한 번까지 입력했다. 부하는 F로 따로 처리했다. 전투 시계에는 히트스톱과 승리 후 엔딩 대기가 빠진다. 브라우저에서 보스 조작 시작부터 엔딩 캡처까지는 74.324초였다. 처음 플레이하는 사람의 보스전·전체 소요 시간은 사용자 플레이에서 확인할 항목이다. 실제 승리 후 엔딩 진입을 검증했으며 V21 영상 재생은 별도 제작·연결 검수 대상이다.

## 무결성과 회귀

기준은 커밋 `3ef5c4669710192219985e29feb143a9fc98ffba`와 `cp20-r2`다. 새 매니페스트의 SHA-256은 `5fc81023559536454addb7705eed54f290362e93e3b59d7cb44b822a760ce629`이다. 지정 빌드의 24개 파일, 공용 오디오 86개, 기존 고정본 25개와 멤버 995개, 기존 dist 98개를 대조했다. 이전 판과 마찬가지로 실행 시 `game/audio/`의 공용 파일을 함께 사용한다. [고정본 매니페스트](../game/checkpoints/cp21-r1/checkpoint.json) · [전후 해시](evidence/cp21-r1/preservation.json)

전체 회귀는 수정 전 173/175, 최종 184/186이다. 실패는 두 번 모두 `quiz-theme.test.mjs` 11행의 퀴즈 원문 대조와 21행의 기존 테스트 파일 해시 대조다. 새 보스·열쇠 검사 11/11, 기존 오디오 검사 35/35, TypeScript와 Vite 빌드는 통과했다. [수정 전 회귀](evidence/cp21-r1/baseline-tests.log) · [최종 회귀](evidence/cp21-r1/regression.log) · [engineering 보고와 재현 명령](specs/G-02d_BOSS_KEYS_QUIZCAPTURE.report.md)

```powershell
node game/world/scripts/verify-checkpoint.mjs cp21-r1
python -X utf8 -B docs/evidence/cp21-r1/verify.py check-inventory
```
