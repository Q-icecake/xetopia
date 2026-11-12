# V00 스타일 시안 draft-4 구현 보고서

역할: engineering — 구현 책임자. 작성일: 2026-11-11.
결과: draft-3 기반의 보강 2건, 무음 프리뷰, 정지 컷, 기술 검증 완료. 미술 승인이나 게임 통합 완료를 뜻하지 않으며 다음 단계로 진입하지 않는다.

## 완료 내용

AGENTS.md, docs/roles/engineering.md, docs/specs/V00_STYLE_DRAFT.md의 최종 draft-4 작업 지시를 읽고 단독으로 순차 구현했다. .codex-runs에서 draft-3의 exit=0 종료를 확인했고, 진행 중인 draft-4 로그는 이번 실행의 명령과 일치했다. 추가 dispatch와 다른 에이전트 실행은 없다.

목표와 허용 범위는 잠듦의 가독성, C01·C02 하단 패널과 자막 균형의 보강이다. 구현은 video/src/v00/** 및 video/src/shared/**, 출력은 video/out/v00-draft4/**, 보고서는 지정된 이 파일에만 작성했다. 기존 게임·승인 이야기·draft-1~3 출력 보존, 설치·외부 네트워크·이미지 생성·Git·오디오 추가 금지를 적용했다. 완료 조건은 지정 산출물 생성, 타입 검사, 미디어 규격 검사, 원본 해시·수정 시각 보존 확인이다.

| 요소 | 전체 프레임 | 구현 결과 |
|---|---|---|
| 연구실·AI 패널과 자막 | 0–119 | 패널 높이 430→576px, 연구실 배경·책상 다리도 하단까지 확장. 자막은 좌우 120px, 아래 24px, 중앙 정렬, 배경 불투명도 0.78의 반투명 띠. 원래 연구·AI·PROOF 동작 시점 유지 |
| 책상에 내려앉음 | 120–132 | 원본 x-idle 그대로 0→0.45rad 기울임, scaleY 1→0.85의 한 번 squash. 발 기준점을 연구실 로컬 (315,365), 책상 상판 높이에 둠 |
| 램프 소등과 정지 | 132–142 | 엎드린 자세를 유지하고 램프 빛을 한 번 1→0으로 감쇠. 반복 점멸·반복 squash 없음 |
| 수면 기호 | 142·145·148부터 | 머리 위 z 3개가 순차 등장. 각 기호는 천천히 상승하고 커지며 옅어짐. 굵은 짙은 외곽선 적용. 150프레임 확인 컷에 3개 표시 |
| 꿈·추락 연결 | 150–205 | 기존 안개·종이→분홍 반짝임·지도 진입 시점 유지. 150–165에 수면 자세를 풀어 기존 추락 자세로 연결. 꿈 배경도 하단까지 확장 |
| 지도·착지와 자막 | 200–239 | 동일한 중앙 하단 자막 적용. X를 가리지 않도록 착지 삽입 패널의 y만 300→156px 이동. 크기·카메라·212프레임 접촉·260ms 탄성식 유지 |
| C03·마지막 프레임 | 240–359 | Discover·Bubble의 위치, 카메라, 탐색, 색 복원, 소멸 시점 그대로 유지. 마지막 X 발 (84,558), 39×40, 회전 0, scale 1 |

X의 눈·색·몸 모양·atlas 프레임은 바꾸지 않았다. 수면 이후 꿈 구간의 기존 추락 경로와 착지 탄성도 유지했다. C01 0–119, C02 120–239, C03 240–359로 각 120프레임이며 전체 12초다. 승인 자막·대사는 video/src/v00/story.ts:2의 JSON 직접 import를 통해 사용한다. Research.tsx의 두 Monologue와 기존 V00Draft.tsx의 Bubble이 원문을 받는다.

## 변경 파일과 산출물

기존 수정 2개:

- video/src/v00/Research.tsx — 잠드는 자세·램프·z, 연구실/AI/꿈 패널 높이, 착지 삽입 패널 위치.
- video/src/shared/Comic.tsx — X의 선택적 scaleY 인수(기본값 1), Monologue 중앙 하단 배치.

신규 코드 3개:

- video/src/v00/preserve-draft4.mjs — 전체 작업 파일의 SHA-256·수정 시각·크기와 추가/삭제 비교.
- video/src/v00/render-draft4.mjs — 기존 설치 Chrome을 사용하는 비덮어쓰기 정지 컷·프리뷰 렌더.
- video/src/v00/verify-draft4.mjs — ffprobe, C03 비교, 하단 여백 검사, 문자열·자산·색 검증과 접촉표 생성.

신규 보고서: docs/specs/V00_STYLE_DRAFT4.report.md.
V00Draft.tsx, Root.tsx, Gyaru.tsx, story.ts, text-layout.ts, package/lock, 기존 자산 복사본과 draft-1~3 전용 스크립트·보고서는 변경하지 않았다.

최종 산출물은 video/out/v00-draft4/ 루트에 있다:

- V00_draft4_preview.mp4 — 3,261,027바이트, 무음 H.264.
- V00_draft4_contact.png — 1440×600, 대표 컷 윗줄 / 각 컷 마지막 프레임 아랫줄.
- 정지 컷 6장: V00_C01_mid.png(94), V00_C02_land.png(214), V00_C03_bubble.png(252), V00_C01_last.png(119), V00_C02_last.png(239), V00_C03_last.png(359).
- 지정 추가 컷: C01_study.png(30), C01_ai.png(70), C01_proof.png(100), C02_sleep.png(150), C02_fall.png(185).
- 수면 검수 컷: C02_sleep_start.png(120), C02_sleep_settled.png(132), C02_lamp_off.png(142), C02_z_start.png(145), C02_sleep_to_fall.png(158).
- 기존 계약 확인용 컷: C01_black(0), C01_subtitle6(6), C02_subtitle6(126), C02_before_map(199), C02_map_start(200), C02_touch(212), C03_exit(310), C03_clear(344), C03_restore_start(345), C03_restore_mid(352). 모두 PNG.
- reference-background-verified.png, reference-world-verified.png, render-result.json, preservation-before.json, preservation-result.json, verification-final/의 검사 JSON·자산 출처·출력 해시 목록.

review-initial/에는 수정 없이 통과한 최초 정지 컷 검수본을 보존했다. bundle은 같은 신규 출력 폴더 안에 있다. 기존 출력으로 쓰거나 기존 출력을 옮기지 않았다.

## 테스트와 한계

실제 실행 명령과 결과:

| 명령 | 결과 |
|---|---|
| node video/src/v00/preserve-draft4.mjs --before | 기준 4,655개 파일 기록, exit=0 |
| npm.cmd --prefix video run typecheck | tsc --noEmit 통과, exit=0 |
| node video/src/v00/render-draft4.mjs --review | 정지 컷·참조 프레임 생성, exit=0 |
| node --check video/src/v00/verify-draft4.mjs | 문법 검사 통과, exit=0 |
| node video/src/v00/render-draft4.mjs | 최종 MP4·정지 컷 생성, exit=0 |
| node video/src/v00/verify-draft4.mjs | 전체 지정 기술 검사 PASS, exit=0 |
| node video/src/v00/preserve-draft4.mjs | 보고서 포함 최종 보존 결과 확인 |

검증기에서 실행한 미디어 확인 명령:

```text
ffprobe -v error -count_frames -show_streams -show_format -of json video/out/v00-draft4/V00_draft4_preview.mp4
```

결과는 960×600, 30/1fps, 360프레임, 12.000000초, 비디오 1개, 오디오 0개다. FFmpeg의 -n 비덮어쓰기 옵션과 scale/xstack으로 접촉표를 만들었고, rgb24 디코딩으로 정지 컷을 검사했다. 전체 인수는 verify-draft4.mjs에 있다.

- C03 확인 컷 252·310·344·345·352·359프레임은 draft-3의 해당 PNG와 SHA-256이 모두 같다. C03의 전체 120프레임을 각각 비교한 것은 아니다.
- 359프레임의 게임 기본색 월드 참조 대비 평균 밝기·채도 차이는 모두 0이다. 평균 Rec.709 가중 밝기 0.3893948623, HSV 채도 0.5691373893. 실행 중 게임 HUD·동적 효과와의 전체 픽셀 동일성 주장은 아니다.
- 0프레임 RGB는 완전 검정이다. 345→352→359 밝기 복원도 통과했다.
- 연구·AI·PROOF·수면·꿈 확인 컷의 하단 검사 영역에서 빈 연보라색 픽셀은 0개다. 패널 외곽과 의도된 중앙 홈통은 검사 영역에서 제외했다.
- 줄바꿈을 다시 합치면 승인 원문과 정확히 같다. C01은 20·22자, C02는 18·21·22자로 최대 3줄이다. 보존 대상인 C03의 23·24·24자 줄 배치는 유지했다.
- 연구·AI·PROOF·수면·추락·착지·말풍선·마지막 프레임과 최종 접촉표를 직접 열어 확인했다. 핵심 그림과 자막의 겹침, z 표시, 하단 배치를 확인했다.

사용 도구는 기존 Remotion 4.0.542, C:/Program Files/Google/Chrome/Application/chrome.exe, D:/Program Files/ffmpeg/bin/ffmpeg.exe와 ffprobe.exe다. Remotion 스킬의 마크업·렌더 지침을 참고했으며 기존 소스 구조를 유지했다. 스킬 버전 4.0.534와 설치 버전 4.0.542의 차이는 기존 설치 및 실제 타입 검사·렌더 결과로 처리했다.

미검증 범위: 전체 MP4의 실시간 감상 검수, 사용자 가독성 평가, 모든 C03 프레임의 개별 비교, Phaser 통합, 게임 회귀·빌드·캠페인, 1920×1200 최종 렌더. 게임 코드를 수정하지 않아 게임 검사는 실행하지 않았다. 수면 각도·scale·타이밍 값은 소스에 명시된 설정과 정지 컷으로 확인했으며 영상에서 자세를 자동 추정한 측정값은 아니다.

## 원본 보존과 기준 해시

작업 전후 4,655개 기준 파일의 SHA-256·수정 시각·크기와 추가/삭제를 비교했다. 허용 소스 2개 외 기존 파일 변경은 없고, 신규 렌더/검증 코드와 지정 보고서만 추가됐다. 보존 스크립트 자체는 기준 스냅샷 직전에 신규 작성했다.

- game/ 및 story_handoff_cp15/: 1,347개 파일 보존.
- draft-1 출력: 509개, draft-2 출력: 558개, draft-3 출력: 819개 모두 보존.
- 원본 자료 폴더·운영 문서도 검사에 포함했다. .git, node_modules, 자동 기록되는 .codex-runs, 신규 video/out/v00-draft4는 순회에서 제외했다.
- 승인 JSON SHA-256: 19210cfd50db04a0aea5f0f0aaaa92bc0c8acc2d84cf6bde5876c7bd13ec5aa9.
- 제작 TXT SHA-256: e8857cd8709dee4c51973c4df17040dc32fc314d852b21e782536a13e8817fee.
- 작업 명세 SHA-256: 393bfddf80631183e335ff83466aacc1a76e64f7d1f9f093ba0b0c8db7d36d39.
- 입력 Research.tsx SHA-256: 658c65c8ba1027d2517065dce433246b9aaf76f34ddff901a4cc8380b2a3da63.
- 입력 Comic.tsx SHA-256: 4697fd8f0873fc25628d051281bfea3769342b599628116610d82b60df57bad6.
- 입력 및 보존 V00Draft.tsx SHA-256: 1247dcb96a6889b93eeca8efa770b19a41030f1aa465c313863ad49f1f5695fe.

재사용한 자산은 아래 3개다. 원본과 video/public/art/v00/의 동명 복사본 해시는 각각 같으며 파일 가공은 없다. atlas 자르기·확대·자세 변화는 표시 레이어에서만 수행한다.

| 원본 | 원본 및 복사본 SHA-256 |
|---|---|
| game/art/generated/island-atlas-v1.png | 49b2cba68f97e4931c6b6c8de82606f41517adb6f981690776c7dc4e8737855a |
| game/art/generated/gyaru-atlas-v1.png | 06b3898c348e6bfc4ff7a87995ea4afd8c582a690577bf87f2545d420caf87f3 |
| game/art/generated/gyaru-background-v1.png | 9fd11b51e2ef7016a867d9f009b0207cf96ac80a62378932f33048bc90591a0a |

시스템 맑은 고딕을 재사용했고 글꼴 파일 복사·다운로드는 없다.

## TODO(design)

- 강화한 수면 자세와 z, 램프 소등 순서가 실제 재생 속도에서 충분히 읽히는지 최종 감상 검수.
- 중앙 반투명 자막과 위로 옮긴 착지 삽입 패널의 미술·가독성 승인.
- 최종 글꼴 선택은 기존 미정 사항으로 유지. 음향과 게임 통합은 이번 작업에 포함하지 않는다.

## 자체 추론

- 명세의 0.35–0.5rad 범위 안에서 0.45rad, squash는 scaleY 0.85를 사용했다. 정지와 느린 호흡 중 정지를 선택했다.
- 엎드림→램프 소등→z 순서의 세부 시점을 위 표처럼 배분했고, 기존 150–165의 꿈 전환 안에서 자세를 연결했다.
- 자막 중앙 정렬로 착지 클로즈업의 X가 가려질 수 있어 삽입 패널만 144px 위로 옮겼다. 258×282 크기와 클로즈업 내용·착지 동작은 유지했다.
- C03에도 일관된 배치를 요구하는 문장과 바로 뒤의 “C03의 말풍선 위치·마지막 프레임은 바꾸지 않는다”는 지시에서는 구체적인 보존 지시를 우선했다. C03에는 별도 독백 자막이 없으므로 기존 패널 내부 말풍선을 그대로 유지했다.
- Windows의 npm.cmd와 설치된 Chrome을 사용했다. 도구 이름 차이를 이유로 확인 팝업을 띄우지 않았다.

## 명세 이탈

추가 스토리·컷 길이·문구 변경은 없다. draft-3에서 승인된 C02 추락과 200프레임 지도 진입을 유지했고 승인 JSON은 보존했다. 착지 삽입 패널의 수직 이동은 이번 자막 배치와 핵심 그림 비가림 조건을 충족하기 위한 레이아웃 조정이다.

금지 파일 수정, 설치·업데이트, 외부 네트워크 요청, 이미지 생성, Git 명령, 다른 에이전트, 오디오 추가, 최종 해상도 렌더, rendered:true 기록은 없다. 기존 로컬 렌더러 내부의 loopback 통신만 사용했다. 출력과 번들은 신규 draft-4 폴더 안에 두었다.

## 알려진 문제

- Node가 기존 text-layout.ts를 ES module로 자동 판별하며 MODULE_TYPELESS_PACKAGE_JSON 경고를 출력했다. 검증은 exit=0으로 통과했고, 경고 제거를 위한 package 변경은 하지 않았다.
- 최초 PowerShell 읽기의 한글 표시가 깨져 UTF-8로 다시 읽었다. 원본 파일 바이트는 변경하지 않았다.
- 렌더·기술 검사 실패는 없다. 기술 검증 완료가 미술 승인이나 전체 영상 감상 검수를 대신하지 않는다.

## commit 여부와 인증·연결 상태

Git 명령·stage·commit·push를 실행하지 않았다. 명세에 기록된 기준 SHA는 이번에 조회하지 않았다. 로그인·인증·외부 계정 설정·추가 DispatchDock 전달은 수행하거나 검증하지 않았다. 선택·확인 팝업 없이 지정 보고서를 저장하고 한국어 전체 내용을 stdout으로 출력한다.
