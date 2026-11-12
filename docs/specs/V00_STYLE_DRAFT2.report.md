# V00 스타일 시안 draft-2 구현 보고서

역할: engineering — 구현 책임자. 2026-11-11.
결과: 요청된 draft-2 구현·프리뷰·기술 검사 완료. Claude design/사용자 스타일 검수 대기. 최종 제작 승인이나 게임 통합 완료를 뜻하지 않는다.

## 완료 내용

- 루트 AGENTS.md, docs/roles/engineering.md, V00_STYLE_DRAFT.md 전체와 Claude design 검토·draft-2 작업 지시를 읽고 단독 순차 작업했다. .codex-runs의 이전 두 실행은 exit=0으로 끝났고 draft-2 기록은 현재 실행임을 확인했다. 중복 dispatch와 다른 에이전트 실행은 없었다.
- C01: 초고지 / 푸른 PROOF COMPLETE: 00:40:00 / 보라 안개 속 추락 X의 3개 패널. 8px 짙은 외곽선과 12px 홈통, 순차 등장. X는 패널이 완전히 나타난 76프레임부터 표시하며 높이 112px(화면 높이의 18.7%)이다.
- C02: 갸루 전경과 왼쪽 아래 착지 클로즈업 패널. 같은 X 착지를 2.8배로 보여 주고 기존 260ms 탄성식과 최대 기울기 ±0.045rad를 유지했다.
- C03: 첫 상자 → 둘째 상자 → 출구를 훑는 상세 패널과 월드 패널을 풀스크린으로 연다. 전체 프레임 332에 테두리가 사라지고, 말풍선은 344에 사라진다. 마지막 15프레임인 345–359에 시안용 어둠·채도·비네트가 1→0으로 복원된다.
- 마지막 359프레임: 시안용 색 보정, 만화 테두리, 말풍선 없음. X는 x-idle, 발 (84,558), 크기 39×40, 회전 0, scale 1, alpha 1이다. 게임 기본 배경 틴트와 잠긴 출구의 원래 색은 유지한다.
- 자막 23→28px, 말풍선 25→28px. 독백은 각 컷 로컬 6프레임에 완전히 보이고 119까지 유지한다. 말풍선은 X 바로 위에 배치하여 두 상자와 출구를 가리지 않는다.
- V00-draft composition과 SetupSilent/SetupAudio 등록을 유지했다. 960×600·30fps·각 컷 120프레임·전체 360프레임·무음이며, 대사·자막·순서·길이·게임 상태 계약은 바꾸지 않았다.

## 변경 파일과 산출물

기존 수정 3개:

- video/src/shared/Comic.tsx — 재사용 패널 레이아웃, 글자 및 말풍선 배치.
- video/src/v00/Gyaru.tsx — 연출 강도/참조 카메라, X 위에 효과가 올라가지 않는 레이어 순서, 게임 고유 색 표현.
- video/src/v00/V00Draft.tsx — draft-2의 세 컷과 렌더 검수용 참조 입력.

신규 코드 3개:

- video/src/shared/text-layout.ts — 승인 문자열을 기존 공백에서만 분할하는 최대 3줄 배치.
- video/src/v00/render-draft2.mjs — 기존 Chrome을 사용한 비덮어쓰기 정지 컷/MP4/참조 렌더.
- video/src/v00/verify-draft2.mjs — 보존, ffprobe, 접촉표, 문자열, 평균 밝기·채도 검증.

신규 보고서: docs/specs/V00_STYLE_DRAFT2.report.md.
Root.tsx, package.json, package-lock.json, remotion.config.ts, tsconfig.json, 기존 자산 복사본과 draft-1 보고서는 수정하지 않았다.

산출물은 모두 video/out/v00-draft2/에 있다:

- V00_draft2_preview.mp4
- V00_C01_mid.png(94), V00_C02_land.png(164), V00_C03_bubble.png(252)
- V00_C01_last.png(119), V00_C02_last.png(239), V00_C03_last.png(359)
- V00_draft2_contact.png — 위 여섯 장, 대표 컷 윗줄/마지막 컷 아랫줄, 3열×2행.
- 추가 검수 컷: C01_subtitle6.png, C02_subtitle6.png, C03_exit.png, C03_clear.png, C03_restore_start.png, C03_restore_mid.png.
- reference-background-verified.png, reference-world-verified.png — 960×600 원본 배경 및 게임 기본색 월드 기준.
- 최종 증거는 verification-final/의 preservation-result.json, ffprobe.json, M01-X-color-comparison.json, text-checks.json, asset-provenance.json, output-hashes.json이다.
- review-initial/, review-before-native-palette/, verification-before-native-palette/와 루트의 초기 검사 JSON은 이 실행의 중간 기록으로 보존했다. 최종 판정에는 verification-final/만 사용한다.

## 테스트와 한계

실제로 실행한 명령:

1. npm.cmd --prefix video run typecheck — 최종 소스에서 PASS, tsc --noEmit, exit=0.
2. node video/src/v00/render-draft2.mjs --review — 정지 컷 사전 검수 성공.
3. node video/src/v00/render-draft2.mjs — 최종 정지 컷, 참조 프레임 및 H.264 프리뷰 렌더 성공, exit=0.
4. node video/src/v00/render-draft2.mjs --references-only — 중간 참조 입력 문제를 조사·수정한 재검수 성공. 최종 전체 렌더에는 같은 수정이 반영되어 있다.
5. node video/src/v00/verify-draft2.mjs — 최종 PASS, exit=0. 검증 근거는 verification-final/에 저장했다.
6. 검증기의 실제 ffprobe 인수: -v error -count_frames -show_streams -show_format -of json video/out/v00-draft2/V00_draft2_preview.mp4. 결과 960×600, 30/1fps, 360프레임, 12.000000초, 비디오 1개·오디오 0개.
7. 검증기의 FFmpeg는 -nostdin -v error -n으로 6개 PNG를 각 480×300으로 축소하여 xstack 접촉표를 만들었다. 색 측정은 PNG를 rgb24 rawvideo로 디코딩했다. 정확한 인수는 verify-draft2.mjs에 있다.
8. 정지 이미지 직접 검수: 세 대표 컷, 마지막 컷, 출구 상세 패널, 말풍선 소멸, 참조 배경 및 접촉표에서 글자 잘림·X 탈색·상자/출구 가림 여부를 확인했다. 전체 MP4를 실시간 재생하며 감상한 검수는 하지 않았다.

렌더 환경: 설치된 Remotion 4.0.542와 C:/Program Files/Google/Chrome/Application/chrome.exe. 스킬 지식 버전 4.0.534와의 차이는 기존 런타임 소스 및 실제 렌더로 확인했다. 외부 검색·다운로드·설치·유료 API는 사용하지 않았고 렌더의 로컬 loopback 통신만 사용했다. 게임 테스트·빌드·전체 캠페인 재실행은 하지 않았다.

컷 범위: C01 0–119 / C02 120–239 / C03 240–359. 모든 문구는 수정하지 않은 video/src/v00/story.ts:2의 승인 JSON import에서 읽는다. comicLines의 각 줄을 합친 결과가 원문과 정확히 같은지 검증했다. 줄 끝 공백을 제외한 길이는 C01 20·22자, C02 18·21·22자, C03 23·24·24자다.

## 원본 보존과 사용 자산

1911개 기준 파일의 SHA-256·수정 시각·크기 및 보호 폴더 파일 목록을 대조했다. 보호 원본 1378개와 draft-1 산출물 509개는 전부 동일하다. 기준 파일 중 변경은 허용된 소스 3개뿐이고 예상 밖 추가·삭제·변경은 0개다. game/, story_handoff_cp15/, 원본 자료 폴더, 기존 체크포인트, 운영 규칙을 수정하지 않았다.

- 승인 JSON SHA-256: 19210cfd50db04a0aea5f0f0aaaa92bc0c8acc2d84cf6bde5876c7bd13ec5aa9
- 제작 TXT SHA-256: e8857cd8709dee4c51973c4df17040dc32fc314d852b21e782536a13e8817fee

기존 자산 3개를 재사용했고 원본과 복사본의 SHA-256이 각각 같다:

- game/art/generated/island-atlas-v1.png → video/public/art/v00/island-atlas-v1.png
  - SHA-256: 49b2cba68f97e4931c6b6c8de82606f41517adb6f981690776c7dc4e8737855a
- game/art/generated/gyaru-atlas-v1.png → video/public/art/v00/gyaru-atlas-v1.png
  - SHA-256: 06b3898c348e6bfc4ff7a87995ea4afd8c582a690577bf87f2545d420caf87f3
- game/art/generated/gyaru-background-v1.png → video/public/art/v00/gyaru-background-v1.png
  - SHA-256: 9fd11b51e2ef7016a867d9f009b0207cf96ac80a62378932f33048bc90591a0a

원본 파일의 바이트 가공·교체는 없다. atlas 잘라 표시/확대 및 컷별 연출은 React 표시 레이어에서만 처리했다. 맑은 고딕 시스템 글꼴을 사용했고 글꼴 복사·다운로드는 하지 않았다.

## 마지막 프레임 비교

M01의 초기 플레이어는 game/world/src/gyaru-model.ts의 (70,518), 충돌 크기 28×40이다. game/world/src/art.ts의 그리기 기준에 따라 X 발 중심은 (84,558), 스프라이트 왼쪽 위 (64.5,518), 39×40이다. 최종 카메라는 zoom=1, focus=(480,300), 이동=(0,0)으로 동일하다.

밝기는 RGB 0–1의 Rec.709 가중 평균, 채도는 HSV S의 전체 픽셀 평균이며, 선형광 변환 전 값이다.

| 비교 프레임 | 평균 밝기 | 평균 채도 |
|---|---:|---:|
| 마지막 359프레임 | 0.389395 | 0.569137 |
| 게임 기본색 월드 참조 | 0.389395 | 0.569137 |
| 같은 구도의 원본 배경만 | 0.395758 | 0.608898 |

게임 기본색 월드 참조와 차이는 두 항목 모두 0이다. 배경만 그린 프레임과 차이는 밝기 -0.006363, 채도 -0.039760이며 플랫폼·상자·X 등의 합성과 게임 고유 틴트에 따른 차이다. 345→352→359프레임의 평균 밝기는 0.206515 → 0.295975 → 0.389395로 복원된다.

실행 중 Phaser 화면/HUD와 전체 픽셀 동일성을 주장하지 않는다. 게임의 용암·체인·체력 표시 등 동적 FX는 기존 시안 범위처럼 제외되어 있다.

## TODO(design)

- 최종 글꼴, 패널 미술·속도·줄 나눔 및 4초 안의 실제 읽기 편의성 검수.
- 원본 게임 색과 영상의 실제 전환 감상은 게임 통합 단계에서 확인. 이번 산출물은 저해상도 스타일 시안이다.
- 오디오 방향과 SFX 작업은 별도 후속 범위이며 이번에는 무음이다.

## 자체 추론

- 한 줄 약 22자 이하를 목표로 하되 C03은 공백 포함 총 73자로 3×22자를 초과한다. 승인 문구와 최대 3줄을 우선하여 23·24·24자로 균형 배치했다. 축약·대사 변경 없이 28px 글자를 유지했다.
- V00의 '실제 게임 색'은 game/world/src/gyaru-scene.ts:8의 고정 배경 틴트 0x241036/0.18과 :27의 잠긴 출구 틴트 0xbd94cc를 포함한다고 해석했다. 처음 확인한 무보정 원본 이미지와 실제 게임 기본색의 차이를 반영한 것이다. 마지막 프레임에서 0이 되는 것은 시안에 추가된 어둠·채도·비네트이며, 게임 고유 기본색은 제거하지 않았다. 맵/규칙이나 원문을 수정하지 않았다.
- 명세의 npm 명령은 Windows의 npm.cmd로 실행했다. 보안 정책 변경은 없다.

## 명세 이탈

금지된 파일 수정·설치·외부 통신 도구·Git·다른 에이전트·오디오 추가·최종 해상도 렌더·rendered:true 기록은 없다. C03 줄당 약 22자 목표는 위 이유로 최대 24자다. 그 밖의 허용 범위 및 출력 위치를 유지했다.

## 알려진 문제와 검수 기록

- Node가 text-layout.ts의 모듈 형식을 자동 판별하면서 MODULE_TYPELESS_PACKAGE_JSON 경고를 출력한다. 검사는 exit=0으로 통과한다. 경고 제거만을 위해 허용되지 않은 package 설정 변경을 하지 않았다.
- 초기 참조 렌더에서 renderStill의 inputProps만 변경하면 selectComposition이 이미 계산한 props가 적용되는 문제를 발견했다. 참조별 selectComposition에도 inputProps를 전달하고 resolved props를 검사하도록 고쳤다. 잘못된 초기 비교값은 폐기 판정하고 중간 기록으로 보존했으며, 보고서 수치는 수정 후 최종 검증만 사용한다.
- 초기 PowerShell 문서 읽기/파이프 인코딩 차이는 UTF-8 재읽기와 원본 폴더 보존 스냅샷 보완으로 해소했다. 관련 문서나 원본 바이트를 바꾸지 않았다.
- 시안의 미술 승인·실사용 가독성 승인·게임 통합은 아직 아니다. 추가 확인 팝업이나 로그인/결제 요청은 없었다.

## commit 여부와 인증·연결 상태

Git 명령, stage, commit, push 모두 실행하지 않았다. 명세에 적힌 기준 SHA 93f5e9feec69dc9066000d43fe975b0ba82daf01은 이번 작업에서 재조회하지 않았다. Claude 로그인·DispatchDock 신규 전달·외부 계정/인증 설정은 변경하거나 검증하지 않았다. 요청된 draft-2 범위에서 종료하며 다음 단계에 진입하지 않는다.
