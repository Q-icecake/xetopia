# 스도쿠 v0.3 인수인계

검수: 2026-11-09. **직접 조작하는 학습 게임 구현·자동 검사 완료 / 초보자 이해도 검사 전 / 전체 게임 미연결.** 사용자가 채택한 ‘규칙부터 고리까지, 첫 진입 자동 체험, 건너뛰기, 선택형 증명’ 계획을 구현했다. 전체 게임 기획과 starter 기본안을 최종 확정한 것은 아니다.

Game Studio의 game-ui-frontend·game-playtest 지침으로 기존 DOM 구현과 색상을 유지했다. 외부 패키지·엔진·이미지·폰트·음원은 추가하지 않았다. 초기 제출물 점검은 [INTAKE_AUDIT](INTAKE_AUDIT.md), 이전 인수인계는 [v0.2 보존본](archive/SUDOKU_HANDOFF_v0.2.md), [v0.1 보존본](archive/SUDOKU_HANDOFF_v0.1.md)에 있다.

## 실행

```powershell
Set-Location -LiteralPath 'C:\Users\q_ice\OneDrive\Main\Codex\수과탐게임\game'
node .\server.mjs
```

**http://127.0.0.1:5173/** 를 열면 첫 빈칸부터 플레이할 수 있다. 서버가 이미 켜져 있으면 브라우저만 새로고침한다. 설치/빌드 불필요, Node v26.12.1에서 확인. 종료는 서버 터미널의 Ctrl+C. 파일 더블클릭 실행은 지원 경로가 아니다. 서버는 로컬127.0.0.1에만 바인딩한다.

닫은 뒤에는 작은 `이어서 풀기`, 본 문제 완료 후에는 데모용 `다시 풀기`가 나타난다. 같은 페이지의 새 판에서는 학습 완료/건너뛰기를 계승하지만, 본 문제의 답·힌트·시간·완료 기록은 새로 시작한다. 새로고침/브라우저 종료 뒤 영구 저장은 없다.

## 구현된 플레이

| 순서 | 실제 동작 |
|---|---|
| 세로줄 | 예제002 복사본에서 5행1열을 선택하고 숫자3을 넣는다. 세 빈칸이 처음부터 보이며 현재 칸만 입력받는다. |
| 가로줄 | 4행5열에6을 넣는다. 해당 가로줄에 빈칸이 하나뿐이다. |
| 3×3 | 8행8열에9를 넣는다. 해당 큰 칸에 빈칸이 하나뿐이다. |
| 직접 세기 | 모서리와 고리의9를 모두 누른다. 실제 각3개이며 다른 숫자는 집계하지 않는다. 다시 누르면 취소된다. |
| 고리 예상 | 고리를 가린 채 숫자2의 개수를0~4에서 고른다. 실제1개일 때 학습판 고리를 잠깐 공개한다. |
| 본 문제 | 새 판인 예제001의 질문5·1·3을 각각0~4개로 답한다. 본 문제의 내부 숫자를 학습용으로 사용하지 않는다. |

- 긴 설명문·정적 증명 패널을 제거했다. 현재 조작을 알려 주는 한 줄과 짧은 피드백/계기만 보인다.
- 빈칸 선택 후 버튼 또는 키보드1~9로 입력한다. 이미 있는 숫자를 넣으면 입력 칸과 실제 중복 칸을 표시한다. 벌점·입력 대기·정답 자동 입력이 없다.
- 정답으로 채운 영역의9칸이 반응하고 **450ms 후 다음 조작**으로 이어진다. 별도 시작/다음 버튼이 없다.
- 세기 표시를 마지막 순간에 취소하거나 예측을 다시 틀리게 고르면 예약된 다음 전환도 취소한다.
- 작은 `건너뛰기`는 모든 학습 단계에서 본 문제로 이동한다. 본 문제의 `직접 배우기`는 학습을 처음부터 다시 체험하게 하며 기존 본 문제 답·힌트를 보존한다.
- 기존 힌트3단계(질문숫자 → 모서리 네 묶음 → 첫 질문숫자의 실제 공개 칸)를 유지했다. 학습과 증명에는 힌트 사용을 가산하지 않는다.
- 실제 본 문제 정답일 때만 고리를 공개하고 **약1.2초 후 solved를 한 번 반환**한다. 학습 완료·증명 완료·건너뛰기는 solved가 아니다.

### 직접 조작하는 선택형 증명

`왜 같을까?`로 들어간다. 본 문제 답은 유지하며 `돌아가기`로 언제든 복귀한다.

1. 판 가장자리 화살표로 바깥 가로4줄·세로4줄을 선택한다. 선택한 줄의 칸에 표시가 쌓인다. 모서리16칸은 두 겹이며, 각 숫자는 총8번 센다. 같은 줄을 다시 누르면 선택을 취소한다.
2. 중앙 제외3×3칸8개를 직접 선택한다. 각 숫자를 역시8번 센다. 중앙 큰 칸에는 선택 버튼이 없다.
3. 두 계산을 나란히 놓고 위쪽2줄·아래쪽2줄·중간 왼쪽2열·중간 오른쪽2열을 누른다. 양쪽 계산에서 같은 영역의 표시를 한 겹씩 지운다. 모서리의 두 겹을 한 번에 지우지 않는다. 이미 지운 부분은 중복 차감하지 않는다.
4. 최종적으로 모서리16칸과 고리16칸이 남는다. 결과를 보고 돌아가거나 `다시 해보기`로 증명만 초기화한다.

칸의 표시를 겹친 원으로 표현해 스도쿠 숫자와 구별했다. 위치 대응을 암시하는 모서리→고리 연결선은 없다. 부분적으로 선택하거나 지운 상태도 닫기·재개·돌아가기 후 유지된다.

## 파일과 상태 계약

| 파일 | 책임 |
|---|---|
| game/logic/learning.mjs | 예제002의 고정 복사본, 학습 빈칸/대상 영역, 세기·예측·증명 상태와 검증, 복원, 계산 가중치 |
| game/logic/session.mjs | 본 문제와 학습 입력 경계, 시간·도움 수준, snapshot, 기존 결과 계약 |
| game/sudoku.mjs, sudoku.css | 실제 조작 보드·숫자 입력·반응·선택/지우기, 모달 포커스, 전환 예약·이벤트 정리 |
| game/host.mjs, index.html | 자동 진입, 같은 페이지 재개·새 판, 결과 재검증·중복 적용 방지, 개발 기록 |
| game/verification/learning.test.mjs | 학습·증명13개 검사 |
| game/verification/session.test.mjs, guide.test.mjs | 세션24개·수학 증명3개 검사 |
| game/verification/browser-v03.playwright.js, api-v03.playwright.js | 현재 브라우저 회귀21항목·추가2항목 |

`game/logic/rules.mjs`와 `game/data/puzzles.proposed.json`은 starter 복사본의 내용을 유지했다. 학습용002는 본 문제 데이터와 별도로 고정 복사했으며 테스트에서 원래002와 동일한지 비교한다. `guide.mjs`의 순수 영역 계산은 수학 회귀 근거로 남기고 정적 안내 UI는 사용하지 않는다. 이전 버전의 브라우저 검사 파일에는 과거 검사라는 주석을 달았다.

### 공개 인터페이스

```js
import { mountMinigame } from './sudoku.mjs';
const controller = mountMinigame(container, {
  puzzle,
  stageId: 'demo', slotId: 'demo.sudoku', attemptId: 'HOST_GENERATED',
  snapshot: previousSnapshot
}, (result, snapshot) => {
  // Verify identity/version/actual counts; consume attempt once; save progress.
  // Apply a solved slot once, destroy, clear pressed keys and resume the host.
});
controller.getSnapshot();
controller.destroy(); // cleanup only; no additional result
```

`sudoku.css`를 함께 로드한다. 호스트 CSS 없이도 독립 렌더링·입력을 확인했다. 호출 인자 형식과 result는 유지한다.

result: contractVersion=`XETO-10M-2.0`, moduleId=`kanghee-sudoku`, puzzleId, stageId/slotId/attemptId, outcome=`solved|cancelled|failed`, answerEvidence=`{rulesVersion,targetDigits,counts}`, assistanceUsed=`none|hint|guided`, 이번 열림의 activeMs/hintsUsed, validatorVersion=`ring-total-count/0.1`. 오류에는 error를 추가한다. answerEvidence는 항상 본 문제의 기록이다.

snapshot의 schemaVersion1과 기존 필수 필드는 유지한다. 새 선택 필드:

```js
learning: {
  version: 1,
  view: 'learn',            // learn | main | proof
  status: 'in-progress',    // in-progress | completed | skipped
  step: 0,                 // 0..4 학습, 5 완료
  filled: [null,null,null], // 실제로 맞힌 학습 숫자
  selected: false,
  marks: [],               // 집계한 실제 9의 좌표, 중복 없음
  prediction: null,        // null 또는 0..4
  proof: { step:0, lines:[], boxes:[], removed:[] }
},
timing: { guideMs:0, solveMs:0, phase:'guide' }
```

- learning이 없는 v0.1/v0.2 snapshot은 본 문제로 복원한다. 과거의 설명 펼침/정적 증명 상태는 새 학습을 강제하지 않는다. 기존 답·힌트·활성시간은 유지한다.
- 학습 저장정보가 손상되면 학습 부분만 처음부터 복원하고 본 문제 답은 보존한다. 본 문제의 필수 저장정보·문제/버전이 잘못되면 기존처럼 오류로 막는다.
- 전환 대기 상태는 맞힌 입력/모든 표시/올바른 예측으로 판단한다. 닫으면 타이머를 취소하고, 재개하면 해당 피드백부터450ms 뒤 한 번 이어진다.
- 학습/증명 화면에서는 본 문제 choose/reset/hint/submit을 받지 않는다. 학습 완료나 proof 조작에는 게임 종료 콜백이 없다.
- 실제 정답 후 닫기는 검증된 solved1회, 정답 전 닫기는 cancelled1회, 자료 오류 닫기는 failed1회다. 검증된 solved-feedback 저장도 실제 답을 재검사한 뒤 자동 반환한다.
- destroy는 학습·성공 타이머와 AbortController 이벤트를 모두 정리한다. 중복 호출이나 분리된 옛 DOM 조작도 새 결과를 만들지 않는다.
- 호스트는 열림 동안 자신의 이동·물리·피해를 정지하고, 복귀 시 눌린 키를 비우며, attempt/slot의 중복 적용을 막아야 한다. 이번 검사는 작은 데모 호스트의 키 입력 경계이며 실제 게임 엔진 통합 검사는 아니다.

### 시간 기록

새 구간에서는 **학습·증명 화면의 활성시간 = guideMs**, **본 문제 화면의 활성시간 = solveMs**로 명시적으로 나눈다. 둘의 합은 cumulativeActiveMs다. 숨김·창 비활성·닫힘·본 문제 성공 연출은 제외한다. 학습의450ms 반응은 학습 구간에 포함한다.

기존 v0.2 timing 기록은 그대로 계승하며 과거 기록을 새 분류로 재구성하지 않는다. timing이 없는 구버전의 활성시간은 본 문제 시간으로 계승한다. 화면에 머문 시간을 측정한 것이므로 실제 이해/읽기/생각의 구분은 사람 테스트로 확인해야 한다.

## 검수 결과와 증거

| 검사 | 결과 |
|---|---|
| 순수 규칙 | **18검사군 통과**. 유효 완성판1000개와 제안문제4개×125입력=500조합. 각 숫자의 모서리/고리 빈도와 입력 판정을 확인 |
| 세션·학습·증명 | **40개 통과, 실패0**. 학습 단일 후보·중복 피드백·선택/해제·진행·손상 복원·각 단계 저장·계산/차감·타이밍·결과 분리 포함. [실행 출력](evidence/v0.3/unit-console.txt) |
| 브라우저 | **21항목 통과**. 전 학습→본 문제, 선택형 증명 전체, 닫기/재개, 중복 입력, 전환 취소, 본 문제 회귀, destroy, 구버전 snapshot, 실제0정답, 손상 데이터, 반복5회, 화면 크기, 저감모션. [보고서](evidence/v0.3/browser-report.json) |
| 추가 브라우저 | **2항목 통과**. 잘못된JSON→재시도 자동 진입, 호스트 CSS 없이 모듈 렌더링·학습 전환. [보고서](evidence/v0.3/api-browser-report.json) |
| 모바일 초점 회귀 | **1항목 통과**. 390/320에서 아래쪽 증명판을 지운 뒤에도 같은 판에 초점을 유지. 마지막 초점 수정에 대한 별도 검사. [보고서](evidence/v0.3/focus-browser-report.json) |
| UI/시간 | PC **720×540px**. 960×600에서 학습·본 문제·증명의 보드 시작좌표가 동일하며 내부 스크롤 없음. 본 문제 반환 실측 **1209.3ms** |
| 오류/리소스 | 브라우저 콘솔/페이지 오류0, 실패한 요청0, 외부 요청0 |
| 원본 보존 | **30파일 동일**, 추가/누락/변경0. [SHA-256 대조 결과](evidence/originals-check.json) |

390×844에서는 첫 학습판과 숫자 입력이 함께 들어오며, 320×568에서는 세로 스크롤로 모든 조작을 수행했다. 조작형 증명의 두 판은 작은 화면에서 세로로 배치한다. 가로 넘침은 없었다.

실제 화면 증거:

- [첫 세로줄](evidence/v0.3/learning-column-960.png), [중복 숫자 반응](evidence/v0.3/learning-conflict.png), [가로줄](evidence/v0.3/learning-row.png), [3×3](evidence/v0.3/learning-box.png)
- [직접 세기](evidence/v0.3/learning-count-equal.png), [고리 예상 확인](evidence/v0.3/learning-prediction.png), [본 문제](evidence/v0.3/main-960.png), [본 문제 정답](evidence/v0.3/main-success.png)
- [줄 선택](evidence/v0.3/proof-lines.png), [큰 칸 선택](evidence/v0.3/proof-boxes.png), [한 겹씩 지우기](evidence/v0.3/proof-before-erasing.png), [남은 모서리·고리](evidence/v0.3/proof-remainders.png)
- [390 학습](evidence/v0.3/learning-390-top.png), [320 학습](evidence/v0.3/learning-320-top.png), [320 답 선택](evidence/v0.3/main-320-answers.png), [320 증명](evidence/v0.3/proof-320-complete.png)

이 화면들은 실제 실행 캡처이며 게임 안에서 학습을 대신하는 사진으로 사용하지 않는다. 검수 중 사라진 지우기 버튼의 키보드 포커스, 아래쪽 증명판 조작 후 위쪽 판으로 초점이 이동하는 경우, 화면 단계별 보드 위치 이동, 모바일 창 아래의 불필요한 여백을 수정했다.

재현은 game 폴더에서 `npm test`, `python -X utf8 .\verification\verify_originals.py`. 브라우저는 서버를 켠 뒤 Playwright MCP의 `browser_run_code_unsafe` filename에 `browser-v03.playwright.js`/`api-v03.playwright.js`/`focus-v03.playwright.js`의 절대 경로를 전달한다. 일반 node 실행용 스크립트가 아니다. 스크린샷 출력 경로는 첫 파일 상단에 있다. Git/CI가 없는 폴더이므로 로컬 검사 결과만 보고한다.

## 아직 하지 못한 검사와 다음 작업

- **실제 초보자 이해도 검사 미실행.** 처음 플레이한 뒤 세로·가로·3×3 규칙, 질문 영역, 모서리가 단서가 되는 이유를 자기 말로 설명하게 한다. 특히 ‘칸 위치가 대응한다’고 오해하지 않는지 확인한다.
- 학습·증명 시간과 본 문제 풀이 시간을 따로 기록한다. 관찰자는 중복 반응을 이해했는지, 조작을 망설인 곳, 건너뛰기/힌트 사용, 세기 표시 취소, 오답 횟수도 적는다. 약60초 목표는 여전히 실측 전 가정이다.
- **실제 OS 탭 전환 미검증.** 자동화에서 hidden/visibilitychange 모사와 활성시간 제외는 통과했다. 실제 Chrome/Edge에서 다른 탭10초 전환을 수동 확인한다.
- 실제 휴대폰 터치, Firefox/Safari, 실제 스크린리더, 장시간 플레이 검사는 미실행이다. 영구 저장·실제 엔진 일시정지·맵/장치/보스 연결도 범위에 포함하지 않았다.
- 다음은 초보자 플레이 피드백으로 학습 속도·강조를 조정하는 일이다. 이후 별도 범위에서 **파트별 테스트 메뉴 → 장치 하나와 퍼즐 하나 연결 → 나머지 통합** 순으로 진행한다.

`1차수집`과 `xetopia_sudoku_starter`는 수정·삭제·이동하지 않았다.

## 후속 단계 기록 · 2026-11-09

사용자가 현재 버전으로 다음 작업을 진행하자고 요청했다. 스도쿠 v0.3은 다음 단계의 기준으로 유지하며, 이를 전체 기획의 최종 확정이나 초보자 이해도 검사 통과로 기록하지 않는다. 후속 개발용 메뉴(`/dev/`)를 구현해 스도쿠와 승한의 기존 보스 제출본을 각각 열 수 있게 했다. 이 문서 위의 v0.3 검수는 당시 기록이다. 새 메뉴의 범위·검사·다음 단계는 [DEV_TEST_MENU_HANDOFF.md](DEV_TEST_MENU_HANDOFF.md)를 따른다.
