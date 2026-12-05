# CP22-r1 게임 영상 통합 검증

전체 게임은 `node game/server.mjs` 실행 후 [cp22-r1](http://127.0.0.1:5173/checkpoints/cp22-r1/)에서 열린다. 이번 검사에서는 기존 서버를 유지하고 별도 루프백 포트를 사용했다.

| 검증 대상 | 결과와 근거 |
|---|---|
| 25편 인코딩 | 47,376,525바이트, 10,515프레임. 최저 SSIM 0.980380, 원본 소리 상관 0.99927751 이상, 시간차 0샘플, 최대 음량 차이 0.04 LU. [편별 원본·명령·해시](../game/media/film/v5cel/provenance.json) |
| 체크포인트 | 빌드 48개와 고정본·매니페스트가 바이트 단위로 일치한다. 페이로드 70,058,395바이트에 MP4 25편을 포함한다. [파일 목록](evidence/cp22-r1/bundle.json) |
| 영상과 게임 상태 | 완료·건너뛰기·실패 75가지와 필수 6편의 첫 시청·재시청을 검사했다. 세 가이드의 연습 복습 뒤 추가 재생은 0회였다. [종료·재시청](evidence/cp22-r1/film-results.json) · [연습 복습](evidence/cp22-r1/practice-replay.json) |
| 실제 브라우저 | Edge에서 실제 월드·퍼즐·보스 경로의 25편을 모두 재생했다. 보스 패배 후 재도전, 새 게임의 첫 시청, 404, 실제 자동 재생 거부 뒤 소리 재생을 확인했다. [캠페인](evidence/cp22-r1/campaign/report.json) · [재생 정책](evidence/cp22-r1/browser-policy.json) |
| 시간 정지 한계 | 월드 시간과 배경음은 정지한다. V22–V24 동안 기존 가이드의 실전 소요 시간은 계속 누적됐다. [가이드 시계 측정](evidence/cp22-r1/campaign/report.json) |
| 기존 회귀 | 187개 중 185개 통과. 이전 고정본에서도 실패했던 `quiz-theme.test.mjs`의 두 검사가 남았다. [검사 집계](evidence/cp22-r1/regression.txt) · [이전 고정본 보고](specs/G-02e-r2_HORROR_QUIZ_BACKDROP_B.report.md) |
| 보호 자료 | 이전 고정본 파일 1,097개, 기존 dist, 원래 V00, 퍼즐·보스·판정 코드, 승인 대본과 package/lock의 보호 해시 일치. [실행 전](evidence/cp22-r1/protected-before.json) · [실행 후](evidence/cp22-r1/protected-after.json) |
| 화면 | 마지막 프레임과 실제 복귀 화면 9쌍. V14의 끝 그림은 서랍 표식과 균열이며, 실제 게임은 얼음 맵의 출구를 보여 준다. [비교 그림](evidence/cp22-r1/comparisons/overview.jpg) |

연결한 소스 줄, 검증 방법, 화면별 차이, 보호 범위와 미충족 항목은 [I-03 engineering 보고서](specs/I-03_FILMS_IN_GAME.report.md)에 있다. 부스 PC·스피커 실물 검수와 Master의 연출 검수는 남아 있다.
