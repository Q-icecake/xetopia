# T14 감독판 DC + K7 활자 — engineering 완료 보고

작성: 2026-11-12. 역할: engineering — 구현 책임자. 기술 산출물은 완료했으며 DC·K7의 `verify.json`은 각각 **20/20 PASS**다. 기존 출력 전체의 바이트 보존에는 **실행 중이던 Studio의 K1 로그 1개 변경**이라는 예외가 있다. 최종 미술 승인과 버전 선택은 아직 하지 않았다.

## 1. 완료 내용

요청 순서대로 **DC 전체 렌더·검증 → K7 제작·전체 렌더·검증**을 순차 실행했다. DC 검증 완료는 `2026-11-12T04:11:59.394Z`, K7 검증 완료는 `2026-11-12T04:31:09.563Z`다. DC 완료 시 K7 소스와 아트 폴더가 없었음을 [순서 증거](../../video/out/film-v5/V00/DC/r1/dc-completed-before-k7.json)에 기록했다. 이후 K7 등록만 추가됐고 DC의 기존 렌더 입력은 보존됐다.

| 감상·검토 | DC 감독판 | K7 활자 |
|---|---|---|
| 감상용 MP4 | [V00-DC-small.mp4](../../video/out/film-v5/V00/DC/r1/V00-DC-small.mp4), 6,005,421바이트 | [V00-K7-small.mp4](../../video/out/film-v5/V00/K7/r1/V00-K7-small.mp4), 8,209,543바이트 |
| 원본 MP4 | [V00-DC.mp4](../../video/out/film-v5/V00/DC/r1/V00-DC.mp4), 57,850,661바이트 | [V00-K7.mp4](../../video/out/film-v5/V00/K7/r1/V00-K7.mp4), 68,136,733바이트 |
| 컷·박자 | [contact](../../video/out/film-v5/V00/DC/r1/contact.png), [beats](../../video/out/film-v5/V00/DC/r1/beats.png) | [contact](../../video/out/film-v5/V00/K7/r1/contact.png), [beats](../../video/out/film-v5/V00/K7/r1/beats.png) |
| 원화·마지막 화면 | [plates](../../video/out/film-v5/V00/DC/r1/plates.png), [last](../../video/out/film-v5/V00/DC/r1/last.png) | [plates](../../video/out/film-v5/V00/K7/r1/plates.png), [last](../../video/out/film-v5/V00/K7/r1/last.png) |
| 자체 검수·수치 | [notes](../../video/out/film-v5/V00/DC/r1/notes.md), [verify](../../video/out/film-v5/V00/DC/r1/verify.json) | [notes](../../video/out/film-v5/V00/K7/r1/notes.md), [verify](../../video/out/film-v5/V00/K7/r1/verify.json) |

DC 추가 산출물: [K8와 같은 컷의 70% 시점 비교](../../video/out/film-v5/V00/DC/r1/compare-K8.png), [C07 10프레임 간격 스트립](../../video/out/film-v5/V00/DC/r1/c07-montage.png). K7 추가 검토물: 실제 최종 MP4에서 추출한 [C04 인쇄 반복](../../video/out/film-v5/V00/K7/r1/c04-timing.png), [C08 인쇄기 등장](../../video/out/film-v5/V00/K7/r1/c08-timing.png), [C12 종이 소용돌이](../../video/out/film-v5/V00/K7/r1/c12-timing.png).

DC는 K8의 방과 같은 칠판을 유지하면서 C04의 K2 계절·노트 축적, C05 근접 카메라, C07 K1→K3→K2→K8 디졸브, C08 새 파란 필기, C12 106장의 깊이 있는 종이 소용돌이를 구현했다. C07 외부 세계에는 X가 없고 깃발 하나·도시 아래 일부·꽃 다섯 송이만 변한다. 파랑에 채도 억제·입자·번짐을 적용했다.

K7은 어두운 목판화 공방, 밝은 활자판과 노란 X, 큰 활자 홈으로 시작한다. C04는 활자 밀기→누르기→종이 널기를 반복하고 벽에 종이가 쌓인다. C05 두 차례 실패, C07 벽 틈의 파란 빛, C08 자율 인쇄기와 파란 종이 더미, C10 또렷한 X와 판 위 분필 파손, C12 72장 종이 소용돌이를 구현했다. 읽히는 문구·사람·사람 손은 추가하지 않았다.

두 세계 모두 C09는 C08 마지막 상태를 고정하고 공통 먼지만 움직인다. 공통 C01·C02·C11·C13~C16, 대사와 컷 길이, 마지막 게임 화면 계약을 유지했다. 스킬은 Remotion과 imagegen, 연출·드라마·비주얼 검토 지식에 적용했으며 스토리와 미술의 최종 승인 권한으로 해석하지 않았다.

## 2. 변경 파일

기존 소스 수정은 `video/src/film/v5/worlds/index.ts`의 DC·K7 import/등록뿐이다. 이 파일의 LF가 CRLF로 바뀌었으며, 줄바꿈을 정규화하면 등록 이외 내용은 동일하다. K4 등록은 typecheck를 통과해 그대로 남겼다.

| 신규 경로 | 내용 |
|---|---|
| `video/src/film/v5/worlds/DC/DC.tsx` | 감독판 구현 |
| `video/src/film/v5/worlds/DC/asset-record.mjs` | 생성 요청·원본·출처 기록 도구 |
| `video/src/film/v5/worlds/DC/render-dc.mjs` | DC ID, C07 캡처, T14 직렬 잠금 지원 |
| `video/src/film/v5/worlds/DC/verify-dc.mjs` | DC 생성 한도·추가 산출물·재사용 SHA 검사 |
| `video/src/film/v5/worlds/K7/K7.tsx` | 활자 세계 구현 |
| `video/src/film/v5/worlds/K7/run.mjs` | 동일한 T14 렌더·검증 함수 호출 |
| `video/public/art/film-v5/DC/**` | 원본 1장, prompts/provenance/borrowed-assets |
| `video/public/art/film-v5/K7/**` | 원본 10장, prompts/provenance/borrowed-assets |
| `video/out/film-v5/V00/DC/r1/**`, `K7/r1/**` | 영상, 이미지, 실제 캡처·측정·무결성 기록·보조 검사 스크립트 |
| `docs/specs/T14_K7_AND_DIRECTORS_CUT.report.md` | 이 보고서 |

작업 범위·금지·완료 기준·입력 해시는 [work-spec.json](../../video/out/film-v5/V00/DC/r1/work-spec.json)에 있다. 렌더 입력 전체는 각 출력 폴더의 `render-inputs.json`, 납품 파일 해시는 [delivery-audit-reviewed.json](../../video/out/film-v5/V00/DC/r1/delivery-audit-reviewed.json)에 기록했다.

## 3. 테스트와 한계

실제 실행한 핵심 명령은 다음과 같다. 렌더는 항상 하나씩 실행했다.

```powershell
node video/out/film-v5/V00/DC/r1/intake.mjs
npm.cmd --prefix video run typecheck
node video/src/film/v5/worlds/DC/render-dc.mjs DC --preview
node video/src/film/v5/worlds/DC/render-dc.mjs DC
python video/out/film-v5/V00/DC/r1/extra-sheets.py
node video/src/film/v5/worlds/DC/verify-dc.mjs DC
node video/src/film/v5/worlds/K7/run.mjs render --preview
npm.cmd --prefix video run typecheck
node video/src/film/v5/worlds/K7/run.mjs render
python video/out/film-v5/V00/K7/r1/timing-sheets.py
node video/src/film/v5/worlds/K7/run.mjs verify
node video/out/film-v5/V00/DC/r1/protect.mjs
node video/out/film-v5/V00/DC/r1/final-audit.mjs
```

각 세계의 최종 검증은 exit 0, typecheck도 exit 0이다. 보존 검사 원본은 로그 예외로 exit 1이며 아래에 따로 보고한다. 최종 납품 검사는 줄바꿈 비교 오류를 바로잡은 후 9/9 PASS, exit 0이다. 이 PASS가 기존 로그 예외를 없애지는 않는다.

| 검증 | DC | K7 |
|---|---:|---:|
| 전체 검사 | 20/20 PASS | 20/20 PASS |
| 길이·해상도·속도 | 2220프레임 / 74초 / 960×600 / 30fps | 동일 |
| 오디오 스트림 | 0 | 0 |
| 실제 DOM 캡처 검사 | 116프레임 | 102프레임 |
| 글자 표시 후 최소 유지 | 49프레임 | 49프레임 |
| 최소 글자 대비 | 14.859:1 | 14.859:1 |
| 전 해상도 MAD ≤0.1 최장 정지 | 17프레임(C05), 기준 20 미만 | 1프레임 |
| C09 정지 구간 | 1프레임 | 1프레임 |
| 모든 30프레임 창의 최대 밝기 급변 | 1회, 기준 3 미만 | 1회, 기준 3 미만 |
| C06/C10 실제 변환된 X 사각형 높이 | 322.95 / 341.89px | 365.56 / 384.37px |
| 생성 호출 | 1/12 | 10/24 |
| 빌린 자산 SHA | 19/19 일치 | 1/1 일치 |

X 크기는 20% 투명 여백을 보수적으로 제외해도 모두 180px 이상이다. 투명 자산은 실제 알파 채널을 검사했다. 모든 최종 MP4 프레임을 디코딩했으며 읽기·레이아웃·컷 경계·대사 직접 입력 금지·원본·렌더 무결성·30MB 초과 감상본을 검사했다. 임계값은 완화하지 않았다.

새로 렌더한 마지막 PNG의 SHA-256은 두 편 모두 `9a2592d83403d49f6a311b184b8ca925d6ac04cc00be357458550319b74c4da7`로 기준과 일치한다. H.264는 손실 압축이므로 MP4 디코딩 픽셀에 동일 SHA를 요구하지 않는다. 마지막 화면 luma MAE는 DC 1.87816 / K7 1.87809, 같은 4:2:0 전달 색공간 RGB MAE는 2.18863 / 2.18949로 각각 기존 기준 3 미만이다.

프레임 검수로 DC C04 처음/끝, C05 근접 동작, C07 18장 몽타주, C08 필기, C10 파손, C12 소용돌이 및 K7 C04·C08·C12 순차 프레임을 확인했다. K7 프리뷰의 떠 보이는 X는 투명 원본을 바꾸지 않고 배치·분필 낙하 위치를 조정했으며 수정 후 전체 렌더를 검증했다.

기존 Studio는 `http://127.0.0.1:3100`에서 HTTP 200으로 응답했다. 컴퓨터 사용 도구의 브라우저 호스트가 연결되지 않아 **Studio UI 조작과 연속 감상 재생은 미검증**이다. 실제 Chrome 렌더·프레임 관찰·전체 영상 디코딩은 수행했다. 게임 코드를 바꾸지 않았으므로 게임 회귀·캠페인 실행은 반복하지 않았다. 인증·로그인·DispatchDock 실제 전달·외부 게시·설치는 수행하지 않았다.

## 4. 원본 보존

작업 전 기존 기준 33,708개가 모두 일치했다. 최종 보존 스냅샷(`2026-11-12T04:28:59.201Z`)에서는 **33,706개 동일, 누락 0개**, 변경 2개였다.

- `worlds/index.ts`: 허용된 DC·K7 등록과 LF→CRLF 차이. 나머지 내용 동일.
- `video/out/film-v5/V00/K1/r1/studio.log`: 허용 범위 밖 기존 로그 변경. 기존 Studio의 `Building... / Built in ...` 누적 기록으로 보아 자동 갱신으로 추정한다. 직접 편집·삭제·이동·복원하지 않았고 서버도 종료하지 않았다. 기준 SHA는 `65fcef87a203d33d10abd24993c879b2c380826c4d87ce1e0bc68e7af64faef8`, 검사 시 SHA는 `0f26187ae48a2e65f641e3e3d47883efe15c2fdc6aca8bdc2994a5c6818fb07e`이다.

따라서 **모든 기존 출력이 바이트까지 보존되었다고 보고하지 않는다**. 원시 [protection.json](../../video/out/film-v5/V00/DC/r1/protection.json)의 FAIL, [재평가 기록](../../video/out/film-v5/V00/DC/r1/protection-reviewed.json), [로그 스냅샷](../../video/out/film-v5/V00/DC/r1/existing-studio-log-snapshot.txt)을 남겼다. 게임·승인 JSON/TXT·공통 Shell/스크립트·package/lock·K1/K2/K3/K4/K8 소스·기존 원화·기존 렌더 영상은 보존됐다. T13 K4 미완성 파일과 공통 `render.lock`도 그대로다.

새 원본은 내장 image_gen의 결과를 바이트 그대로 새 경로에 복사했다. 전문 프롬프트·참조 이미지·출처 경로·SHA는 각 아트 폴더의 `prompts.json`과 `provenance.json`에 기록했다. DC 1장과 K7 10장 모두 생성 도구 원본 파일과 복사본 SHA가 같다. 파생 배치·색 보정·마스크는 Remotion에서만 적용했다.

DC가 빌린 그림 전체 목록은 다음과 같다. 경로 접두사는 `video/public/art/film-v5/<세계>/originals/`이며 전체 경로·개별 SHA는 [DC borrowed-assets.json](../../video/public/art/film-v5/DC/borrowed-assets.json)에 있다.

| 세계 | 파일 |
|---|---|
| K8 (11) | `01-room.png`, `02-desk.png`, `03-foreground.png`, `04-city-night.png`, `05-city-blue.png`, `06-marks-yellow.png`, `08-notebooks.png`, `09-x-young.png`, `10-x-old.png`, `11-x-startled.png`, `12-chalk.png` |
| K1 (3) | `01-mountains.png`, `06-blue-flag.png`, `07-mist.png` |
| K2 (3) | `01-meadow.png`, `02-wall-terrace.png`, `04-glass-flower.png` |
| K3 (2) | `01-city.png`, `03-blue-window.png` |

K7은 K8 `12-chalk.png` 한 장을 빌렸다([경로·SHA](../../video/public/art/film-v5/K7/borrowed-assets.json)). DC의 X는 게임 아틀라스와 대조해 밝은 노랑이 확인되어 재사용했고, K7 X 세 상태는 게임 아틀라스와 T10 K7 목판화 참조를 입력으로 새로 생성했다.

## 5. TODO(design)

- 사용자/design의 K8·DC 최종 선택과 K7 감상 판정.
- DC C07의 빠른 몽타주와 마지막 방 48프레임, C08 필기의 감정 전달 검수.
- K7의 인쇄 반복·자동 인쇄기 정점·상실 연기에 대한 최종 미술/연기 승인.

이는 기술 완료를 막는 미구현 항목이 아니라 최종 감상 승인이다. 자동 PASS를 미술 승인으로 해석하지 않는다.

## 6. 자체 추론

DC 마지막 방을 더 오래 두면 외부 세계의 변화를 본 X의 반응과 다음 아침 칠판을 연결하기 쉽다고 판단했다. K7의 작업 동작은 손을 만들지 않고 몸의 기울기와 활자·프레스·종이의 순서로 표현했다. 새 필기는 읽히는 수식 대신 줄 구조·도형·화살표로 “누군가 썼다”는 인상을 만들었다. Studio 로그 변경 원인은 실행 상태와 로그 내용으로부터의 추론이며 직접 파일 쓰기 추적을 한 것은 아니다.

## 7. 명세 이탈 및 환경 차이 처리

1. **DC C07 마지막 방의 길이:** 콘티의 그림당 35~40프레임 대신 시작을 0·37·77·117로 두고 마지막 방에 48프레임을 배정했다. 디졸브는 12프레임이며 겹침 때문에 각 그림의 총 노출은 시작 간격보다 길다. 전체 165프레임·대사·컷 경계는 동일하다.
2. **기존 출력 로그:** 위 K1 Studio 로그 1개가 자동 변경됐다. 원래 보존 조건의 예외로 명시한다.
3. **공통 실행기의 DC 미지원:** 공통 실행기는 K1~K8만 받는다. 허용된 DC 폴더에 어댑터를 두었으며 공통 파일은 수정하지 않았다. [원본과의 차이](../../video/out/film-v5/V00/DC/r1/adapter-diff.txt)에 경로·ID·추가 캡처·12회 제한·필수 파일·재사용 SHA 검사 변경을 기록했다.
4. **중단된 T13 잠금:** 기존 PID 26720이 존재하지 않는 것을 확인했다. 공통 잠금을 지우지 않고 정확한 PID/nonce와 소유 프로세스 부재를 매번 확인한 뒤 허용된 DC 출력 경로에 T14 전용 배타 잠금을 사용한다. 다른 nonce 또는 살아 있는 PID면 렌더를 거부한다. DC·K7은 같은 T14 잠금을 공유하고 동시 렌더하지 않았다.
5. **문서 세대 차이:** 감독 스킬의 과거 V4/스타일 고정 지시보다 이번 V5 콘티와 유연성 원칙을 우선했다. K4 등록은 수정할 이유가 없어 그대로 유지했다. `index.ts`의 줄바꿈 변화는 2절에 명시했다.

## 8. 알려진 문제

Studio UI 연속 감상은 브라우저 호스트 부재로 검증하지 못했다. 기존 출력 로그의 엄격한 보존 조건은 달성하지 못했다. 그 외 최종 영상 자동 검사 실패는 없다.

작업 중 DC의 JSX 괄호 오류 1건과 기존 잠금에 의한 첫 프리뷰 중단이 있었고 수정 후 성공했다. 빈 `DC/r1/qa/preview-1`을 보존했으며 성공 프리뷰는 `preview-2`다. 두 보조 무결성 검사에서 줄바꿈 정규화 순서/해시 비교 오류가 발견돼 바로잡았다. `protection.json` 및 `delivery-audit.json`의 초기 FAIL을 지우지 않고 각각 재평가 JSON을 추가했다. 이 보조 검사 수정은 영상 검증 임계값을 변경하지 않았다. 최종 납품 검사 9/9 PASS 안에도 `strictExistingOutputPreservation: NOT_ACHIEVED_ONE_LIVE_STUDIO_LOG`를 명시했다.

## 9. commit 여부

사용자의 마지막 지시에 따라 **Git 명령·stage·commit·push를 전혀 실행하지 않았다.** 새 저장소·복제본·worktree도 만들지 않았다. 이 보고서와 로컬 산출물로 제출하며 다음 제작 단계로 자동 진행하지 않는다.
