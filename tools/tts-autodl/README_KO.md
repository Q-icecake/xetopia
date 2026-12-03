# AutoDL 한국어 TTS 청취 시험

목소리 후보를 같은 V5 대사로 듣고 고르는 키트입니다. GPU에서 `out.zip`을 만들고, PC에서는 FFmpeg로 음량을 맞춘 뒤 브라우저에서 평가합니다. **인스턴스를 끈 뒤에도 청취할 수 있습니다.**

## 1. GPU 인스턴스 준비

1. AutoDL에서 **RTX 4090 24GB 한 장**을 고릅니다. Linux x86-64, Ubuntu 22.04, Miniconda와 Python 3, Git, CUDA 12.4 개발 환경(nvcc 포함)이 있는 이미지를 권장합니다. 이미지 이름보다 구성과 드라이버의 CUDA 12.4 지원 여부를 확인하세요. 키트는 Qwen에 Python 3.12와 cu124, CosyVoice에 Python 3.10과 cu121을 각각 사용합니다.
2. 데이터 디스크에 **여유 150GB 권장**입니다. 가중치의 Git LFS 저장본과 작업 사본, CUDA 환경 두 개, 패키지 캐시, 오디오와 ZIP이 함께 남습니다. 다운로드 실패 후 다른 미러로 넘어가면 부분 사본 때문에 더 필요할 수 있습니다. 예산용 추정치는 준비 30~120분, 252테이크 생성 30~150분입니다. 4090 실측은 아직 없으며 네트워크·빌드·실제 발화 길이에 따라 달라집니다.
3. JupyterLab에서 데이터 디스크(일반적으로 `/root/autodl-tmp`)를 열고 `tts-autodl-kit.zip`을 업로드합니다. Terminal을 열고 아래를 실행합니다. 각 명령의 출력을 확인하고 다음 줄로 진행하세요. 새 폴더 `tts-autodl`이 이미 있다면 다른 빈 작업 폴더에서 압축을 풉니다.

```bash
cd /root/autodl-tmp
df -h .
nvidia-smi
test ! -e tts-autodl && python -m zipfile -e tts-autodl-kit.zip .
cd tts-autodl
bash setup.sh
python run_all.py
```

설치 과정은 키트 아래 `.runtime/`에 코드·가중치·환경을 둡니다. Conda는 경로로 환경을 생성하고 pip는 해당 환경 안에서 실행합니다. 활성화 명령은 필요 없습니다. 코드 SHA로 checkout한 뒤 CosyVoice 서브모듈을 초기화합니다. 모델은 ModelScope 공식 저장소에서 Git LFS로 받고, 실패하면 해당 셸에서 `source /etc/network_turbo`(파일이 있을 때)를 적용한 뒤 Hugging Face 고정 커밋을 사용합니다. ModelScope 성공분은 실제로 받은 커밋을 `.kit-source.json`과 각 sidecar에 기록합니다. 두 허브의 커밋 체계는 독립적입니다.

## 2. 결과 받기와 과금 중지

1. 터미널 마지막의 완료·누락 수를 확인합니다. JupyterLab에서 키트 폴더의 **out.zip**을 내려받습니다. ZIP의 `manifest.json`에 정상 48kHz 후보의 sidecar 목록, 누락 ID 및 모델 초기화 실패가 들어 있습니다. 실패가 있으면 종료 코드는 1이며 완성된 후보도 내려받을 수 있습니다.
2. PC에서 `python -m zipfile -t out.zip`으로 ZIP을 검사합니다. **AutoDL 인스턴스 관리 화면에서 종료(关机)를 누르고 상태가 已关机인지 확인**합니다. 브라우저 창이나 터미널만 닫으면 인스턴스가 계속 실행될 수 있습니다. GPU 사용료 정지와 디스크 보관 요금은 관리 화면에서 각각 확인하세요.
3. 기존 `out.zip`과 같은 이름으로 다시 생성할 수 없습니다. 새 비교 회차는 새 폴더를 사용하세요. 원본은 `run-<식별자>/audio/`와 ZIP에 있습니다. 모델·테이크별 오류는 터미널에도 표시됩니다.

## 3. PC에서 듣기

프로젝트 루트에서 기존 Python 3, `ffmpeg`, `ffprobe`를 사용합니다.

```powershell
python tools/tts-autodl/local/prepare_listening.py "D:/Downloads/out.zip"
```

기본 목적지는 `video/out/tts-test/YYYY-MM-DD/`입니다. 그날의 폴더가 이미 있으면 `--out "video/out/tts-test/YYYY-MM-DD-02"`처럼 새 이름을 지정하세요. 입력 ZIP과 원본 WAV는 보존됩니다. 변환 중 실패하면 오류를 확인하고 비어 있는 새 경로로 다시 실행합니다.

- `listening.html` 하나를 브라우저로 엽니다. 이 파일 안에 오디오가 들어 있습니다. 대사별 순서는 페이지를 만들 때 섞이고, 같은 파일을 다시 열면 같은 번호가 유지됩니다.
- 대사와 후보를 골라 듣고 *AI티 적음*, *캐릭터에 맞음*, *또렷함*을 각각 1~5점으로 평가합니다. 표에서 목표를 넘은 후보의 행이 빨갛게 표시됩니다. 목표는 컷 길이에서 0.3초를 뺀 값입니다.
- 별점과 메모는 해당 브라우저에 저장됩니다. 브라우저의 로컬 파일 저장 정책·시크릿 모드·파일 이동에 따라 복원이 달라질 수 있으니 **결과 내보내기**로 JSON을 저장하세요. 마친 뒤 평가 JSON과 `key.json`의 `session`을 맞추고 후보 번호로 연결하면 모델·목소리·지시 언어·시드를 확인할 수 있습니다. 같은 대사·프로필·시드의 ko/en 점수를 비교해 선호 언어를 기록합니다.
- `normalized/`는 2회 측정 방식으로 −20 LUFS-I를 목표로 맞춘 48kHz/24비트 청취 사본입니다. `key.json`에 입력·출력 LUFS와 출력 true peak가, `durations.csv`에 후보별 실측 길이·목표·차이가 있습니다.

## 4. 공식 출처와 고정 버전

| 모델 | 코드 커밋과 라이선스 | 가중치 카드·Hugging Face 커밋과 라이선스 | 사용 방식 |
|---|---|---|---|
| Qwen3-TTS-12Hz-1.7B-VoiceDesign | [022e286b98fbec7e1e916cb940cdf532cd9f488e](https://github.com/QwenLM/Qwen3-TTS/tree/022e286b98fbec7e1e916cb940cdf532cd9f488e), Apache-2.0 | [5ecdb67327fd37bb2e042aab12ff7391903235d3](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign/blob/5ecdb67327fd37bb2e042aab12ff7391903235d3/README.md), Apache-2.0 | 텍스트로 음색·연기 지시 |
| Qwen3-TTS-12Hz-1.7B-CustomVoice | [022e286b98fbec7e1e916cb940cdf532cd9f488e](https://github.com/QwenLM/Qwen3-TTS/tree/022e286b98fbec7e1e916cb940cdf532cd9f488e), Apache-2.0 | [0c0e3051f131929182e2c023b9537f8b1c68adfe](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice/blob/0c0e3051f131929182e2c023b9537f8b1c68adfe/README.md), Apache-2.0 | 공식 한국어 내장 화자 **Sohee**, 같은 묘사와 감정 지시 |
| Fun-CosyVoice3-0.5B-2512 | [074ca6dc9e80a2f424f1f74b48bdd7d3fea531cc](https://github.com/QwenAudio/CosyVoice/tree/074ca6dc9e80a2f424f1f74b48bdd7d3fea531cc), Apache-2.0 | [29e01c4e8d000f4bcd70751be16fa94bf3d85a18](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/blob/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/README.md), Apache-2.0 | 같은 실행에서 생성한 VoiceDesign 참조와 연기 지시 |

세 후보는 기본 활성입니다. Apache-2.0은 상업 이용을 허용하며 코드·가중치를 재배포할 때 라이선스·고지 등 적용 조건을 따릅니다. CosyVoice README의 학술 시연·인터넷 예제 관련 고지도 확인했습니다. 키트는 해당 예제 음성을 사용하지 않습니다. 위 표의 대상은 코드와 모델 가중치입니다. [Qwen 코드 라이선스](https://github.com/QwenLM/Qwen3-TTS/blob/022e286b98fbec7e1e916cb940cdf532cd9f488e/LICENSE) · [CosyVoice 코드 라이선스](https://github.com/QwenAudio/CosyVoice/blob/074ca6dc9e80a2f424f1f74b48bdd7d3fea531cc/LICENSE)

Qwen의 두 생성 API와 Sohee는 공식 README, CosyVoice의 `AutoModel`·`inference_instruct2`는 공식 예제, 비스트리밍 `speed`는 함수 정의에서 확인했습니다. [Qwen 사용법](https://github.com/QwenLM/Qwen3-TTS/blob/022e286b98fbec7e1e916cb940cdf532cd9f488e/README.md) · [CosyVoice 예제](https://github.com/QwenAudio/CosyVoice/blob/074ca6dc9e80a2f424f1f74b48bdd7d3fea531cc/example.py) · [속도 인자](https://github.com/QwenAudio/CosyVoice/blob/074ca6dc9e80a2f424f1f74b48bdd7d3fea531cc/cosyvoice/cli/cosyvoice.py) · [CosyVoice 환경](https://github.com/QwenAudio/CosyVoice/blob/074ca6dc9e80a2f424f1f74b48bdd7d3fea531cc/requirements.txt)

## 5. 시험 수와 길이

모델마다 내레이션 두 음색 × 3줄, X 두 음색 × 3줄, 파수꾼 한 음색 × 2줄로 14개 조합입니다. 같은 묘사·연기 지시의 한국어/영어 두 판에 서로 다른 시드 1907·4219·8453을 적용합니다. **각 84테이크, 총 252테이크**입니다. 말하는 언어는 전부 한국어입니다. CustomVoice의 다섯 프로필은 Sohee에게 주는 지시이며 내장 화자는 한 명입니다.

CosyVoice는 각 프로필과 언어에 고정한 VoiceDesign 첫 테이크(N1·X2·B1)만 참조합니다. 생성 provenance와 SHA-256이 일치해야 합니다. 참조가 누락되면 그 조합을 건너뜁니다. Qwen은 실측 길이를 보존합니다. CosyVoice는 속도 1로 먼저 합성하고 실측/목표 비율을 0.65~1.60 범위로 제한해 같은 시드로 다시 합성합니다(1에서 2% 이내면 첫 결과 사용). 최종 길이와 목표가 다를 수 있습니다. 완성 파형에 시간 늘이기나 자르기를 적용하지 않습니다.

모든 출력이 기본 주파수 48kHz 이외라면 ZIP에는 원본·48kHz WAV 504개, 각 sidecar 504개와 manifest 1개가 들어갑니다. 원본이 이미 48kHz이면 해당 테이크는 WAV 1개와 sidecar 1개입니다. CosyVoice 길이 측정용 첫 합성은 별도 후보로 세지 않습니다.

## 문제가 생기면

| 현상 | 확인할 곳 |
|---|---|
| 설치 도중 중단 | 오류의 단계·줄 번호, 데이터 디스크 여유, Conda·Git 연결, nvcc와 드라이버를 확인합니다. 코드 clone에서 막히면 Jupyter 터미널에서 제공되는 학술 가속을 켠 뒤 `bash setup.sh`를 다시 실행합니다. |
| 가중치 다운로드 실패 | 로그의 모델 ID와 미러 이름을 봅니다. Hugging Face 대체 경로도 실패하면 네트워크와 남은 용량을 확인합니다. 실패한 부분 다운로드 경로가 로그에 남습니다. |
| CUDA 메모리 부족 | 같은 GPU의 다른 연산을 확인합니다. 세 모델은 별도 프로세스에서 순차 실행합니다. 특정 모델이 실패해도 다음 모델의 준비된 후보는 진행합니다. |
| ZIP에 일부 후보만 있음 | `manifest.json`의 `missing`·`failures`와 터미널의 첫 오류를 확인합니다. 선행 VoiceDesign 참조가 빠지면 연관된 CosyVoice 후보에도 영향을 줍니다. 정상 후보가 0개면 듣기 페이지를 만들 수 없습니다. |
| PC에서 음량 처리 실패 | `ffmpeg -version`, `ffprobe -version`, ZIP 검사 결과를 확인합니다. 무음 등 음량을 측정할 수 없는 WAV는 오류로 표시합니다. |
