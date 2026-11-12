# V00 스타일 시안 draft-3 구현 보고서

역할: engineering — 구현 책임자. 작성일: 2026-11-11.
결과: draft-3 구현·무음 프리뷰·정지 컷·기술 검증 완료. 미술 승인과 게임 통합은 별도이며 다음 단계로 진입하지 않는다.

## 완료 내용

AGENTS.md, docs/roles/engineering.md, docs/specs/V00_STYLE_DRAFT.md의 draft-3 작업 지시를 읽고 단독 순차 작업했다. 이전 draft-1·2 실행은 exit=0으로 종료됐으며, .codex-runs의 draft-3 로그는 이번 실행임을 확인했다. 추가 dispatch나 다른 에이전트 실행은 없다.

기존 V00-draft composition의 960×600, 30fps, 360프레임을 유지했다. C01 0–119, C02 120–239, C03 240–359로 각 컷은 4초다. React/SVG/CSS로 새 그림을 작성하고 기존 Panel, ComicLayout, Monologue, Bubble, X, Gyaru를 재사용했다.

| 그림으로 표현한 요소 | 전체 프레임 | 구현 내용 |
|---|---|---|
| 검은 화면에서 연구실 등장 | 0–8 | 0은 완전 검정, 8에 배경 페이드 완료. 자막은 6에 완전히 표시 |
| X의 오랜 연구 | 0–60 | 원본 x-idle, 책상·램프·종이·펜·칠판·달력·창문·책장. 낮밤 교대, 칠판 기호 채움/지움, 달력 넘김, 종이 더미와 빈 컵 증가. 연도 숫자 없음 |
| 연구 동작과 정지 | 0–79 / 80–119 | 작은 기울기와 펜 움직임 후 정지. X의 외형에 소품을 붙이지 않음 |
| AI 패널 침입과 증명 | 50–80 | 오른쪽 패널, 푸른 고리·정육면체·스캔선. 일반 LEMMA α/β/γ의 체크가 58·67·76에 순서대로 등장 |
| PROOF 도장과 색 대비 | 80–119 | PROOF COMPLETE: 00:40:00 표시. 80–104에 차가운 빛이 연구실을 덮고 종이는 회청색이 됨. X는 효과 위에서 원래 노랑 유지 |
| 잠든 X와 꺼지는 램프 | 120–165 | 같은 연구실에서 부드럽게 squash. 램프는 한 번 천천히 꺼지고 종이는 떠오름 |
| 꿈 안개·추락·분홍 반짝임 | 150–205 | 연구실과 패널 테두리가 보라 안개로 사라짐. X는 아래로 이동하고 수식 종이가 분홍 반짝임으로 바뀜. 200–205에는 지도 위의 안개가 사라지며 X는 안개 위에 표시 |
| 갸루 지도와 착지 | 200–239 | 200부터 지도 표시, 212에 바닥 도달. draft-2의 전경/착지 클로즈업 패널과 260ms 감쇠 사인 탄성식, scaleX +0.09 / scaleY −0.07 재사용 |
| 상자·출구 탐색과 화면 열림 | 240–359 | draft-2 Discover의 카메라·상세 패널·색 복원 그대로. 말풍선 왼쪽만 이동하고 꼬리를 X 쪽으로 보정 |
| 마지막 계약 | 359 | X 발 (84,558), 39×40, 회전 0, scale 1. 테두리·말풍선·시안 색 보정 없음 |

C03 말풍선 left는 16→44px다. 최초 패널 내부 왼쪽 경계 20px에서 24px 떨어지며 패널이 열릴수록 여백이 커진다. 상자·출구와 말풍선이 겹치지 않는 것을 정지 컷으로 확인했다.

## 변경 파일과 산출물

기존 수정 2개:

- video/src/v00/V00Draft.tsx — C01·C02를 새 연구/꿈 장면에 연결. C03과 참조 입력 유지.
- video/src/shared/Comic.tsx — 말풍선 왼쪽 여백과 꼬리 위치 보정.

신규 코드 4개:

- video/src/v00/Research.tsx — 연구실·AI·꿈·착지 전환 그림과 프레임 애니메이션.
- video/src/v00/render-draft3.mjs — 설치된 Chrome을 이용하는 비덮어쓰기 렌더.
- video/src/v00/verify-draft3.mjs — 미디어 규격·문자열·색·기존 마지막 프레임 비교 및 접촉표 생성.
- video/src/v00/preserve-draft3.mjs — 작업 전후 SHA-256·수정 시각·크기·파일 목록 비교.

신규 보고서: docs/specs/V00_STYLE_DRAFT3.report.md.
Root.tsx, package.json, package-lock.json, Gyaru.tsx, story.ts, 기존 자산 복사본, draft-1·2 소스 전용 렌더/검사 스크립트 및 보고서는 변경하지 않았다.

최종 산출물은 video/out/v00-draft3/ 루트에 있다:

- V00_draft3_preview.mp4
- V00_draft3_contact.png — 대표 컷 윗줄 / 각 컷 마지막 프레임 아랫줄, 3열×2행.
- V00_C01_mid.png(94), V00_C02_land.png(214), V00_C03_bubble.png(252).
- V00_C01_last.png(119), V00_C02_last.png(239), V00_C03_last.png(359).
- C01_study.png(30), C01_ai.png(70), C01_proof.png(100), C02_sleep.png(140), C02_fall.png(185).
- 추가 QA 컷: C01_black(0), C02_before_map(199), C02_map_start(200), C02_touch(212), C01_subtitle6(6), C02_subtitle6(126), C03_exit(310), C03_clear(344), C03_restore_start(345), C03_restore_mid(352). 확장자는 모두 .png.
- reference-background-verified.png, reference-world-verified.png.
- preservation-before.json, preservation-result.json, render-result.json 및 verification-final/의 검증 JSON과 output-hashes.json.

review-initial/은 최초 정지 컷 검수본, review-before-transition/은 200–205프레임의 안개 보완 전 중간 렌더다. 이번 작업에서 만든 중간 자료도 보존했으며 최종 판정에는 루트 산출물과 verification-final/만 사용한다. draft-1·2 출력에는 쓰지 않았다.

## 테스트와 한계

실제 실행 명령과 결과:

1. node video/src/v00/preserve-draft3.mjs --before — 3,831개 파일 기준 스냅샷 저장, exit=0. 보존 검사 스크립트 자체는 스냅샷 직전에 신규 작성했다.
2. npm.cmd --prefix video run typecheck — 최초 구현 및 전환 보완 후 각각 PASS, tsc --noEmit, exit=0.
3. node video/src/v00/render-draft3.mjs --review — 정지 컷·참조 프레임 렌더 성공, exit=0.
4. node video/src/v00/render-draft3.mjs — 최초 및 전환 보완 후 최종 MP4·정지 컷 렌더 성공, exit=0. 최초 결과는 별도 중간 폴더에 보존했다.
5. node --check video/src/v00/verify-draft3.mjs — 문법 검사 PASS, exit=0.
6. node video/src/v00/verify-draft3.mjs — 최초 및 전환 보완 후 최종 검사 PASS, exit=0.
7. node video/src/v00/preserve-draft3.mjs — 보고서 저장 후 보존 결과 갱신. 허용된 소스 2개 수정과 신규 소스/보고서만 있으며 예상 밖 변경 0개.

검증기가 실제 실행한 ffprobe 인수는 다음과 같다:

```text
ffprobe -v error -count_frames -show_streams -show_format -of json video/out/v00-draft3/V00_draft3_preview.mp4
```

결과: 960×600, 30/1fps, 360프레임, 12.000000초, 비디오 1개, 오디오 0개. FFmpeg -nostdin -v error -n과 scale/xstack으로 접촉표를 생성했고 rgb24 디코딩으로 색을 비교했다. 전체 인수는 verify-draft3.mjs에 남겼다.

- 0프레임 RGB가 모두 0인 것을 검사했다.
- 359프레임 PNG는 draft-2의 V00_C03_last.png와 SHA-256이 같다.
- C03 대표 프레임의 말풍선 위쪽 390행은 draft-2와 픽셀이 같다.
- 최종 프레임과 게임 기본색 월드 참조의 평균 밝기·채도 차이는 모두 0이다. 평균 Rec.709 가중 밝기 0.3893948623, 평균 HSV 채도 0.5691373893. 선형광 변환 전 RGB 기준이다.
- 345→352→359의 평균 밝기는 0.2065146870→0.2959754571→0.3893948623으로 복원된다.
- video/src/v00/story.ts:2에서 승인 JSON을 직접 import하고, Research.tsx와 V00Draft.tsx에서 해당 자막·대사를 사용한다. 줄들을 합치면 승인 원문과 정확히 일치하는지 검사했다. 최대 3줄이며 기존 C03의 23·24·24자 줄 배치를 유지했다.
- 연구·AI·증명·수면·추락·착지·말풍선·마지막 프레임, 최종 접촉표와 지도 진입 컷을 직접 열어 확인했다.

설치된 Remotion 4.0.542, C:/Program Files/Google/Chrome/Application/chrome.exe, D:/Program Files/ffmpeg/bin의 ffmpeg/ffprobe를 사용했다. 참조 스킬 버전 4.0.534와 런타임 버전 차이는 기존 설치와 실제 타입 검사/렌더로 확인했다. 새 설치·다운로드는 없다.

검증하지 않은 범위: 전체 MP4를 실시간으로 재생하는 감상 검수, 사용자 가독성 평가, Phaser 통합, 게임 테스트·빌드·전체 캠페인, 1920×1200 최종 제작 렌더. 실행 중 게임 HUD/동적 FX와 전체 픽셀이 같다는 주장은 하지 않는다.

## 원본 보존과 자산

3,831개 기준 파일의 SHA-256·수정 시각·크기를 비교하고 추가·삭제 여부를 검사했다. game/와 story_handoff_cp15/의 1,347개 파일, draft-1 출력 509개, draft-2 출력 558개는 모두 동일하다. 원본 자료 폴더와 운영 문서도 검사 범위에 포함했다. .git, node_modules, 실행 중 자동 기록되는 .codex-runs, 이번 신규 출력 디렉터리는 스냅샷 순회에서 제외했다. 검사 스크립트의 허용 목록 밖 변경은 0개다.

- 승인 JSON SHA-256: 19210cfd50db04a0aea5f0f0aaaa92bc0c8acc2d84cf6bde5876c7bd13ec5aa9
- 제작 TXT SHA-256: e8857cd8709dee4c51973c4df17040dc32fc314d852b21e782536a13e8817fee

기존 자산 복사본 3개를 그대로 사용했으며 원본과 복사본의 SHA-256도 각각 같다:

| 원본 → 복사본 | SHA-256 |
|---|---|
| game/art/generated/island-atlas-v1.png → video/public/art/v00/island-atlas-v1.png | 49b2cba68f97e4931c6b6c8de82606f41517adb6f981690776c7dc4e8737855a |
| game/art/generated/gyaru-atlas-v1.png → video/public/art/v00/gyaru-atlas-v1.png | 06b3898c348e6bfc4ff7a87995ea4afd8c582a690577bf87f2545d420caf87f3 |
| game/art/generated/gyaru-background-v1.png → video/public/art/v00/gyaru-background-v1.png | 9fd11b51e2ef7016a867d9f009b0207cf96ac80a62378932f33048bc90591a0a |

자산 바이트 가공은 없고 atlas 프레임 자르기·확대는 표시 레이어에서만 수행했다. 새 소품은 코드로 그렸으며 시스템 맑은 고딕을 재사용했다.

## TODO(design)

- 수십 년의 연구와 AI의 속도 대비가 4초 안에 충분히 읽히는지 미술·리듬 검수.
- 최종 글꼴과 자막 가독성, 수면 squash·추락·지도 진입의 감상 검수.
- 음향 구성과 게임 통합은 별도 후속 범위. 이번 결과는 무음 스타일 시안이다.

## 자체 추론

- 명세의 예시에 따라 AI를 고리·정육면체·스캔선으로 구현했다. 증명 표시는 일반 기호만 사용하며 게임 문제 데이터나 정답을 가져오지 않았다.
- 명세가 제시한 프레임 범위 안에서 체크 시점 58/67/76, 착지 접촉 212를 세부 구현값으로 정했다. 코드 소품의 반복과 누적으로 시간을 표현하고 연도 표시는 하지 않았다.
- C03 여백 24px는 패널 내부 경계 기준으로 계산했다. 초기 바깥 위치 12px + 테두리 8px + 여백 24px = 말풍선 left 44px다.
- Windows의 npm.cmd와 기존 Chrome 실행 파일을 사용했다. 보안 정책이나 브라우저 설정을 바꾸지 않았다.

## 명세 이탈

승인 JSON의 C01 visualAction에 있던 추락은 이번 draft-3 지시에 따라 C02로 이동했고 갸루 지도는 200프레임부터 표시한다. JSON 원문은 그대로 보존했다. 이는 명세가 승인한 연출 변경이다.

금지된 파일 수정·패키지 설치·외부 네트워크 접근·이미지 생성·Git 명령·다른 에이전트·오디오 추가·최종 해상도 렌더·rendered:true 기록은 없다. 렌더에 필요한 로컬 loopback 통신만 사용했다. 영상 소스/출력은 video/ 안에, 요청된 보고서만 지정 docs/specs/ 경로에 작성했다.

## 알려진 문제

- Node가 기존 text-layout.ts를 ES module로 자동 판별하며 MODULE_TYPELESS_PACKAGE_JSON 경고를 출력한다. 최종 검사는 exit=0이다. 경고 제거를 위한 package 설정 변경은 하지 않았다.
- 최초 PowerShell 읽기에서 한글 인코딩이 깨져 UTF-8로 재읽었다. 원본 파일 바이트는 변경하지 않았다.
- 최초 렌더 검토 후 200–205프레임의 지도 진입에 꿈 안개를 추가해 전환 구간을 보완했다. 중간 결과를 보존하고 최종 렌더/검증을 다시 수행했다.
- 기술 검증 완료가 미술 승인이나 전체 동영상 감상 검수를 뜻하지는 않는다.

## commit 여부와 인증·연결 상태

Git 명령, stage, commit, push 모두 실행하지 않았다. 명세에 기록된 기준 SHA 93f5e9feec69dc9066000d43fe975b0ba82daf01은 이번에 재조회하지 않았다. 로그인·인증·외부 계정 설정·추가 DispatchDock 전달은 수행하거나 검증하지 않았다. 선택/확인 팝업 없이 요청된 draft-3 범위에서 종료한다.
