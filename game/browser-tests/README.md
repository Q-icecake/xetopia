# Portable browser checks

프로젝트 루트의 XETOPIA_HANDOFF.md와 docs/CP10_VERIFICATION.md를 먼저 읽는다.

루트에서 npm --prefix game/browser-tests ci --cache ./game/.npm-cache 후, 다른 터미널에서 node game/server.mjs를 켜고 npm --prefix game/browser-tests test를 실행한다. Chrome이 필요하다. 테스트한 Node26.12.1와 Playwright1.65.0-alpha-2026-10-30을 lockfile로 기록했다.

기본 대상은 고정 cp10-r1, 출력은 docs/evidence/cp10/reproduced이다. XETOPIA_URL과 XETOPIA_EVIDENCE를 지정하면 주소/출력 폴더를 바꿀 수 있다. run.mjs는 import.meta.url로 현재 폴더를 계산하므로 이전 컴퓨터의 절대 경로가 필요 없다.

node game/browser-tests/run.mjs all|campaign|regressions|visual|puzzles|experience|qa. campaign은 같은 페이지에서 전체 맵과 보스 승패를 연속 실행한다. 별도의 시각/컴포넌트 fixture는 실제 캠페인 진행에 사용하지 않는다. 실패하면 exit1, JSON에 결과를 남긴다. 기본 headless이며 XETOPIA_HEADLESS=0으로 직접 볼 수 있다.

기존 CP01–06 스크립트는 당시 MCP 실행 기록이다. 새 CLI는 experience-campaign, experience-boss, experience-sudoku, experience-ui와 art-regressions, art-visual, art-puzzles를 사용한다. art-campaign/boss/sudoku는 CP09 당시 경로를 보존한 기록이다. art-island/ice는 별도의 구간 재현 함수로 baseURL/outputDir을 받을 수 있다.

qa는 캠페인을 제외한 회귀·화면·동적 안내·퍼즐 검사를 실행한다. CP10 최초 전체 실행은 더 길어진 갸루 용암 왕복 때문에 사망 검사 제한15초를 넘었다. 시간만35초로 조정해 해당 검사와 남은 검사를 다시 실행했으며 실제 게임 코드는 바꾸지 않았다. 최종 결과는 docs/evidence/cp10/final-verification.json에 모았다.
