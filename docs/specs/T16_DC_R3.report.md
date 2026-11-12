# T16 DC r3 — engineering 완료 보고

작성: 2026-11-12. 역할: engineering — 구현 책임자. 지정된 **X 색의 흐름과 C07 담장 꽃의 파랑**을 수정했다. `verify.json` **24/24 PASS**, 보조 검토 **19/19 PASS**다. 모든 신규 출력은 `--run r3`이며, **이번 마지막 자동 차수에서 종료한다. Git 명령·커밋은 0회**다.

## 1. 완료 내용

- [감상용 V00-DC-small.mp4](../../video/out/film-v5/V00/DC/r3/V00-DC-small.mp4): 6,029,163바이트.
- [원본 V00-DC.mp4](../../video/out/film-v5/V00/DC/r3/V00-DC.mp4): 58,240,773바이트.
- [r2/r3 비교표](../../video/out/film-v5/V00/DC/r3/compare-r2.png), [X 색 흐름](../../video/out/film-v5/V00/DC/r3/x-color-arc.png).
- [C10 탈색 상세](../../video/out/film-v5/V00/DC/r3/x-loss-detail.png), [컷 사이 색 연결](../../video/out/film-v5/V00/DC/r3/x-continuity.png), [C07 몽타주](../../video/out/film-v5/V00/DC/r3/c07-montage.png).
- [contact](../../video/out/film-v5/V00/DC/r3/contact.png), [beats](../../video/out/film-v5/V00/DC/r3/beats.png), [actions](../../video/out/film-v5/V00/DC/r3/actions.png), [last](../../video/out/film-v5/V00/DC/r3/last.png), [plates](../../video/out/film-v5/V00/DC/r3/plates.png), [r1/r3 보조 비교](../../video/out/film-v5/V00/DC/r3/compare-r1.png), [C07 상세](../../video/out/film-v5/V00/DC/r3/c07-detail.png).
- [자체 검수](../../video/out/film-v5/V00/DC/r3/notes.md), [자동 검증](../../video/out/film-v5/V00/DC/r3/verify.json), [보조 검토](../../video/out/film-v5/V00/DC/r3/review-evidence.json).

두 영상 모두 **74초 / 2,220프레임 / 960×600 / 30fps / 오디오 스트림 0**이다. 대사·컷 길이는 기존 V5 JSON을 그대로 사용한다.

| 수정 항목 | 구현과 결과 | compare-r2 위치 |
|---|---|---|
| X 색의 흐름 | C03은 그대로다. C04 local 95~149에서 조금씩 바래고 C05를 C04 끝색에 맞췄다. C06~C09는 바랜 노랑을 유지한다. C10은 X를 기존 방 탈색 필터에서 분리하고, 분필이 깨지는 local 71 뒤 101까지 30프레임 동안 smoothstep으로 탈색한다. C12는 그 끝색으로 시작하며 호흡·엎드림·소용돌이는 보존했다. | 1~6열: C04 90%, C05 70%, C06 70%, C08 90%, C10 local 60·110 |
| C07 담장 꽃 | 기존 유리 꽃 원화의 렌더 필터를 `saturate(.6)`에서 `saturate(2.5) brightness(.78)`로 바꿨다. 붓질·알파·꽃 위치·크기·등장 순서·흔들림은 그대로다. 동일 꽃잎 표본의 파란 픽셀 채도 중앙값은 0.33→0.70이다. | 7열: C07 local 100 |

내장 이미지 생성은 **0/4회**다. 기존 원화의 표현을 Remotion에서 조정했으며 이미지 파일이나 출처 기록은 변경하지 않았다.

실제 렌더된 X의 따뜻한 몸체 픽셀을 표본으로 잡은 **HSV 채도 S 중앙값(0~1, 대략)**은 다음과 같다. CSS `saturate()` 배수와는 다른 수치이며, 미술 승인 점수가 아니다.

| 컷·시점 | 실제 화면 채도 S | 의미 |
|---|---:|---|
| C03 70% | 0.82 | 원래 밝은 노랑, r2 PNG와 동일 |
| C04 끝(local 149) | 0.59 | 노랑이 분명한 상태로 마침 |
| C05 시작·70% | 0.58 | C04 끝에 연결 |
| C06 70% | 0.51 | 바랜 노랑 |
| C07 창가(local 160) | 0.51 | 같은 바랜 노랑 |
| C08 90% | 0.51 | 놀란 X도 노랑 유지 |
| C09 시작 | 0.51 | C08 끝색 유지 |
| C10 local 60·71 | 0.51 | 분필 파손 전까지 유지 |
| C10 local 76→81→86→91→96→101 | 0.48→0.41→0.31→0.19→0.09→0.05 | 30프레임 동안 부드러운 탈색 |
| C10 local 110 | 0.05 | 회색에 가까운 끝색 |
| C11 | 변경 없음 | 공통 카드 보존 |
| C12 시작 | 0.05 | C10 끝색으로 엎드림 |

`x-color-arc.png`는 명세대로 각 컷 **70%**를 사용한다. C07 70%는 X가 없는 담장 장면이고, C11은 공통 카드가 X를 가린다. 두 칸에는 X가 보이지 않음을 표시했다. C12 70%는 기존 소용돌이가 X를 가리므로 그 실제 크롭을 유지했다. 추가 `x-continuity.png`에서 C07 창가와 C12 시작색을 볼 수 있다. 다른 시점을 70%로 표시하지 않았다.

## 2. 변경 파일

| 경로 | 변경 |
|---|---|
| `video/src/film/v5/worlds/DC/DC.tsx` | X의 노쇠색·파손 후 탈색, C12 색 연결, C07 꽃 필터. |
| `video/src/film/v5/worlds/DC/render-dc.mjs` | r3 내부 임시 잠금과 T16 비교·탈색 시점 캡처. r1/r2에 쓰지 않는다. |
| `video/src/film/v5/worlds/DC/verify-dc.mjs` | 기존 검사와 임계값을 유지하며 r3 필수 산출물·생성 한도·색/보존 증거 검사 추가. |
| `video/out/film-v5/V00/DC/r3/**` | 영상·캡처·시트·검증·보존 해시·로컬 보조 스크립트. |
| `docs/specs/T16_DC_R3.report.md` | 이 보고서. |

기존 파일 변경은 위 DC 코드 **3개**뿐이다. 원화·prompts/provenance·borrowed-assets에는 변경이 없다. [source-diff.patch](../../video/out/film-v5/V00/DC/r3/source-diff.patch)는 작업 전 스냅샷과의 비교이며 Git 없이 생성했다. 입력 해시와 허용 범위는 [work-spec.json](../../video/out/film-v5/V00/DC/r3/work-spec.json), 사전 해시는 [task-baseline.json](../../video/out/film-v5/V00/DC/r3/task-baseline.json)에 있다.

## 3. 테스트와 한계

실제 실행 명령:

```powershell
node video/out/film-v5/V00/DC/r3/intake.mjs
node video/out/film-v5/V00/DC/r3/finish-intake.mjs
node video/out/film-v5/V00/DC/r3/reference-r2.mjs
npm.cmd --prefix video run typecheck
node video/src/film/v5/worlds/DC/render-dc.mjs DC --preview --run r3
node video/src/film/v5/worlds/DC/render-dc.mjs DC --run r3
python -X utf8 -B video/out/film-v5/V00/DC/r3/build-sheets.py
python -X utf8 -B video/out/film-v5/V00/DC/r3/review-evidence.py
node video/src/film/v5/worlds/DC/verify-dc.mjs DC --run r3
node video/out/film-v5/V00/DC/r3/protect.mjs
node video/out/film-v5/V00/DC/r3/final-audit.mjs
```

프리뷰는 순차 2회이며 `qa/preview-1`과 `qa/preview-2`에 보존했다. 첫 프리뷰 후 C05 밝기를 보정하고 C12 색과 호흡 파라미터를 분리했다. 전체 렌더는 1회다. r2에 없던 비교 시점 8개는 **수정하지 않은 r2 번들**로 다시 렌더해 `r3/reference-r2`에만 저장했다. 동시 렌더는 하지 않았다.

| 검사 | 실제 결과 |
|---|---|
| verify | **24/24 PASS**, 2026-11-12T05:41:09.010Z |
| 보조 검토 | **19/19 PASS** |
| 실제 DOM/PNG 증거 | 146프레임 |
| 동일 시점 보존 | 138프레임의 X 위치·크기 동일, X·꽃 영역 밖 변경 픽셀 0 |
| 공통 컷·C03 | 42프레임 PNG SHA 일치 |
| C04·C05·C07·C12 동작 | 계절·오르기·깃발·창빛·전환·꽃 순서·소용돌이·호흡 보존 |
| C10 분필 | 낙하·파손·조각·효과 동작 보존 |
| 전 해상도 정지 검사 | MAD≤0.1 기준 최장 C05 17프레임, C09 1프레임; 기준 20 미만 |
| 밝기 급변 | 모든 30프레임 창 최대 1회; 기준 3 미만 |
| 자막 | 최소 대비 14.859:1, 마지막 글자 뒤 최소 49프레임 유지 |
| typecheck | 독립 실행 및 최종 verify 내 검사 통과 |
| 차용 원본 | 19/19 SHA 일치 |

새로 렌더한 마지막 PNG의 SHA-256은 기준 `9a2592d83403d49f6a311b184b8ca925d6ac04cc00be357458550319b74c4da7`과 같다. MP4는 손실 압축이므로 PNG와 동일 SHA를 주장하지 않는다. 동일 전달 색공간 RGB MAE **2.18863**, luma MAE **1.87816**으로 기존 3 미만 기준을 통과했다. 원래 RGB 공간의 오차도 verify에 별도 보존했다.

최종 contact·beats·compare-r2·색 흐름·탈색 상세·C07 몽타주·마지막 PNG를 직접 확인했다. **Studio UI 조작과 실제 속도 연속 감상은 미검증**이다. 브라우저 도구가 `The browser access host is unavailable`을 반환했다. Remotion의 실제 Chrome 렌더 및 전체 MP4 디코딩은 완료했다. 게임 수정이 없어 게임 회귀·캠페인은 재실행하지 않았다.

## 4. 원본 보존

사전 `.codex-runs/pre-T16-protected.sha`의 **37,278개** 파일은 작업 시작 시 모두 일치했다. 2026-11-12T05:38:57.988Z 보존 검사에서 **37,275개 동일, 허용된 기존 코드 변경 3개, 누락 0개, 범위 밖 변경 0개 — PASS**다. r1 **953/953**, r2 **1,571/1,571**은 전부 동일하다.

게임·승인 JSON/TXT·V5 대본·공통 코드·다른 세계·모든 기존 원화·package/lock·기존 Studio 로그를 보존했다. 자세한 전후 SHA는 [protection.json](../../video/out/film-v5/V00/DC/r3/protection.json)에 있다. 이후 렌더 입력은 verify와 [delivery-audit.json](../../video/out/film-v5/V00/DC/r3/delivery-audit.json)에서 재확인한다. 새 렌더 잠금은 r3 안에서만 생성·해제하며 기존 T13 잠금은 그대로 유지했다.

## 5. TODO(design)

마지막 r3의 X 색 흐름과 파란 꽃에 대한 최종 감상 판정. 자동 검사 PASS는 미술·감정 최종 승인을 뜻하지 않는다. 다음 자동 개선이나 다른 제작 단계는 실행하지 않는다.

## 6. 자체 추론

- C04 끝은 늙은 X 원화, C05는 더 밝은 젊은 X 원화여서 같은 채도 배수만으로 색이 이어지지 않았다. C05 원화에만 노쇠 정도에 따른 색상·명도 보정을 추가했다. 실제 채도·밝기 표본은 C04 끝 0.59/0.75, C05 시작 0.58/0.75로 연결된다.
- C10의 기존 방 탈색은 유지하고 X를 별도 처리했다. 상실색은 분필 파손 이후에만 시작한다.
- C12는 색만 같은 끝값을 주고 호흡용 `age`와 분리했다. 원래 움직임이 달라지지 않도록 실제 DOM 기하도 대조했다.
- 새 원화가 필요하지 않아 이미지 생성 승인을 사용하지 않았다.

## 7. 명세 이탈·환경 차이

장면·길이·수정 범위 이탈은 없다. 70%에서 X가 보이지 않는 컷은 실제 화면 상태를 표시하고 보충 크롭을 추가했다. r2와 같은 묶음의 `compare-r1.png`는 r1/r3 비교로 제공하며, 핵심 검수표는 명세의 `compare-r2.png`다.

설치된 Remotion은 4.0.542, 읽은 스킬 지침은 4.0.534다. 기존 코드와 설치 API를 사용했고 설치·버전 변경은 하지 않았다. Windows 프로세스 상세 CIM 조회는 권한 부족으로 실패했으며, 잠금 점유 확인은 기존 렌더러의 PID 생존 검사로 수행했다. Studio 서버를 종료하지 않았다.

초기 intake는 37,278개 해시와 소스 스냅샷을 저장한 뒤, 보조 스크립트의 명세 이름 오기(`T16_DC_R2`) 때문에 work-spec 작성 단계에서 중단됐다. 경로를 `T16_DC_R3`로 바로잡고 `finish-intake.mjs`로 명세 기록만 완료했다. 최초 해시 기준은 다시 만들거나 덮어쓰지 않았다. 최종 렌더·검증은 모두 exit 0이다.

## 8. 알려진 문제·인증 및 연결

최종 기술 검사 실패는 없다. Studio :3100은 HTTP 200이며 계속 실행 중이다. 브라우저 연결 호스트 부재 때문에 UI 연속 감상만 미확인이다. 로그인·인증 변경·실제 DispatchDock 재전달·유료 API·외부 업로드/게시·설치는 수행하지 않았다. 내장 이미지 생성 호출도 0회다.

## 9. commit 여부

최종 직접 지시를 따라 **Git 명령·stage·commit·push 0회**다. 새 저장소·복제본·worktree를 만들지 않았다. r3 산출물과 이 보고서로 제출하며 이번 마지막 자동 차수에서 종료한다.
