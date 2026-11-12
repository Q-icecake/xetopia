# T15 DC r2 — engineering 완료 보고

작성: 2026-11-12. 역할: engineering — 구현 책임자. T15의 여섯 항목을 반영했고 **`verify.json` 23/23 PASS**, 보조 검토 11/11 PASS다. 출력은 모두 `--run r2`이다. Git 명령·커밋은 실행하지 않았으며 r3에 진입하지 않았다.

## 1. 완료 내용

- [감상용 V00-DC-small.mp4](../../video/out/film-v5/V00/DC/r2/V00-DC-small.mp4): 5,975,246바이트.
- [원본 V00-DC.mp4](../../video/out/film-v5/V00/DC/r2/V00-DC.mp4): 58,192,245바이트.
- [r1/r2 비교표](../../video/out/film-v5/V00/DC/r2/compare-r1.png): 위 r1 / 아래 r2, 왼쪽부터 1~6열.
- [contact](../../video/out/film-v5/V00/DC/r2/contact.png), [beats](../../video/out/film-v5/V00/DC/r2/beats.png), [actions](../../video/out/film-v5/V00/DC/r2/actions.png), [C07 몽타주](../../video/out/film-v5/V00/DC/r2/c07-montage.png), [C07 상세 박자](../../video/out/film-v5/V00/DC/r2/c07-detail.png), [원화](../../video/out/film-v5/V00/DC/r2/plates.png), [마지막 화면](../../video/out/film-v5/V00/DC/r2/last.png).
- [자체 검수 notes](../../video/out/film-v5/V00/DC/r2/notes.md), [자동 검증](../../video/out/film-v5/V00/DC/r2/verify.json), [보조 검토](../../video/out/film-v5/V00/DC/r2/review-evidence.json).

두 MP4는 **74초 / 2220프레임 / 960×600 / 30fps / 무음**이다. 대사·컷 길이는 V5 JSON에서 그대로 읽는다.

| T15 항목 | 무엇을 어떻게 바꿨는가 | compare-r1 해당 칸 |
|---|---|---|
| 1. C08·C09·C10의 파란 글씨 | 기존 `01-blue-writing.png`의 입자·획을 보존하면서 Remotion 채도·밝기를 조정했다. 빈칸 안에 더 조밀한 파란 필기 층을 얹었다. C10의 방·X 탈색과 필기를 분리해 파랑을 유지했다. C09는 수정된 C08 끝 화면을 고정한다. | **6열: C08 90%**. C09는 contact, C10은 beats에도 있다. |
| 2. 늙은 X | 채도와 대비를 줄여 윤기를 낮추고 약한 황토빛을 남겼다. C04 local 95~149에 바래기 시작하고 C06에서 최대로 바랜다. C06 기울기는 -9°→-18°, 호흡 분모는 39→66이다. C08 old/startled는 같은 바랜 색이다. C05는 두 번 오르는 동작을 그대로 두고 중간 색만 연결했다. | **2열: C06 70%**, **6열: C08 90%** |
| 3. 봉우리·깃발 | 배경 밝기 .37→.56, 카메라 1.025→1.42로 깃발 쪽 이동. 깃발은 84×126→120×180이며 실제 봉우리 위로 내려앉는다. local 18부터 짧게 흔들리며 가라앉는다. | **3열: C07 local 20**. 세부 동작은 c07-detail 4~36. |
| 4. 칠한 창빛 | 내장 image_gen **1회/8회**로 새 도시 원화를 만들었다. 기존 건물과 창 위치를 유지하고 창마다 다른 붓질·명도·파란 번짐을 더했다. C07 끝에는 아래 32% 영역만 켜지고 C08은 전체가 켜진다. | **5열: C07 local 160**, **6열: C08 90%** |
| 5. 담장→창가 전환의 X 겹침 | 117~129 디졸브가 끝난 뒤 X를 등장시킨다. 실제 DOM 캡처에서 local 130까지 X 0개, 131부터 1개다. local 138에는 완전히 보인다. | **4열: C07 local 120**. c07-detail 116~143 추가. |
| 6. 빈칸 | 중심을 유지하며 88×76→132×114로 확대했다. 칠판 좌표 (468,145)의 단일 상수를 C03·C05·C08·C10에 쓴다. 노란 점선과 약한 확산광을 더했다. | **1열: C03 70%**, **6열: C08 90%** |

Remotion 구현·렌더와 imagegen 스킬을 적용했다. 새 미술 원본은 `video/public/art/film-v5/DC/originals/02-painted-city-r2.png`이며 SHA-256은 `032e534c6114cddfe218ad6867367142989ef9524ddddd72876ac676aef2f8f5`다. 내장 도구 원본을 바이트 그대로 복사했다. 프롬프트 전문·입력 경로·원본 SHA는 [prompts.json](../../video/public/art/film-v5/DC/prompts.json)과 [provenance.json](../../video/public/art/film-v5/DC/provenance.json)에 추가했다. 유료 API나 CLI 생성 대체 경로는 사용하지 않았다.

## 2. 변경 파일

| 경로 | 변경 |
|---|---|
| `video/src/film/v5/worlds/DC/DC.tsx` | 여섯 항목의 표현·색·전환 구현. C11/C12는 기존 표현 경로 유지. |
| `video/src/film/v5/worlds/DC/render-dc.mjs` | r2 내부 임시 잠금, 전환·깃발 상세 캡처, r2 감상본 생성. 기존 잠금·r1에는 쓰지 않는다. |
| `video/src/film/v5/worlds/DC/verify-dc.mjs` | 기존 임계값 유지. r2 필수 파일, 이번 생성 ≤8회/기존 메타데이터 보존, 공통 컷·C12 SHA, 디졸브 중 X 부재 검사 추가. |
| `video/src/film/v5/worlds/DC/compare-r2.py` | 신규. 같은 시점의 r1/r2 비교표·C07 시트 생성. |
| `video/public/art/film-v5/DC/originals/02-painted-city-r2.png` | 신규 원화 1장. |
| `video/public/art/film-v5/DC/prompts.json`, `provenance.json` | 기존 항목을 유지하며 T15/r2 1개 추가. |
| `video/out/film-v5/V00/DC/r2/**` | 신규 영상·시트·실제 캡처·QA·입력/보존 해시·보조 검사. |
| `docs/specs/T15_DC_R2.report.md` | 이 보고서. |

`borrowed-assets.json`과 `asset-record.mjs`는 수정하지 않았다. 새 원화의 참고 이미지도 기존 차용 목록에 있는 K8 `05-city-blue.png`다. 차용한 19개 원본 SHA가 모두 일치한다. [source-diff.patch](../../video/out/film-v5/V00/DC/r2/source-diff.patch)는 작업 전 스냅샷과의 비교이며 Git 없이 생성했다.

## 3. 테스트와 한계

실제 핵심 실행 명령:

```powershell
node video/out/film-v5/V00/DC/r2/intake.mjs
npm.cmd --prefix video run typecheck
node video/src/film/v5/worlds/DC/render-dc.mjs DC --preview --run r2
node video/src/film/v5/worlds/DC/render-dc.mjs DC --run r2
python video/src/film/v5/worlds/DC/compare-r2.py
python video/out/film-v5/V00/DC/r2/review-evidence.py
node video/src/film/v5/worlds/DC/verify-dc.mjs DC --run r2
python -X utf8 -B video/out/film-v5/V00/DC/r2/recheck-sheets.py
node video/out/film-v5/V00/DC/r2/protect.mjs
node video/out/film-v5/V00/DC/r2/final-audit.mjs
```

프리뷰는 `preview-1`, 색·깃발 위치 보정 후 `preview-2`를 만들었다. 전체 렌더는 1회이며 렌더를 동시에 실행하지 않았다. typecheck·렌더·verify·보조 검토·UTF-8 시트 재확인은 exit 0이다. 최초 최종 시트 명령의 출력 인코딩 예외는 아래 7절에 구분했다.

| 검증 | 실제 결과 |
|---|---|
| verify | **23/23 PASS**, `2026-11-12T05:12:56.790Z` |
| 실제 DOM 증거 | 130프레임 |
| 자막 | 최소 대비 14.859:1, 마지막 글자 뒤 최소 49프레임 |
| 전 해상도 정지 검사 | MAD≤0.1, 최장 17프레임(C05), C09 1프레임, 기준 20 미만 |
| 밝기 급변 | 모든 30프레임 창 최대 1회, 기준 3 미만 |
| 공통 컷·C12 보존 | 동일 시점 PNG 41개 SHA 일치 |
| C04 계절 | 창 영역 5개 시점 픽셀 동일, SeasonWindow 코드 동일 |
| C05·C10 보존 | C05 두 번 오르기·카메라·노트·충격 동작 동일, C10 낙하·파손 식/구도 동일 |
| C07 전환 | local 0~130의 검사 지점 X 0개, 131 이후 1개 |
| C08 파란 획 | 같은 표본 영역 평균 채도 0.289→0.560 |
| 생성·차용 | 이번 1/8회, 누적 DC 원본 2개, 차용 19/19 SHA 일치 |
| 보조 검토 | `review-evidence.json` 11/11 PASS |

마지막 PNG의 SHA-256은 기준 `9a2592d83403d49f6a311b184b8ca925d6ac04cc00be357458550319b74c4da7`과 같다. H.264는 손실 압축이므로 MP4 디코딩 픽셀의 동일 SHA를 주장하지 않는다. luma MAE 1.87809 / 같은 전달 색공간 RGB MAE 2.18949로 기존 3 미만 기준을 통과했다.

최종 contact·beats·비교표·C07 몽타주 및 상세 프레임을 직접 확인했다. **Studio UI 조작과 실제 속도 연속 감상은 미검증**이다. 도구가 `The browser access host is unavailable`을 반환했다. Studio HTTP는 작업 전후 200이며 서버를 종료하지 않았다. 게임 코드가 바뀌지 않아 게임 회귀·캠페인 실행을 반복하지 않았다. 인증·로그인·DispatchDock 재전달·외부 게시·설치는 수행하지 않았다.

## 4. 원본 보존

기준은 `.codex-runs/pre-T15-protected.sha`의 **35,703개 파일**이다. `2026-11-12T05:15:34.503Z` 최종 검사에서 **35,698개 동일, 허용된 변경 5개, 누락 0개, 범위 밖 변경 0개 — PASS**다. 바뀐 기존 파일은 DC.tsx·render-dc.mjs·verify-dc.mjs·prompts.json·provenance.json뿐이다. DC r1 **953/953개**, 게임 1,286개, 기존 승인 이야기 폴더 61개를 포함한 보호 파일이 보존됐다. 기존 Studio 로그 변경도 없다. 상세 결과는 [protection.json](../../video/out/film-v5/V00/DC/r2/protection.json)에 있다. 공통 코드·다른 세계 코드/원화·기존 원화·r1 산출물은 보존됐다.

입력 스캔 도중 허용된 이미지 메타데이터 두 파일에 생성 기록을 추가해 raw intake에 두 차이가 남았다. 이를 숨기거나 사후 기준으로 덮어쓰지 않았다. [metadata-before.json](../../video/out/film-v5/V00/DC/r2/metadata-before.json)은 사전 pre-T15 해시와 일치하는 r1 번들 사본에서 가져온 기존 메타데이터다. 최종 보존 검사는 raw intake의 도중 값이 아닌 **pre-T15 해시**와 비교했다. 납품 파일별 크기·SHA와 보고서 해시는 [delivery-audit.json](../../video/out/film-v5/V00/DC/r2/delivery-audit.json)에 있다.

## 5. TODO(design)

r2의 바랜 노랑 강도, 더 짙은 파란 필기의 감정 전달, 깃발과 창빛에 대한 최종 감상 검수. 자동 PASS를 미술 승인으로 해석하지 않는다. r3는 검수 후 별도 명세를 받아 진행한다.

## 6. 자체 추론

- C04 끝에서 C06까지 노쇠 색이 이어지도록 C05는 동작·카메라를 그대로 두고 색만 중간 단계(.65)로 연결했다.
- C08 이후 같은 방의 연속성을 위해 C09/C10에도 수정한 칠판·창빛을 쓴다. C10의 분필 파손 구도는 그대로다.
- C11 공통 카드 배경과 C12는 r1 경로를 유지해 이번 개선 범위가 번지지 않게 했다. 실제 비교 PNG도 일치한다.
- 깃발은 원화의 봉우리 위치에 맞춰 고정하고 내려앉는 동작과 감쇠 흔들림을 더했다. 단순 페이드만으로 꽂히는 순간을 대신하지 않았다.

## 7. 명세 이탈·환경 차이

스토리·길이·지정 산출물의 이탈은 없다. C05의 두 번 오르기는 보존하고 노쇠 색 연결만 추가한 것은 위 자체 추론으로 명시한다. 제작은 여섯 항목 안에서만 진행했다.

기존 DC 어댑터가 임시 잠금을 r1에 만들던 경로를 r2로 분리했다. T13의 기존 잠금은 PID/nonce와 소유 프로세스 부재를 확인하고 그대로 남겼다. r1의 T14 잠금이 있으면 렌더를 거부한다.

최초 최종 비교표 명령은 세 PNG를 모두 저장한 뒤 한국어 절대 경로를 GBK stdout에 출력하며 `UnicodeEncodeError`가 났다. 새 QA 폴더에서 `python -X utf8 -B`로 재실행해 **세 PNG 모두 납품본과 SHA 동일**임을 확인했다([sheets-recheck.json](../../video/out/film-v5/V00/DC/r2/sheets-recheck.json)). 코드·납품본·전역 인코딩 설정을 바꾸지 않았다. `review-evidence.py`에는 Pillow의 `getdata` 폐기 예정 경고가 있었으나 검사 결과는 PASS다.

마지막 납품 감사 보조 스크립트의 첫 실행은 상대 import 경로가 한 단계 길어 시작 전에 실패했다. r2 안의 보조 스크립트 경로만 바로잡았다. 렌더 입력이나 검증 임계값은 변경하지 않았다.

## 8. 알려진 문제

영상 자동 검사 실패는 없다. 브라우저 연결 호스트 부재로 Studio UI 연속 감상은 확인하지 못했다. 향후 비교표 스크립트 실행에는 `python -X utf8`을 사용해야 한국어 경로 출력 오류를 피한다. 미술/감정 최종 판정은 design 검수 사항이다.

## 9. commit 여부

사용자의 최종 명시 지시에 따라 **Git 명령·stage·commit·push 0회**다. 새 저장소·복제본·worktree를 만들지 않았다. 로컬 r2 산출물과 이 보고서로 제출하며 다음 차수로 자동 진행하지 않는다.
