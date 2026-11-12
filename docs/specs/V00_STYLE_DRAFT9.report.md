# V00 draft-9 구현 보고서

역할: engineering — 구현 책임자(Codex). 기준: `V00_STYLE_DRAFT.md`의 draft-9 작업 지시와 참조된 draft-8·draft-1 금지 목록. 목표는 draft-8을 보존하면서 지정한 5곳만 수정한 `V00-draft9`를 만드는 것이다. 단일 구현 담당자로 작업했다. 공통 규칙과 역할 문서를 먼저 읽고, `.codex-runs`에서 draft-7/8의 exit=0과 draft-9가 현재 실행임을 확인했다. 새 dispatch·다른 에이전트·Git 명령을 실행하지 않았다.

## 완료 내용과 산출물

`V00-draft9`는 960×600, 30fps, 960프레임/32초의 무음 스타일 시안이다. 컷 경계 C01 0–299 / C02 300–629 / C03 630–959, γ=344, 합체=575, 착지=600, B3c 완성 문장 유지 30프레임은 기존과 같다. `Typewriter8`, `timing8`, 원문 `relay-script`, 연구실·꿈·추락 장면을 import해 재사용했다. 게임 코드·상태는 연결하거나 변경하지 않았다.

- 프리뷰: `video/out/v00-draft9/V00_draft9_preview.mp4`
- 접촉표: `V00_draft9_contact.png`(10비트, 2열), `V00_draft9_story.png`(draft-8과 같은 확인 컷 15장, 3열)
- 비트별 PNG: `B1a`, `B1b`, `B1c`, `B2a`, `B2b`, `B2c1`, `B2c2`, `B3a`, `B3b`, `B3c`
- 확인 컷 15장: `B1a_handoff`, `B1a_track`, `B1b_podium`, `B1c_matchcut`, `B1c_timelapse`, `B2a_overtake`, `B2a_proof`, `B2b_break`, `B2c1_vortex`, `B2c2_fall`, `B3a_inset`, `B3b_path`, `B3b_chest1`, `B3b_chest2`, `B3c_hold`의 각 PNG
- 추가: `B1b_empty_podium.png`(170), `transition_190_215.png`(14장 타일), `B3b_chest1_real.png`(764), `B3b_chest2_real.png`(799), `fix_compare.png`
- 마지막 프레임: `V00_draft9_last.png`(959), 비교용 `legacy6-last9.png`(draft-6의 719)
- 검사 근거: `text-timing-verification9.json`, `ffprobe9.json`, `frame-checks9.json`, `unchanged-samples9.json`, `motion-check.json`, `flash-check.json`, `output-hashes9.json`, `render-result9.json`, `preservation-before.json`, `preservation-result.json`

`fix_compare.png`는 왼쪽 draft-8 / 오른쪽 draft-9이며 위에서부터 빈 시상대(170), 전환(201), 실제 상자(764), 현수막 부분 확대(170), 땀방울 부분 확대(330) 순서다. 상자2는 별도 확인 컷 799에서 볼 수 있다. 모든 경로는 별도 표시가 없으면 `video/out/v00-draft9/` 기준이다.

## 수정 5곳의 프레임과 방법

| 수정 | 실제 범위 | 구현 |
|---|---|---|
| 1. 빈 시상대 | 105–199, 전환의 경기장 원 안은 202까지 | 시상대의 트로피·기록칸·색종이·스포트라이트를 유지했다. X를 `worldX-180`, 발 403의 트랙 바닥으로 옮겼다. 기존 x-idle에 −0.035rad 회전만 적용하고 가장자리의 약한 따뜻한 빛을 더했다. X의 탄성·표정·프레임은 추가하지 않았다. |
| 2. 원형 전환 | 190–215 | 190–197 경기장을 반경 115px 원으로 닫는다. 198–202 원 중심을 (447,337)→(310,337)로 옮기고 반경을 28px로 줄인다. 시상대 화면도 원과 함께 이동해 원이 X를 다시 비추지 않게 했다. 203–204는 검은 틈, 205–215는 연구실만 담은 원이 반경 32→1150px로 커진다. 두 장면의 반투명 겹침을 제거했다. 자막은 기존 프레임 그대로다. |
| 3. 실제 맵 상자 인서트 | 상자1 740–774 / 상자2 775–809 | `Gyaru`의 실제 잠긴 상자와 주변 맵을 2.8배 확대했다. 초점 보정으로 (400,387), (816,83)을 패널의 (150,140)에 맞춘다. 새로 그린 상자·뚜껑 애니메이션을 제거했다. 기존 분홍 `Piece7`을 3.5배, 회전 ±20° 이내로 표시해 폭 80px 이상을 확보했다. 도착 764/799에서 인서트 전체가 최대 3.5px로 위아래 한 주기 통통하고, 빛 고리와 `쏙`이 한 번 나온다. 맵 상자 상태는 그대로다. |
| 4. 현수막 | B1b의 105–199 및 경기장 전환 종료까지 | 기존 `풀어 주기` 현수막 그룹만 해당 구간에 opacity 0으로 감춰 기록판 뒤의 잘린 글자를 없앴다. 다른 현수막과 기록판은 유지했다. |
| 5. 땀방울 | 309–350 | 땀방울 3개를 X 기준 기존 위치에서 왼쪽 50px·위쪽 29px 이동했다. AI와 겹치던 부분을 X 왼쪽 위로 옮겼으며 그 밖의 B2a는 기존 `Overtake8`을 그대로 반환한다. |

190–215 양끝을 포함한 2프레임 간격은 13장이다. 명세의 14장 요구도 충족하기 위해 190,192,…,214에 215를 추가했다. 실제 프레임 목록은 `render-result9.json`에 있다. draft-8 확인 컷 수는 제목의 14장이 아닌 열거된 파일 15개를 기준으로 했다.

## 변경 파일과 허용 범위

기존 파일 변경은 `video/src/Root.tsx`의 필수 import + `V00-draft9` 등록 1줄, `video/package.json`의 `render:v00-draft9` script 1개뿐이다. 두 파일에서 이 추가분을 제거한 내용의 SHA-256이 작업 전 내용과 일치하는지 검사한다. 의존성·lock·기존 composition 등록은 바꾸지 않았다.

새 소스 7개는 모두 `video/src/v00/` 아래이며 이름에 9가 들어간다.

| 파일 | 책임 |
|---|---|
| `Stadium9.tsx` | draft-8의 경기장 수정본. 105 이전에는 `Stadium8` 재사용 |
| `Overtake9.tsx` | 추월 장면의 땀방울 수정. 309–350 밖은 `Overtake8` 재사용 |
| `Discover9.tsx` | 실제 맵 확대 상자 인서트. 740–809 밖은 `Discover8` 재사용 |
| `V00Draft9.tsx` | 수정 장면 연결과 원형 전환. 나머지 draft-8 전환 구조 유지 |
| `render-draft9.mjs` | 설치된 Chrome으로 지정 PNG·MP4와 draft-8 비교 표본 출력 |
| `verify-draft9.mjs` | 원문·타이밍·출력·프레임·접촉표·움직임·밝기·표본 비교 |
| `preserve-draft9.mjs` | 파일 SHA-256·크기·수정 시각의 작업 전후 비교 |

그 밖의 새 파일은 이 보고서와 허용된 `video/out/v00-draft9/**`뿐이다. `review9-1/`, `review9-2/`에는 자체 검토 PNG가 있다. `archive9-r1/`에는 시상대 원의 추적을 보정하기 전 첫 렌더와 해당 번들을 보존했다. 최종 검사는 출력 폴더 루트의 최종본을 대상으로 한다. 새 원본 이미지·글꼴·음원을 도입하지 않았으며 기존 공개 폴더의 아트만 읽었다.

## 입력 기준과 원본 보존

보존 검사 스크립트를 만든 직후 다른 변경 전에 7,817개 파일의 해시·크기·수정 시각을 기록했다. 해당 스크립트도 기준에 포함된다. `.git`, `node_modules`, wrapper가 쓰는 `.codex-runs`, 이번 draft-9 출력 폴더는 스냅샷에서 제외한다.

| 기준 | 작업 전 SHA-256 |
|---|---|
| `AGENTS.md` | `b05429bd6db7f3187785144df479c5e986602d186c91a62b6284170a686ae6ff` |
| engineering 역할 문서 | `8e47984d4eef4b70f907624f2ea069ec3ee2059f4eee3e1d3a5b75a755686492` |
| 작업 명세 | `ab7897a94a64b38a39ea8486456157fb754accbc875bdb3f81fb1aa9026be942` |
| `relay-script.ts` | `17c531bb5e40171178ffc0e51159af94ba192ff22d076eb5d532838e026a0851` |
| 승인 JSON | `19210cfd50db04a0aea5f0f0aaaa92bc0c8acc2d84cf6bde5876c7bd13ec5aa9` |
| 제작 TXT | `e8857cd8709dee4c51973c4df17040dc32fc314d852b21e782536a13e8817fee` |

최종 보존 검사 exit 0: 기준 7,817개 중 기존 파일 변경은 허용된 Root/package 2개뿐이고, 허용 밖 변경·추가는 0개다. 보호 폴더 파일 1,378개, 기존 출력 4,998개, 기획 문서의 해시·크기·수정 시각을 보존했다. 특히 draft-8 소스 11개와 `video/out/v00-draft8/`의 623개 파일은 모두 그대로다. 위 기준 해시도 전후 동일하다. 보존 스크립트는 기준 생성 전에 작성하여 `added` 목록에는 나오지 않으며, 전체 새 소스 7개에는 포함된다.

## 실제 실행 명령과 결과

저장소 루트에서 실행했다. 설치된 Remotion과 `C:/Program Files/Google/Chrome/Application/chrome.exe`를 사용했다. 번들 출력은 허용된 draft-9 출력 아래로 제한하고, `gitSource:null`, `enableCaching:false`, `askAIEnabled:false`로 실행했다. 외부 네트워크·다운로드·인증·설정 변경은 하지 않았다. 렌더를 위한 로컬 HTTP만 사용했다.

| 명령 | 실제 결과 |
|---|---|
| `node video/src/v00/preserve-draft9.mjs --before` | exit 0, 7,817개 파일 기준 기록 |
| `npm.cmd --prefix video run typecheck` | 최초 JSX 닫힘 태그 오류, 다음 시도는 불필요해진 조건 분기의 타입 오류. 새 9 파일에서 수정한 뒤 통과. 최종 소스 변경 후에도 exit 0 |
| `node video/src/v00/render-draft9.mjs --review=1` | exit 0, PNG 자체 검토, 28.2초 |
| `node video/src/v00/verify-draft9.mjs --static` | 최초 Root/package의 줄바꿈 변경을 발견. 기존 LF를 복원한 뒤 exit 0. 원문 9줄, γ=344, 합체=575, 마지막 글자=900, fade=930, 유지=30 통과 |
| `npm.cmd --prefix video run render:v00-draft9` | 첫 렌더 exit 0(135.9초), 자체 검토 후 `archive9-r1/`에 보존하고 수정본으로 다시 실행 |
| `node video/src/v00/render-draft9.mjs --review=2` | exit 0, 보정된 시상대 원과 X 위치의 PNG 검토, 31.5초 |
| `npm.cmd --prefix video run render:v00-draft9` (최종) | exit 0. MP4 렌더 70.079초, 번들·PNG·비교 표본 포함 125.842초 |
| `node video/src/v00/verify-draft9.mjs` | exit 0. 문자열·타이밍·등록 범위·draft-8 소스 해시·형식·마지막 프레임·20개 표본·움직임·밝기 검사 통과, 접촉표 4개 생성 |
| `node video/src/v00/preserve-draft9.mjs` | exit 0. 7,817개 기준 파일 비교, 기존 변경 2개, 허용 밖 변경·추가 0개 |

추가 진단에서 Python `subprocess`로 ffmpeg 타일을 만들 때 필터의 `|`가 실행 환경의 명령 구분자로 처리되어 1회 실패했다. 필터 인자가 하나로 전달되도록 공백을 포함시킨 동일 로컬 명령으로 재실행해 통과했다. 전역 설정·보안 정책은 변경하지 않았다. Node의 기존 `MODULE_TYPELESS_PACKAGE_JSON` 경고는 유지하며 경고 제거용 package 설정은 추가하지 않았다.

검사 스크립트가 실행하는 실질 명령은 다음과 같다.

```powershell
ffprobe -v error -count_frames -show_streams -show_format -of json video/out/v00-draft9/V00_draft9_preview.mp4
ffmpeg -nostdin -v error -i video/out/v00-draft9/V00_draft9_preview.mp4 -map 0:v:0 -pix_fmt gray -f rawvideo pipe:1
```

접촉표는 지정 PNG를 480×300으로 축소한 뒤 ffmpeg `xstack`으로 결합한다. 수정 비교표의 현수막·땀방울 행만 부분 확대한다. 모든 이미지/영상 출력은 기존 파일을 덮어쓰지 않는 옵션으로 생성했다.

## 테스트와 한계

최종 검사 결과는 모두 PASS다.

| 검사 | 실제 결과 |
|---|---|
| TypeScript | 최종 변경 후 `tsc --noEmit` exit 0 |
| ffprobe | 960×600, 30/1fps, 960 decoded frames, 32.000초, 비디오 스트림 1개, 오디오 0개 |
| 원문·타이밍 | 명세 원문 9줄과 10비트 결합 일치. B2c1 끝 공백 포함. γ=344, 합체=575, 마지막 글자=900, 말풍선 fade=930, 유지=30 |
| 마지막 PNG | draft-9 959, 새로 렌더한 draft-6 719, 기존 draft-6 마지막 PNG 모두 바이트 단위 동일 |
| 마지막 SHA-256 | `9a2592d83403d49f6a311b184b8ca925d6ac04cc00be357458550319b74c4da7` |
| 수정 밖 표본 | 아래 20개 프레임 전부 draft-8과 PNG SHA-256 동일 |
| 움직임 | 0–929의 인접 프레임 전체 픽셀 검사. 최대 준정지 연속 2프레임, 20프레임 정지 구간 0개 |
| 번쩍임 | 밝기 상승 >20/255 사건 0개, 임의 1초 창 최대 0회. 최대 단일 상승 17.204/255 |
| 보존 | 허용 밖 변경·추가 0개. draft-8 소스·출력 및 보호 파일 보존 |
| 산출물 완전성 | `python -`의 `pathlib` 검사로 명세 필수 34개 파일의 존재·크기>0 확인, exit 0. 비트 10장·확인 컷 15장·추가 5장 포함 |

움직임은 960×600 전체 회색조의 인접 프레임 평균 절대 차이(MAD≤0.1)를 사용한다. 번쩍임은 전체 평균 밝기 상승이 20/255를 넘는 사건을 매 30프레임 창에서 센다. 이 수치는 국소 광원·색 변화까지 보장하는 의학적 광과민성 인증은 아니다. 완성된 전환 타일과 5곳 비교표도 이미지로 확인했다.

수정 구간 밖 비교는 72,104,216,240,294,300,355,380,400,470,540,600,630,700,716,739,810,900,930,959의 20개 프레임을 같은 렌더러로 새로 출력한 draft-8과 SHA-256으로 비교한다. 전체 960프레임을 양쪽 무손실 이미지로 전수 비교하지는 않았다.

## TODO(design), 자체 추론, 미검증 범위

- `TODO(design)`: 빈 한 자리의 의미, 원형 전환의 리듬, 실제 맵 상자 확대와 조각의 시선 유도에 대한 Claude design의 최종 미술 검수. 기술 검사 통과와 예술적 승인은 구분한다.
- 최종 글꼴은 기존 시안과 같은 맑은 고딕이며, 최종 폰트 선택은 기존 미정 사항으로 유지한다.
- 자체 추론은 허용된 세부 구현값(X의 트랙 위치/회전, 2.8배 확대, 3.5px 통통, 원의 이동·반경, ±20° 조각 회전, 땀방울 이동량)과 14장 타일의 마지막 215 추가다. 문구·컷 경계·이야기·게임 규칙은 새로 결정하지 않았다.
- 게임 회귀 테스트·실제 게임 통합·재생/스킵/solved/victory·오디오·1920 렌더·배포·전문가 광과민성 검수는 실행하지 않았다.
- Git/HEAD·인덱스 상태는 사용자 지시에 따라 미검증이며 Claude가 외부에서 확인한다. 커밋·push는 하지 않았다.
- 로그인·계정 설정·연결 변경은 작업하지 않았다. 별도 인증이 필요한 동작은 호출하지 않았다.
- 이번 인계는 draft-9까지다. draft-10/11이나 다음 제작 단계로 자동 진입하지 않았다.

## 명세 이탈과 알려진 문제

허용 밖 파일 변경이나 미충족 기술 검사는 없다. Root의 등록 1줄에는 동작에 필요한 import 1줄을 함께 추가했다. 타일 수의 작은 불일치는 위에 기록한 215프레임 추가로 해소했다. 기존 Node 모듈 형식 경고가 남으며 검사·렌더는 exit 0이다. 자체 검토 중 두 로컬 렌더가 잠시 겹쳤으나 출력은 `review9-2/`와 루트로 분리되었고, 최종 렌더·검증·보존은 순서대로 완료했다. 지정한 단일 작업 순차 실행 원칙과의 이 차이는 이후 반복하지 않았다. 커밋 없음.
