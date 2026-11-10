# CP12-r1 · 말랑형 X

2026-11-09. Goal의 첫 점검 완료. CP13~15는 계속 진행 중이다.

## 실행과 직접 점검

루트에서 `node game/server.mjs` 실행 후 http://127.0.0.1:5173/checkpoints/cp12-r1/ 을 연다. `?inspectStage=island`, `ice`, `horror`는 독립 구간 점검이다.

- A/D 이동, Space 점프 후 착지, F 공격을 비교한다.
- 피격 시 몸의 반복 점멸 대신 테두리와 실제 피해 수치가 보인다. 안전 복귀의 보호 시간에는 가짜 피해 수치를 띄우지 않는다.
- Esc 정지·재개와 OS의 동작 줄이기 설정을 확인한다.

동일 기준 X 그림을 유지하며 렌더링에만 작은 기울기와 도약·착지 탄성을 적용했다. 렌더링은 게임의 활성 시간을 사용한다. 충돌체·속도·점프·공격·무적 판정 코드는 변경하지 않았다. 네 맵과 보스가 `game/art/x-motion.mjs`를 공유한다.

## 통과한 검사

- `npm --prefix game test`: 수학 18그룹, 기존 세션·학습 40검사.
- `npm --prefix game/world test`: 54검사. 기존 물리·진행·전투 51검사와 새 표현 3검사(불변 입력/고정 투명도, 정지/동작 줄이기, 실제 피해/안전 복귀 구분).
- `npm --prefix game/world run build`: TypeScript와 Vite 통과.
- `development/x-motion.json`: 네 맵에서 실제 키 입력으로 걷기·점프·공격, 일시정지, 보스 실제 피격, 동작 줄이기 확인. 페이지 오류 없음. 보스는 독립 렌더링 검사다.
- `fixed/visual.json`: 고정본의 네 맵을 960×600·1280×800, DPR1·2에서 확인. 보스는 동일 소스 독립 화면 검사. 자원 오류 없음.
- `preservation.json`: 원본 30파일, 보충 지도, 비교 보스 HTML 및 CP01~12의 13개 고정 폴더 해시 통과.
- 실제 캡처: `docs/evidence/cp12/development/gyaru-attack.png`, `boss-hit.png`; 크기별 화면은 `fixed/`.

## 아직 확인하지 않은 항목

이번 단계에서는 전체 경로를 다시 완주하지 않았다. CP15에서 새 실전까지 연결한 한 판으로 보스 승리·패배·재도전까지 검사한다. 점멸 감소의 편안함과 말랑함에 대한 사람의 평가는 자동 검사의 결과가 아니다.

## 이어서 할 일

CP13에서 첫 필수 스도쿠 학습을 영상의 네 단위·공통20칸 제거로 바꾸고, 현재 문제 뒤에 새 실전을 연결한다. CP14는 전력망·아카리, CP15는 전체 한 판 및 인수인계다. 짧은 퀴즈·스토리·보스 규칙은 이번 Goal에서 변경하지 않는다.

재검사 시 `XETOPIA_URL=http://127.0.0.1:5173/checkpoints/cp12-r1/`, `XETOPIA_EVIDENCE=docs/evidence/cp12/reproduced`를 환경 변수로 지정하고 `node game/browser-tests/run.mjs motion` 또는 `visual`을 실행한다. 보존 검사는 `node game/verification/verify-preservation.mjs cp12-r1`이다.
