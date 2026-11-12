# 작업 명세 — 대본 통합본(초안 4) 밑그림 영상

- 상태: `dispatched` (prepared → dispatched 2026-11-11, Claude design)
- 역할: engineering (Codex)
- 사용자 승인: “이 길이로 진행”(2026-11-11). 대본은 아직 DRAFT이며 이 작업은 속도·길이·흐름 확인용이다. 최종 제작 승인이 아니다.

## 목표

`docs/planning/XETOPIA_STORY_V4.json`의 25개 장면·75개 컷을 **실제 시간 그대로** 볼 수 있는 밑그림 영상을 만든다. 아트는 그리지 않는다. 회색 상자 안의 화면 설명 글과 실제 자막·말풍선만 보여 준다. 사용자가 읽기 속도와 전체 길이를 판단하는 데 쓴다.

## 입력과 기준

| 항목 | 값 |
|---|---|
| Git HEAD | `93f5e9feec69dc9066000d43fe975b0ba82daf01` (Codex는 git 명령을 쓰지 않는다. Claude가 확인) |
| 대본 JSON | `docs/planning/XETOPIA_STORY_V4.json`, SHA-256 `55bea42b9c73bfb15fe1c5b30c0d64fbfd75de2337599c9b57a2f0c790fd447e` |
| 총 길이 | 337초, 10,110프레임, 30fps |
| 참고(읽기만) | `video/src/shared/Comic.tsx`(X 스프라이트·말풍선·글꼴), `video/src/shared/Typewriter.tsx` |

## 허용 파일

| 경로 | 허용 |
|---|---|
| `video/src/story/story-v4.json` | 신규. 대본 JSON의 **바이트 동일 복사본** |
| `video/src/animatic/**` | 신규 |
| `video/scripts/**` | 신규 (`sync-story.mjs`, `render-animatic.mjs`, `verify-animatic.mjs`) |
| `video/out/animatic-v4/**` | 신규 산출물 |
| `video/src/Root.tsx` | Composition 등록 줄 추가만 |
| `video/package.json` | `scripts` 항목 추가만 |
| `video/tsconfig.json` | JSON import에 꼭 필요할 때 `resolveJsonModule` 한 줄 추가만 |
| `docs/specs/ANIMATIC_V4.report.md` | 신규 보고서 |

## 금지

- `game/`, `story_handoff_cp15/`, `docs/planning/`, `1차수집/`, `보충자료/`, `xetopia_sudoku_starter/` 수정.
- 기존 `video/src/v00/**`, `video/src/shared/**`, `video/out/v00-draft*/**` 수정·삭제(읽기와 import는 가능).
- 패키지 설치, lock 파일 변경, 네트워크 사용, git 명령, 다른 에이전트 실행.
- **대사·화면 설명을 소스 코드에 직접 쓰기.** 모든 글자는 `story-v4.json`에서 읽는다.
- 대사 수정. 문제를 발견하면 고치지 말고 보고서에 `TODO(design)`으로 적는다.
- 렌더를 동시에 두 개 이상 실행.

## 화면 요구

- 960×600, 30fps, 무음.
- Remotion 규칙: 움직임은 `useCurrentFrame()`과 `interpolate()`로만. CSS `animation`·`transition` 금지. 컷은 `Sequence`/`Series`로 배치한다.
- 컷 전환은 효과 없는 바로 넘김.
- 컷마다 다음을 보여 준다.
  - 배경: 구간별 어두운 단색(오프닝 V00 남회색 / 갸루 V01~V04 분홍 / 무인도 V05~V09 청록 / 아이스 V10~V14 하늘 / 공포 V15~V19 보라 / 보스·엔딩 V20~V21 진보라 / V22~V24 회색). 채도는 낮게.
  - 가운데 점선 상자: `visualAction` 글. 자동 줄바꿈, 상자를 넘치면 글자 크기를 줄인다.
  - 왼쪽 위 라벨: `sceneId · cutId · gameTransition · 컷 길이(초)`.
  - 오른쪽 위: `firstViewRequired`가 참이면 “첫 시청 필수” 표시.
  - 맨 아래: 장면 진행 막대와 현재 컷 진행 막대.
- 대사 표시.
  - `narration`: 하단 자막 띠.
  - `char_x`: 노란 X(공용 스프라이트 재사용)와 말풍선.
  - `boss`: 보라 단순 도형과 보라 말풍선.
  - 타자기: 컷 시작 6프레임 뒤부터 글자당 2.5프레임. 다 나온 뒤 컷 끝까지 그대로 둔다.
  - 대사가 없는 컷은 화면 설명만 보여 준다.
- Composition: `A4-ALL`(10,110프레임)과 장면별 `A4-V00` … `A4-V24`. 하나의 컴포넌트가 장면 ID 목록을 받아 그린다.

## 산출물 (`video/out/animatic-v4/`)

| 파일 | 내용 |
|---|---|
| `A4_ALL.mp4` | 전체 337.0초, 960×600, H.264, 오디오 없음 |
| `A4_V00.mp4` | V00만 60.0초 |
| `contact_1.png` … | 컷당 한 장(컷 길이의 80% 지점), 한 장에 5×5 타일 |
| `timing.json` | 컷별 시작·끝 프레임, 글자 수, 타자 끝 프레임, 타자 끝 뒤 유지 프레임 |
| `verify.json` | 아래 검사 결과 |

## 검사 (`verify-animatic.mjs`, 모두 통과해야 완료)

1. `story-v4.json` 복사본의 SHA-256이 원본과 같고 위 기준 값과 같다.
2. 총 10,110프레임, 장면 25개, 컷 75개. 장면별 컷 프레임 합이 장면 프레임과 같다.
3. `A4_ALL.mp4`: 960×600, 30fps, 오디오 스트림 없음, 길이 337.0±0.05초. `A4_V00.mp4`: 60.0±0.05초.
4. 모든 대사에서 `타자 끝 프레임 + 45 ≤ 컷 끝 프레임`.
5. `video/src/animatic/**`와 `video/scripts/**` 소스에 대본의 대사 문자열이 하나도 들어 있지 않다.
6. `npm.cmd run typecheck` 통과(기존 오류가 있으면 새로 생긴 것과 구분해 보고).

## 완료 조건과 보고

위 산출물과 검사 통과. `docs/specs/ANIMATIC_V4.report.md`에 완료 내용 / 변경 파일 / 실제 실행 명령과 결과 / 원본 보존 / TODO(design) / 자체 추론 / 명세 이탈 / 알려진 문제를 적는다. 커밋하지 않는다.

---

## Claude design 검수 (2026-11-11)

- 상태: `reviewed` (dispatched → running → reported → reviewed). Codex 실행 `animatic-v4`, gpt-6.1-sol / high, exit 0, 16.3분.
- 판정: **밑그림 영상으로 수락.** 사용자 시청용으로 전달한다. 최종 제작 승인은 아니다.

### Claude가 직접 확인한 것

| 항목 | 결과 |
|---|---|
| Git HEAD | `93f5e9f` 그대로, 커밋 없음 |
| 보호 해시(8,389개, 전달 전후 비교) | 바뀐 것은 `video/package.json`, `video/src/Root.tsx`뿐(허용). 새 파일은 `video/src/animatic/` 3개와 `video/src/story/story-v4.json` |
| `video/tsconfig.json` | `resolveJsonModule` 한 줄만 추가(허용) |
| `A4_ALL.mp4` | 10,110프레임, 337.0초, 960×600, 오디오 없음 |
| `A4_V00.mp4` | 1,815프레임, 60.5초 |
| 화면 | 연락시트 1번(V00~V05)과 3번을 직접 봄. 화면 설명·자막·말풍선·라벨·필수 표시가 읽힘 |

### 검사 실패 3건의 원인 — 모두 명세(Claude) 쪽 오류

| 실패 | 원인 | 처리 |
|---|---|---|
| 컷 76개(명세 75) | 대사 줄 수(75)를 컷 수로 잘못 적었다. 대사 없는 컷(V00_C08)이 하나 있다 | 대본이 맞다. 명세 숫자 오류 |
| V00 60.5초(명세 60.0) | 반올림해 적었다 | 대본이 맞다. 명세 숫자 오류 |
| 23개 컷에서 타자 끝 뒤 유지가 40~44프레임 | 읽기 기준(글자 수 ÷ 12 + 1.5초)에 타자 시작 지연 6프레임과 올림을 넣지 않았다. 최대 5프레임(0.17초) 부족 | 밑그림 단계에서는 그대로 둔다. 다음 단계부터 읽기 기준을 “타자 시작 지연 포함”으로 고쳐 적용한다 |

Codex는 대사·컷 길이를 고치지 않고 `TODO(design)`으로 보고했다. 명세대로다.

### 확인하지 못한 것

- 전체 영상을 실제 속도로 끝까지 본 사람은 아직 없다. 읽기 속도와 길이 판단은 사용자 시청에 맡긴다.
- 연락시트 2번·4번은 Claude가 직접 보지 않았다(Codex는 4장 모두 봤다고 보고).
