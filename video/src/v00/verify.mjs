import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const repo=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const out=path.join(repo,'video/out/v00-draft');
const digest=p=>crypto.createHash('sha256').update(fs.readFileSync(path.join(repo,p))).digest('hex');
const before=JSON.parse(fs.readFileSync(path.join(out,'preservation-before.json'),'utf8'));
const originals=Object.keys(before).filter(p=>p.startsWith('game/')||p.startsWith('story_handoff_cp15/'));
const changed=[];
for(const p of [...originals,'video/package-lock.json','video/remotion.config.ts']){
  if(!fs.existsSync(path.join(repo,p))){changed.push({path:p,reason:'missing'});continue;}
  const stat=fs.statSync(path.join(repo,p));
  if(digest(p)!==before[p].sha256||stat.mtimeMs!==before[p].mtimeMs||stat.size!==before[p].size)changed.push({path:p,reason:'hash/mtime/size'});
}
const current=[];
function walk(p){for(const d of fs.readdirSync(path.join(repo,p),{withFileTypes:true})){
  const q=`${p}/${d.name}`;if(d.isDirectory())walk(q);else if(d.isFile())current.push(q);
}}
walk('game');walk('story_handoff_cp15');
for(const p of current)if(!before[p])changed.push({path:p,reason:'added'});
const preservation={checkedOriginalFiles:originals.length,changed,lockAndConfigPreserved:!changed.some(v=>v.path.startsWith('video/'))};
fs.writeFileSync(path.join(out,'preservation-result.json'),JSON.stringify(preservation,null,2),{flag:'wx'});
if(changed.length)throw new Error('Original preservation failed; inspect preservation-result.json');

const probe=JSON.parse(execFileSync('ffprobe',['-v','error','-count_frames','-show_streams','-show_format','-of','json',path.join(out,'V00_draft1_preview.mp4')],{encoding:'utf8'}));
fs.writeFileSync(path.join(out,'ffprobe.json'),JSON.stringify(probe,null,2),{flag:'wx'});
const stream=probe.streams[0];
if(probe.streams.length!==1||stream.codec_type!=='video'||stream.width!==960||stream.height!==600||
  stream.r_frame_rate!=='30/1'||Number(stream.nb_read_frames)!==360||Number(probe.format.duration)!==12)
  throw new Error('Preview format/audio contract failed');

const names=['V00_C01_mid','V00_C02_land','V00_C03_bubble','V00_C01_last','V00_C02_last','V00_C03_last'];
const filter=names.map((_,i)=>`[${i}:v]scale=480:300[s${i}]`).join(';')+
  ';[s0][s1][s2][s3][s4][s5]xstack=inputs=6:layout=0_0|480_0|960_0|0_300|480_300|960_300[v]';
execFileSync('ffmpeg',['-nostdin','-v','error','-n',...names.flatMap(n=>['-i',path.join(out,`${n}.png`)]),
  '-filter_complex',filter,'-map','[v]','-frames:v','1',path.join(out,'V00_draft1_contact.png')]);

const comparison={frame:359,reference:'story_handoff_cp15/images/M01_gyaru-entry.png',
  playerLogical:{x:70,y:518,width:28,height:40},sprite:{left:64.5,top:518,width:39,height:40,footX:84,footY:558},
  finalCamera:{zoom:1,focusX:480,focusY:300,translationX:0,translationY:0},pose:{frame:'x-idle',angle:0,scaleX:1,scaleY:1,alpha:1},
  note:'M01 X 위치 및 크기와 일치. 전체 화면 픽셀 일치는 주장하지 않음: 명세의 어둠 레이어, HUD 제외 적용.'};
fs.writeFileSync(path.join(out,'M01-X-comparison.json'),JSON.stringify(comparison,null,2),{flag:'wx'});
const assets=['island-atlas-v1.png','gyaru-atlas-v1.png','gyaru-background-v1.png'].map(name=>{
  const source=`game/art/generated/${name}`,copy=`video/public/art/v00/${name}`;
  const sha256=digest(source);if(sha256!==digest(copy))throw new Error(`Asset copy mismatch: ${name}`);
  return {source,copy,sha256,processing:'원본 바이트 복사. 자르기/확대/색상 연출은 React 표시 레이어에서만 수행.'};
});
fs.writeFileSync(path.join(out,'asset-provenance.json'),JSON.stringify(assets,null,2),{flag:'wx'});
const outputs=[...names.map(n=>`${n}.png`),'V00_draft1_contact.png','V00_draft1_preview.mp4'].map(name=>({name,sha256:digest(`video/out/v00-draft/${name}`)}));
fs.writeFileSync(path.join(out,'output-hashes.json'),JSON.stringify(outputs,null,2),{flag:'wx'});

const report=`# V00 스타일 시안 구현 보고서

역할: engineering — 구현 책임자. 2026-11-11. 기술 검사 PASS, design/사용자 스타일 검수 대기.

## 완료 내용

- V00-draft: 960×600, 30fps, 360프레임, 12.000초 무음 프리뷰 구현. 기존 SetupSilent/SetupAudio 유지.
- 수식 초고지 28장 → 푸른 디지털 문구 → 보라 안개 추락 / 갸루 착지 / 상자·출구 패닝 및 말풍선, X 정지 포즈 복원.
- 공통 만화 테두리, 하단 독백, 둥근 말풍선. 설치된 맑은 고딕 regular/bold 사용, 글꼴 파일 복사 없음.
- X는 x-idle 단일 프레임, alpha=1, 기울기 최대 ±0.045rad. 착지 펄스는 260ms, scaleX +0.09×pulse / scaleY −0.07×pulse로 기존 XMotion 식을 따름.
- 최종 렌더 승인이나 rendered:true 기록은 하지 않음. 게임 통합 및 다음 단계 미진입.

## 변경 파일

- video/src/Root.tsx: V00-draft 등록 및 import만 추가.
- video/package.json: scripts.render:v00만 추가, 의존성 유지.
- 신규: video/src/shared/Comic.tsx; video/src/v00/{approved.d.ts,story.ts,Gyaru.tsx,V00Draft.tsx,render.mjs,verify.mjs}.
- 복사: video/public/art/v00/{island-atlas-v1.png,gyaru-atlas-v1.png,gyaru-background-v1.png}.
- 산출물과 증거: video/out/v00-draft/**. 1차 시각 검수 출력은 review-initial/에 보존.
- 본 보고서: docs/specs/V00_STYLE_DRAFT.report.md.

## 실행 명령과 테스트 결과

1. npm --prefix video run typecheck / npm --prefix video run render:v00: PowerShell이 npm.ps1을 거부. PSSecurityException / UnauthorizedAccess. 실행 정책 변경 없음.
2. npm.cmd --prefix video run typecheck: PASS, tsc --noEmit 종료 코드 0. 최초 구현 및 시각 수정 후 각각 확인.
3. npm.cmd --prefix video run render:v00: PASS, 정지 컷 6장 및 MP4. 최초 출력 검수에서 C03 X가 가장자리 밖으로 나가는 것을 확인하여 패닝 폭 수정, 기존 출력을 review-initial에 보존 후 재렌더.
4. node video/src/v00/verify.mjs: PASS. ffprobe -v error -count_frames -show_streams -show_format -of json video/out/v00-draft/V00_draft1_preview.mp4 결과: 960×600, 30/1fps, 360프레임, 12.000초, 비디오 스트림 1개, 오디오 0개.
5. 같은 verify.mjs의 FFmpeg 명령: -nostdin -v error -n, 6 PNG 입력 → 각 480×300 scale → xstack 3열×2행 → 1 PNG. 정확한 인수는 해당 파일에 보존.
6. 원본 ${originals.length}개 전체 파일의 SHA-256·수정 시각·크기·파일 목록 전후 비교 PASS. game/와 story_handoff_cp15/ 추가·삭제·변경 0개. video/package-lock.json 및 remotion.config.ts도 동일.

렌더는 기존 C:/Program Files/Google/Chrome/Application/chrome.exe와 설치된 Remotion 4.0.542 사용. 로컬 렌더러 내부 통신만 사용했으며 외부 검색·다운로드·업로드·패키지 설치 없음. Git 자동 탐색을 피하도록 CLI 대신 bundle/renderer API 및 gitSource:null을 사용하고 디스크 번들 캐시는 비활성화. 번들은 허용 출력 폴더 안에 생성.

## 산출물과 프레임

| 컷 | 전체 프레임(0 기준) | 대표 PNG | 마지막 PNG |
|---|---|---|---|
| C01 | 0–119 | V00_C01_mid.png (60) | V00_C01_last.png (119) |
| C02 | 120–239 | V00_C02_land.png (166) | V00_C02_last.png (239) |
| C03 | 240–359 | V00_C03_bubble.png (320) | V00_C03_last.png (359) |

경로: video/out/v00-draft/. MP4: V00_draft1_preview.mp4. 비교 시트: V00_draft1_contact.png (1440×600, 위 대표 3장/아래 마지막 3장). output-hashes.json에 최종 8개 파일 해시 보존.

## 승인 문자열과 원본 보존

video/src/v00/story.ts에서 ../../../story_handoff_cp15/XETOPIA_APPROVED_STORY.json을 직접 import하고 scenes[0]을 사용. V00Draft.tsx의 Fall/Land는 cuts[0/1].subtitle, Discover는 cuts[2].dialogue[0].text를 그대로 전달. 수동 전사·분할·치환 없음. 줄바꿈은 CSS 자동 배치. 컷 ID·수·길이는 story.ts 실행 검증으로 고정.

- 승인 JSON 전후 SHA-256: ${digest('story_handoff_cp15/XETOPIA_APPROVED_STORY.json')}
- 제작 TXT 전후 SHA-256: ${digest('story_handoff_cp15/XETOPIA_GEMINI_PRODUCTION.txt')}
- 명세에 지정된 해시와 일치. 기준 Git SHA는 명세 값 93f5e9feec69dc9066000d43fe975b0ba82daf01을 참조했으며 Git을 실행해 재확인하지 않음.
- 자산 프레임 JSON, gyaru-model.ts, art.ts, gyaru-scene.ts, x-motion.mjs, M01_gyaru-entry.png는 읽기 전용 참조. M01 스크린샷 자체를 합성하지 않음.

| 원본 | 복사본 | SHA-256 | 가공 |
|---|---|---|---|
${assets.map(a=>`| ${a.source} | ${a.copy} | ${a.sha256} | ${a.processing} |`).join('\n')}

## M01 X 위치 비교

GyaruModel 초기 player=(70,518), 충돌 크기=28×40. ArtPainter의 발 중심=(70+28/2,518+40)=(84,558), 표시 크기=39×40, 좌상단=(64.5,518). 프레임359도 동일하며 카메라 zoom=1/이동=(0,0), 회전=0, scale=(1,1), alpha=1이다. M01-X-comparison.json에 수치 보존. 전체 스크린샷 픽셀 일치는 주장하지 않는다: 명세대로 HUD/폐기 안내문 제외, 어둠·채도 레이어가 남는다.

## TODO(design)

- 최종 글꼴, 만화 테두리 두께, 자막/말풍선 크기·배치와 톤 승인.
- 4초 동안 C02 독백 및 C03 긴 말풍선의 읽기 속도 검수. 승인 문구·컷 길이는 변경하지 않음.
- 어둠/안개 강도, 패닝 폭, 착지 탄성과 감정선에 대한 예술적 검수.
- 타이틀 화면 실제 디자인·구현 및 게임 전환 연결은 별도 단계. 오디오 구성안은 후속 작업.

## 자체 추론과 명세 이탈

- 컷 내부 타이밍·카메라 수치·원고 수식은 시안 구현값. 원고 수식은 추상 기호이며 게임 퍼즐 정답이 아님. 맵 geometry/상자/출구 좌표를 유지하고 어둠은 표시 레이어에만 적용.
- 첫 프레임은 검은 화면, 마지막은 X 정지 자세로 고정. 참고 화면의 HUD·임시 이야기·힌트·적 HP 표시는 영상에 넣지 않음.
- 명세의 상위 스킬 지침보다 허용 파일/오프라인 제한을 우선하여 별도 Studio 상시 서버·브라우저 UI를 열지 않고 요청된 렌더 출력으로 검수.
- 사소한 도구 차이: npm.cmd 사용(같은 설치본), 스킬 지침 4.0.534와 기존 런타임 4.0.542의 차이는 설치된 타입/API를 읽어 확인. 업데이트 없음.
- 인수인계의 'Git 저장소가 아님/타이틀 없음'은 과거 기록. 이번 명세와 AGENTS의 최신 기준을 적용하되 게임 타이틀은 구현하지 않음.

## 알려진 문제·미검증 범위

- 기술 출력 검사 통과는 미술 최종 승인과 다름. 전체 영상의 사람 시청 및 design 검수가 남아 있음.
- 게임 테스트·게임 빌드·캠페인·스킵/재생 통합·다른 OS·최종 1920×1200·오디오·배포/라이선스 재심사는 이번 범위에서 실행하지 않음.
- 인증/연결: 로그인·계정 변경·외부 서비스 호출 없음. 시작 전 .codex-runs를 읽어 이전 phase2-readonly 완료 및 현재 v00-style-draft1 실행임을 확인. 새 DispatchDock 실행/다른 에이전트 실행 없음. 상위 실행기의 로그 기록은 본 구현의 파일 수정과 별개.
- commit 여부: 없음. Git 명령, stage, commit, push 모두 미실행.
`;
const reportPath=path.join(repo,'docs/specs/V00_STYLE_DRAFT.report.md');
fs.writeFileSync(reportPath,report,{flag:'wx'});
console.log(report);
