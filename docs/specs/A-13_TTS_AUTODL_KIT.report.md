# A-13 · A-13-r1

## 완료 내용

RTX 4090 한 장에서 세 한국어 TTS 후보를 순차 실행하는 키트와 오프라인 청취 평가 도구를 작성했다. JupyterLab으로 올릴 [키트 ZIP](../evidence/A-13/tts-autodl-kit.zip)은 19,316바이트이며 SHA-256은 `394891c099bafe487145d3ff8d8895d3bbca78723998106b77883b7d0ce2b51f`이다. ZIP의 8개 파일을 원본과 바이트 단위로 대조했다. [한국어 사용 설명서](../../tools/tts-autodl/README_KO.md) · [사인파 청취 예제](../evidence/A-13/sample/listening.html)

1. 사용자가 AutoDL에서 RTX 4090 24GB 한 장과 데이터 디스크를 선택한다. JupyterLab으로 키트를 올리고 새 폴더에 푼다.
2. GPU 터미널에서 `bash setup.sh`, `python run_all.py`를 순서대로 실행한다. 모델별 계획은 84테이크씩 총 252테이크다. 전부 48kHz 이외 원본일 때 WAV 504개, sidecar 504개, manifest 1개다.
3. `out.zip`을 PC로 내려받아 ZIP 무결성을 검사하고 **인스턴스를 종료한 뒤 종료 상태를 확인**한다. 준비 30~120분, 합성 30~150분, 디스크 여유 150GB는 예산용 추정치다.
4. PC에서 `python tools/tts-autodl/local/prepare_listening.py "받은/out.zip"`을 실행한다. 생성된 HTML에서 평가 JSON을 내보내고 별도 정답표와 대조한다.

## 공식 출처·커밋·라이선스

| 후보 | 고정 코드 커밋 | 가중치 카드와 Hugging Face 대체 경로의 고정 커밋 | 코드 / 가중치 |
|---|---|---|---|
| Qwen VoiceDesign 1.7B | [022e286b98fbec7e1e916cb940cdf532cd9f488e](https://github.com/QwenLM/Qwen3-TTS/tree/022e286b98fbec7e1e916cb940cdf532cd9f488e) | [5ecdb67327fd37bb2e042aab12ff7391903235d3](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign/blob/5ecdb67327fd37bb2e042aab12ff7391903235d3/README.md) | Apache-2.0 / Apache-2.0 |
| Qwen CustomVoice 1.7B · Sohee | [022e286b98fbec7e1e916cb940cdf532cd9f488e](https://github.com/QwenLM/Qwen3-TTS/tree/022e286b98fbec7e1e916cb940cdf532cd9f488e) | [0c0e3051f131929182e2c023b9537f8b1c68adfe](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice/blob/0c0e3051f131929182e2c023b9537f8b1c68adfe/README.md) | Apache-2.0 / Apache-2.0 |
| Fun-CosyVoice3-0.5B-2512 | [074ca6dc9e80a2f424f1f74b48bdd7d3fea531cc](https://github.com/QwenAudio/CosyVoice/tree/074ca6dc9e80a2f424f1f74b48bdd7d3fea531cc) | [29e01c4e8d000f4bcd70751be16fa94bf3d85a18](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/blob/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/README.md) | Apache-2.0 / Apache-2.0 |

CosyVoice 코드 저장소의 기존 주소는 QwenAudio로 연결된다. 가중치 배포자는 FunAudioLLM이다. 기본 ModelScope 경로는 설치 시점 커밋을 기록한다. 설치 명령, 화자 이름, 생성 함수와 speed 정의를 대조한 공식 문서 링크를 함께 남겼다. [라이선스·API 확인표](../evidence/A-13/licenses.md)

## 변경 파일

- `tools/tts-autodl/`에 README_KO.md, setup.sh, models.json, lines.json, voices.json, run_all.py, local/prepare_listening.py, local/listening.template.html을 추가했다.
- `docs/evidence/A-13/`에 배포 ZIP, licenses.md, verify_local.py, check-browser.cjs, dry-run.txt, 문법 검사 bytecode, sample 폴더를 추가했다. sample에는 사인파 입력 ZIP, 정규화 WAV 10개, 단일 HTML, key.json, durations.csv, 화면 캡처 2장, browser-check.json이 있다.
- 이 보고서를 추가했다. 공통 사전검사에서 허용 경로 밖에 기록한 파일 한 건은 아래 ‘명세 이탈’에 적었다.

## 테스트와 한계

| 실제 명령 또는 검사 | 관찰 결과 |
|---|---|
| `python -B -X pycache_prefix=docs/evidence/A-13/bytecode -m py_compile tools/tts-autodl/run_all.py tools/tts-autodl/local/prepare_listening.py docs/evidence/A-13/verify_local.py` | 종료 0. bytecode는 증거 폴더에 생성 |
| `bash -n tools/tts-autodl/setup.sh`, `node --check docs/evidence/A-13/check-browser.cjs` | 모두 종료 0 |
| `python -B -X utf8 docs/evidence/A-13/verify_local.py` | V5와 8/8 일치. 화자·문장·컷 길이·목표 길이 확인. 모델별 84개, 후보 ID 중복 0, 모든 Cosy 참조 ID가 VoiceDesign 계획에 존재 |
| `python tools/tts-autodl/run_all.py --dry-run` | 모델 import 없이 파일 목록과 sidecar 필드 출력. 최종 코드의 재출력과 저장본 바이트 일치. [출력](../evidence/A-13/dry-run.txt) |
| FFmpeg lavfi 사인파 → ZIP → `prepare_listening.py - --out docs/evidence/A-13/sample/` | 8개 대사의 길이·음량이 다른 사인파 10개. 출력 48kHz, −20.05~−19.95 LUFS-I, −16.45~−16.15 dBTP. 원본 ZIP의 WAV 해시 10개 보존, 길이 차이 2ms 미만. [측정값](../evidence/A-13/sample/key.json) |
| `node docs/evidence/A-13/check-browser.cjs` (기설치 Playwright Core와 Chrome 경로 지정) | Chrome 158.0.8127.107, 오프라인 file:// 열기, 재생 시간 증가, 세 평점·메모의 새로고침 복원, JSON 내보내기와 정답표 결합, 대사·후보 전환 확인. 초과 5행. viewport/scrollWidth가 380/380, 1280/1280. HTTP 요청·페이지 오류 각 0. [측정](../evidence/A-13/sample/browser-check.json) · [380px](../evidence/A-13/sample/listening-380.png) · [1280px](../evidence/A-13/sample/listening-1280.png) |
| 임시 사인파·표준 라이브러리 mock으로 중간 worker 실패 주입 | 세 번째 worker까지 호출, 정상 2건·누락 1건을 ZIP에서 확인, 재호출 시 기존 out.zip 보호. GPU 예외 동작은 미검증 |
| 배포 ZIP `ZipFile.testzip()` 및 8개 항목 원본 바이트 비교 | CRC 오류 0, 전 항목 일치 |

GPU 환경의 의존성 설치, 가중치 전송, 모델 로딩·실제 합성, 목표 시간 적중률, 한국어 발음·연기·음색은 미검증이다. AutoDL 접속·대여·로그인·업로드·결제와 이 PC의 패키지·모델 설치 및 음성 생성은 수행하지 않았다. 공식 공개 저장소와 모델 카드만 원격 조회했다.

## 원본 보존

승인 기준 커밋 `3ef5c4669710192219985e29feb143a9fc98ffba`를 master 참조로 대조하고 `cp21-r3` 폴더를 확인했다. 승인 구간의 명세 SHA-256 `c1c113257a533bee562816caf84b7c11fb2b8dd3b76b288a185bc821c0b6dcce`가 등록값과 일치했다. V5 원본 SHA-256은 시작·검사·종료 시 모두 `2ab3d13e3f8ecaedc1db0a910369aba15da2114c0e9036d32c0ab0d1f28443fb`였다. 이 작업은 game, video, 승인 대본을 편집하지 않았다.

## TODO(design)

실제 생성 후 Master가 블라인드 점수를 해제해 배역별 모델·음색과 지시 언어를 기록하고 컷별 발음·연기·길이를 검수한다. 사인파 예제의 화면 점수는 저장 기능 시험 입력이다.

## 자체 추론

다섯 프로필의 한국어·영어 묘사를 세 모델에 모두 적용해 모델당 같은 수의 후보를 배정했다. CustomVoice는 내장 한국어 화자 Sohee를 고정했다. CosyVoice는 같은 프로필·지시 언어의 VoiceDesign 첫 테이크를 고정 참조로 쓰고 해시를 확인한다. 속도 보정은 API에서 0.65~1.60으로 제한했다. 설치 충돌을 줄이기 위해 공식 권장 Python 버전별로 환경을 분리했다.

## 명세 이탈과 알려진 문제

- 루트 규칙의 사전검사 `node tools/control/cp.mjs check A-13`이 결과를 `docs/control/out/check-A-13.json`에 기록했다. A-13 §7 밖에 발생한 쓰기다. 해당 파일을 재실행·되돌리기로 다시 변경하지 않았다.
- 사전검사는 종료 1이다. C04는 샌드박스의 Git 소유권 검사, C05는 프로세스 제공자 조회 제한으로 실패했다. 브랜치 참조와 체크포인트, DispatchDock의 두 spawned PID와 실제 node 시작 시각을 별도로 대조했다. V-02-r9는 PID 352로 04:06:46, 현재 A-13-r1은 PID 29920으로 04:43:45에 시작했다. 자동 검사 결과는 FAIL로 남는다. Git 설정·권한을 바꾸지 않았다.
- Playwright MCP 실행은 이 세션의 승인 정책으로 차단됐다. 기설치 Playwright Core와 Chrome으로 같은 로컬 HTML을 직접 검사하고 두 캡처를 확인했다. 실제 GPU용 디스크·시간 수치는 실측 후 갱신할 항목이다.

## Commit 여부

stage·commit·push 없음.
