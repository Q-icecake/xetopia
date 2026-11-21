# CP17-r1 오프닝 연결 검증

2026-11-21 · I-01 / I-01-r2 · Windows, Edge 157.0.4341.60, DPR 1.

**V00 첫 시청부터 실제 캠페인의 엔딩과 새 게임까지 통과했다. 전체 보존 검사는 실패했다.** 실행 전후 보호 목록에서 운영 기록 8개가 달라졌다. 기존 고정본 19개, 원본 영상, 이전 dist 98개, 퍼즐·캠페인·보스 파일의 해시는 일치했다. [보존 전후 해시](evidence/cp17-r1/preservation.json)

[게임 열기](http://127.0.0.1:5173/checkpoints/cp17-r1/) · [실제 검사에 사용한 서버](http://127.0.0.1:12724/checkpoints/cp17-r1/) · [실행 명령과 파일별 SHA-256](specs/T17_V00_GAME_LINK.report.md)

| 검사 | 관측 결과 |
|---|---|
| 영상 | 74초, 2,220프레임, 960×600, H.264 High, 30fps, 무음, 29,860,228바이트. 원본 대비 전체 SSIM 0.994055, 마지막 디코드 프레임 RGB MAE 1.5213. [동일 시점 21쌍](evidence/cp17-r1/cut-pairs.jpg) · [원래 크기의 세부 비교](evidence/cp17-r1/texture-details.png) |
| 첫 시청과 다시 보기 | 첫 시청에서 Esc·E·Space·A/D를 눌러도 월드와 캠페인 스냅샷이 같았다. 종료 직후 캔버스 포커스와 양방향 이동을 확인했다. 같은 탭에서는 버튼·Esc로 건너뛰고, 새 탭에서는 첫 시청으로 시작했다. [화면 검사](evidence/cp17-r1/opening-recheck/report.json) · [탭별 검사](evidence/cp17-r1/tab-scope/report.json) |
| 창 전환과 오류 복귀 | 실제 Edge에서 다른 탭으로 전환하면 영상이 멈추고 돌아오면 이어졌다. 자동 재생 거부 시 수동 버튼으로 재생했다. 파일 404는 302ms, 디코드 실패는 359ms 만에 게임이 열렸다. 첫 프레임·재생 정지 타임아웃도 게임으로 복귀했다. [탭 관측](evidence/cp17-r1/opening/visibility.json) · [실패 경로](evidence/cp17-r1/opening/report.json) |
| 결과 판정 | 종료·건너뛰기·실패 직후, 다음 월드 step 전에 전체 캠페인과 월드, 보스, 퍼즐 결과 배열이 첫 상태와 일치했다. [판정 회귀](evidence/cp17-r1/film-results.log) |
| 실제 한 판 | 74초 자연 종료 → 세 가이드·다섯 퀴즈 → 보스 2패·재도전·승리 → 엔딩 → 새 게임. 가이드 연결 검사 24개, 화면 상태 60개. 새 게임에서 월드 step 0, 건너뛰기 가능. 정상 한 판의 콘솔 오류·외부 요청 0. [캠페인](evidence/cp17-r1/campaign/report.json) · [새 게임 화면](evidence/cp17-r1/campaign/new-game-opening.png) |
| 단위·빌드 | 기본 107/107. CP16 묶음은 예전 절대경로에서 122/124, 해시가 일치한 인수인계 백업으로 경로를 연결한 뒤 124/124. 신규 재생기·서버 6/6. TypeScript noEmit과 Vite 분리 빌드 통과. 고정본과 빌드 24개 파일의 경로·크기·SHA-256 일치. [회귀](evidence/cp17-r1/cp16-backup.log) · [번들 대조](evidence/cp17-r1/bundle.json) |

## 마지막 프레임에서 게임으로

네 창 크기 모두 캔버스와 영상 사각형의 위치·크기 차이가 0px였다. 아래 값은 마지막 영상 화면과 오버레이 제거 직후 HUD 아래의 실제 캔버스를 같은 크기로 비교한 RGB 평균 절대 차이(0–255)다. 감독판 자체를 같은 Edge에서 재생한 대조값과 기존 납품 기록의 기준선 2.1886을 함께 남겼다.

| 창 | 게임용 영상 → 캔버스 | 감독판 원본 → 같은 캔버스 | 마지막 프레임 / 첫 캔버스 / 차이 ×4 |
|---|---:|---:|---|
| 960×600 | 6.3233 | 6.1438 | [영상](evidence/cp17-r1/opening-recheck/last-display-960.png) · [캔버스](evidence/cp17-r1/opening-recheck/first-canvas-960.png) · [차이](evidence/cp17-r1/opening-recheck/difference-4x-960.png) |
| 1280×800 | 7.3750 | 7.2313 | [영상](evidence/cp17-r1/opening-recheck/last-display-1280.png) · [캔버스](evidence/cp17-r1/opening-recheck/first-canvas-1280.png) · [차이](evidence/cp17-r1/opening-recheck/difference-4x-1280.png) |

납품 기록과 현재 Edge 측정은 비교 대상과 표시 경로가 다르다. 실제 게임용 영상과 원본의 Edge 표시 차이는 각각 1.3504와 1.0752였다. HUD를 포함한 화면도 따로 캡처했다. [전체 측정값](evidence/cp17-r1/opening-recheck/transition.json) · [조작이 돌아온 화면](evidence/cp17-r1/opening-recheck/first-game-960.png)

404를 의도적으로 반환한 시험에서 Edge가 리소스 오류를 콘솔에 1건 기록했다. 앱 예외와 외부 요청은 0건이다. 사람의 전환 체감·미술 승인, 실제 휴대폰과 다른 브라우저는 미검증이다.

## cp17-r2

2026-11-21 · I-01 / I-01-r3 · Windows, Edge 157.0.4341.60, DPR 1. 다른 창을 사용하면서 V00을 열어도 보이는 탭에서는 바로 재생됐다. 영상 뒤에는 캔버스가 하드컷으로 바뀌고 목표 줄, 위쪽 상태 줄, 나머지 안내가 순서대로 나타났다. [기본 실행 주소](http://127.0.0.1:5173/checkpoints/cp17-r2/) · [실제 검사 주소](http://127.0.0.1:5011/checkpoints/cp17-r2/) · [구현 보고서와 명령](specs/I-01-r3_V00_FOCUS_HUD.report.md)

| 검사 | 관측 결과 |
|---|---|
| 포커스 | 다른 Edge 창이 활성인 상태에서 1280×800은 탐색 시작 후 394.9ms, 960×600은 347.4ms에 영상 시간이 증가했다. 재생 약속이 끝나지 않으면 첫 프레임 뒤 2010.5ms에 버튼이 나타났고 클릭으로 재생됐다. 포커스를 잃은 채 끝난 뒤에도 패널이 열리지 않았고 다시 포커스를 주면 A/D가 동작했다. [두 창 측정](evidence/cp17-r2/focus/focus.json) · [포커스 상실·종료 재검사](evidence/cp17-r2/focus-recheck/focus.json) · [탭 숨김·복귀](evidence/cp17-r2/focus/visibility.json) |
| H3와 조작 | CSS 시작 0/150/300ms, 각 200ms. 종료·건너뛰기·실패에서 목표 줄 0.9 도달 208.8~209.1ms, 전부 0.99 도달 529.3~530.0ms였다. 측정 상한은 각각 250ms와 600ms다. 종료 후 3.0ms에 누른 D에 5.1ms에 이동했고, 컷 뒤 6.6ms에 일시정지 클릭이 들어갔다. 동작 줄이기는 첫 관측부터 세 묶음이 모두 1이었다. [실시간 불투명도와 입력](evidence/cp17-r2/reveal/opacity.json) |
| 화면 비교 | 여섯 시점에서 기존 H1·H2·H3를 비교한 뒤 같은 시점의 실제 배포본을 놓았다. [H1·H2·H3 데스크톱](evidence/cp17-r2/reveal/compare-1280x800.png) · [세로 화면](evidence/cp17-r2/reveal/compare-390x844.png) · [실제 배포본 데스크톱](evidence/cp17-r2/reveal/shipped-1280x800.png) · [실제 배포본 세로 화면](evidence/cp17-r2/reveal/shipped-390x844.png) |
| 하드컷·레이아웃 | 마지막 V00 표시 프레임과 HUD 아래 첫 캔버스의 RGB MAE는 960×600에서 6.3233, 1280×800에서 7.3750으로 이전 판과 같았다. 네 화면 크기에서 영상과 캔버스의 사각형 차이는 0px였고 두 버튼 모두 안에 들어왔다. [RGB 측정](evidence/cp17-r2/reveal/transition.json) · [버튼·오류·시청 경로](evidence/cp17-r2/opening/report.json) |
| 캠페인·회귀 | V00 74초 자연 재생, 세 가이드, 다섯 퀴즈, 보스, 엔딩, 새 게임을 통과했다. 새 게임의 건너뛰기도 같은 H3를 사용했다. 정상 캠페인 콘솔 오류·외부 요청 0건. 기본 회귀 115/115, CP16 회귀 124/124, 영상 결과 경로 5/5, 빌드와 고정본 파일 24/24가 일치했다. [캠페인](evidence/cp17-r2/campaign/report.json) · [새 게임](evidence/cp17-r2/campaign/opening.json) · [결과 회귀](evidence/cp17-r2/film-results.log) · [번들 SHA-256](evidence/cp17-r2/bundle.json) |

보호 파일 54,452개의 실행 전후 경로와 SHA-256이 모두 일치했다. 여기에는 cp17-r1 전체 25개, 기존 고정본 파일 892개, 기존 dist 98개, 배포 영상과 출처가 포함된다. [보존 검사](evidence/cp17-r2/preservation.json)
