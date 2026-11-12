# V00 스타일 시안 draft-5 구현 보고서

역할: engineering — 구현 책임자. 작성일: 2026-11-11.
결과: 구현·무음 프리뷰·지정 정지 컷·기술 검사 완료. 미술 최종 승인이나 게임 통합 완료를 뜻하지 않는다.

## 완료 내용

루트 AGENTS.md, docs/roles/engineering.md, docs/specs/V00_STYLE_DRAFT.md의 마지막 draft-5 지시를 읽고 단독으로 구현했다. .codex-runs의 이전 실행은 exit=0이며, 진행 중인 draft-5 로그는 이번 실행 명령과 일치한다. 재dispatch와 다른 에이전트 실행은 없다.

목표는 draft-4 구성 요소를 재사용한 24초 시안, 비트별 타자기 자막, 명시적인 꿈 진입과 글·그림 대응이다. 소스는 video/src/v00/**, video/src/shared/**, video/src/Root.tsx만 수정·추가했다. 출력은 video/out/v00-draft5/**, 보고서는 이 파일이다. 게임·승인 이야기·기존 출력 보존, 설치·외부 네트워크·이미지 생성·Git·오디오 추가 금지를 적용했다. 완료 조건인 산출물 생성, 타입·미디어·문구·최종 프레임·보존 검사를 통과했다.

새 composition V00-draft5는 960×600, 30fps, 720프레임이다. 기존 V00-draft, SetupSilent, SetupAudio를 유지했다. 기존 Room·Core·Gyaru·Panel·ComicLayout·X와 자산 복사본을 재사용했다. 기존 Research.tsx에는 Room/Core export 및 기본값 0인 fatigue 인수만 추가했으며, 기존 composition의 연구실 대표 컷과 마지막 컷은 draft-4 출력과 바이트 단위로 같다.

| 비트 | 실제 전체 프레임, 양끝 포함 | 화면 요소·문구 대응 | 대표 PNG 프레임 |
|---|---|---|---|
| 1a | 0–94 | 느려진 연구실 낮/밤, 칠판 채움/지움, 달력 넘김, 종이·컵 축적. 달력 옆에 연도 숫자 없는 24장 더미가 점차 쌓임 | B1a: 80 |
| 1b | 95–139 | 95–103에 AI 패널 진입, 푸른 기하학 코어. 원문 두 번째 줄 시작 | B1b: 125 |
| 1c | 140–209 | LEMMA 체크 완료, 160에 PROOF COMPLETE: 00:40:00 도장. 달력 더미와 작은 타이머 대비, 연구실에 푸른 빛, 펜 멈춤. X는 노란색 유지 | B1c: 200 |
| 2a | 210–299 | X의 작은 기울기, 종이 더미 탈색·붕괴, 칠판 수식 흐려짐 | B2a: 290 |
| 2b | 300–399 | 300–316 엎드림, 약 315–328 램프 소등, 328/333/338부터 z 3개. 338부터 책상 위 f(x) = ? 종이, 344부터 노란 x 상승, 352–386 보라 소용돌이 열림, 366–399 연구실 접힘과 X 흡입 | B2b: 340, B2b_portal: 380 |
| 2c | 400–509 | 꿈 안개 속 추락, 수식 종이→분홍 반짝임. 420–437에 x가 X로 접근·겹침, 443까지 글자 소멸. 450 지도 진입, 470 착지, 260ms 감쇠 탄성과 확대 패널 | B2c: 477, B2c_merge: 434 |
| 3a | 510–569 | X가 좌우로 몸을 살피고 532부터 작은 탄성 1회. 몸 전체를 보여 주는 확대 패널, 첫 말풍선 줄 | B3a: 564 |
| 3b | 570–639 | 카메라가 맵을 훑고, 발판 가장자리 균열·꺼진 빛 아이콘을 효과 레이어로 표시. 맵 구조·물체 좌표 그대로 | B3b: 638 |
| 3c | 640–699 | 상자 1→상자 2→출구를 640/660/679에 순서대로 강조하고 상세 패널 표시. X의 작은 준비 기울기. 세 번째 말풍선 줄 완성 | B3c: 699 |
| 끝 | 700–719 | 말풍선·강조·균열·어둠·채도·패널 및 카메라를 20프레임 구간에 걸쳐 복원. 719는 draft-4 마지막 화면과 동일 | V00_draft5_last: 719 |

컷 경계는 C01 0–209, C02 210–509, C03 510–719다. 비트 표의 공유 경계 숫자는 다음 비트 시작으로 해석해 중복 프레임 없이 배치했다.

타자기 문구는 story.ts의 승인 JSON 직접 import를 사용한다. beats5.ts가 원문을 C01 [0,17,27,43], C02 [0,29,41,63], C03 [0,22,49,73]에서 slice한다. Typewriter.tsx는 공백 포함 초당 12글자, 글자별 3프레임 scale 1.25→1과 5px 상승, 이전 줄 opacity 0.6, 컷마다 초기화, 최대 3줄을 구현한다. 말풍선에도 같은 방식을 적용했다. 독백은 draft-4와 같은 좌우 120px·하단 24px 중앙 반투명 띠이며, 긴 비트를 한 줄로 유지하기 위해 26px 글꼴을 사용한다. 말풍선은 기존 좌우 경계와 28px를 유지하고 하단 112px에 고정해 X 위에 둔다.

## 변경 파일

기존 수정 2개:

- video/src/Root.tsx — V00-draft5 추가, 기존 composition 유지.
- video/src/v00/Research.tsx — 기존 Room/Core 재사용을 위한 export, 선택적 종이 붕괴·칠판 흐림 인수.

신규 소스·검사 9개:

- video/src/v00/V00Draft5.tsx — 세 컷의 720프레임 타임라인.
- video/src/v00/Research5.tsx — 느린 연구실, 달력 더미, AI와 타이머.
- video/src/v00/Dream5.tsx — 회의감, 잠듦, 종이 포털, 흡입·추락·합체·착지.
- video/src/v00/Discover5.tsx — 몸 살피기, 길·빛 효과, 목표 순회, 마지막 복원.
- video/src/v00/beats5.ts — 승인 원문 분할·비트 시점·글자 등장 계산.
- video/src/shared/Typewriter.tsx — 누적 타자기 독백·말풍선.
- video/src/v00/preserve-draft5.mjs — SHA-256·수정 시각·크기 및 추가·삭제 비교.
- video/src/v00/render-draft5.mjs — 기존 Chrome 기반 비덮어쓰기 정지 컷·MP4 렌더.
- video/src/v00/verify-draft5.mjs — 지정 계약 검사, 접촉표와 증거 JSON 생성.

신규 보고서: docs/specs/V00_STYLE_DRAFT5.report.md.
V00Draft.tsx, Gyaru.tsx, Comic.tsx, story.ts, package/lock, 기존 자산 복사본과 draft-1~4 전용 스크립트·보고서는 변경하지 않았다.

## 산출물

모든 신규 출력은 video/out/v00-draft5/ 안에 있다.

- V00_draft5_preview.mp4 — H.264 무음, 3,947,830바이트.
- V00_draft5_contact.png — 1440×900, 3×3. 위에서 아래로 C01/C02/C03, 왼쪽에서 오른쪽으로 a/b/c.
- B1a.png, B1b.png, B1c.png, B2a.png, B2b.png, B2c.png, B3a.png, B3b.png, B3c.png.
- B2b_portal.png, B2c_merge.png, V00_draft5_last.png.
- typewriter-half.png — 245프레임, B2a 29글자 중 공백 포함 15글자가 등장한 순간.
- 보조 검수 PNG: black(0), sleep-start(300), sleep-settled(316), lamp-off(328), paper-x(350), portal-inside(399), dream-start(400), fall-end(449), map-start(450), landing-touch(470), restore-start(700), restore-mid(710).
- legacy-study.png(기존 composition 30), legacy-last.png(기존 composition 359), render-result.json, preservation-before.json, preservation-result.json.
- verification-final/ — ffprobe.json, text-checks.json, frame-checks.json, asset-provenance.json, output-hashes.json, summary.json.

review-initial/은 보정 전 정지 컷 검수 이력이다. 최종 제출본은 상위 v00-draft5/ 루트 파일이다. 초기 검수에서 종이 수식이 X에 가리는 문제와 C03 확대 패널의 몸 하단 잘림을 발견해 종이와 카메라 위치를 보정했다. bundle도 각 신규 출력 폴더 안에만 작성했다.

## 테스트와 한계

| 실제 실행 명령 | 결과 |
|---|---|
| node video/src/v00/preserve-draft5.mjs --before | 5,213개 파일의 기준 기록, exit=0 |
| npm.cmd --prefix video run typecheck | 최초 구현 및 시각 보정 후 통과, exit=0 |
| node video/src/v00/render-draft5.mjs --review | 최초 정지 컷 검수본 생성, exit=0 |
| node --check video/src/v00/verify-draft5.mjs | 문법 검사 통과, exit=0 |
| node video/src/v00/render-draft5.mjs | 최종 정지 컷·프리뷰 렌더 완료, exit=0 |
| node video/src/v00/verify-draft5.mjs | 지정 기술 검사 PASS, exit=0 |
| node video/src/v00/preserve-draft5.mjs | 보고서 작성 후 최종 허용 범위·보존 재확인 |
| Get-Content -Encoding UTF8 docs/specs/V00_STYLE_DRAFT5.report.md | 이 한국어 보고서를 표준 출력으로 제출 |

검증기 내부 미디어 명령: ffprobe -v error -count_frames -show_streams -show_format -of json video/out/v00-draft5/V00_draft5_preview.mp4.
확인 결과: 960×600, 30/1fps, 720프레임, 24.000000초, 비디오 1개·오디오 0개. FFmpeg -n 및 scale/xstack으로 9장 접촉표를 만들었다.

- 명세의 최종 비트 표에서 9개 문자열을 직접 추출해 승인 JSON을 slice한 결과와 모두 비교했다. 각 컷 조각 결합은 원문과 완전히 같다. 각 비트 종료 전 모든 글자 등장, 전체 720프레임의 컷 초기화·최대 3줄, 반줄 검수 컷 15/29글자를 검사했다.
- 719프레임 PNG와 draft-4 359프레임 PNG의 SHA-256은 모두 9a2592d83403d49f6a311b184b8ca925d6ac04cc00be357458550319b74c4da7이다. 마지막 X는 발 (84,558), x-idle, 크기 39×40, 회전 0, scale 1, 불투명도 1이다.
- 기존 V00-draft의 연구실 30프레임과 마지막 359프레임도 draft-4의 해당 PNG와 바이트 단위로 같다. 기존 composition 전체 프레임을 비교한 것은 아니다.
- 0프레임은 RGB 전체 검정. 700→710→719의 평균 밝기는 0.349071→0.359248→0.389395, HSV 평균 채도는 0.357585→0.426255→0.569137이다.
- 최종 접촉표, 종이 수식, 꿈 입구, 합체, 몸 확대 패널을 직접 열어 확인했다. 초기 검수에서도 자막 누적, 잠듦·착지·반줄 타이핑 컷을 확인했다.

도구는 기존 Remotion 4.0.542, Node v26.12.1, C:/Program Files/Google/Chrome/Application/chrome.exe, D:/Program Files/ffmpeg/bin/ffmpeg.exe 및 ffprobe.exe를 사용했다. 외부 접속 없이 로컬 렌더러의 loopback 자산 제공으로 렌더했다. 설치·다운로드·업로드·인증 변경은 없다.

미검증 범위: 전체 MP4를 실시간 재생한 감상 검수, 모든 프레임의 시각·DOM 자동 측정, 사용자 가독성 평가, Phaser 통합·게임 회귀·캠페인, 1920×1200 최종 렌더. 게임 코드를 변경하지 않아 게임 검사는 실행하지 않았다. 실제 게임 HUD·동적 FX와의 전체 픽셀 동일성을 주장하지 않으며, 명세가 지정한 draft-4 마지막 PNG와 비교했다.

## 원본 보존

기준 5,213개 파일의 SHA-256·mtime·크기와 파일 추가·삭제를 비교했다. 허용 소스 2개 외 기존 파일 변화는 없다. game/ 및 story_handoff_cp15/의 1,347개 파일, draft-1 출력 509개·draft-2 출력 558개·draft-3 출력 819개·draft-4 출력 554개를 보존했다. .git, node_modules, 실행 중 wrapper가 쓰는 .codex-runs, 이번 신규 출력 폴더는 스냅샷 비교에서 제외했다. 보존 스크립트 자체는 기준 기록 직전에 신규 작성했다.

입력 기준 SHA-256:

- AGENTS.md: b05429bd6db7f3187785144df479c5e986602d186c91a62b6284170a686ae6ff
- docs/roles/engineering.md: 8e47984d4eef4b70f907624f2ea069ec3ee2059f4eee3e1d3a5b75a755686492
- docs/specs/V00_STYLE_DRAFT.md: 99e4f542733c93c97fbf6d31612535591022a1d40c94286696cc27442db67612
- 승인 JSON: 19210cfd50db04a0aea5f0f0aaaa92bc0c8acc2d84cf6bde5876c7bd13ec5aa9
- 제작 TXT: e8857cd8709dee4c51973c4df17040dc32fc314d852b21e782536a13e8817fee

재사용 자산은 game/art/generated/의 원본과 video/public/art/v00/의 동일 이름 복사본이 모두 같은 해시다. 새 이미지·글꼴 파일을 만들거나 복사하지 않았다. 소용돌이·달력·효과는 React/SVG로 그렸다.

| 자산 | SHA-256 | 가공 |
|---|---|---|
| island-atlas-v1.png | 49b2cba68f97e4931c6b6c8de82606f41517adb6f981690776c7dc4e8737855a | 표시 시 x-idle [90,89,189,195] 자르기·확대 |
| gyaru-atlas-v1.png | 06b3898c348e6bfc4ff7a87995ea4afd8c582a690577bf87f2545d420caf87f3 | 기존 Gyaru 소품 표시 재사용 |
| gyaru-background-v1.png | 9fd11b51e2ef7016a867d9f009b0207cf96ac80a62378932f33048bc90591a0a | 기존 배경·카메라·효과 레이어 재사용 |

## TODO(design), 자체 추론, 명세 이탈

- TODO(design): 시안의 포털·합체 가독성, 3줄 타자기 말풍선의 읽기 시간, 최종 글꼴·스타일·음향의 후속 검수. 이번 기술 통과를 예술적 승인으로 해석하지 않는다.
- 명세가 승인한 예외: V00은 JSON의 12초 대신 24초로 렌더했다. 승인 JSON/TXT는 수정하지 않았다. 전체 영상 길이 계획은 명세상 150→162초이며 전체 영상을 제작한 것은 아니다.
- 허용된 타이밍 조정: 3c 끝/복원 시작을 695→700으로 5프레임 늦췄다. 마지막 글자까지 약 12글자/초로 표시하고 팝을 마무리하기 위한 것으로 ±10프레임 안이며, 복원 구간은 20프레임으로 최소 15프레임을 충족한다.
- 자체 구현 판단: 긴 독백의 1비트 1줄을 위해 글꼴을 28→26px로 조정했다. 포털의 중심·반지름, 달력 더미 장수, 금 간 효과 위치는 명세 요소를 기존 패널 안에 배치하기 위한 수치다. 맵 구조·게임 상태·정답은 바꾸지 않았다.
- 스킬 지침 차이: Remotion 스킬 4.0.534와 설치 4.0.542의 차이는 기존 API와 실제 타입·렌더 검사로 처리했다. 사용자 지정 무설치·무네트워크·파일 출력 범위를 우선해 captions 패키지 설치, 외부 예제 취득, 별도 Studio UI 실행을 하지 않았다. 기존 React/Remotion으로 타자기를 구현했다.
- 최초 PowerShell 읽기가 기본 인코딩으로 깨져 UTF-8로 다시 읽었다. 파일 자체를 변환하지 않았다.

## 알려진 문제, 인증·연결, commit 여부

검증 중 Node가 beats5.ts를 ES module로 재해석한다는 MODULE_TYPELESS_PACKAGE_JSON 경고를 출력했다. exit=0이며 검사는 통과했다. 경고 제거를 위해 package.json의 모듈 설정을 변경하지 않았다.

외부 인증·계정 연결은 사용하거나 검증하지 않았다. 로컬 Chrome 렌더는 성공했다. Git 명령·stage·commit·push는 실행하지 않았고 HEAD도 새로 조회하지 않았다. 설치, 다른 에이전트, 이미지 생성, 유료 API, 외부 게시·업로드는 없다. 다음 제작 단계로 자동 진입하지 않는다.
