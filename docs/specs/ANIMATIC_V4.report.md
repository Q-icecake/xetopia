# ANIMATIC V4 engineering 보고서

상태: 구현·산출물 생성 및 검증 실행 완료. 최종 검증은 FAIL (13개 중 10개 PASS, 3개 FAIL). 입력과 명세의 충돌 때문에 명세 전체 완료 조건은 충족하지 못했다.

## 완료 내용

역할은 engineering — 구현 책임자다. AGENTS.md, docs/roles/engineering.md, docs/specs/ANIMATIC_V4.md를 읽고 같은 저장소의 video/에서 단일 작업으로 구현했다.

- JSON 바이트 동일 복사본에서만 대사·화면 설명을 읽는 공통 컴포넌트와 A4-ALL, A4-V00~A4-V24 Composition을 추가했다.
- 960×600, 30fps, 무음, 컷 즉시 전환, 구간별 저채도 배경, 점선 설명 상자와 글자 크기 자동 축소, 상단 라벨·첫 시청 필수 표시, 장면·컷 진행 막대를 구현했다.
- narration은 하단 자막, char_x는 공용 노란 X와 말풍선, boss는 보라 도형과 말풍선으로 표시한다. 타자 중에도 전체 문장의 줄바꿈을 유지한다.
- 컷의 80% 프레임 이미지 76장과 5×5 연락시트 4장을 생성하고, 연락시트 4장 모두 육안 확인했다.

## 변경 파일

| 구분 | 경로 및 변경 |
|---|---|
| 신규 입력 복사 | video/src/story/story-v4.json |
| 신규 구현 | video/src/animatic/Animatic.tsx, timeline.mjs, timeline.d.mts |
| 신규 스크립트 | video/scripts/sync-story.mjs, render-animatic.mjs, verify-animatic.mjs |
| 허용 기존 파일 | video/src/Root.tsx: Composition 묶음 import·등록만 추가 |
| 허용 기존 파일 | video/package.json: sync:story, render:animatic, verify:animatic scripts만 추가 |
| 허용 기존 파일 | video/tsconfig.json: JSON import에 필요한 resolveJsonModule만 추가 |
| 신규 보고서 | docs/specs/ANIMATIC_V4.report.md |
| 신규 산출물 | video/out/animatic-v4/** |

산출물 디렉터리에는 A4_ALL.mp4, A4_V00.mp4, contact_1.png~contact_4.png, timing.json, verify.json, stills/의 76 PNG, preservation-before.json, 렌더 입력 해시 목록 및 로컬 bundle을 둔다. 최초 실패의 bundle/과 render-inputs.json도 보존한다. 최종 렌더 입력은 render-inputs-fdb118f818c3.json, 최종 bundle은 bundle-fdb118f818c3/다.

## 실제 실행 명령과 결과

별도 표시가 없으면 작업 디렉터리는 video/다.

| 명령 | 결과 |
|---|---|
| npm.cmd run typecheck (저장소 루트 최초 시도) | package.json 없음으로 ENOENT, 검사 미실행. 작업 디렉터리를 video/로 수정 |
| npm.cmd run typecheck (변경 전, video/) | PASS |
| node scripts/sync-story.mjs | PASS, 원본·복사본·기준 SHA-256 일치 |
| npm.cmd run typecheck (구현 후) | PASS |
| node scripts/render-animatic.mjs --stills (최초) | 메타데이터 조회의 0 크기 화면에서 글자 측정 오류. 실제 크기가 있는 화면만 측정하도록 수정 |
| node scripts/render-animatic.mjs --stills (수정 후) | PASS, 76 PNG·연락시트 4장, 글자 넘침 검사 오류 없음 |
| node scripts/render-animatic.mjs --media | PASS, 종료 코드 0. A4-ALL 10,110프레임 후 A4-V00 1,815프레임 순차 완료 |
| node scripts/verify-animatic.mjs | 종료 코드 1. 10/13 PASS, 아래 입력 충돌 3건 FAIL. verify.json 저장 |

Remotion 4.0.542와 설치된 Chrome C:/Program Files/Google/Chrome/Application/chrome.exe를 재사용했다. concurrency=1 및 render.lock으로 중복 렌더를 막는다. bundler는 gitSource=null, askAIEnabled=false, interactivityEnabled=false, enableCaching=false로 실행했다. 설치·Git 조회·외부 요청·외부 업로드·다른 에이전트 실행을 하지 않았다. Remotion 렌더에 필요한 localhost 루프백 서버는 사용했다. 별도 Studio 실행 대신 명세의 실제 프레임 산출물로 화면을 검수했다.

## 원본 보존

원본과 복사본의 SHA-256은 모두 다음 기준 값이다.

55bea42b9c73bfb15fe1c5b30c0d64fbfd75de2337599c9b57a2f0c790fd447e

작업 전 4,823개 파일의 해시와 허용 기존 파일 3개의 원문을 preservation-before.json에 기록했다. 보호 해시 대상은 game/, story_handoff_cp15/, docs/planning/, 기존 video/src/v00/, video/src/shared/, video/public/, video/package-lock.json이다. 최종 검증에서 허용 기존 파일 3개를 제외한 4,820개 해시가 모두 보존됐고, 기존 파일 3개도 허용된 추가 변경만 있는 것을 확인했다.

원본 JSON, 승인 JSON/TXT, 게임 규칙·상태·정답·아트, 기존 v00 영상, lock 파일은 수정하지 않았다. 기존 v00 출력 전체에 대한 해시 스냅샷은 만들지 않았으며 해당 경로에 쓰는 작업도 실행하지 않았다. Git HEAD는 명세가 제공한 Claude 확인값만 참고했고 직접 조회하지 않았다.

## TODO(design)

기준 해시와 일치하는 JSON 자체가 명세와 충돌한다. 대사·컷·프레임을 바꾸지 않고 아래 차이를 그대로 산출물과 검사에 반영했다.

| 항목 | 명세 | 실제 입력·출력 | 영향 |
|---|---|---|---|
| 컷 수 | 75 | 76 | 컷 수 검사 FAIL, 연락시트 4장 필요 |
| V00 | 60.0초, 1,800프레임 | 60.5초, 1,815프레임, V00_C01~V00_C14 | V00 길이 검사 FAIL |
| 전체 | 337초, 10,110프레임 | 337초, 10,110프레임 | 일치 |
| 타자 후 유지 | 전 대사 45프레임 이상 | 23컷이 40~44프레임 | 유지 시간 검사 FAIL |

45프레임 유지가 부족한 컷은 다음과 같다. 컷별 글자 수·끝 프레임·부족 프레임의 기계 판독 자료는 timing.json과 verify.json에 있다.

V00_C01, V00_C07, V04_C03, V05_C04, V09_C02, V09_C04, V10_C01, V10_C03, V10_C05, V11_C01, V12_C03, V13_C01, V14_C02, V14_C03, V15_C03, V17_C01, V17_C02, V19_C01, V19_C02, V19_C03, V20_C02, V22_C01, V24_C01.

대사·타자 속도·컷 길이 중 무엇을 조정할지, 컷 수 및 V00 길이 기준을 실제 입력에 맞출지는 design 판단 사항이다. engineering에서 수정하지 않았다.

## 자체 추론

- 입력 보존과 실제 시간 재현 요구를 적용해 76컷·V00 60.5초를 모두 렌더한다. 컷 삭제나 마지막 0.5초 자르기는 수행하지 않았다.
- 출력 해상도는 JSON의 1920×1200 대신 이번 명세의 960×600을 적용했다. fps=30은 동일하다.
- 글자는 Unicode code point 기준으로 센다. 인덱스 i의 글자는 로컬 프레임 6+ceil(i×2.5)에 나타난다. 시작·끝 프레임은 0 기반 포함 범위다. 유지 프레임은 마지막 글자 표시 다음 프레임부터 컷 끝까지 센다. 무대사 컷은 타자 종료·유지 값을 null로 기록했다.
- 필수 시청 배지와 길이 단위는 명세의 고정 UI다. 실제 대사·화면 설명·전환 문구는 JSON 복사본에서만 읽는다.
- 글자 크기는 DOM의 scrollWidth/scrollHeight와 상자 크기를 비교해 축소한다. 숨긴 글자도 레이아웃을 차지해 타자 중 줄바꿈이 움직이지 않는다.
- 렌더는 로컬 실행이며 로그인·인증·유료 API·계정 설정 변경이 필요하지 않았다. 인증 상태는 별도로 조회하지 않았다.

## 명세 이탈

입력 충돌로 75컷·60초 V00·전 대사 45프레임 유지와 원본 무수정을 동시에 만족할 수 없다. 원본 기준 산출물과 실패를 숨기지 않은 검증 결과를 제출한다. docs/specs/ANIMATIC_V4.md 및 docs/planning/은 수정하지 않았다. 최종 제작·Phaser 연결·오디오 제작·후속 단계로 진입하지 않았다.

## 알려진 문제와 검증 한계

입력 충돌 3건은 미해결이다. 읽기 속도·예술적 적합성·최종 제작 승인은 design 검수가 필요하다. 연락시트는 컷의 80% 시점이므로 긴 대사는 일부 글자가 아직 표시 중일 수 있다. 전체 영상을 실제 시간으로 전부 시청한 결과로 보고하지 않는다. 게임을 수정하지 않아 게임 캠페인 테스트는 실행하지 않았다.

## commit 여부

Git 명령, stage, commit, push를 실행하지 않았다.

## 최종 검증 결과

| 검사 | 결과 |
|---|---|
| 원본·복사본·명세 SHA-256 및 바이트 일치 | PASS |
| 총 프레임·장면·컷 수 | FAIL: 10,110프레임·25장면은 일치, 컷은 76개 |
| 장면별 컷 프레임 합 | PASS, 25장면 모두 일치 |
| timing.json과 실제 사용한 타임라인 | PASS |
| 모든 대사 45프레임 유지 | FAIL, 23컷은 40~44프레임 |
| A4_ALL.mp4 | PASS: 337.000초, 10,110프레임, 960×600, 30fps, H.264, 오디오 스트림 0 |
| A4_V00.mp4 | FAIL: 출력 형식·무음은 충족, 길이는 60.500초·1,815프레임 |
| 새 구현·스크립트 내 대사/화면 설명 직접 삽입 없음 | PASS |
| npm.cmd run typecheck (최종 검증에서 실행) | PASS, 기존·신규 오류 없음 |
| 보호 파일 4,820개 해시 | PASS, 변경 0개 |
| 기존 허용 파일 3개의 변경 범위 | PASS |
| 컷 PNG·연락시트 | PASS, 76장·5×5 시트 4장 |
| 렌더 소스 해시와 현재 소스 일치 | PASS, 입력 ID fdb118f818c3 |

추가로 두 MP4를 각각 순서대로 끝까지 디코딩했다. 다음 명령은 각각 종료 코드 0, 오류 출력 없음이다. 디코딩 성공은 실시간 인간 시청을 뜻하지 않는다.

```powershell
# video/에서 각 명령을 순서대로 실행
ffmpeg -nostdin -v error -xerror -i out/animatic-v4/A4_ALL.mp4 -map 0:v:0 -f null NUL
ffmpeg -nostdin -v error -xerror -i out/animatic-v4/A4_V00.mp4 -map 0:v:0 -f null NUL
```

| 산출물 | 바이트 | SHA-256 |
|---|---:|---|
| A4_ALL.mp4 | 4,903,568 | a62085228b0ffdfc608dbb80a780368e786c1485eafafe2477402503bcd45f14 |
| A4_V00.mp4 | 954,310 | 7b3e2d876ef07cfca4d9b9d34720f9130cf74d31ff1d7bb1a3fd7e928958ff33 |

실제 검증 기록: video/out/animatic-v4/verify.json. 이후 단계는 진행하지 않았다.