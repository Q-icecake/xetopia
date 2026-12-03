# G-02e · G-02e-r2

## 완료 내용

공포 퀴즈에 사용자가 선택한 **후보 (나)**를 적용해 고정본 **cp21-r3**을 만들었다. 비교 시트 맨 위에는 첫 상자 앞의 공포 월드가 있고, 그 아래에는 세 고정본에서 같은 문제를 연 직후, ‘3시’를 고른 뒤, 오답을 제출한 뒤의 화면이 있다. 각 판의 실제 주소에서 해당 빌드에 포함된 WebP를 디코드해 촬영했다. [게임 실행](http://127.0.0.1:5173/checkpoints/cp21-r3/) · [공포 구간 바로 열기](http://127.0.0.1:5173/checkpoints/cp21-r3/?inspectStage=horror) · [고정본 3종 비교 시트](../evidence/cp21-r3/horror-quiz-compare.png)

## 변경 파일

| 공포 블록 변수 | cp21-r2 | cp21-r3 |
|---|---|---|
| `--quiz-backdrop` | `horror-backdrop-a.webp` | `horror-backdrop-b.webp` |
| `--quiz-base` | `#333137` | `#3d3742` |

기존 파일 수정은 [퀴즈 CSS](../../game/minigames/quiz-theme.css)의 두 값, [고정본 인덱스](../../game/checkpoints/index.json)와 [개발 목록](../../game/dev/index.html)의 새 항목 한 개씩, [서버](../../game/server.mjs)의 시작 안내 주소 두 곳이다. 새 파일은 [cp21-r3 고정본](../../game/checkpoints/cp21-r3/checkpoint.json), [빌드와 검사 증거](../evidence/cp21-r3/), 이 보고서, 브라우저 검사 도구 [캡처](../../game/browser-tests/g02e-r2-capture.mjs)·[비교](../../game/browser-tests/g02e-r2-compare.mjs)·[색 측정](../../game/browser-tests/g02e-r2-color.mjs)이다.

## 테스트와 한계

| WCAG 대비 | cp21-r3 측정값 | 기준 |
|---|---:|---:|
| 카드 글자 | 8.81:1 | ≥ 4.5:1 |
| 오답 말풍선 글자 | 11.15:1 | ≥ 4.5:1 |
| 고른 보기 글자 | 10.40:1 | ≥ 4.5:1 |
| 오답 제출 뒤 취소선 글자 | 4.56:1 | ≥ 4.5:1 |
| 정답 확인 버튼 글자 | 10.46:1 | ≥ 4.5:1 |
| 질문과 반투명 패널 | ≥ 12.297:1 | ≥ 4.5:1 |

질문 패널은 뒤쪽이 흰색인 경우의 대비 하한을, 취소선은 글자 불투명도 0.66을 반영해 계산했다. 카드 바탕의 상대 휘도는 **0.5170**으로 상한 0.55를 충족했다. 아래 값은 전체 WebP 및 월드 캡처의 픽셀별 상대 휘도 평균이다. [계산 원자료](../evidence/cp21-r3/color.json) · [월드 기준 화면](../evidence/cp21-r3/browser/horror-world.png)

| 밝기 측정 대상 | 평균 상대 휘도 | 공포 월드와 절대 차이 |
|---|---:|---:|
| 공포 월드 | 0.08393 | 기준 |
| cp21-r1 배경 | 0.03847 | 0.04546 |
| cp21-r2 (가) | 0.04288 | 0.04106 |
| cp21-r3 (나) | 0.05352 | 0.03042 |

후보 (나) WebP는 1280×801이며 파랑·청록 비율은 0.0134%, 분홍·마젠타 비율은 0.0082%였다. 실제 화면에서 보라 테두리와 배경보다 양피지 카드와 흰 질문 글자가 먼저 읽혔다. 시계 숫자·바늘, 구슬 다섯 개의 윤곽과 눌렀을 때의 체크도 구분할 수 있었다. [시계](../evidence/cp21-r3/browser/horror-cp21-r3-open.png) · [구슬](../evidence/cp21-r3/browser/marbles-cp21-r3-counted.png)

| 실행한 검사 | 결과 |
|---|---|
| `game/world`에서 `node node_modules/vite/bin/vite.js build --configLoader runner --outDir ../../docs/evidence/cp21-r3/build` | 새 빈 폴더에 파일 24개 생성. [빌드 로그](../evidence/cp21-r3/build.log) |
| `XETOPIA_CHECKPOINT_BUILD=../../docs/evidence/cp21-r3/build` 환경에서 `node --import ./game/browser-tests/guide-checkpoint-source.mjs game/world/scripts/checkpoint.mjs cp21-r3` | 기존 로더로 패키징. 기존 고정본 방식에 따라 공용 오디오 86개의 크기와 SHA-256을 확인하고 새 매니페스트에 기록 |
| `node game/world/scripts/verify-checkpoint.mjs`에 고정본 ID 각각 지정 | cp21-r1 24/24, cp21-r2 26/26, cp21-r3 24/24 일치 |
| `node game/browser-tests/g02e-r2-capture.mjs` | 실제 열쇠·상자 경로에서 E 입력부터 대화상자 열림까지 cp21-r3 첫 상자 **614.6ms**, 둘째 **311.7ms**. 각각 1,500ms 이내. 배경 디코드·글꼴 준비·두 프레임 갱신 후 촬영. [첫 상자](../evidence/cp21-r3/browser/horror-cp21-r3.json) · [둘째 상자](../evidence/cp21-r3/browser/marbles-cp21-r3.json) |
| `node game/browser-tests/g02e-r2-color.mjs` | 대비·휘도·월드 휘도 차이·배경 색상 검사 통과 |
| `node game/browser-tests/g02e-r2-compare.mjs` | 갸루·무인도·아이스에서 같은 문제와 체력으로 열림·선택 두 상태를 비교. cp21-r1과 cp21-r3 간 전체 RGBA **6,144,000픽셀 중 차이 0개**. [맵별 결과](../evidence/cp21-r3/other-maps-unchanged.json) |

지정 회귀는 **186개 중 184개 통과, 기존 실패 2개, 신규 실패 0개**였다. cp21-r2와 이번 로그의 실패 위치를 대조했다. [이번 회귀 로그](../evidence/cp21-r3/regression.log) · [기준 회귀 로그](../evidence/cp21-r2/regression.log)

```powershell
node --test game/verification/session.test.mjs game/verification/guide.test.mjs game/verification/learning.test.mjs game/verification/video-proof.test.mjs game/verification/sudoku-challenge.test.mjs game/world/tests/*.test.mjs
```

## 원본 보존

기준 커밋은 `3ef5c4669710192219985e29feb143a9fc98ffba`다. cp21-r2 매니페스트 SHA-256은 전후 모두 `5b5d48878e9363c9cc709744e9a4ed775b1f944fb33434feddcde26e45809d08`이다. 착수 전 1,218개 파일을 기록해 기존 고정본 27개, dist 98개 파일, 원화·퀴즈 자산을 대조했다. 기존 파일 1,214개는 바이트가 일치했고, 수정한 4개도 허용된 변경을 메모리에서 역으로 적용하면 원래 해시가 복원됐다. [착수 전 해시](../evidence/cp21-r3/baseline.json) · [보존 결과](../evidence/cp21-r3/preservation.json)

새 매니페스트 SHA-256은 `395fc877cdb59779136d605f19033d55c5050d2b819922e48da38783395bb9f3`이다. 빌드와 새 고정본의 파일 목록·해시가 일치했고, 로컬 서버에서 HTML·매니페스트·CSS·선택한 WebP가 모두 HTTP 200으로 응답해 디스크 바이트와 일치했다. 영상 작업 폴더는 접근 대상에서 제외했다.

## TODO(design)

사용자의 (나) 선택을 반영했다. 실제 축제 화면에서의 인상과 최종 미술 검수는 남아 있다. 이번 브라우저 검증은 Windows 데스크톱 Edge, 1280×800에서 수행했다. 모바일 실기기 성능과 전체 캠페인 완주는 측정 범위 밖이다.

## 자체 추론

배경 평균 sRGB는 (58.31, 57.38, 66.00)이었다. 로딩 중에도 보라색이 드러나도록 채널 차이를 소폭 벌려 (61, 55, 66), 즉 `#3d3742`를 사용했다. 실제 캡처에서 패널 테두리가 질문이나 선택 표시를 압도하지 않아 `--quiz-line`은 cp21-r2의 `#b48ad8`를 사용했다.

## 명세 이탈과 알려진 문제

구현 범위 이탈 없음. 사전 검사는 Master가 실행한 [G-02e 검사 기록](../control/out/check-G-02e.json)을 읽고, 현재 명세·승인 범위·전달문 해시와 기준 커밋·고정본을 직접 대조했다. 검사기의 C05는 사용자가 병행을 명시한 V-02-r8의 실행을 표시했다. 재실행 시 금지된 `docs/control/out/`을 갱신하므로 기존 결과를 사용했다. 샌드박스에서 Git 조회가 소유권 검사로 거부되어 HEAD 참조 파일로 커밋을 확인했다.

기존 회귀 실패는 `quiz-theme.test.mjs` 11행의 과거 선택 로직 비교와 21행의 과거 회귀 파일 해시 비교다. Vite에서 1,600kB 초과 청크 경고가 발생했다.

## Commit 여부

Git stage·commit·push 없음.
