# V-03 · V-03-j 키 검사 오탐 정리

## 완료 내용

V03C 산출물 검사 스크립트 8개에서 `.env` 키 읽기, 키 바이트 대조, 그 대조 결과를 기록하던 필드를 제거했다. 각 위치에 명세의 한 줄 주석을 넣었다. 파일 인벤토리, 해시·보존 대조, 승인 범위 검사와 제어 검사 결과 기록은 유지했다.

## 조사한 위치

행 번호는 변경 전 기준이다. V03C와 V03A는 `video/src/film/v5/candidates/` 아래의 경로다.

| 파일 | 행 | 기존 용도 및 처리 |
| --- | ---: | --- |
| V03C/batch1-manifest.py | 47–57 | c4 파일 인벤토리의 키 바이트 포함 검사 제거 |
| V03C/batch2-preserve.py | 32–39, 50–58 | 이전 C11 지적 파일과 c5 산출물의 키 바이트 대조 제거 |
| V03C/chapter-revision-preserve.py | 40–43, 68–74 | 이전 C11 지적 파일과 c5c 산출물의 키 바이트 대조 제거 |
| V03C/final-audit.py | 55–65 | c1 후보 산출물의 키 바이트 검사 제거 |
| V03C/fix-preserve.py | 31–41, 51–56 | 이전 C11 지적에 대한 수동 재확인과 c4b 파일 인벤토리의 키 바이트 대조 제거 |
| V03C/fixed-second-preserve.py | 52–58, 60–66 | 이전 C11 지적 파일과 c5b 산출물의 키 바이트 대조 제거 |
| V03C/pilot-manifest.py | 37–47 | c3 파일 인벤토리의 키 바이트 검사 제거 |
| V03C/rework-audit.py | 65–78 | c2 파일 인벤토리의 키 바이트 검사 제거 |
| V03C/pilot-preflight.py | 22–23 | 후보 목록에 `.env`가 있으나 해시 계산 전에 제외된다. 읽기 동작이 없어 보존했다. |
| V03A/mix.py | 35–43 | SFXMint 계정 조회용으로 보존했다. |
| V03A/rework-sound.py | 27–35 | SFXMint 계정 조회용으로 보존했다. |

## 변경 파일과 SHA-256

| 파일 | 이전 SHA-256 | 이후 SHA-256 | 줄 수 (차이) |
| --- | --- | --- | ---: |
| [batch1-manifest.py](../../video/src/film/v5/candidates/V03C/batch1-manifest.py) | `ded1cecb056ed570aed50ef538613d4e698105d2fa9cf5274a0ad4bfc518fc3a` | `ce3d701e97706d894ef74a738306082770232fe1d6e34d0c754b54fdf1800279` | 64 → 58 (-6) |
| [batch2-preserve.py](../../video/src/film/v5/candidates/V03C/batch2-preserve.py) | `013991235edbac75d72d01a1d82618fd68dc96932ef4f9c5c31c0c59ff904fd1` | `a0525a1d1bf0753b3aa06794f3df10ede5d0cbebbdd02bb3c75be152049a9be0` | 81 → 73 (-8) |
| [chapter-revision-preserve.py](../../video/src/film/v5/candidates/V03C/chapter-revision-preserve.py) | `a6e817236025c85c163fdf5d698458775e372d93058d738458346553f4265108` | `3e76ae927aa7dc0d6840dad3f36408fbb13cbd416b3e729873984ce240af713b` | 79 → 78 (-1) |
| [final-audit.py](../../video/src/film/v5/candidates/V03C/final-audit.py) | `c141275bd6c044ef7e0c1cdbb57e70db997c553783a8a037abe9a0072ed5acf5` | `3be222d70ccb073b76271b9e597661030354042ff1d7b6b3211fb292d6b26b5d` | 67 → 60 (-7) |
| [fix-preserve.py](../../video/src/film/v5/candidates/V03C/fix-preserve.py) | `6e416efb97162fb9fff836b9d422a804d55c9363f5c055e16e95648a28ab772b` | `18afc02fa380141013cc0f8cb099aa72a3142e122fe932d96f6222c1cf4174a5` | 78 → 68 (-10) |
| [fixed-second-preserve.py](../../video/src/film/v5/candidates/V03C/fixed-second-preserve.py) | `3456e51fef4b9b86d02ce1af088f9a8a44c5891b95d77eca9fcc3645b2781769` | `3c65e78bc096e1a44b9020a2a4289f1b29057223fd99a43316dcd95a53211bb8` | 72 → 68 (-4) |
| [pilot-manifest.py](../../video/src/film/v5/candidates/V03C/pilot-manifest.py) | `b79b31860eed5762bbf833962453b097769aed1169e8acce734db65c62cc4881` | `0537b347d5a4e21be6cd3e222dd6c0088daff4e6d0aead2b42209793b5c4b6cc` | 48 → 42 (-6) |
| [rework-audit.py](../../video/src/film/v5/candidates/V03C/rework-audit.py) | `84ccec547e3509967a661753cdcbb13d2dba77c3196eacad51a24ea06b481fe2` | `32ae0d7658c7d0dd6eb84fbcd88814b9ed0ef5899f8b8ff89080dde73093ab6f` | 108 → 101 (-7) |

이 보고서를 새로 작성했다. `docs/control/out/check-V-03.json`은 검사 도구가 갱신했다.

## 검사와 한계

- Python 3.11.5에서 변경 파일별 `py_compile` 명령줄 진입점을 실행했다. **8개 모두 통과**했다. `-B`를 사용해도 `python -B -X utf8 -m py_compile <파일>`은 명시적으로 캐시 파일을 쓴다. 허용 경로를 지키기 위해 `python -B -X utf8 -`에서 `runpy`로 같은 진입점을 호출해 바이트코드를 메모리에서 확인했다. `__pycache__`는 생성되지 않았다.
- 변경 전후에 `node tools/control/cp.mjs check V-03`을 실행했다. C11은 **FAIL 4건 → PASS**이며 V03C·V03A 경로 지적은 **0건**이다. 최종 검사 결과의 생성 시각은 2026-12-04 17:06:47 UTC다. [검사 JSON](../control/out/check-V-03.json)
- 기존 C11 함수로 두 디렉터리의 Python·TypeScript·JavaScript 소스와 JSON 129개를 추가 확인했다. V03C 106개, V03A 23개에서 각각 0건이다. SFXMint 조회 코드는 두 곳 모두 탐지되지 않았다.
- Python 산출물 스크립트 본 실행과 미디어 바이트 검사는 수행 범위에서 제외했다. 렌더·다운로드·계정 조회를 실행하거나 영상·음원·증거 파일을 다시 만들지 않았다.

## 원본 보존

- `.git/HEAD`가 가리키는 커밋 `64e5c7741819e9d9ec4b34833e4a00aab20849ed`, `cp21-r3` 체크포인트, 승인 명세의 정규화 해시를 대조했다. 체크포인트의 `checkpoint.json`, 승인 스토리 JSON/TXT, video의 package/lock과 game의 package, Git 인덱스, `tools/control`의 검사 코드, V03A 계정 조회 파일 두 개는 작업 전후 SHA-256이 같다.
- 기존 인벤토리에는 당시의 소스 해시가 남아 있다. 이번 소스 변경의 이전·이후 해시는 위 표에 기록했다.

## TODO(design)

없음.

## 자체 추론과 명세 이탈

- 실제 키를 비교하는 검사와 그 결과를 표기하던 필드는 함께 제거했다. C11이 출력한 판정과 지적 경로를 기록하던 코드는 유지했다.
- Python 컴파일은 허용 경로 밖 캐시 쓰기를 피하기 위해 메모리에서 수행했다. 검사 도구의 규칙과 패턴은 그대로 사용했다.

## 알려진 문제와 인증·연결

- 제어 검사 전체는 종료 코드 2(`FAIL`)다. C04는 Windows 샌드박스 계정의 Git 소유권 검사로 `baseline-unverified`다. 승인 커밋 일치는 Git 설정 변경 없이 로컬 ref를 읽어 확인했다. C05는 현재 실행 `V-03-j`의 프로세스를 조회하지 못해 `process-unavailable`을 기록했다. 기존 `V-03-r2`는 DispatchDock 기록에서 중단을 확인했으며 C05에는 등록 누락 경고로 남았다.
- C02는 다른 작업의 `I-03.json` 스키마 경고 두 건을 기록했다. C08의 검사 범위 한도 등 기타 경고는 검사 JSON에 남아 있다.
- 외부 인증·연결 검증은 수행하지 않았다. `.env`를 직접 열거나 키 값을 출력하지 않았다.

## 커밋 여부

stage·commit·push 없음. 패키지 및 lock 수정, 설치 없음.
