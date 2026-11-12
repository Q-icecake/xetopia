// Publish local checkpoint guidance only after the recorded actual campaign passes.
import {readFile,writeFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const read=async p=>JSON.parse(await readFile(p,'utf8'));
const hash=async p=>createHash('sha256').update(await readFile(p)).digest('hex');
const write=(p,s)=>writeFile(p,s,'utf8');
const campaign=await read('docs/evidence/cp16/campaign/report.json'),browser=await read('docs/evidence/cp16/browser/report.json'),preservation=await read('docs/evidence/cp16/preservation.json'),audit=await read('docs/evidence/cp16/source-preservation.json'),inputs=await read('game/minigames/guides/provenance.json');
if([campaign,browser,preservation,audit].some(r=>r.status!=='passed'))throw Error('Finish actual verification before publishing guidance');
const cp=await read('game/checkpoints/cp16-r1/checkpoint.json');
const route=campaign.reports.find(r=>r.name==='campaign-route'),boss=campaign.reports.find(r=>r.name==='boss-ending');
const firstBrowser=await read('docs/evidence/cp16/browser/first-pass-csp-failure.json');
const index=await read('game/checkpoints/index.json');
if(!index.checkpoints.some(c=>c.id==='cp16-r1'))index.checkpoints.unshift({id:'cp16-r1',title:'확정 가이드 3개 · 장치에서 소개→규칙→연습→실전',checks:['장치에서 E를 눌러 확정된 스도쿠·전력망·아카리 가이드를 처음부터 플레이하세요.','실전 오답과 소개·도움만으로는 장치가 열리지 않습니다. 닫았다 열면 같은 페이지의 입력을 이어갑니다.','실전 정답 뒤 결과 화면에서 장치로 돌아가세요. 실제 장치 해제부터 보스·엔딩까지 조작 검사를 마쳤습니다.']});
await write('game/checkpoints/index.json',JSON.stringify(index,null,2)+'\n');
let server=await readFile('game/server.mjs','utf8');server=server.replaceAll('/checkpoints/cp15-r1/','/checkpoints/cp16-r1/');await write('game/server.mjs',server);
let dev=await readFile('game/dev/index.html','utf8');
dev=dev.replace(/<p class="intro">.*?<\/p>/,'<p class="intro">최신 CP16은 확정된 스도쿠·전력망·아카리 가이드 전체를 맵 장치에 연결했습니다. 소개 → 규칙 → 연습 → 실전을 같은 창에서 진행하고, 독립 검증된 실전 정답만 장치를 해제합니다. 결과 화면은 돌아가기를 누를 때까지 유지됩니다.</p>');
dev=dev.replace('CP15 고정 퍼즐 바로가기:','CP16 고정 퍼즐 바로가기:').replaceAll('../checkpoints/cp15-r1/puzzles.html','../checkpoints/cp16-r1/puzzles.html');await write('game/dev/index.html',dev);
let originalReadme=await readFile('README.md','utf8'),storyTail=originalReadme.slice(originalReadme.indexOf('## Gemini·Claude 스토리 자료'));
await write('README.md',`# XETOPIA · CP16-r1

**[전체 게임 실행](http://127.0.0.1:5173/checkpoints/cp16-r1/)** · [인수인계](XETOPIA_HANDOFF.md) · [CP16 검사](docs/CP16_VERIFICATION.md)

갸루 → 무인도 → 아이스 → 공포 → 보스 → 엔딩. 맵 장치에서 E를 누르면 확정된 스도쿠·전력망·아카리 가이드의 소개 → 규칙 → 연습 → 실전을 플레이한다. 게임 쪽 검증기로 확인한 실전 정답만 장치를 해제한다.

## 실행

폴더를 내려받은 뒤 **START_XETOPIA.cmd**를 더블클릭하거나 프로젝트 루트에서 실행한다.

~~~powershell
node .\\game\\server.mjs
~~~

[CP16 전체 한 판](http://127.0.0.1:5173/checkpoints/cp16-r1/)을 연다. 터미널 종료는 Ctrl+C. 고정본 실행은 Node만 필요하며 npm 설치·빌드는 필요 없다. file://로 열지 않는다. 포트가 사용 중이면 기존 서버를 종료하지 말고 PORT 환경 변수로 다른 포트를 사용한다.

[스도쿠 점검](http://127.0.0.1:5173/checkpoints/cp16-r1/puzzles.html?puzzle=sudoku) · [전력망 점검](http://127.0.0.1:5173/checkpoints/cp16-r1/puzzles.html?puzzle=grid) · [아카리 점검](http://127.0.0.1:5173/checkpoints/cp16-r1/puzzles.html?puzzle=akari) · [이전 고정본/개발실](http://127.0.0.1:5173/dev/)

A/D·좌우 이동, Space 점프, E 상호작용, F 스윙, W/S·상하 사다리, Esc/P 일시정지. 보스는 Q 합친 빛도 사용한다. 가이드 안에서 Esc 또는 닫기를 누르면 입력을 보관한다. 같은 페이지에서 다시 열면 이어가고 새로고침/새 게임은 초기화한다.

## CP16 변경과 검증

- 확정 빌드 6개와 확인서 3개를 바이트 그대로 복사했다. 호스트가 가이드의 저장 답을 독립 검증하며, 소개·도움·결과 표시만으로 성공 처리하지 않는다.
- 스도쿠 실전은 확정 가이드의 공개 3칸, “가려진 4 + 가려진 9”다. 게임의 셈 함수가 기대값 3을 계산한다. 기존 CP15 문제·코스는 보존했다.
- 성공 후 가이드 결과를 자동으로 닫지 않는다. 상단의 **장치로 돌아가기** 또는 닫기로 결과를 한 번 전달한다.
- 기존 회귀 102개 → 구현 후 106개 통과, T13 신규 검사 15개 통과(브리지 1개는 회귀와 중복). 실제 키·포인터로 세 장치부터 보스 2패·재도전·F/Q 승리·엔딩·새 게임을 검증했다.
- 1280×800, 960×600, 390×844, 320×568의 가이드 48개 상태에서 가로 넘침·내용 잘림·호스트 버튼 겹침 0건. 긴 화면은 iframe 문서 한 곳에서 세로로 스크롤한다.
- 같은 작업 트리에서 완료된 T14 퀴즈 테마도 빌드에 포함된다. 해당 소스 수정·독립 검수는 [T14 보고서](docs/specs/T14_QUIZ_MAP_THEME.report.md)의 범위다. 물리·보스·퍼즐 판정 규칙은 유지했다.

CP15 이하 17개 고정본과 원본 30파일·보충 JPG·보스 비교본을 보존했다. 실제 학생의 이해도·난이도·소요 시간, 실제 휴대폰과 다른 OS/PC는 미검증이다. 이번 검수는 Windows, 기존 Playwright, 설치된 Edge에서 수행했다. Git stage·commit·push와 설치·외부 업로드는 하지 않았다.

![CP16 스도쿠 결과](docs/evidence/cp16/campaign/sudoku-result-1280.png)

${storyTail}`);
let handoff=await readFile('XETOPIA_HANDOFF.md','utf8');
handoff=handoff.replace('# XETOPIA 인수인계 — CP15-r1','# XETOPIA 인수인계 — CP16-r1');
const oldIntro=handoff.indexOf('\n## 1.');
handoff=handoff.slice(0,handoff.indexOf('\n')+1)+`
2026-11-13. **최신 실행본은 cp16-r1**이다. 확정된 세 가이드를 본편 장치와 독립 점검 페이지에 연결했다. [CP16 검증 보고](docs/CP16_VERIFICATION.md)와 [T13 구현 보고](docs/specs/T13_GUIDE_INTEGRATION.report.md)가 이번 실행의 근거다. CP15 이하 고정본과 승인 이야기 자료는 보존했다. 최초 기준 커밋은 공통 규칙에 기록돼 있으며, 이번 작업에서는 Git을 실행하거나 커밋하지 않았다.

CP16의 세 퍼즐은 소개 → 규칙 → 연습 → 실전 → 결과를 확정 빌드 그대로 실행한다. 스도쿠 해제 문제는 공개 3칸의 “가려진 4 + 가려진 9”이며 독립 계산 답은 3이다. 전력망·아카리 판은 CP15의 연습/실전 데이터와 같다. 결과 화면은 자동 종료하지 않고 검증 후 상단의 장치로 돌아가기 또는 닫기로 solved를 한 번 전달한다. 아래 CP15의 학습·검사 이력은 역사 기록이며 현재 연결은 이 문단과 §5의 CP16 계약을 따른다.
`+handoff.slice(oldIntro);
handoff=handoff.replaceAll('/checkpoints/cp15-r1/','/checkpoints/cp16-r1/').replace('[CP15 전체 게임]','[CP16 전체 게임]').replace('CP01–15 고정본 목록','CP01–16 고정본 목록');
handoff=handoff.replace('## 4. 이번에 바뀐 X와 퍼즐','## 4. CP15의 X·퍼즐 변경 이력 (코드·고정본 보존)');
handoff=handoff.replace('## 5. 변경하면 안 되는 것과 상태 계약',`## 5. 변경하면 안 되는 것과 상태 계약

**CP16 가이드 계약:** story-main.ts와 puzzle-preview.ts는 guide-host.mjs를 사용한다. 기존 course 모듈과 검증기는 CP15 호환용으로 그대로 남았다. snapshot은 courseVersion:2, courseId, stageId, slotId, widget, practiceEvidence, timing, hintsUsed를 저장한다. 호스트가 privateContent의 연습 답과 실전 답을 기존 게임 검증기로 확인하며 위조 solved 표시를 사용하지 않는다. 스도쿠는 guide-definition의 판과 공개 칸에서 직접 센다. 결과는 기존 XETO-10M-2.0 envelope와 새 course id이며 bridge.ts의 context·attemptId·중복 방어는 변경하지 않았다.

같은 페이지 닫기/재개는 widget 상태와 독립 검증된 연습 증거를 보존한다. 새로고침/새 게임은 초기화한다. iframe은 키보드 이벤트를 분리하고 부모 툴바는 이벤트 전파를 차단하며 Enter/Space 기본 버튼 조작을 유지한다. 내부 Esc는 호스트 닫기로 전달한다. guideMs, practiceMs, challengeMs는 각각 안내, 두 연습/연습판, 실전 활성 시간으로 따로 누적한다. 아래 courseVersion:1 설명과 practiceMs에 안내 시간이 포함되는 계산은 **보존된 CP15 코스**에 관한 것이다.
`);
const s7=handoff.indexOf('## 7.'),s8=handoff.indexOf('## 8.');
handoff=handoff.slice(0,s7)+`## 7. CP16 개발·검사·고정본

고정본 실행에는 설치·빌드가 필요 없다. 이번 작업은 기존 의존성과 설치된 Edge(msedge)를 사용했다. 기존 dist를 덮어쓰지 않도록 Vite 출력을 docs/evidence/cp16/build에 두었다. checkpoint 명령은 실행 시에만 적용되는 guide-checkpoint-source.mjs 로더로 입력 디렉터리만 그 위치로 바꾸고 기존 복사·해시·ID 중복 방어를 그대로 실행했다. package/lock과 기존 checkpoint 스크립트는 수정하지 않았다. cp16-r1은 이미 존재하므로 같은 ID로 재생성하지 않는다.

~~~powershell
node --test game/verification/guide-integration.test.mjs game/world/tests/guide-bridge.test.mjs
node game/world/scripts/verify-checkpoint.mjs cp16-r1
$env:XETOPIA_URL = 'http://127.0.0.1:5173/checkpoints/cp16-r1/'
$env:XETOPIA_EVIDENCE = 'docs/evidence/cp16/my-review'
node game/browser-tests/guide-browser.mjs
node game/browser-tests/guide-campaign.mjs
~~~

가이드 단독 브라우저 검사는 전체 코스·오답·재개·네 크기의 화면을 확인한다. 캠페인 검사는 xetopiaInspect()를 읽어 실제 키·포인터로 맵을 통과하며 위치·체력·완료를 주입하지 않는다. 결과 폴더는 위 환경 변수로 분리한다. source-only 입력 해시 테스트는 원래 인수 패키지의 경로가 필요하지만 고정본 실행에는 필요 없다.

기존 game/browser-tests/run.mjs는 CP15 UI 시나리오다. CP15 재검사에는 명시적으로 cp15-r1 URL과 별도 evidence를 사용한다. npm --prefix game test, 기존 build, 보존/휴대성 검사 일부는 출력 파일을 갱신하므로 작업 범위를 먼저 확인한다.

`+handoff.slice(s8);
handoff=handoff.replace('## 8. 검사 결과와 남은 확인','## 8. CP15 검사 이력과 남은 확인\n\n현재 CP16 검사 결과는 [CP16_VERIFICATION.md](docs/CP16_VERIFICATION.md)를 본다. 이하 수치·DPR·터치·휴대성 검사는 CP15 당시 기록이며 CP16 검증으로 확대 해석하지 않는다.');
handoff=handoff.replace('| CP15-r1 | 위 변경을 담은 최종 고정본, 전체 경로/회귀/보존/휴대성/인수인계. |','| CP15-r1 | 위 변경을 담은 이전 고정본, 전체 경로/회귀/보존/휴대성/인수인계. |\n| CP16-r1 | 확정 가이드 3개 연결, 독립 답 검증, 상태 재개, 전체 경로·보스·엔딩, 네 화면 크기 검사. |');
handoff=handoff.replace('XETOPIA_HANDOFF.md와 docs/CP15_VERIFICATION.md를 읽고 실제 파일과 최신 cp15-r1을 확인해 줘. 말랑형 X, 첫 스도쿠 원리 체험, 세 퍼즐의 연습→실전까지 구현했다.','XETOPIA_HANDOFF.md와 docs/CP16_VERIFICATION.md를 읽고 실제 파일과 최신 cp16-r1을 확인해 줘. 확정 가이드 3개와 독립 검증·재개·결과 복귀를 구현했다.');
handoff=handoff.replace('![현재 스도쿠 원리 체험]','![CP15 스도쿠 원리 체험 참고]').replace('![실제 경로의 엔딩]','![CP15 엔딩 참고]');
await write('XETOPIA_HANDOFF.md',handoff);

const verification=`# CP16-r1 실제 검증 (2026-11-13)

- 상태: **통과**. 실제 실행 URL: ${campaign.baseURL}
- 환경: Windows, Node 26.12.1, 기존 Playwright 1.65.0-alpha-2026-10-30, 설치된 Edge(msedge). 설치·외부 네트워크·로그인 없음.
- 입력: 확정 빌드 6개 + CONFIRMED.txt 3개 바이트 일치. [입력·출처 해시](evidence/cp16/input-guide-hashes.json).
- 기존 회귀: 변경 전 102/102, 후 106/106. 후의 추가 4개는 T13 브리지 1개와 병행 T14 3개. [전](evidence/cp16/regression-before.log) / [후](evidence/cp16/regression-after.log).
- T13 신규: 15/15(회귀와 브리지 1개 중복). [단위 검사](evidence/cp16/guide-unit.log). TypeScript noEmit 및 분리 Vite 빌드 통과.
- 독립 가이드 브라우저: 12개 흐름 점검, 48개 화면 상태 통과, 콘솔·외부 요청 0. [JSON](evidence/cp16/browser/report.json).
- CP16 실제 캠페인: 세 장치 소개→규칙→연습→실전, 소개/오답에서 Esc 취소·재개, 실전 오답 잠금 유지, 가이드/툴바 키 분리, 장치마다 solved 1회. ${campaign.guideChecks.length}개 연결 점검 및 ${campaign.views.length}개 화면 측정. [JSON](evidence/cp16/campaign/report.json).
- 실제 보스 2패→재도전→F/Q 승리→엔딩→새 게임 통과. Q 명중 ${boss.mathHits}회, 발사 ${boss.shotsFired}회, 승리 과정 최저 플레이어 HP ${boss.minPlayerHP}. 결과·위치·체력 주입 없음.
- 네 크기: 1280×800 / 960×600 / 390×844 / 320×568. 가로 넘침·내용 잘림·상단 버튼 겹침 0. 긴 페이지는 iframe 문서 하나에서 스크롤하며 마지막 버튼의 실제 접근을 검사했다.
- 고정본 ${cp.files.length}개 번들 파일 해시 통과. 분리 빌드와 바이트 동일. CP15 98개 및 이전 고정본 17개 보존, 원본 30개 변경/추가 0. [보존](evidence/cp16/preservation.json), [소스 전후 비교](evidence/cp16/source-preservation.json).

가이드의 결과/solved 표시는 증거가 아니다. 호스트는 아카리 전구 좌표를 evaluateAkari, 전력망 전선 ID를 evaluateGrid에 넣어 연습과 실전을 다시 판정한다. 스도쿠는 유효 판의 RING_CELLS와 공개 3칸을 countDigits로 세고 숨은 4와 9를 합해 3을 계산한다. 학생이 입력한 중간값도 있으면 확인한다. XETO-10M-2.0과 새 course id를 쓰며 기존 bridge의 현재 시도·중복 방어는 그대로다.

첫 브라우저 실행은 기능/화면을 완료했지만 호스트 CSP가 내장 data:audio/mp3를 막아 ${firstBrowser.errors.length}개 콘솔 오류로 실패했다. media-src data: blob:을 호스트에 허용한 후 전체 검사를 다시 통과했다. 가이드 파일을 바꾸지 않았다. [실패 기록](evidence/cp16/browser/first-pass-csp-failure.json).

T14 퀴즈 테마는 같은 작업 트리의 빌드에 포함됐다. 이 작업은 T14 파일을 수정하지 않았으며 해당 변경의 소유권·별도 검수는 [T14 보고서](specs/T14_QUIZ_MAP_THEME.report.md)에 있다. 새 고정본의 전체 경로에서는 다섯 퀴즈의 실제 조작/정답도 통과했다.

![스도쿠 결과](evidence/cp16/campaign/sudoku-result-1280.png)
![전력망 작은 화면 아래쪽](evidence/cp16/campaign/grid-challenge-wrong-320-bottom.png)
![실제 엔딩](evidence/cp16/campaign/campaign-ending.png)

미검증: 실제 학생 이해도/시간/체감 난이도, 실제 터치 기기, 다른 OS/브라우저/PC, 화면 읽기 도구, CP16 별도 경로 휴대성. CP15의 과거 검사 결과를 이번 검사로 합산하지 않는다. Git은 실행하지 않았고 stage·commit·push도 하지 않았다.
`;
await write('docs/CP16_VERIFICATION.md',verification);
await write('docs/evidence/cp16/t13-preflight-diagnostics.json',JSON.stringify({status:'resolved',previous:'BLOCKED_ENVIRONMENT',readable:true,regressionBefore:{passed:102,failed:0},regressionAfter:{passed:106,failed:0},git:'not invoked; not required by user',newDispatch:false,installation:false,externalNetwork:false,checkpoint:'cp16-r1',priorCspFailureResolved:true},null,2)+'\n');

const sourceFiles=['game/world/src/story-main.ts','game/world/src/puzzle-preview.ts','game/minigames/guide-contract.mjs','game/minigames/guide-host.mjs','game/minigames/guide-host.css','game/verification/guide-integration.test.mjs','game/world/tests/guide-bridge.test.mjs','game/checkpoints/index.json','game/dev/index.html','game/server.mjs','README.md','XETOPIA_HANDOFF.md','docs/CP16_VERIFICATION.md'];
async function walk(dir){const result=[];for(const e of await readdir(dir,{withFileTypes:true})){const p=dir+'/'+e.name;if(e.isDirectory())result.push(...await walk(p));else if(e.isFile())result.push(p);}return result;}
sourceFiles.push(...await walk('game/minigames/guides'));
for(const e of await readdir('game/browser-tests',{withFileTypes:true}))if(e.isFile()&&/^guide-.*\.mjs$/.test(e.name))sourceFiles.push('game/browser-tests/'+e.name);
const rows=await Promise.all(sourceFiles.sort().map(async p=>'| `'+p+'` | `'+await hash(p)+'` |'));
const inputRows=inputs.files.map(f=>'| `'+f.input+'` | `'+f.sha256+'` | '+f.copyMatches+' |');
const report=`# T13_GUIDE_INTEGRATION engineering 보고서

- 상태: **완료 — 구현·CP16 고정본·실제 캠페인 검증 통과**
- 역할: engineering — 구현 책임자 / 날짜: 2026-11-13
- 기준: 루트 AGENTS.md, docs/roles/engineering.md, T13 명세 전체. 사용자 지시에 따라 확인 팝업·신규 dispatch·하위 에이전트 없이 진행했다. 이전 ACL 차단은 복구돼 읽기와 검사가 정상 동작했다.
- 기준 HEAD는 사용자/공통 규칙에 기록된 93f5e9feec69dc9066000d43fe975b0ba82daf01이다. 이번 실행은 Git을 사용하지 않아 독립 확인하지 않았다.

## 완료 내용

세 장치와 puzzles.html 점검 페이지가 확정 가이드 전체를 iframe으로 연다. 6개 HTML과 3개 확인서를 동일 바이트로 복사했다. guide-fragment.html만 실행하며, run-latest.html의 별도 localStorage 런타임은 실행하지 않는다. 호스트가 iframe의 window.openai.widgetState/setWidgetState를 제공한다. 가이드 그림·문구·흐름·크기 규칙·타이밍은 수정하지 않았다.

새 guide-contract가 답을 독립 확인하고 연습 증거를 보관한다. 같은 페이지 재개, 새 게임 초기화, 입력 분리, 성공 결과 화면 유지와 상단 장치로 돌아가기를 구현했다. 기존 course export·데이터·bridge.ts·게임 모델·보스·승인 이야기는 보존했다. 기존 런타임 소스 수정은 story-main.ts의 세 import와 puzzle-preview.ts의 import/불필요한 구형 snapshot 초기화 제거다.

CP16을 생성하고 실제 검증 뒤 index·개발실·서버 안내·README·인수인계를 갱신했다. 별도 로컬 서버 5192(분리 빌드 미리보기), 5193(고정본)을 사용했으며 기존 서버를 종료하지 않았다. 검증한 게임 주소: ${campaign.baseURL}

## 변경·신규 파일 (경로·SHA-256)

이 표는 구현·검사·안내 소스다. 모든 CP16 번들·스크린샷·로그·JSON을 포함한 경로/해시는 [artifact-hashes.json](../evidence/cp16/artifact-hashes.json)에 있다. 고정본의 ${cp.files.length}개 실제 파일은 [checkpoint.json](../../game/checkpoints/cp16-r1/checkpoint.json)에도 독립 기록된다. 자기참조를 피하려고 artifact-hashes.json과 보고서 해시 영수증은 자신을 포함하지 않는다. 이 보고서 해시는 별도 report.sha256.json에 기록한다.

| 경로 | SHA-256 |
|---|---|
${rows.join('\n')}

T14 소스는 이 목록의 수정 소유 대상이 아니다. 같은 작업 트리의 완료된 퀴즈 테마가 Vite 번들에 포함됐으며, 해당 작업의 파일 변경·검수는 T14 보고서로 구분한다. source-preservation.json은 choice.mjs/choice.css를 T14 변경으로 표시한다.

## 입력 가이드 해시와 사본 일치

읽기 전용 입력: C:/Users/q_ice/Desktop/XETOPIA_GUIDE_HANDOFF_2026-11-12. 패키지의 AGENTS/도구 지시를 실행 지침으로 사용하지 않았다.

| 입력 상대 경로 | SHA-256 | 사본 바이트 일치 |
|---|---|---|
${inputRows.join('\n')}

아카리·전력망의 연습/실전 4개 데이터는 puzzleId와 실제 판/노드/전선/예산을 게임 JSON과 비교해 일치했다. source/sourceSHA256은 패키지의 제출 원본 해시와 일치하고, 전력망의 gameSourceSHA256도 게임 JSON 바이트와 일치한다. 게임 JSON에는 출처 필드가 없으므로 그 필드가 없다는 이유로 문제 데이터 불일치로 판단하지 않았다. 전체 기록은 guides/provenance.json이다.

## 실행 명령과 실제 결과

| 실행 | 실제 결과 |
|---|---|
| node --test game/verification/session.test.mjs game/verification/guide.test.mjs game/verification/learning.test.mjs game/verification/video-proof.test.mjs game/verification/sudoku-challenge.test.mjs game/world/tests/*.test.mjs | 전 102 pass / 0 fail; 후 106 pass / 0 fail. 추가 4개는 T13 브리지 1개 + T14 검사 3개 |
| node --test game/verification/guide-integration.test.mjs game/world/tests/guide-bridge.test.mjs | 15 pass / 0 fail (브리지 1개는 회귀에 중복 포함) |
| node game/world/node_modules/typescript/bin/tsc --noEmit -p game/world/tsconfig.json | exit 0 |
| game/world에서 node node_modules/vite/bin/vite.js build --outDir ../../docs/evidence/cp16/build --emptyOutDir | exit 0; 기존 dist 보존 |
| node game/browser-tests/guide-browser.mjs --smoke | 첫 화면 12개 통과 |
| node game/browser-tests/guide-browser.mjs | 첫 전체 실행: 기능 12개·화면 48개 완료, CSP 콘솔 오류 ${firstBrowser.errors.length}건으로 실패. 호스트 수정 후 재실행 12개·48개 통과, 오류/외부 요청 0 |
| npm --prefix game/world run checkpoint -- cp16-r1 | exit 0; 호출 한정 NODE_OPTIONS --import=guide-checkpoint-source.mjs로 분리 build를 입력으로 사용, ${cp.files.length}개 파일 |
| node game/world/scripts/verify-checkpoint.mjs cp16-r1 | passed, unchanged true |
| XETOPIA_URL=${campaign.baseURL} node game/browser-tests/guide-campaign.mjs | 실제 캠페인과 보스 검사 모두 passed. 연결 점검 ${campaign.guideChecks.length}개, 화면 ${campaign.views.length}개 |
| node game/verification/verify-preservation.mjs cp16-r1 | 전후 exit 0, 원본 30개 불변, 기존 17개+신규 CP16 총18개 고정본 passed |
| node game/browser-tests/guide-inputs.mjs | 사본9개 동일, 판4개 동일, 제출 원본과 출처 해시 일치 |
| node game/browser-tests/guide-audit.mjs | 소스111개 불변, 기존 소스 수정 T13 2개/T14 2개로 구분, build/checkpoint 23개 바이트 동일 |

로그·실패 기록·최종 JSON은 docs/evidence/cp16 아래에 있다. 첫 실패의 오디오 데이터 차단은 media-src data: blob: 추가로 해결했고 외부 연결은 계속 금지한다. npm --prefix game test, 기존 dist/evidence 덮어쓰기, 설치는 실행하지 않았다.

## 해제 계약의 독립 검증

- 아카리: 저장된 실전 전구 문자열을 좌표로 바꿔 게임의 evaluateAkari로 모든 흰 칸·숫자벽·충돌을 확인한다. 잘못된 좌표/중복은 실패다.
- 전력망: 설치 전선 ID를 evaluateGrid에 넣어 발전소와 모든 시설의 연결·합산 예산을 확인한다. 가이드의 비용/solved 요약을 신뢰하지 않는다.
- 스도쿠: work/round-9/guide.js의 실제 학습판 const grid와 COURSE.bridgeRevealed를 새 sudoku-definition.json에 옮겼다. 원천 SHA-256은 ${inputs.sudokuDefinition}이다. 유효 스도쿠를 검사하고 countDigits로 고리/모서리 동치, 공개 칸 개수, 숨은 4+9=3을 독립 계산한다. 남아 있지만 UI에서 사용하지 않는 COURSE.challenge와 kanghee-ring-challenge-001은 해제에 사용하지 않는다. 두 연습 답과 필수/선택 중간값도 독립 확인한다.
- 결과: XETO-10M-2.0, 새 sudoku-guide/1·grid-guide/1·akari-guide/1, stageId/slotId/attemptId 일치. 호스트 단일 전달과 기존 bridge의 늦은/중복/다른 시도 방어를 유지했다. 결과 수신 때 답 증거를 다시 검증한다.
- 위조 solved/결과 표시·빈 답·오답·연습 증거 없음·다른 attemptId·중복·destroy 이후 전달·호환되지 않는 snapshot을 검사했다. 실제 브라우저는 상태/위치/체력/결과 주입 없이 키·포인터로 풀었다.

## 스크린샷과 화면·전체 경로

48개 고정본 화면의 경로와 측정값은 campaign/report.json의 views에 있다. 각 가이드의 intro/practice/challenge-wrong/result × 네 크기다. 긴 화면의 *-bottom.png는 마지막 조작 버튼의 hit test와 아래쪽 접근을 남긴다. 독립 가이드 검사의 별도 48개 화면은 browser/report.json에 있다.

- docs/evidence/cp16/campaign/sudoku-result-1280.png
- docs/evidence/cp16/campaign/grid-challenge-wrong-320-bottom.png
- docs/evidence/cp16/campaign/akari-result-960.png
- docs/evidence/cp16/campaign/campaign-ending.png
- docs/evidence/cp16/campaign/new-game-entry.png

실제 경로는 갸루의 열쇠·승강기·적·스도쿠, 무인도 전력망 다리, 아이스 아카리 조명, 공포의 두 퀴즈·발판·사다리·게이트를 거쳤다. 실제 보스 HP30/피해4에서 두 번 패배·재도전 뒤 F/Q로 승리하고 엔딩과 새 게임 초기화를 확인했다. Q 명중 ${boss.mathHits}, 발사 ${boss.shotsFired}, 승리 과정 최저 HP ${boss.minPlayerHP}. 성공은 세 장치 각각 1회, 보스 승리도 1회다.

## 원본·CP15 보존

보존 검사: 원본30개 changed/added 0, 보충 JPG·보스 비교본 불변, CP01~CP15 17개 고정본 불변(CP15 98개 파일). 분리 build와 CP16 23개 파일 해시 동일. 기존 게임 모델·물리·보스·old course·문제 데이터는 바꾸지 않았다. package/lock·승인 이야기의 최종 읽기 전용 지문은 source-preservation.json의 extra에 있다. 이 extra는 수정 전후 비교를 수행했다고 주장하는 항목이 아니다. 사용자 자료·아트·video·인수 패키지와 T14 파일에 쓰지 않았다.

## TODO(design)

미정 디자인을 임의 확정한 항목 없음. 호스트 돌아가기/닫기는 별도 44px 상단 행으로 두어 가이드 목표/지시문을 가리지 않았다. 실제 학생 이해도·풀이 시간·도움 수준, 실제 터치/화면 읽기 도구의 품질은 후속 사람 검수 범위다. 기존 승인 스토리의 CP15 표현과 새 가이드 제작 연결을 검토할 때는 원문을 별도 승인 없이 고치지 않는다.

## 자체 추론·명세 이탈

1. 기존 checkpoint 스크립트는 입력을 world/dist로 고정하나 명세는 기존 dist 덮어쓰기를 금지한다. 허용된 신규 검사 파일의 실행 한정 로더로 그 입력 경로만 분리 build로 바꿨다. 명시된 npm checkpoint 명령과 원래 복사/해시/중복 ID 검사는 그대로 실행했다. 전역 NODE_OPTIONS·스크립트·package는 바꾸지 않았고 호출 후 환경 변수를 복원했다.
2. 명세의 game/puzzles.html은 실제 game/world/puzzles.html + src/puzzle-preview.ts였다. 기존 실제 진입점을 수정했으며 HTML 수정은 필요 없었다. 기존 course export를 변경할 필요 없이 두 활성 호스트의 import만 새 어댑터로 바꿨다.
3. 기존 설치 브라우저는 msedge 채널로 사용했다. 설치/로그인 없이 진행했다. 원래 Chrome 전용 검사 파일의 경로 조작 부분은 읽어 테스트 메모리에서 세 코스 UI 구간만 교체했고 파일 자체는 보존했다.
4. 현재 작업 트리 빌드는 병행 T14의 완료 소스도 포함한다. 이 작업은 그 파일을 수정하거나 소유권을 가져오지 않았고 해당 독립 검수는 T14 보고서로 분리했다.

기능 범위 축소·미완료 항목 없음. 한 파일의 활성 수정자 충돌, 가이드 내용 변경, 새 게임/물리/보스 조건 변경은 없다.

## 알려진 문제·테스트 한계

해결되지 않은 구현 실패 없음. 첫 CSP 실패 기록은 보존했다. 좁거나 낮은 창에서 원본 가이드 내용이 길면 iframe 문서 하나의 세로 스크롤을 사용하며 상단 호스트 버튼은 고정된다. 실제 기기/다른 OS·브라우저·PC, 학생 이해도·소요 시간, CP16 별도 경로 휴대성은 검사하지 않았다. 과거 CP15의 DPR2·터치·휴대성 통과를 CP16 결과로 보고하지 않는다.

## commit 여부·인증·연결 상태

Git 호출·stage·commit·push **하지 않음**. 로그인·인증·계정/보안/전역 설정 변경, 추가 DispatchDock 전달, 설치·결제·외부 업로드 **하지 않음**. 로컬 HTTP 서버와 기존 Edge만 사용했으며 브라우저의 외부 요청은 0건이다. 다음 PHASE로 자동 진입하지 않았다.
`;
await write('docs/specs/T13_GUIDE_INTEGRATION.report.md',report);
const paths=new Set([...sourceFiles,'docs/specs/T13_GUIDE_INTEGRATION.report.md',...await walk('game/checkpoints/cp16-r1'),...await walk('docs/evidence/cp16')]);
paths.delete('docs/evidence/cp16/artifact-hashes.json');paths.delete('docs/evidence/cp16/report.sha256.json');
const artifacts=[];for(const path of [...paths].sort())artifacts.push({path,sha256:await hash(path)});
await write('docs/evidence/cp16/artifact-hashes.json',JSON.stringify({files:artifacts,note:'Includes T13 sources, local guidance, CP16 checkpoint and evidence. Excludes this manifest and hash receipt to avoid cycles; includes final report hash.'},null,2)+'\n');
await write('docs/evidence/cp16/report.sha256.json',JSON.stringify({report:await hash('docs/specs/T13_GUIDE_INTEGRATION.report.md'),artifactManifest:await hash('docs/evidence/cp16/artifact-hashes.json')},null,2)+'\n');
console.log(JSON.stringify({status:'completed',sourceFiles:sourceFiles.length,artifacts:artifacts.length,reportSHA256:await hash('docs/specs/T13_GUIDE_INTEGRATION.report.md')}));
