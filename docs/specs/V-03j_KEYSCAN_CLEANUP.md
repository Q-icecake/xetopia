# V-03j · 키 검사 오탐 정리 (C11)

- 역할: Codex engineering. 검수 Claude design(Master).
- 작성: 2026-12-05. 사용자: **“8와 10을 지금하고”**(10 = 키 검사 오탐 정리).
- 모델 `gpt-6.2-sol`, 강도 `high`(README 10절: 일반 구현). 렌더 없음.

## 1. 문제

`node tools/control/cp.mjs check V-03`의 C11(secret-pattern)이 FAIL이다. 실제 키가 들어 있는 것이 아니다. V-03 보조 스크립트가 “산출물에 키가 없는지” 스스로 확인하려고 `.env`에서 `SFXMINT_API_KEY` 값을 읽어 `secret=...` 같은 변수에 담는데, 그 줄이 비밀값 대입 패턴에 걸린다. 지금 걸린 곳(2026-12-05 기준, c5c가 더 만들었을 수 있다):

- `video/src/film/v5/candidates/V03C/batch1-manifest.py` 51·55행
- `video/src/film/v5/candidates/V03C/batch2-preserve.py` 34행
- `video/src/film/v5/candidates/V03C/fixed-second-preserve.py` 57행

## 2. 할 일

1. `video/src/film/v5/candidates/V03C/**`·`V03A/**`에서 **효과음 내려받기·계정 조회 코드 밖**의 `.env` 읽기와 `SFXMINT_API_KEY` 값을 읽는 코드를 모두 찾는다. 찾은 목록(파일·행·용도)을 보고서에 적는다. 값은 출력하지 않는다.
2. 그중 “키가 산출물에 없는지” 스스로 확인하는 블록은 **지운다**. 그 자리에는 한 줄 주석 `# 키 검사는 tools/control cp check C11이 맡는다 (V-03j)`만 남긴다. 같은 함수의 다른 검사(해시·보존 대조)는 그대로 둔다.
3. 변수 이름만 바꿔 패턴을 피하는 방식은 쓰지 않는다. `tools/control/**`의 검사 규칙·패턴은 고치지 않는다(검사 약화 금지).
4. 효과음 내려받기·계정 조회 코드가 `.env`를 읽는 부분은 그대로 두되, 그 코드가 C11에 걸리면 보고만 한다.

## 3. 검사

1. 고친 Python 파일마다 `python -B -X utf8 -m py_compile <파일>` 통과.
2. `node tools/control/cp.mjs check V-03`을 실행해 C11 항목에 `video/src/film/v5/candidates/V03C/**`·`V03A/**` 경로가 0건인지 확인한다. 이 검사는 `docs/control/out/check-V-03.json`을 자동 갱신한다(허용).
3. 영상·소리·증거 파일은 다시 만들지 않는다. 바꾼 파일의 이전·이후 SHA-256과 줄 수 차이를 표로 적는다.

## 4. 허용 경로

쓰기: `video/src/film/v5/candidates/V03C/**/*.py`, `video/src/film/v5/candidates/V03A/**/*.py`(2절에 해당하는 블록만), `docs/specs/V-03j_KEYSCAN_CLEANUP.report.md`. (`docs/control/out/check-V-03.json`은 cp check 도구가 스스로 갱신하는 것이라 허용한다. 직접 편집하지 않는다.)
금지: 렌더, `video/out/**`·`docs/evidence/**` 변경, `tools/control/**` 변경, `.env` 내용 출력, 설치, package·lock 변경, git add·commit·push.

<!-- cp:approval-end -->
