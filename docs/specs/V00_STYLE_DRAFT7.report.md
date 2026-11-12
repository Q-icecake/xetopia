# V00 draft-7 구현 보고서

- 역할: engineering — 구현 책임자, Codex 단독 순차 작업.
- 기준일: 2026-11-11.
- 결과: **구현 및 지정 기술 검사 PASS.** 미술·리듬의 최종 승인은 design 검수 대상이다.
- 목표: `V00_STYLE_DRAFT.md`의 draft-7 릴레이 바통 시안을 960×600 / 30fps / 900프레임 / 무음으로 구현한다.
- 허용 범위: 새 `video/src/v00/**`, Root의 draft7 등록, package의 scripts, `video/out/v00-draft7/**`, 본 보고서. shared와 public 자산은 기존 파일을 읽기만 했다.
- 금지 준수: 게임·승인 JSON/TXT·기획 문서·기존 시안 수정, 패키지 설치, 외부 네트워크·다운로드, Git 명령, 다른 에이전트, 오디오, 최종 1920 렌더를 수행하지 않았다.
- 완료 기준: 지정 MP4·PNG·contact 산출, typecheck, 문자열 결합, ffprobe, 마지막 프레임 동일성, 보호 파일 보존 검사. 아래 근거로 충족했다.

## 완료 내용과 산출물

- `video/out/v00-draft7/V00_draft7_preview.mp4`: 4,096,422 bytes, H.264, 960×600, 30/1 fps, 900프레임, 30.000초, 오디오 스트림 0.
- `V00_draft7_contact.png`: 10비트 대표 컷, 2열×5행.
- 대표 PNG: `B1a.png`, `B1b.png`, `B1c.png`, `B2a.png`, `B2b.png`, `B2c1.png`, `B2c2.png`, `B3a.png`, `B3b.png`, `B3c.png`.
- 확인 PNG: `B1a_relay.png`, `B1b_podium.png`, `B2a_ai_runner.png`, `B2b_baton_break.png`, `B3b_pieces_to_chests.png`.
- `V00_draft7_last.png`: 899프레임. X 발 (84,558), 원래 게임 색과 위치로 복원.
- 추가 확인: `merge-check.png`(575), `landing-check.png`(603), `gamma-check.png`(344), `restore-check.png`(890), 기존 composition 비교 PNG 4장.
- 첫 렌더와 번들은 같은 허용 출력 폴더의 `review-initial/`에 보관했다. 최종 루트 출력은 상자 조각 장면의 카메라 구도와 비증명 주자 회색 처리를 수정한 두 번째 렌더다.

MP4 SHA-256: `f8c42906685ae8a652860fa4492b7fe5f1cfe3a86515e1952a15975b3789167d`.

## 변경 파일

기존 파일 수정 2개:

- `video/src/Root.tsx`: V00Draft7 import와 `V00-draft7` 등록 한 줄만 추가.
- `video/package.json`: `render:v00-draft7` script만 추가. 의존성과 lock은 무변경.

새 구현·검사 파일 13개:

- `video/src/v00/relay-script.ts`: 명세 코드 블록에서 추출한 10개 문자열, 비트 경계, 합체·γ 시점.
- `video/src/v00/V00Draft7.tsx`: C01/C02/C03 composition 구성.
- `video/src/v00/RelayArt7.tsx`: 기호 주자·바통·조각·시상대·홈 도형.
- `video/src/v00/Research7.tsx`: 릴레이, 1인용 시상대, 연구 타임랩스, AI 결승.
- `video/src/v00/Calendar7.tsx`: draft-6 책상 위 달력 더미를 새 파일로 분리.
- `video/src/v00/DreamPrimitives7.tsx`: draft-6 잠들기·소용돌이·추락 그림을 새 파일로 분리. 새 문구의 합체 시점 적용.
- `video/src/v00/Dream7.tsx`: 바통 낙하·4조각·꿈 진입·600프레임 착지.
- `video/src/v00/Discover7.tsx`: 몸 살피기·끊긴 트랙·조각의 상자 진입·원상 복원.
- `video/src/v00/Typewriter7.tsx`: 12자/초, 3프레임 팝, 이전 줄 0.6, 최대 3줄.
- `video/src/v00/prepare-draft7.mjs`: 명세 문자열 추출과 재사용 그림의 새 파일 생성. 기존 파일 덮어쓰기 금지.
- `video/src/v00/render-draft7.mjs`: 설치된 Chrome을 사용하는 로컬 렌더와 비교 컷 생성.
- `video/src/v00/verify-draft7.mjs`: 문자열·타이밍·등록 범위·영상·PNG 동일성 검사와 contact 생성.
- `video/src/v00/preserve-draft7.mjs`: 파일 SHA-256·크기·수정 시각 보존 비교.

추가 산출물은 `video/out/v00-draft7/**`와 본 보고서다. `video/src/shared/**` 변경은 **0개**이며 새 이미지·글꼴·음원을 도입하지 않았다.

## 비트별 실제 프레임과 화면

범위는 양 끝 포함. 문자열 타자기는 2.5프레임/글자다.

| 비트 | 실제 범위 | 대표 PNG 프레임 | 화면 요소 |
|---|---:|---:|---|
| B1a | 0–104 | 103 | ? → X → ∞ → 말풍선, 노란 바통 전달, 구간 표지와 지나간 트랙 점등 |
| B1b | 105–199 | 198 | 결승 쪽 카메라 이동, 1인용 시상대·트로피·한 칸 기록판, 증명 스포트라이트, 다른 주자 회색 처리 |
| B1c | 200–299 | 299 | 낮밤·칠판·달력·종이·컵, 책상 위 X보다 높은 달력 더미, 노란 바통, 벽 쪽 시상대 실루엣 |
| B2a | 300–389 | 389 | AI 기하 주자 질주, 결승 통과와 기록칸 파랑, 큰 타이머·막대, LEMMA와 PROOF |
| B2b | 390–469 | 469 | 418프레임 바통 충돌, 분홍·청록·흰빛 금색·보라 4조각, 종이 퇴색·붕괴, 1회 파동 |
| B2c1 | 470–539 | 530 | 잠듦·램프 꺼짐·z, f(x) 종이, x 발광과 보라 소용돌이, 조각 동반 진입 |
| B2c2 | 540–629 | 610 | 굵은 노란 x와 X가 575에 합체, 빛 고리 1회, 600에 착지, 퐁은 몸 위 바깥, 조각은 위로 흩어짐 |
| B3a | 630–699 | 698 | 클로즈업·기우뚱, 652부터 약 260ms 탄성 1회 |
| B3b | 700–789 | 789 | 발밑 빛길 → 어두운 점선, 출구 홈, 분홍 반쪽 두 개가 상자에 777/787에 도착·각 1회 반짝임 |
| B3c | 790–889 | 881 | 상자1 → 상자2 → 출구 홈 강조, 도약 준비 기울기, 마지막 글자 880에 등장 |
| 복원 | 880–899 | 899 | 말풍선·효과·테두리·채도·카메라 원상 복원. B3c 끝과 겹치는 페이드 |

B3c의 기본 800–879 구간은 37글자 전체를 12자/초로 표시하기에 짧았다. 명세의 ±10프레임 허용에 따라 시작을 790으로, 비트 끝을 890(배타적)으로 정했다. 복원 시작 880과 마지막 프레임 899는 유지했다. 마지막 글자 등장 직후 페이드가 시작되므로 읽기 여유는 design 검수 항목이다.

γ 체크와 진행 막대 100%는 모두 **344프레임**이다. 새 대사의 ‘X’ 중 X는 인덱스 14이므로 `540 + ceil(14 × 2.5) = 575`에 합체한다.

## 새로 그린 요소와 재사용

새 SVG/CSS 요소: 노란 막대 바통, ?·∞·말풍선 주자, 4개 레인 표지, 1인용 단상·트로피·∎ 한 칸 기록판, AI 큐브와 회로·빛줄기, 4색 조각, 분홍 반쪽 두 개, 빈 바통 홈, 발판 위 빛길/어두운 점선, 단발 충돌·상자 반짝임.

X는 기존 `shared/Comic.tsx`의 불투명 `x-idle`만 재사용한다. 기존 `Room`, `Core`, `Gyaru`를 읽기 전용으로 사용한다. 게임 맵·물체·정답·판정 코드는 연결하거나 수정하지 않았다. 잠드는 자세는 이동·회전으로 정착시키며 별도 squash를 추가하지 않았다. 탄성 impulse는 착지와 B3a의 1회뿐이다.

기존 `video/public/art/v00/`의 `island-atlas-v1.png`, `gyaru-atlas-v1.png`, `gyaru-background-v1.png`를 무변경 재사용했다. 시스템 맑은 고딕을 사용하며 글꼴 복사·다운로드는 없다.

## 실제 실행 명령과 검사 결과

| 실행 | 결과 |
|---|---|
| `node video/src/v00/preserve-draft7.mjs --before` | 기준 6,623개 파일의 해시·크기·수정 시각 기록 |
| `node video/src/v00/prepare-draft7.mjs` | PASS, 코드 블록에서 B1a~B3c 10조각 직접 추출. ␠ 표시는 실제 공백 하나로 변환, 설명 괄호는 문자열에서 제외 |
| `npm.cmd --prefix video run typecheck` | PASS. 최초 구현 후 및 시각 수정 후 실행, exit 0 |
| `node video/src/v00/verify-draft7.mjs --static` | 최초 B3c 표시시간 검사 실패 → 허용 경계 조정 후 PASS |
| `npm.cmd --prefix video run render:v00-draft7` | 첫 렌더 및 수정 렌더 모두 exit 0. 최종 900프레임 완성 |
| `node video/src/v00/verify-draft7.mjs` | PASS, exit 0. 문자열 9줄·10조각, Root/package 추가 범위, ffprobe, PNG 동일성, contact 생성 |
| `node video/src/v00/preserve-draft7.mjs` | PASS, 허용 밖 변경 0. 보고서 작성 후 최종 검사도 실시 |

검사 스크립트의 실제 ffprobe 인수: `ffprobe -v error -count_frames -show_streams -show_format -of json video/out/v00-draft7/V00_draft7_preview.mp4`. 결과는 `ffprobe.json`에 저장했다. `ffmpeg -nostdin -v error -n`으로 10개 PNG를 각각 480×300으로 축소하고 xstack으로 contact를 만들었다.

문자열 검사는 실행 시 명세 코드 블록을 다시 읽어 `relayText`와 비교하고, B2c1+B2c2를 합친 원문 9줄을 확인한다. 결과: `text-timing-verification.json`. 따옴표 ‘ ’와 B2c1 끝 공백 한 개를 보존했다.

마지막 프레임과 기존 출력 비교: `frame-checks.json`의 5개 비교 모두 byte-identical. draft7 899와 draft6 719의 SHA-256은 `9a2592d83403d49f6a311b184b8ca925d6ac04cc00be357458550319b74c4da7`이다. 마지막 장면은 기존 `Discover6`의 실제 렌더 트리를 Freeze로 재사용하며 PNG를 영상에 삽입한 것이 아니다.

시각 확인: contact 전체와 B1a/B1b/B1c/B2a, 소용돌이, 바통 파손, x 합체, 착지, 조각의 상자 이동, 마지막 말풍선의 실제 PNG를 열어 확인했다. 첫 렌더에서 상부 상자가 잘리는 구도를 발견하여 B3b 카메라를 전체 맵 구도로 수정했다. 전체 MP4를 사람처럼 연속 재생하여 관람한 검수는 아니다.

## 원본 보존과 입력 해시

`preservation-before.json` / `preservation-result.json`이 근거다. baseline 6,623개 중 보호 폴더 파일 1,378개, 기존 draft 출력 파일 3,830개를 포함한다. 기존 허용 파일 2개 외 해시·크기·수정 시각 변경은 없다. 새 파일과 보고서는 허용 경로에만 존재한다. `.git`, `node_modules`, `.codex-runs`는 비교 대상에서 제외했다.

| 읽기 전용 기준 | SHA-256, 전후 동일 |
|---|---|
| AGENTS.md | `b05429bd6db7f3187785144df479c5e986602d186c91a62b6284170a686ae6ff` |
| docs/roles/engineering.md | `8e47984d4eef4b70f907624f2ea069ec3ee2059f4eee3e1d3a5b75a755686492` |
| docs/specs/V00_STYLE_DRAFT.md | `640d0f03c47c0b1158c7b89dd3f75afcecc80ab59d97f0814d43b2dd783d2c42` |
| docs/planning/XETOPIA_STORY_RELAY_DRAFT1.md | `0e02b300885849ce39aeff98c2f97516bef9099a4775c3e67f906ef0a9f80a25` |
| story_handoff_cp15/XETOPIA_APPROVED_STORY.json | `19210cfd50db04a0aea5f0f0aaaa92bc0c8acc2d84cf6bde5876c7bd13ec5aa9` |
| story_handoff_cp15/XETOPIA_GEMINI_PRODUCTION.txt | `e8857cd8709dee4c51973c4df17040dc32fc314d852b21e782536a13e8817fee` |

shared 및 기존 v00 소스는 모두 보존됐다. Root에서 새 import와 새 등록만 제거한 문자열의 해시가 baseline과 같고, package에서 새 script만 제거한 문자열의 해시도 baseline과 같다. 기존 등록 `V00-draft`, `V00-draft5`, `V00-draft6`, Setup 두 개는 모두 유지했다. draft-2~4의 별도 composition ID는 작업 전에도 없었으며, 해당 역사적 출력은 전부 보존했다. 기존 composition 전체 프레임의 재렌더 검사가 아니라, 소스 보존과 기존 composition 대표/마지막 컷 재렌더 비교를 근거로 한다.

## 자체 추론과 명세 해석

- 릴레이 기획 문서의 제목/표에는 24초와 ∎ 주자가 남아 있지만, 같은 문서의 메모 및 최신 draft-7 지시는 30초와 노란 X를 지정한다. V00에는 최신 구체 지시를 적용하고 원문은 보존했다.
- 승인 JSON의 기존 12초·대사는 읽기 전용 보존 기준이다. 이번 V00 문구·30초는 사용자가 지정한 draft-7 절을 적용했다.
- C02가 네 조각이므로 컷 내부 최대 3줄 규칙을 유지하기 위해 최근 3줄만 남긴다. 이전 줄 opacity 0.6, 컷 경계에서 초기화한다.
- 긴 줄은 자막 띠 위치를 유지하면서 글자 수에 따라 글꼴 크기를 제한했다. 팝 효과나 공백·문구는 변경하지 않았다.
- 명세상 네트워크 금지에 따라 외부 서비스/Studio UI를 열지 않고, 기존 로컬 Chrome과 로컬 번들 렌더 경로만 사용했다. 브라우저 다운로드, sandbox 우회 옵션, 환경/인증 변경은 없다.
- `.codex-runs/`에서 이전 draft-6의 exit 0과 현재 draft-7 로그가 이번 작업의 진행 메시지와 일치하는 것을 확인했다. 다른 실행을 새로 dispatch하지 않았다.

## TODO(design), 알려진 문제와 미검증 범위

- 최종 글꼴, 릴레이 장면의 미술 완성도, 자막 읽기 리듬은 design 검수 대상이다. 특히 B3c 마지막 글자는 880에 완성되고 899까지 페이드하므로 별도 정지 유지 시간이 짧다.
- 잠들기 장면은 이전 draft-6의 그림을 재사용해 작은 달력 더미가 벽 달력 아래에 남는다. 연구/AI 대조 장면의 높은 더미와 다르게 보이는 연결감은 design 검토 대상으로 남긴다.
- 기술 검증을 게임 통합, 사용자 최종 렌더 승인, V01~V24 제작 완료로 해석하지 않는다. 게임 테스트·최종 해상도·오디오·배포 검사는 범위 밖이다.
- Node가 TypeScript 직접 import에 `MODULE_TYPELESS_PACKAGE_JSON` 경고를 출력했다. 실행과 검사는 성공했다. package 수정 권한이 scripts에 한정되어 `type` 필드를 추가하지 않았다.
- 초기 일회성 `node --input-type=module -e ...` 타이밍 조회는 PowerShell 인수의 따옴표 전달 때문에 `SyntaxError: Unexpected token '.'`로 실패했다. 조회를 허용 경로의 검사 스크립트로 옮겨 해결했다. 렌더/애플리케이션 오류는 아니며 설정을 변경하지 않았다.
- 샌드박스 렌더 실패는 발생하지 않았다. 인증·외부 연결은 시도/검증하지 않았다.
- 허용 경로 밖 수정 및 승인 범위 이탈은 없다. 새 composition 등록 외 기존 composition 구조는 변경하지 않았다.

## commit 여부

Git 명령을 한 번도 실행하지 않았다. stage/commit/push 없음. 현재 HEAD/인증 상태는 이번 작업에서 확인하지 않았다. 보고 후 이 단계에서 종료하며 다음 단계로 자동 진입하지 않는다.
