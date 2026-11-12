# CP16-r2 실제 검증 (2026-11-13)

- 상태: **통과**. 실제 검사 주소: http://127.0.0.1:5196/checkpoints/cp16-r2/ . 기본 실행 주소: http://127.0.0.1:5173/checkpoints/cp16-r2/
- 회귀·통합 **124/124**, TypeScript noEmit·분리 Vite 빌드 통과. [회귀 로그](evidence/cp16-r2/regression-final.log).
- 가이드 3개 × 소개·첫 규칙·연습·실전 오답·결과 × 네 크기 = **60개**, 루트/지시문/판/버튼 최대 차이 **0px**, 스크롤 높이 차이 **0px**. [수치](evidence/cp16-r2/layout-r2/report.json).
- 첫 규칙 정답 후 다음 버튼 **12개** 추가 비교도 **0px**. 1280×800·960×600에서 표시된 조작 버튼은 스크롤 없이 보인다. [추가 수치](evidence/cp16-r2/rules-ready-r5/report.json).
- 퀴즈 **20개 시나리오 / 100개 상태**, 초기·오답/힌트·정답 **60장**. 넘침·잘림 없음. [수치](evidence/cp16-r2/quiz/measurements.json).
- 장치 **20개 조합**의 getAnimations 시간과 시각 스타일 변화 확인. OS/상위 요소/대화상자 동작 줄이기 **60개 조합** 정지. 애니메이션 5시점의 장치 패널 경계 검사 통과. 넓은 화면 본문 중앙 오차 **0px**. [수치](evidence/cp16-r2/motion-r2/report.json).
- 실제 cp16-r2 캠페인: 세 가이드·다섯 퀴즈·월드 진행·보스 2패/재도전/승리·엔딩·새 게임 통과. 연결 점검 24개, 화면 60개. Q 명중 8회 / 발사 10회, 승리 과정 최소 HP 8. [캠페인](evidence/cp16-r2/campaign/report.json).
- 23개 고정본 번들·분리 빌드 일치. 이전 **18개** 고정본과 원본 **30개**, 가이드 사본·승인 이야기·기존 dist·package/lock 보존. [보존](evidence/cp16-r2/preservation.json), [전후 해시 감사](evidence/cp16-r2/source-audit.json).

[T15 구현 보고](specs/T15_GUIDE_FRAME_QUIZ_POLISH.report.md) · [화면 비교 모음](evidence/cp16-r2/comparison.html)

기존 Edge 157.0.4341.46 / DPR1 / 1280×800, 960×600, 390×844, 320×568. 가이드 비교는 양쪽 iframe/단독 창의 내부 크기를 같게 맞추고 동작 줄이기를 적용했다. 실제 캠페인은 기본 동작으로 진행했다. 작은 화면의 원본 세로 스크롤은 그대로 일치한다. 학생 이해도·자연 풀이 시간·실제 휴대폰·다른 OS/브라우저·화면 낭독기·다른 PC 휴대성은 미검증이다.

Git 상태 조회는 Windows 계정 소유권 오류로 차단됐다. 보안 설정 변경 없이 파일 해시를 사용했으며 stage·commit·push·설치·로그인·외부 업로드는 하지 않았다.

---

## CP16-r1 이전 검증 이력 (아래 기록 보존)

### CP16-r1 실제 검증 (2026-11-13)

- 상태: **통과**. 실제 실행 URL: http://127.0.0.1:5193/checkpoints/cp16-r1/
- 환경: Windows, Node 26.12.1, 기존 Playwright 1.65.0-alpha-2026-10-30, 설치된 Edge(msedge). 설치·외부 네트워크·로그인 없음.
- 입력: 확정 빌드 6개 + CONFIRMED.txt 3개 바이트 일치. [입력·출처 해시](evidence/cp16/input-guide-hashes.json).
- 기존 회귀: 변경 전 102/102, 후 106/106. 후의 추가 4개는 T13 브리지 1개와 병행 T14 3개. [전](evidence/cp16/regression-before.log) / [후](evidence/cp16/regression-after.log).
- T13 신규: 15/15(회귀와 브리지 1개 중복). [단위 검사](evidence/cp16/guide-unit.log). TypeScript noEmit 및 분리 Vite 빌드 통과.
- 독립 가이드 브라우저: 12개 흐름 점검, 48개 화면 상태 통과, 콘솔·외부 요청 0. [JSON](evidence/cp16/browser/report.json).
- CP16 실제 캠페인: 세 장치 소개→규칙→연습→실전, 소개/오답에서 Esc 취소·재개, 실전 오답 잠금 유지, 가이드/툴바 키 분리, 장치마다 solved 1회. 21개 연결 점검 및 48개 화면 측정. [JSON](evidence/cp16/campaign/report.json).
- 실제 보스 2패→재도전→F/Q 승리→엔딩→새 게임 통과. Q 명중 8회, 발사 10회, 승리 과정 최저 플레이어 HP 8. 결과·위치·체력 주입 없음.
- 네 크기: 1280×800 / 960×600 / 390×844 / 320×568. 가로 넘침·내용 잘림·상단 버튼 겹침 0. 긴 페이지는 iframe 문서 하나에서 스크롤하며 마지막 버튼의 실제 접근을 검사했다.
- 고정본 23개 번들 파일 해시 통과. 분리 빌드와 바이트 동일. CP15 98개 및 이전 고정본 17개 보존, 원본 30개 변경/추가 0. [보존](evidence/cp16/preservation.json), [소스 전후 비교](evidence/cp16/source-preservation.json).

가이드의 결과/solved 표시는 증거가 아니다. 호스트는 아카리 전구 좌표를 evaluateAkari, 전력망 전선 ID를 evaluateGrid에 넣어 연습과 실전을 다시 판정한다. 스도쿠는 유효 판의 RING_CELLS와 공개 3칸을 countDigits로 세고 숨은 4와 9를 합해 3을 계산한다. 학생이 입력한 중간값도 있으면 확인한다. XETO-10M-2.0과 새 course id를 쓰며 기존 bridge의 현재 시도·중복 방어는 그대로다.

첫 브라우저 실행은 기능/화면을 완료했지만 호스트 CSP가 내장 data:audio/mp3를 막아 105개 콘솔 오류로 실패했다. media-src data: blob:을 호스트에 허용한 후 전체 검사를 다시 통과했다. 가이드 파일을 바꾸지 않았다. [실패 기록](evidence/cp16/browser/first-pass-csp-failure.json).

T14 퀴즈 테마는 같은 작업 트리의 빌드에 포함됐다. 이 작업은 T14 파일을 수정하지 않았으며 해당 변경의 소유권·별도 검수는 [T14 보고서](specs/T14_QUIZ_MAP_THEME.report.md)에 있다. 새 고정본의 전체 경로에서는 다섯 퀴즈의 실제 조작/정답도 통과했다.

![스도쿠 결과](evidence/cp16/campaign/sudoku-result-1280.png)
![전력망 작은 화면 아래쪽](evidence/cp16/campaign/grid-challenge-wrong-320-bottom.png)
![실제 엔딩](evidence/cp16/campaign/campaign-ending.png)

미검증: 실제 학생 이해도/시간/체감 난이도, 실제 터치 기기, 다른 OS/브라우저/PC, 화면 읽기 도구, CP16 별도 경로 휴대성. CP15의 과거 검사 결과를 이번 검사로 합산하지 않는다. Git은 실행하지 않았고 stage·commit·push도 하지 않았다.
