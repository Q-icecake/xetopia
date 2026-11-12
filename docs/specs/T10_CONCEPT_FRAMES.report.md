# T10 engineering 보고서 — 컨셉 프레임

- 역할: engineering — 구현 책임자. 단일 담당 Codex, 다른 에이전트·DispatchDock 재호출 없음.
- 결과: **산출물 제작 완료 / 전체 완료 게이트 미충족**. `verify.json`은 `pass: false`, `artifactPass: true`, `preservationPass: false`, 상태 `ARTIFACTS_COMPLETE_BASELINE_DRIFT`다. 18개 검사 중 산출물 관련 17개 통과, 보호 파일 동일성 1개 실패다.
- 실패 원인: 작업 시작 이후 허용 쓰기 범위 밖 설계 문서 3개가 변경됐다. 아래 전후 해시와 V5 영향을 기록했다. 이를 숨기거나 시작 기준을 바꾸어 PASS로 만들지 않았다.

**완료 내용**

8개 컨셉 × M1·M3·M4 = 자막판 24장(각 960×600), 무자막 축소본 24장, 생성 원본 29장을 만들었다. 전체 8행×3열 보드, M4 2열×4행 보드, 컨셉별 3장 보드 8개, 탈락본 보드, 검수 메모와 기계 검사 결과를 제출한다. 대사는 `video/src/story/story-v4.json`의 `V00_C01`, `V00_C05`, `V00_C07`에서 읽는다. 설계·대본·게임·Root.tsx를 편집하지 않았다.

빠른 검수: [전체 보드](../../video/out/film-v4/CONCEPTS/r1/board_all.png), [M4 보드](../../video/out/film-v4/CONCEPTS/r1/board_M4.png), [탈락본](../../video/out/film-v4/CONCEPTS/r1/rejects.png), [컨셉별 메모](../../video/out/film-v4/CONCEPTS/r1/notes.md), [검사 결과](../../video/out/film-v4/CONCEPTS/r1/verify.json).

**변경 파일**

모두 T10 허용 경로의 신규 파일이다. 정확한 경로·크기·SHA-256은 `video/out/film-v4/CONCEPTS/r1/FILES.json`에 기록한다.

| 경로 | 내용 |
|---|---|
| `video/public/art/film-v4/concepts/originals/*.png` | 내장 도구 반환 원본 29장, 탈락 5장 포함 |
| `video/public/art/film-v4/concepts/reduced/*.png` | 채택 원본의 무자막 960×600 축소본 24장 |
| `video/public/art/film-v4/concepts/references/x-idle.png` | 아틀라스 첫 캐릭터 `[90,89,189,195]` 읽기 전용 파생 참조 |
| `video/public/art/film-v4/concepts/prompts.json` | 24개 계획, 29회 전문 프롬프트·입력 해시·결과·채택 여부 |
| `video/public/art/film-v4/concepts/provenance.json` | 기준 입력 해시, 원본 크기·SHA-256·복사 보존 |
| `video/src/film/concepts/pipeline.py` | 호출 전 기록·참조 선택·원본 복사 |
| `video/src/film/concepts/compose.py` | 자막·보드 합성, 산출물 검사, 보호 해시 검사 |
| `video/src/film/concepts/finalize.py` | 외부 변경 관찰·인수인계 보고·파일 목록 |
| `video/out/film-v4/CONCEPTS/r1/**` | 자막판·보드·notes·검사 및 보존 증거. 첫 합성 QA본도 `qa/prior-compositions/`에 보존 |
| `docs/specs/T10_CONCEPT_FRAMES.report.md` | 이 보고서 |

**생성 횟수와 목적**

도구는 내장 `image_gen__imagegen`만 사용했고 총 **29/40회**다. K1 4회, K2 4회, K3 3회, K4 4회, K5 4회, K6 3회, K7 4회, K8 3회. 처음 세 순간을 만들기 위한 24회와 아래 국소 수정 5회다. M3·M4 모두 각 컨셉의 채택 M1을 참조했다. 정원 이후 M4에는 M3도 추가해 노화를 유지했다. 기술적으로 실패하거나 원본을 분실한 생성은 없다.

| 탈락 번호 | 원본 | 이유 |
|---|---|---|
| R1 | `K1_M4_a1.png` | 출발 지점에 깃발이 생김. 정상 도착 구도로 재생성 |
| R2 | `K2_M4_a1.png` | X와 화분이 젊은 시기로 되돌아감. 노화 연속성 재생성 |
| R3 | `K4_M3_a1.png` | X가 중앙 빈 땅이 아닌 지도 귀퉁이에 남음 |
| R4 | `K5_M3_a1.png` | 별자리 진행과 X 자세가 M1에 너무 가까움 |
| R5 | `K7_M1_a1.png` | 활자 무늬가 실제 영문자처럼 보임 |

**테스트와 한계**

| 실제 실행 | 결과 |
|---|---|
| `python -X utf8 video/src/film/concepts/pipeline.py prepare` | 24개 생성 계획과 282개 직접 입력 기준 해시 작성 |
| `pipeline.py begin <K#_M#>` → 내장 `image_gen__imagegen` → `pipeline.py ingest <도구 반환 경로>` | 29회 원본 복사 SHA-256 일치. 전문 입력은 prompts.json |
| `python -X utf8 video/src/film/concepts/compose.py compose` | 24장 자막판·10개 보드·탈락본 보드. 첫 합성의 자막 가림을 발견해 한 번 수정, 이전 합성본 보존 |
| `python -X utf8 video/src/film/concepts/compose.py protect` | 22,816개 비교, 22,813개 일치, 설계 문서 3개 변경, 누락 0 |
| `python -B -X utf8 video/src/film/concepts/compose.py verify` | exit 1. 산출물 17개 검사 통과, `protected_files_unchanged` 실패 |
| 개별 생성 결과와 전체·M4·컨셉 보드 육안 확인 | 사람·손·AI 몸·M1/M3 파란 물건·읽히는 문장/수식 없음, X 식별 및 컨셉 구별 확인. 자막 영역 제외 |

문장 하드코딩은 Python AST의 문자열 상수와 JSON 원문을 비교했다. 자막의 문장·경계·원본 JSON 해시를 검사했고, 그림 영역 픽셀을 무자막 축소본과 비교하여 자막이 그림을 덮지 않는 것도 확인했다. 보드 구조·규격, 원본 29장 보존, 생성 횟수, M1 참조를 검사했다. 게임 변경이 없어 게임 전체 테스트·빌드·브라우저 캠페인은 실행하지 않았다. 실제 영상·음향·레이어 추출은 이번 범위가 아니다. 육안 검수는 독립된 사람의 최종 미술 승인이나 OCR 인증이 아니다.

**원본 보존**

`game/`, 승인 JSON/TXT, T09-r1 `gen/**`, 기존 영상 코드·산출물·package/lock은 제공 보호 목록에서 변경 없음으로 확인됐다. `.codex-runs/`의 현재 실행 로그는 실행기가 갱신하는 기록이며 직접 수정하지 않았다. Git 명령으로 상태를 확인하지 않았다.

변경이 감지된 세 문서는 아래와 같다. 파일 시각상 08은 07:16경, 00·01은 07:18경 수정됐으며, 이 작업의 준비 이후다. 작성 주체는 독립적으로 확인하지 않았다. 이 작업의 수정 명령은 이 세 경로를 대상으로 하지 않았다.

| 파일 | 시작 SHA-256 | 종료 SHA-256 |
|---|---|---|
| `docs/design/00_START_HERE.md` | `59f797439b1b85212000bb3c6352577c726eccd64107b0b29d89198f2cf80853` | `b7c055fe333eb3b7e3742623cda23c03b6570de69095a8a4a6aa8015a64b4c20` |
| `docs/design/01_DESIGN_BIBLE.md` | `1cc220451fbc9be51ef644f6f020807dc7494a7b071742b53ae64e05188a9735` | `d20ca306a9a15c9aff94433d313327a6a2a5594c2a6cb93e759a31c6fef0bcad` |
| `docs/design/08_CONCEPT_DIVERGENCE.md` | `d6737720a11e64623fbc15da1a9b993e782ba9f36f9a6986a4c6950428f36ddb` | `f0e0bef22553e309ab62c7cfdc51a6c6428aecc96ae74759503663d7f9159c8b` |

08 문서의 6절 변경만 되돌린 메모리 내 문자열이 시작 해시와 일치하는가: **True**. 이 확인은 실제 파일을 쓰지 않고 수행했다. 따라서 이번 그림 기준인 2·3절은 유지된 것으로 확인했다. 현재 00 문서는 T10 검수 후 V5를 별도로 이행하도록 적고 있다. 모든 원문 변경은 보존했고 해시 기준을 재설정하지 않았다. 상세는 `external_changes.json`, 최초 실패 근거는 `protection.json`에 남긴다.

**TODO(design)**

- 컨셉 선택·혼합과 미술 승인은 미정이다. 이번 작업에서는 추천안을 확정하지 않았다.
- T10의 V4 자막과 08의 40분 그림 표현 사이 시간 차이, 새 V5 기준 적용 여부는 후속 명세에서 정리해야 한다.
- V5는 분필을 X 위쪽 홈에 끼우고, 디지털 타이머를 금지하며, 감정 컷의 X 크기와 내레이터를 바꾼다. 이번 T10 그림·자막을 V5 최종본으로 간주할 수 없다.
- K2의 좁은 꽃밭 노출, K5의 덮인 금빛 선, K6의 탁상 여분 조각, K7의 단순화된 활자판 등 생성 차이는 notes.md에 남겼다.

**자체 추론과 명세 이탈**

별도 확인창 없이 T10의 명시적 V4 읽기 경로와 변경되지 않은 08의 2·3절을 우선했다. 떠다니는 AI를 추가하거나 새 설계를 만들지 않았다. 손 없는 X는 분필을 곁에 둔 모습으로 구현했다. M3를 M4의 추가 참조로 쓰는 것은 노화 연속성을 위한 생성 방법이다.

도구가 요청 해상도 1536×960 대신 1585/1586×992를 반환했다. 이를 원본 수정 없이 보존하고, 별도 축소본에서 세로 합계 최대 1.375 원본 픽셀의 중앙 크롭으로 정확한 8:5를 맞췄다. 자막판은 그림을 832×520으로 담고 아래 80px에 자막을 배치한다. 그림의 구도·색·X 크기에는 생성상의 편차가 있으며 상세를 notes.md에 적었다.

**알려진 문제**

전체 `verify.json`은 보호 파일 변경 때문에 통과하지 않았다. 산출물은 모두 준비됐으나 T10의 'verify.json 통과' 완료 조건을 충족했다고 보고하지 않는다. K1·K2·K4·K6은 흙색·노랑 분위기가 일부 비슷하고 K4·K6은 둘 다 탑뷰다. 다만 산맥·접사 화분·양피지 지도·탁상 퍼즐이라는 소재와 화면 형식은 축소 보드에서 구별된다. K2·K8의 따뜻한 손그림 계열도 장소와 구도가 다르다.

**인증·연결 / commit 여부**

내장 image_gen 호출은 실제 성공했다. 별도 API·업로드·네트워크 검색·유료 서비스·로그인·인증 설정·설치는 사용하지 않았다. Git 명령, stage, commit, push는 **0회**다. 새 SHA는 없다. T10 이후 단계로 진입하지 않았다.
