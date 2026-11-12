# V00 draft-10 구현 보고서

역할: engineering — 구현 책임자(Codex). 기준은 `V00_STYLE_DRAFT.md`의 draft-10 절과 참조된 draft-9·draft-8·draft-1 금지 목록이다. `AGENTS.md`, `docs/roles/engineering.md`를 먼저 읽었다. `.codex-runs`에서 직전 draft-9 완료와 현재 draft-10 실행을 확인했다. 다른 에이전트 없이 한 담당자가 순차 수행했다.

## 완료 내용

`V00-draft10`과 필수 출력 35개를 생성했다. X를 교차 페이드하는 두 레이어에서 단일 개체의 위치 보간으로 바꾸고, 회색 주자 세 개를 X·시상대·트로피·기록판과 겹치지 않는 경로로 정리했다. 기술 검사는 PASS다. 미술 최종 승인은 design 검수 대상이다.

**범위 해석:** 명세의 “약 100–165”와 기존 회색 주자의 소멸 시점이 다르다. `Stadium9.tsx`의 회색 주자는 `1-m(f,156,190)`으로 189까지 남는다. 166에서 원본으로 복귀하면 기존 겹침이 재발하므로, 주자 정리만 100–189에 적용하고 190부터 원본을 반환했다. 따라서 **166–189를 draft-9와 같은 화면이라고 주장하지 않는다.** 수정 구간 밖 동일 해시 검사는 실제 범위인 100–189 밖을 대상으로 한다. 명세를 엄격히 165 종료로 해석하면 범위 차이가 있으며 design 인계 시 확인할 사항이다. 원문 명세나 기존 draft-8·9 파일은 수정하지 않았다.

## 변경 파일

기존 변경 2개:

- `video/src/Root.tsx`: `V00Draft10` import와 `V00-draft10` composition 등록만 추가.
- `video/package.json`: `render:v00-draft10` script만 추가. 의존성·lock 변경 없음.

새 소스 7개는 모두 `video/src/v00/` 아래이며 이름에 10을 포함한다.

| 파일 | 책임 |
|---|---|
| `Stadium10.tsx` | 기존 경기장 요소를 재사용하고 주자 슬롯만 교체 |
| `runner-state10.ts` | 단일 X·회색 주자의 공통 좌표 및 변환 경계 |
| `V00Draft10.tsx` | draft-9 구성에서 Stadium만 교체, 나머지는 import 재사용 |
| `render-draft10.mjs` | 지정 PNG·무음 MP4·이전 차수 비교 표본을 순차 렌더 |
| `verify-runners10.mjs` | 실제 JSX의 X 수, 좌표 비충돌, 비주자 요소 불변 검사 |
| `verify-draft10.mjs` | 원문·타이밍·형식·해시·움직임·밝기 검사 및 접촉표 |
| `preserve-draft10.mjs` | 전후 해시·크기·수정 시각 비교 |

그 밖의 새 파일은 이 보고서와 `video/out/v00-draft10/**`뿐이다. `video/src/shared/**`, 기존 v00 소스, `video/public/**`, 게임·승인 자료·기획 문서는 수정하지 않았다.

## 구현 방법과 프레임

| 대상 | 실제 범위 | 구현 |
|---|---|---|
| 단일 X | 100–124 보간, 125 이후 기존 목표 위치 | B1a의 world x=1097에서 B1b의 world x=1400, 발=403으로 부드럽게 보간. 같은 x-idle 한 개체만 렌더. 기존 크기 2→2.1은 균일 확대, 회전은 달리기 기울기→−0.035rad. 교차 페이드·표정·탄성 추가 없음. |
| 회색 주자 | 100–144 이동·축소, 145–189 소멸 | B1a의 실제 위치에서 출발. ?는 더 왼쪽 어둠, ∞는 관중석 앞 위쪽·왼쪽, 말풍선은 시상대 바깥 위쪽으로 이동. 145에 0.7배, 114–142 회색화, 190까지 투명화. 기존 위치에 별도 회색 주자를 중복 생성하지 않음. |
| 비주자 요소 | 전 구간 유지 | 기존 Stadium8/9의 React 요소를 얻어 주자 슬롯만 교체. 트랙·시상대 상승·트로피 빛 훑기·색종이·기록판·레인 소등·관중·플래시·입자·비네트는 그대로. 100–189 매 프레임 비주자 JSX 동일 검사. |
| 다른 장면·전환 | 기존 유지 | Research8, Overtake9, Dream8, Discover9, Typewriter8, timing8, relay-script 재사용. 190–215 원형 전환도 기존 유지. |

좌표는 공통 world 좌표다. 카메라 pan·award의 수직 이동은 주자와 보호 대상에 공통 적용된다. 회색 주자는 실제 96×88 SVG 컨테이너에 scale·elastic·rotation·hop을 적용한 전체 경계다. X는 변환된 전체 스프라이트 경계를 사방 60px 확장했다. 시상대·트로피는 scale=1.08과 rise·외곽선까지, 기록판은 외곽선까지 포함했다. 모든 100–189 프레임에서 교차 0건이다.

## 산출물

기준 폴더는 `video/out/v00-draft10/`이다.

- `V00_draft10_preview.mp4`: 960×600, 30fps, 960프레임, 32.000초, 오디오 없음.
- `V00_draft10_contact.png`: 비트 10장, 2열.
- `V00_draft10_story.png`: 기존 확인 컷 15장, 3열.
- 비트 PNG 10장: B1a, B1b, B1c, B2a, B2b, B2c1, B2c2, B3a, B3b, B3c.
- 확인 PNG 15장: B1a_handoff, B1a_track, B1b_podium, B1c_matchcut, B1c_timelapse, B2a_overtake, B2a_proof, B2b_break, B2c1_vortex, B2c2_fall, B3a_inset, B3b_path, B3b_chest1, B3b_chest2, B3c_hold.
- `V00_draft10_last.png`: 959프레임.
- 추가 `B1b_runners_100_165.png`: 100,105,…,165의 정확히 14장 타일. 왼쪽→오른쪽, 위→아래 순서.
- draft-9 추가 컷도 같은 이름으로 생성: B1b_empty_podium.png, transition_190_215.png, B3b_chest1_real.png, B3b_chest2_real.png, fix_compare.png.

전환 타일은 기존과 같이 190,192,…,214에 215를 더해 14장이다. fix_compare는 왼쪽 draft-8 / 오른쪽 draft-10이며 기존 5행 구성(시상대170, 전환201, 상자764, 현수막170 부분 확대, 땀방울330 부분 확대)이다. 새 주자 수정의 주 검수 자료는 별도 14장 타일이다.

검사 근거: runner-check10.json, text-timing-verification10.json, ffprobe10.json, frame-checks10.json, unchanged-samples10.json, motion-check.json, flash-check.json, artifact-check10.json, output-hashes10.json, render-result10.json, preservation-before.json, preservation-result.json. `review10-1/`의 확인 PNG와 번들도 보존했다. 최종 PNG·MP4는 출력 폴더 루트의 파일이다. 최종 타일과 10비트 접촉표를 이미지로 열어 확인했다.

## 실제 실행 명령과 결과

저장소 루트에서 실행했다. 설치나 npx 다운로드 없이 기존 로컬 모듈과 `C:/Program Files/Google/Chrome/Application/chrome.exe`를 사용했다. 번들은 허용 출력 아래에 저장하며 enableCaching:false, gitSource:null, askAIEnabled:false, interactivityEnabled:false다. 로컬 렌더용 HTTP를 사용했다. 외부 요청·다운로드 명령은 호출하지 않았으며 패킷 감사는 하지 않았다.

| 실제 명령 | 결과 |
|---|---|
| `node video/src/v00/preserve-draft10.mjs --before` | exit 0, 9,071개 기준 파일 기록 |
| `npm.cmd --prefix video run typecheck` | 구현 직후와 전체 렌더 직전에 모두 exit 0 |
| `node video/src/v00/verify-draft10.mjs --static` | 최초 TypeScript 7 런타임 API 부재로 실패. 기존 esbuild 메모리 변환으로 새 검사 도구만 수정 후 exit 0 |
| `node video/src/v00/render-draft10.mjs --review=1` | exit 0, 29.8초, 자체 확인 PNG. 전체 렌더 시작 전에 완전히 종료 |
| `npm.cmd --prefix video run render:v00-draft10` | exit 0. MP4 39.248초, 번들·지정 PNG·비교 표본 포함 106.745초. 전체 프리뷰 렌더 1회 |
| `node video/src/v00/verify-draft10.mjs` | exit 0. JSX·좌표·문자열·타이밍·ffprobe·마지막 PNG·29개 표본·움직임·밝기 검사, 접촉표 5개 생성 |
| `python -` (pathlib 산출물 목록 검사) | exit 0. 필수 35개 모두 존재·크기>0, artifact-check10.json 기록 |
| `node video/src/v00/preserve-draft10.mjs` | exit 0. 기준9,071개 비교, 허용 변경2개, 허용 밖 변경·추가0개 |

초기 좌표 진단에서 보수적 경계의 충돌을 발견해 ∞의 왼쪽 이동 시작을 앞당기고, 트로피 최상단 경계를 실제 도형·외곽선 수치로 맞췄다. 확인 컷 렌더 전에 교차 0건이 됐다. JSX 검사에는 기존 esbuild로 TSX를 메모리에서 CommonJS로 변환해 실제 Stadium/Runner8 함수를 전개한다. 패키지나 설정을 추가하지 않았다. 확인 타일 임시 검토판은 기존 Pillow로 생성했다.

실질 미디어 검사 명령:

```powershell
ffprobe -v error -count_frames -show_streams -show_format -of json video/out/v00-draft10/V00_draft10_preview.mp4
ffmpeg -nostdin -v error -i video/out/v00-draft10/V00_draft10_preview.mp4 -map 0:v:0 -pix_fmt gray -f rawvideo pipe:1
```

PNG는 renderStill을 하나씩 await하고 MP4는 renderMedia의 concurrency:1이다. 확인 컷 렌더→종료→전체 렌더→종료→검사 순서로 수행해 렌더 작업을 겹치지 않았다. 접촉표는 지정 PNG를 480×300으로 축소해 ffmpeg xstack으로 결합한다. 기존 출력은 덮어쓰지 않는 옵션으로 생성했다.

## 테스트와 한계

| 검사 | 실제 결과 |
|---|---|
| TypeScript | tsc --noEmit PASS |
| X 개수 | 요구 100–165의 66프레임, 확장 100–189의 90프레임 모두 실제 JSX 트리의 X=1 |
| 회색 주자 좌표 | 90프레임 × 3주자 × 4보호 영역 검사, 교차0 |
| 주자 외 경기장 | 100–189 매 프레임 비주자 SVG·배경·효과 JSX 동일 |
| 원문 | 명세의 릴레이 원문9줄과 10비트 결합 동일, B2c1 끝 공백 유지 |
| 타이밍 | γ344, 합체575, 착지600 유지. B3c 마지막 글자900, fade930, 완성 유지30 |
| 미디어 | 960×600, 30/1fps, decoded 960프레임, 32.000초, 비디오1·오디오0 |
| 마지막 PNG | draft-10의959 = 새로 렌더한 draft-6의719 = 기존 draft-6 last, 바이트 동일 |
| 마지막 SHA-256 | 9a2592d83403d49f6a311b184b8ca925d6ac04cc00be357458550319b74c4da7 |
| 수정 밖 비교 | 아래29개 모두 같은 렌더러로 새로 출력한 draft-9 PNG와 SHA-256 동일 |
| 움직임 | 0–929 인접 프레임 전체 회색조 MAD, 최대 준정지 연속2, 20프레임 정지0 |
| 번쩍임 | 전체 평균 밝기 상승 >20/255 사건0, 임의30프레임 최대0, 최대 상승17.201477/255 |
| 산출물 | 필수35개 존재·크기>0 |

동일 해시 표본: 0,52,72,99,190,194,200,215,216,240,294,300,330,355,380,400,470,540,600,630,700,716,739,764,799,810,900,930,959.

표본 검사는 전체 프레임을 양쪽 무손실 PNG로 전수 비교한 결과가 아니다. 움직임·밝기는 완성 MP4를 전체 해상도 회색조로 디코드해 측정했다. 준정지 기준은 MAD≤0.1, 20프레임 정지는 연속19차이다. 번쩍임 수치는 국소 광원·색 변화 전체에 대한 전문가 인증이 아니다. X 개수는 픽셀 인식이 아닌 명세가 허용한 레이어 기준이다.

## 원본 보존과 기준 해시

보존 스크립트를 첫 새 파일로 만든 후 다른 구현 변경 전에 기준을 기록했다. 기준에 그 스크립트도 포함된다. .git, node_modules, wrapper의 .codex-runs, 이번 출력 폴더를 제외한다. Git 명령 없이 해시·크기·수정 시각을 비교했다.

| 읽기 전용 기준 | 작업 전 SHA-256 |
|---|---|
| AGENTS.md | b05429bd6db7f3187785144df479c5e986602d186c91a62b6284170a686ae6ff |
| docs/roles/engineering.md | 8e47984d4eef4b70f907624f2ea069ec3ee2059f4eee3e1d3a5b75a755686492 |
| docs/specs/V00_STYLE_DRAFT.md | af6a93ca620779fbc0471f35145ed92fff13b5fb60f4ed11c1c11deec9e9922e |
| video/src/v00/relay-script.ts | 17c531bb5e40171178ffc0e51159af94ba192ff22d076eb5d532838e026a0851 |
| 승인 JSON | 19210cfd50db04a0aea5f0f0aaaa92bc0c8acc2d84cf6bde5876c7bd13ec5aa9 |
| 제작 TXT | e8857cd8709dee4c51973c4df17040dc32fc314d852b21e782536a13e8817fee |

기준9,071개 중 기존 변경은 허용된 Root/package 2개다. 추가분을 제거한 원문 해시도 기준과 일치한다. 허용 밖 변경·추가0개, 보호 파일1,378개, 이전 출력6,244개 보존. draft-8 소스11개·출력623개, draft-9 소스7개·출력1,246개, relay-script.ts의 해시·크기·수정 시각이 그대로다. 승인 JSON/TXT와 위 기준 해시도 동일하다.

## TODO(design)

- 단일 X 이동 리듬과 회색 주자의 위쪽·바깥쪽 퇴장 최종 미술 검수.
- 주자 정리 구간을 100–189로 해석한 사항. 165 종료를 고정하려면 166–189의 기존 잔존 주자 처리 기준이 필요하다.
- 최종 글꼴은 기존 미정 사항 유지. 이번은 시스템 맑은 고딕 시안이다.

## 자체 추론·명세 이탈·알려진 문제

자체 추론은 X 보간 곡선, 회색 주자의 목적 좌표·이동 속도·0.7배 축소·소멸 곡선, 보수적 좌표 검사 경계다. 문구·컷 경계·이야기·게임 규칙은 새로 결정하지 않았다. 대략적 수정 구간보다 소멸을189까지 유지한 범위 차이를 첫 절에 명시했다. 166–189 동일성을 통과로 보고하지 않는다.

기존 MODULE_TYPELESS_PACKAGE_JSON 경고가 남아 있으며 경고 제거용 package 형식 변경은 하지 않았다. 최초 정적 검사 실패는 새 검증 도구의 TypeScript 런타임 API 선택 문제였고 최종 검사는 통과했다. 보고서 초안에서 PowerShell→Python stdin 전달로 한글이 물음표로 저장돼 직접 UTF-8 저장으로 수정하고 다시 읽어 확인했다. 샌드박스·인증 우회나 설치는 하지 않았다.

## 미검증 범위·인증·commit 여부

게임 회귀 테스트·실제 게임 통합·재생/스킵/solved/victory·오디오·1920 최종 렌더·외부 업로드·배포는 실행하지 않았다. Git/HEAD·인덱스는 사용자 지시대로 미확인이고 Claude가 외부에서 확인한다. 로그인·계정 설정·연결 변경·외부 인증 도구·다른 에이전트·DispatchDock 재호출 없음. Git 명령·stage·commit·push 없음. 이번 인계는 draft-10까지이며 draft-11 또는 다음 제작 단계로 진행하지 않았다.
