import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {resolve,relative} from 'node:path';
import {rolldown} from '../../game/world/node_modules/rolldown/dist/index.mjs';

const root=resolve(import.meta.dirname,'../..');
const input=resolve(root,'game/checkpoints/cp15-r1');
const out=resolve(root,'deliverables/minigame-review-20261111');
await mkdir(out,{recursive:true});
const entry=resolve(input,'assets/puzzles-_Z8-XR-j.js');
const sources=['puzzles.html','assets/puzzles-_Z8-XR-j.js','assets/sudoku-course-CfReFjdT.js','assets/sudoku-course-bPkNxE-t.css','assets/puzzles-BBvT3yvK.css'];
const hashes={};
for(const p of sources) hashes[p]=createHash('sha256').update(await readFile(resolve(input,p))).digest('hex');
await mkdir(resolve(root,'docs/specs'),{recursive:true});
await writeFile(resolve(root,'docs/specs/MINIGAME_REVIEW_PACKAGE_20261111.json'),JSON.stringify({role:'engineering',goal:'CP15 미니게임 안내/연습/새 실전의 무설치 단일 HTML 배포',input:'game/checkpoints/cp15-r1',hashes,allowed:['tools/review-pack/*','deliverables/minigame-review-20261111/*','deliverables/XETOPIA_minigames_20261111.zip','docs/specs/MINIGAME_REVIEW_PACKAGE_20261111.json'],forbidden:['game 및 원본 수정','새 체크포인트','외부 업로드','커밋','설치'],tests:['file:// Edge 오프라인 코스 완주','담당별 첫 화면','소스 SHA256 보존'],outputs:['미니게임별 단일 HTML 3개','실행 안내','피드백 양식','ZIP','검증 기록'],done:'세 코스 실제 입력 완주 및 원본 해시 일치',unfinishedRuns:'기존 progress.log 모두 exit=0 종료 확인'},null,2)+'\n',{flag:'wx'});
const bundle=await rolldown({input:entry,plugins:[{name:'portable-host',transform(code,id){if(id!==entry.replaceAll('\\','/')&&id!==entry)return;return code.replace('history.replaceState(null,``,`?puzzle=`+m)','location.protocol!==`file:`&&history.replaceState(null,``,`?puzzle=`+m)').replace('new URLSearchParams(location.search).get(`puzzle`)','new URLSearchParams(location.search).get(`puzzle`)||document.body.dataset.defaultPuzzle');}}]});
const {output}=await bundle.generate({format:'iife',name:'XetopiaReview'});
await bundle.close();
if(output.length!==1||output[0].type!=='chunk')throw Error('Expected self-contained JS');
const js=output[0].code.replaceAll('</script','<\\/script');
const css=(await Promise.all(sources.filter(x=>x.endsWith('.css')).map(p=>readFile(resolve(input,p),'utf8')))).join('\n');
if(/url\((?!["']?data:)/.test(css))throw Error('External CSS asset');
for(const [kind,name]of [['sudoku','스도쿠'],['grid','전력망'],['akari','아카리']]){
 const html=`<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>XETOPIA ${name} · 테스트 배포본</title><link rel="icon" href="data:,"><style>${css}</style></head><body data-default-puzzle="${kind}"><main class="preview-menu"><small>XETOPIA · CP15-r1 · 2026-11-11</small><h1>${name} 테스트</h1><p>안내·연습을 마치면 더 어려운 새 실전으로 이어집니다.</p><nav aria-label="미니게임 선택"><button data-puzzle="sudoku">스도쿠</button><button data-puzzle="grid">전력망</button><button data-puzzle="akari">아카리</button></nav><p id="preview-status" role="status">퍼즐을 불러오는 중입니다.</p><p><button id="preview-reset">현재 퍼즐 처음부터</button></p><p>닫았다 다시 열면 이 페이지에서는 이어집니다. 새로고침하거나 파일을 다시 열면 처음부터 시작합니다.</p><details><summary>테스트 후 피드백 보내기</summary><p>게임 이름 / 브라우저 / 안내가 어려웠던 부분 / 연습과 실전 난이도 / 걸린 시간 / 오류 재현 순서 / 수정 제안과 이유를 적어 보내 주세요. 문제가 생긴 화면을 함께 보내면 도움이 됩니다.</p><p>직접 코드를 고치려면 원본을 보관하고 복사본을 수정해 주세요. 수정 파일과 변경 설명을 함께 전달해 주세요.</p></details></main><div id="preview-host"></div><script>${js}</script></body></html>`;
 await writeFile(resolve(out,`XETOPIA_${name}.html`),html,{flag:'wx'});
}
await writeFile(resolve(out,'먼저읽기.txt'),`XETOPIA 미니게임 테스트 · CP15-r1 · 2026-11-11\n\n1. ZIP을 받았다면 먼저 전체 압축을 풉니다.\n2. 담당 게임의 HTML 파일을 Chrome 또는 Edge로 엽니다. 인터넷이나 설치, 서버는 필요 없습니다. 메신저 내부 미리보기 대신 파일을 다운로드한 뒤 브라우저로 열어 주세요.\n3. 안내와 연습을 진행한 뒤 새 실전까지 풀어 주세요. 세 파일은 첫 게임만 다르며 다른 게임도 버튼으로 열 수 있습니다. HTML 하나만 따로 전달해도 됩니다.\n4. 스도쿠는 첫 필수 원리 체험 → 연습 → 새 실전입니다. 전력망과 아카리는 연습 중 안내 → 새 실전입니다.\n5. 새로고침/파일 재실행은 진행을 초기화합니다. 같은 페이지에서 닫기/재개 및 연습 다시 보기는 상태를 유지합니다. 전체 월드 진행과는 분리된 테스트입니다.\n6. 피드백양식.txt를 복사해 작성하고 필요하면 화면 사진을 함께 보내 주세요. 이 파일은 자동 전송하지 않습니다.\n\n파일명은 담당자 이름 대신 게임 이름입니다. 기존 자료의 담당 표기는 강희=스도쿠, 유연=아카리, 초이=전력망입니다. 사용자께서 부르신 이름과 다르면 실제 담당에 맞춰 전달해 주세요.\n\n이 배포본은 기존 CP15 고정 실행 코스의 코드와 스타일을 한 파일에 묶었습니다. 정답/문제/난이도/필수 학습/통과 조건은 변경하지 않았습니다. 최신 미술/영상 작업이나 전체 월드는 포함하지 않습니다.\n\n데스크톱 Edge에서 검증했습니다. 실제 다른 PC, 실제 휴대폰, Chrome/Safari 실행은 별도 확인이 필요합니다. 모바일 메신저 파일 미리보기에서는 실행이 제한될 수 있으므로 PC 브라우저 사용을 권합니다.\n`,{flag:'wx'});
await writeFile(resolve(out,'피드백양식.txt'),`XETOPIA 미니게임 피드백\n게임 이름 / 테스트한 사람:\n기기 / 운영체제 / 브라우저:\n안내 이해: 쉬움 / 보통 / 어려움\n연습 난이도: 쉬움 / 적당 / 어려움\n새 실전 난이도: 쉬움 / 적당 / 어려움\n걸린 시간: 안내 __분 / 연습 __분 / 실전 __분\n완주 여부:\n막히거나 헷갈린 문구/화면:\n힌트가 도움이 되었는지:\n연습에서 배운 내용이 실전에 도움이 되었는지:\n오류: 어떤 순서로 조작했는지 / 기대 결과 / 실제 결과:\n수정 요청: 바꿀 내용 / 이유 / 우선순위:\n유지했으면 하는 점:\n첨부 화면 또는 수정 파일:\n`,{flag:'wx'});
await writeFile(resolve(out,'source-manifest.json'),JSON.stringify({basis:'CP15-r1',hashes,packagingChanges:['모듈을 IIFE로 묶고 CSS/JS 인라인','file://에서 history URL 변경 생략','파일별 기본 코스','배포용 메뉴/안내'],gameLogicChanged:false},null,2)+'\n',{flag:'wx'});
console.log(out);
