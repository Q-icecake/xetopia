# G-02e · G-02e-r1

## 완료 내용

새 고정본 **cp21-r2에 후보 (가)를 적용했다.** 같은 성당 원화의 고딕 창과 벽 촛대는 살리고, 장미와 분홍 휘장은 회보라 돌벽과 쇠사슬로 바꿨다. 아래에는 초록 용암의 반사광, 양옆에는 금빛 촛불이 보인다. 같은 문제를 연 직후, ‘3시’를 고른 뒤, 오답을 제출한 뒤의 화면을 양쪽 후보와 기존 판에서 비교할 수 있다. [게임 실행](http://127.0.0.1:5173/checkpoints/cp21-r2/) · [공포 구간 바로 열기](http://127.0.0.1:5173/checkpoints/cp21-r2/?inspectStage=horror) · [비교 시트 PNG](../evidence/cp21-r2/horror-quiz-compare.png)

후보 (나)는 원화의 장미·휘장 윤곽을 유지하면서 채도를 낮추고 하단 초록빛과 비네트를 더했다. (나)의 월드 휘도 차이가 더 작았고, (가)는 휘장·장미의 제거와 금빛 촛불까지 구현하면서 모든 정량 기준을 통과했다. 명세 2.6의 우선순위에 따라 (가)를 택했다. 두 후보의 PNG는 1585×992, WebP는 1280×801이다. 두 배경에서 글자·사람·캐릭터·적은 보이지 않았다. [후보 (가)](../../game/minigames/assets/quiz/horror-backdrop-a.webp) · [후보 (나)](../../game/minigames/assets/quiz/horror-backdrop-b.webp) · [도구·프롬프트·해시 기록](../../game/minigames/assets/quiz/horror-backdrop-v2.provenance.json)

## 변경 파일

기존 파일은 네 개를 편집했다. `game/minigames/quiz-theme.css`에서는 공포 블록의 여섯 값, `game/checkpoints/index.json`과 `game/dev/index.html`에서는 새 목록 항목 한 개씩, `game/server.mjs`에서는 시작 안내의 고정본 주소 두 곳을 바꿨다. 이 네 편집을 역으로 적용해 원래 바이트의 해시가 복원되는지 검사했다. [수정 전후 SHA-256](../evidence/cp21-r2/preservation.json)

| 공포 퀴즈 변수 | cp21-r1 | cp21-r2 |
|---|---|---|
| `--quiz-backdrop` | `horror-backdrop.webp` | `horror-backdrop-a.webp` |
| `--quiz-base` | `#1e1030` | `#333137` |
| `--quiz-light` | `#f6ecff` | `#cdbca6` |
| `--quiz-bubble` | `#f6ecff` | `#d9cab5` |
| `--quiz-accent` | `#ffb45c` | `#e5bac8` |
| `--quiz-primary` | `#ffb45c` | `#e3c27a` |

새 원화 두 장은 `game/art/generated/horror-quiz-backdrop-{a,b}.png`, 프롬프트는 `game/art/horror-quiz-prompts.json`에 있다. 변환한 WebP 두 장과 출처 JSON은 `game/minigames/assets/quiz/`에 있다. 가공·검사 도구는 `game/browser-tests/g02e-{assets,color,capture,compare,preserve}.mjs` 다섯 개다. 고정본과 증거 폴더에 빌드, 해시, 실제 브라우저 캡처와 측정 기록을 담았다. [프롬프트 전문](../../game/art/horror-quiz-prompts.json) · [고정본 매니페스트](../../game/checkpoints/cp21-r2/checkpoint.json) · [검증 자료](../evidence/cp21-r2/)

## 테스트와 한계

### 글자 대비

실제 CSS의 sRGB 값을 선형화해 WCAG 상대 휘도와 대비를 계산했다. 반투명 질문 패널은 흰색 배경 위에 합성해 가능한 가장 낮은 대비를 구했다. 공통 오답 스타일에서 취소선 글자의 불투명도는 0.66이다. 최초 제안색 `#d99aae`에서 해당 글자가 3.94:1이어서 같은 장밋빛의 HSL 명도만 약 8.6%p 높였다. **최종 최솟값은 오답 취소선의 4.56:1**이다. 선택·오답 캡처에서도 최종 카드·버튼·보기·말풍선 배경의 RGB를 확인했다. [대비 계산](../evidence/cp21-r2/color.json) · [화면에서 측정한 색](../evidence/cp21-r2/rendered-colors.json)

| 화면 요소 | 글자 / 바탕 | 대비 |
|---|---|---:|
| 문제 카드 | `#2a1640` / `#cdbca6` | 8.81:1 |
| 오답 말풍선 | `#1e1030` / `#d9cab5` | 11.15:1 |
| 고른 보기 | `#1e1030` / `#e5bac8` | 10.40:1 |
| 제출 후 취소선이 생긴 보기 | 같은 색 조합, 글자 불투명도 0.66 | 4.56:1 |
| 정답 확인 버튼 | `#1e1030` / `#e3c27a` | 10.46:1 |
| 질문과 패널 | `#ffffff` / `#2a1640e6` | 12.30:1 이상 |

### 밝기와 배경색

카드 바탕 상대 휘도는 **0.8680 → 0.5170**으로, 상한 0.55를 충족했다. 배경 평균은 WebP 전체를 디코드해 각 픽셀의 상대 휘도를 평균한 값이다. 월드 기준은 새 고정본에서 첫 상자를 열기 직전에 찍은 1280×800 전체 화면이며 평균은 0.08394다. 파랑·청록은 HSV H 170–220° 및 S ≥ 0.25, 분홍·마젠타는 H 300–345° 및 S ≥ 0.45로 집계했다. [월드 원본 화면](../evidence/cp21-r2/browser/horror-world.png) · [측정 원자료](../evidence/cp21-r2/color.json)

| 배경 | 평균 상대 휘도 | 월드와 절대 차이 | 파랑·청록 | 분홍·마젠타 | 기존 대비 분홍·마젠타 감소율 |
|---|---:|---:|---:|---:|---:|
| cp21-r1 | 0.03847 | 0.04547 | 0.0125% | 5.2540% | 기준 |
| 후보 (가) | 0.04288 | 0.04106 | 0.0662% | 0.0154% | 99.71% |
| 후보 (나) | 0.05352 | 0.03042 | 0.0134% | 0.0082% | 99.84% |

### 브라우저와 회귀

- Edge 158.0.4370.45에서 실제 이동 입력으로 열쇠를 얻어 상자를 열었다. 일반 동작 설정의 E 입력부터 열린 퀴즈 대화상자를 관측할 때까지 **첫 상자 620.5ms, 두 번째 상자 314.4ms**였다. 각각 1,500ms 이내다. 기존 판 첫 상자는 616.2ms였다. 이미지 디코드, 글꼴 준비, 화면 갱신 두 프레임 뒤에 캡처했다. 후보 (나)는 같은 cp21-r2 대화상자의 배경 변수만 교체했다. [첫 상자 기록](../evidence/cp21-r2/browser/horror-cp21-r2.json) · [두 번째 상자 기록](../evidence/cp21-r2/browser/marbles-cp21-r2.json)
- 양피지 위에서 시계의 열두 숫자, 바늘, 테두리와 조작 버튼을 읽을 수 있었다. 두 번째 상자에서는 구슬 다섯 개의 윤곽과 누른 구슬의 체크 표시를 확인했다. [시계 캡처](../evidence/cp21-r2/browser/horror-a-selected.png) · [구슬 캡처](../evidence/cp21-r2/browser/marbles-a-counted.png)
- 갸루·무인도·아이스의 실제 cp21-r1과 cp21-r2에서 같은 문제, 체력, 보기 선택값과 1280×800 크기를 맞췄다. 열림·선택 상태 여섯 쌍의 전체 RGBA 6,144,000픽셀에서 차이 0개였다. 시간에 따라 움직이는 월드까지 비교하도록 이 세 맵에는 고정 시계를 썼다. [전체 화면 대조](../evidence/cp21-r2/other-maps-unchanged.json)
- 아래 지정 회귀는 총 186개 중 184개 통과, 기존 실패 2개, 신규 실패 0개다. cp21-r1과 같은 `game/world/tests/quiz-theme.test.mjs`의 11행과 21행에서 실패했다. [이번 회귀 로그](../evidence/cp21-r2/regression.log) · [기준 회귀 로그](../evidence/cp21-r1/regression.log)

```powershell
node --test game/verification/session.test.mjs game/verification/guide.test.mjs game/verification/learning.test.mjs game/verification/video-proof.test.mjs game/verification/sudoku-challenge.test.mjs game/world/tests/*.test.mjs
```

### 빌드와 검사 명령

| 실행 | 실제 결과 |
|---|---|
| `node game/browser-tests/g02e-assets.mjs` | 기존 방식인 Edge Canvas2D, WebP 품질 0.73. (가) 74,172바이트, (나) 63,566바이트 |
| `game/world`에서 `node node_modules/vite/bin/vite.js build --configLoader runner --outDir ../../docs/evidence/cp21-r2/build` | 착수 전 dist 해시 기록 후 새 빈 디렉터리에 24개 생성 |
| 같은 명령에 `--outDir ../../docs/evidence/cp21-r2/final-build` | 취소선 대비 보정 후 다시 빈 디렉터리에 최종 실행 파일 24개 생성 |
| `XETOPIA_CHECKPOINT_BUILD`를 증거 빌드로 지정한 `node --import ./game/browser-tests/guide-checkpoint-source.mjs game/world/scripts/checkpoint.mjs cp21-r2` | 기존 로더로 새 고정본 생성. 보정판은 아래에 기록한 별도 패키징 경로에서 재검증 |
| `node game/world/scripts/verify-checkpoint.mjs cp21-r1` 및 `cp21-r2` | 각각 24/24, 26/26 해시 일치 |
| `node game/browser-tests/g02e-capture.mjs` | 두 고정본의 네 맵 및 최종판의 두 번째 공포 상자 캡처 |
| `node game/browser-tests/g02e-color.mjs docs/evidence/cp21-r2/browser/horror-world.png` | 두 WebP 색상, 선택판의 월드 휘도 차이, 카드 휘도·대비 검사 통과 |
| `node game/browser-tests/g02e-compare.mjs` | 월드 1장, 퀴즈 9장 비교 시트 생성. 다른 세 맵 전체 픽셀 일치 |
| `node game/browser-tests/g02e-preserve.mjs` | 기준 1,154개 대조. 기존 고정본 26개, dist 98개, 기존 퀴즈 자산 해시 일치. 새 묶음과 공용 오디오 검증 |

실행 주소에서 HTML, 매니페스트, 최종 CSS, 선택한 WebP가 HTTP 200으로 응답했고 로컬 바이트와 일치했다. 이번 측정 범위는 Windows 데스크톱 Edge 한 환경이다. 실기기·모바일 성능, 전체 캠페인 완주, 현장 관객의 가독성 평가는 이번 결과에 포함하지 않았다. [첫 빌드 로그](../evidence/cp21-r2/build.log) · [최종 빌드 로그](../evidence/cp21-r2/final-build.log)

## 원본 보존

기준 커밋은 `3ef5c4669710192219985e29feb143a9fc98ffba`, 기준 고정본은 cp21-r1이다. 승인 범위, 명세 본문과 전달문 해시를 대조하고 쓰기 전에 퀴즈 CSS·기존 WebP 4개·기존 출처 JSON·인덱스·고정본 매니페스트의 SHA-256을 기록했다. cp21-r1 매니페스트의 전후 해시는 `5fc81023559536454addb7705eed54f290362e93e3b59d7cb44b822a760ce629`다. cp21-r2의 최종 매니페스트는 `5b5d48878e9363c9cc709744e9a4ed775b1f944fb33434feddcde26e45809d08`이다. 두 판의 공용 오디오 86개는 크기·해시를 대조했다. `video/`는 이번 작업과 검증에서 제외했다. [착수 전 SHA-256](../evidence/cp21-r2/baseline.json) · [보존 결과](../evidence/cp21-r2/preservation.json)

## TODO(design)

현장 배경으로 (가)와 (나) 중 어느 쪽을 더 선호하는지는 사용자 미술 검수 사항이다. 현재 실행판은 명세의 우선순위에 따라 (가)다. [두 후보를 같은 상태로 비교](../evidence/cp21-r2/horror-quiz-compare.png)

## 자체 추론

로딩 바탕색은 (가) WebP의 평균 sRGB 채널 (51.45, 48.52, 54.98)을 반올림한 `#333137`로 잡았다. 첫 이미지 편집에서 분홍·마젠타가 9.452%로 늘어 원화에서 회보라 돌벽의 채도를 낮추는 방향으로 재편집했다. 최종판의 보라색 패널 테두리는 그대로 사용했다.

## 명세 이탈과 알려진 문제

- 취소선 대비를 고쳐 새 빈 폴더에서 최종 빌드한 뒤, 기존 체크포인트 로더와 스크립트의 동일한 사본을 `docs/evidence/cp21-r2/packaging/`에서 실행했다. 실제 사용한 명령은 `node --import ./docs/evidence/cp21-r2/packaging/browser-tests/guide-checkpoint-source.mjs docs/evidence/cp21-r2/packaging/world/scripts/checkpoint.mjs cp21-r2`이다. 이번 작업에서 먼저 생성한 해시 이름의 CSS·JS 두 개도 삭제 없이 보존했다. 최종 실행 파일 24개는 모두 깨끗한 최종 빌드와 동일하다. 두 보존 파일은 최종 HTML·JS·CSS 어디에서도 참조하지 않으며, 고정본과 증거 묶음에는 각각 26개가 들어 있다. [최종 파일 및 참조 대조](../evidence/cp21-r2/preservation.json)
- 사전 검사 `node tools/control/cp.mjs check G-02e`를 시작한 뒤 출력 위치가 금지된 `docs/control/out/`임을 확인해 기록 교체 전에 중단했다. Master의 직전 검사 결과, 기존 파일의 시각·크기, 최종 SHA-256을 확인했다. Master 기록에는 승인 범위와 진행 실행 확인이 통과로 남아 있다. 샌드박스 계정에서 Git 조회는 소유권 검사로 거부돼 실제 체크아웃의 `.git/HEAD`와 `refs/heads/master`를 읽어 기준 커밋을 확인했다. [Master 사전 검사](../control/out/check-G-02e.json)
- 알려진 검사 경고는 위의 기존 회귀 실패 2개와 Vite의 1,600kB 초과 청크 경고다.

## Commit 여부

Git stage·commit·push 없음.
