# V00 draft-6 구현 보고서

역할: engineering — 구현 책임자. 결과: 구현·로컬 렌더·기술 검사 완료, design 검수 대기.

## 완료 내용

`AGENTS.md`, `docs/roles/engineering.md`, `docs/specs/V00_STYLE_DRAFT.md`의 마지막 draft-6 지시를 기준으로 draft-5에서 B1c·B2c·B3b만 강화했다. `V00-draft6`을 960×600, 30fps, 720프레임으로 추가했고 기존 `V00-draft5`, `V00-draft`, `SetupSilent`, `SetupAudio` 등록은 유지했다.

| 비트 | 실제 전체 프레임 | 반영 내용 |
|---|---|---|
| B1a | 0–94 | 기존 연구실 타임랩스 유지 |
| B1b | 95–139 | 기존 AI 진입 유지 |
| B1c | 140–209 | 달력 24장을 왼쪽 책상 위에 약 160px 높이로 배치(X 높이 112px보다 큼). 호박색 띠·접촉 그림자 적용. 타이머 31px 굵은 글씨와 8프레임 진행 막대. 140–160프레임에 양쪽 동시 1→1.055→1 확대. PROOF 32px 문구 보존 |
| B2a | 210–299 | 피로·종이 붕괴 장면 유지 |
| B2b | 300–399 | 잠들기·램프·z·꿈 입구 유지 |
| B2c | 400–509 | 굵은 노란 이탤릭 x와 짙은 외곽선·은은한 빛. 423–435프레임 합체 이동, 435프레임 자막 X 등장과 겹침. 435–444프레임 원형 고리 1회, 438부터 글자 없이 원래 X만 남음. 착지 470·260ms 탄성 유지. “퐁”을 클로즈업 X 위쪽으로 분리 |
| B3a | 510–569 | 기존 Discover5 컴포넌트를 직접 사용하여 유지 |
| B3b | 570–639 | 실제 발판 가장자리 `(141,216)`, `(714,192)`와 바닥 틈 `(640,558)`에 570·584·598프레임 순서로 효과 등장. 6px 발광 균열·끊긴 점선·2.5배 꺼진 전구 아이콘. 맵/발판/물체 좌표 변경 없음 |
| B3c | 640–699 | 기존 상자·출구 강조와 말풍선 유지. B3b 효과는 명세대로 끝 복원 구간까지 잔류 |
| 복원 | 700–719 | 효과·어둠·패널·말풍선 제거. 719프레임은 draft-5와 SHA-256 동일 |

자막은 기존 `story.ts`의 승인 JSON 입력, `beats5.ts`의 조각 분할과 `Typewriter.tsx`를 그대로 사용한다. 12글자/초, 3프레임 팝, 이전 줄 opacity 0.6, 최대 3줄과 컷별 초기화가 유지된다. `'X'`의 여는 따옴표는 433, X는 435, 닫는 따옴표는 438프레임이다. 합체 시점은 새 `timing6.ts`에서 기존 자막 조각과 글자 간격으로 계산한다.

## 변경 파일 및 산출물

기존 수정은 `video/src/Root.tsx` 1개다. 다음 파일을 새로 추가했다.

- `video/src/v00/V00Draft6.tsx`
- `video/src/v00/Research6.tsx`
- `video/src/v00/Dream6.tsx`
- `video/src/v00/Discover6.tsx`
- `video/src/v00/timing6.ts`
- `video/src/v00/render-draft6.mjs`
- `video/src/v00/verify-draft6.mjs`
- `video/src/v00/preserve-draft6.mjs`
- `docs/specs/V00_STYLE_DRAFT6.report.md` — 본 보고서

최종 전달 경로는 `video/out/v00-draft6/`다.

- `V00_draft6_preview.mp4` — 24.000초, 720프레임, 무음
- `V00_draft6_contact.png` — 9비트, 1440×900
- `B1c_contrast.png`(150), `B2c_merge.png`(435), `B2c_landing.png`(473), `B3b_broken.png`(638)
- `V00_draft6_last.png`(719)
- 비트별 PNG 9장, 합체·강조·효과 복원 확인용 추가 PNG
- `preservation-before.json`, `preservation-result.json`, `delivery-verification.json`

`review-initial/`은 초기 정지 컷 검토 기록이다. `revision1/`은 B3a 렌더 차이 수정 후 최종 렌더와 검증 근거이며, 그 최종 PNG·MP4·render-result.json 33개를 지정 출력 루트로 복사하고 SHA-256 일치를 확인했다. 최종 검사 요약은 `revision1/verification-final/summary.json`이다. 루트의 최초 `verification-final/`에는 아래 초기 실패 이전 검사 기록이 남아 있으며 최종 판정 근거로 사용하지 않는다.

## 테스트와 한계

실행 명령은 저장소 루트 기준이다.

| 명령 | 결과 |
|---|---|
| `node video/src/v00/preserve-draft6.mjs --before` | 5,775개 파일의 크기·mtime·SHA-256 기준 기록 |
| `npm --prefix video run typecheck` | PowerShell이 npm.ps1 실행을 차단. 보안 정책 변경 없이 npm.cmd로 전환 |
| `npm.cmd --prefix video run typecheck` | 초기 새 모듈의 `.ts` import 표기 오류를 수정한 후 통과. 최종 소스에서도 exit 0 |
| `node video/src/v00/render-draft6.mjs --review` | 설치된 Chrome으로 초기 정지 컷 렌더 성공 |
| `node video/src/v00/render-draft6.mjs` | 최초 전체 렌더 성공 |
| `node video/src/v00/verify-draft6.mjs` | 최초 B3a 해시 비교 실패: 9픽셀에서 채널값 최대 1 차이. 다른 시안 원본은 변경되지 않음 |
| `node video/src/v00/render-draft6.mjs --revision1` | B3a를 기존 컴포넌트로 직접 분리한 후 전체 재렌더 성공 |
| `node video/src/v00/verify-draft6.mjs --revision1` | 최종 PASS, exit 0 |
| `node video/src/v00/preserve-draft6.mjs` | 허용 범위 밖 변경 0개 |

최종 검사 스크립트는 `ffprobe -v error -count_frames -show_streams -show_format -of json`으로 960×600·30/1fps·720프레임·24초·오디오 스트림 0을 확인했다. `ffmpeg -nostdin -v error -n`의 scale/xstack으로 9비트 연락 시트를 생성했다. 원문 조각 9개 결합, 모든 글자의 비트 내 표시, 타자기 리셋, X 합체 프레임을 검사했다.

마지막 프레임과 수정하지 않은 대표 컷 B1a·B1b·B2a·B2b·B3a는 draft-5와 바이트 단위 동일하다. 기존 V00-draft5 composition도 200·434·638·719프레임을 재렌더하여 종전 PNG와 바이트 단위 동일함을 확인했다. 마지막 프레임 SHA-256:

`9a2592d83403d49f6a311b184b8ca925d6ac04cc00be357458550319b74c4da7`

정지 컷으로 달력의 책상 접촉·타이머 가독성·PROOF 비가림·x 추종과 합체·원형 고리·“퐁” 분리·세 곳의 균열과 꺼진 전구·연락 시트·마지막 프레임을 직접 확인했다. 모든 720프레임을 개별 육안 검수하거나 실시간 재생으로 예술적 완성도를 승인한 것은 아니다. 게임 코드가 변경되지 않아 게임 회귀 검사는 실행하지 않았다. Phaser 연결·실제 게임 재생/스킵·1920×1200 최종본·오디오 제작은 검증 범위 밖이다.

## 원본 보존 및 입력 기준

검사 대상 5,775개 중 `game/`·`story_handoff_cp15/` 보호 파일 1,347개와 draft-1~5 산출물 2,992개의 크기·mtime·SHA-256이 전후 동일하다. draft별 산출물 수는 509 / 558 / 819 / 554 / 552개다. `node_modules`, `.git`, `.codex-runs`, 새 draft-6 출력 폴더는 보존 스냅샷에서 제외했다. `.codex-runs/`의 draft-6은 이 실행 기록이며 draft-5의 종료 기록을 확인했다. 별도 dispatch는 실행하지 않았다.

| 입력 | SHA-256 |
|---|---|
| 작업 명세 `docs/specs/V00_STYLE_DRAFT.md` | `6de54783281a49a7fe549f057c2edeac6e33861cbe9534d7c028375517e88065` |
| 승인 JSON | `19210cfd50db04a0aea5f0f0aaaa92bc0c8acc2d84cf6bde5876c7bd13ec5aa9` |
| 제작 TXT | `e8857cd8709dee4c51973c4df17040dc32fc314d852b21e782536a13e8817fee` |
| `V00Draft5.tsx` | `c469c74a988b04197d157d438585dc4573738db5fdfd4b410ff8ce9a2939cfc2` |
| `Research5.tsx` | `0dddd6f6cf618a29370fa7d809e01ea58ce134c2cb7202e6eea3f70604ab3096` |
| `Dream5.tsx` | `6313f4ad0541343d5e9b7b9d356af96c291bf9659ff47a2346238cebbed59a0e` |
| `Discover5.tsx` | `849721c2a32cd2a086a5b382a41e711b65fb9e0d83ca4509992ebc5161aee036` |

기존 `video/public/art/v00/`의 `island-atlas-v1.png`, `gyaru-atlas-v1.png`, `gyaru-background-v1.png`를 가공·재복사 없이 재사용했다. 각 파일이 `game/art/generated/` 원본과 같은 SHA-256임을 `revision1/verification-final/asset-provenance.json`에 기록했다. X는 기존 x-idle만 사용하며 최종 발 위치 `(84,558)`, scale 1, alpha 1을 유지한다. package/lock·공통 자막·원본 아트·승인 이야기 변경 없음.

## TODO(design)

- 세 비트의 강조 강도·읽힘과 영상 리듬에 대한 design/사용자 검수.
- 기존 명세의 최종 글꼴 확정은 계속 미정. 설치된 맑은 고딕 유지.

## 자체 추론

- 허용된 “책상 위 또는 바닥” 중 책상 위를 선택했다. 약 160px 더미와 호박색 띠로 X보다 높은 누적 시간을 표현했다.
- 타이머 영역과 LEMMA가 충돌하지 않도록 B1c에서만 AI 코어를 0.82배로 정리했다. PROOF는 기존 크기·문구·시점을 유지했다.
- 허용된 3–4곳 중 말풍선을 피하는 세 곳을 선택했다. 아래쪽 전구는 오른쪽으로 배치해 말풍선 아래에서 보이게 했다.
- 보이지 않는 새 효과 레이어가 B3a의 미세한 합성 차이를 유발했을 가능성이 있어, 그 구간에서는 기존 컴포넌트 자체를 사용했다. 원인 추정과 별개로 재렌더 후 SHA-256 일치를 확인했다.

## 명세 이탈

최종 결과의 명세 이탈 없음. 길이·비트 경계·자막 조각·타자기 속도는 draft-5 그대로다. B3c는 기존 640–699를 유지하며 이는 원래 695 기준의 ±10프레임 허용 범위다. `npm.cmd`는 같은 설치의 Windows 실행 진입점으로 대체했으며 실행 정책·전역 설정을 수정하지 않았다. 스킬의 일반적인 Studio 상시 실행 대신 이번 명세가 지정한 로컬 렌더와 정지 컷 검증을 사용했다.

## 알려진 문제 및 인증·연결 상태

기술 검사를 막는 잔여 문제 없음. Node의 `MODULE_TYPELESS_PACKAGE_JSON` 경고는 남지만 렌더·검사는 성공한다. 이 경고를 없애기 위한 package 변경은 하지 않았다. 외부 네트워크·다운로드·패키지 설치·이미지 생성·다른 에이전트·로그인·유료 API·외부 업로드를 사용하지 않았다. Remotion은 기존 로컬 Chrome 및 로컬 번들을 사용했다. 외부 인증·연결 상태는 확인하지 않았다.

## commit 여부

Git 명령 실행 없음. stage·commit·push 없음. 현재 HEAD를 새로 조회하지 않았다. 다음 제작 단계로 진행하지 않는다.
