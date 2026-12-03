# 공식 출처와 고정 버전

| 모델 | 코드 커밋과 라이선스 | 가중치 카드·Hugging Face 커밋과 라이선스 | 사용 방식 |
|---|---|---|---|
| Qwen3-TTS-12Hz-1.7B-VoiceDesign | [022e286b98fbec7e1e916cb940cdf532cd9f488e](https://github.com/QwenLM/Qwen3-TTS/tree/022e286b98fbec7e1e916cb940cdf532cd9f488e), Apache-2.0 | [5ecdb67327fd37bb2e042aab12ff7391903235d3](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign/blob/5ecdb67327fd37bb2e042aab12ff7391903235d3/README.md), Apache-2.0 | 텍스트로 음색·연기 지시 |
| Qwen3-TTS-12Hz-1.7B-CustomVoice | [022e286b98fbec7e1e916cb940cdf532cd9f488e](https://github.com/QwenLM/Qwen3-TTS/tree/022e286b98fbec7e1e916cb940cdf532cd9f488e), Apache-2.0 | [0c0e3051f131929182e2c023b9537f8b1c68adfe](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice/blob/0c0e3051f131929182e2c023b9537f8b1c68adfe/README.md), Apache-2.0 | 공식 한국어 내장 화자 **Sohee**, 같은 묘사와 감정 지시 |
| Fun-CosyVoice3-0.5B-2512 | [074ca6dc9e80a2f424f1f74b48bdd7d3fea531cc](https://github.com/QwenAudio/CosyVoice/tree/074ca6dc9e80a2f424f1f74b48bdd7d3fea531cc), Apache-2.0 | [29e01c4e8d000f4bcd70751be16fa94bf3d85a18](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/blob/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/README.md), Apache-2.0 | 같은 실행에서 생성한 VoiceDesign 참조와 연기 지시 |

세 후보는 기본 활성입니다. Apache-2.0은 상업 이용을 허용하며 코드·가중치를 재배포할 때 라이선스·고지 등 적용 조건을 따릅니다. CosyVoice README의 학술 시연·인터넷 예제 관련 고지도 확인했습니다. 키트는 해당 예제 음성을 사용하지 않습니다. 위 표의 대상은 코드와 모델 가중치입니다. [Qwen 코드 라이선스](https://github.com/QwenLM/Qwen3-TTS/blob/022e286b98fbec7e1e916cb940cdf532cd9f488e/LICENSE) · [CosyVoice 코드 라이선스](https://github.com/QwenAudio/CosyVoice/blob/074ca6dc9e80a2f424f1f74b48bdd7d3fea531cc/LICENSE)

Qwen의 두 생성 API와 Sohee는 공식 README, CosyVoice의 `AutoModel`·`inference_instruct2`는 공식 예제, 비스트리밍 `speed`는 함수 정의에서 확인했습니다. [Qwen 사용법](https://github.com/QwenLM/Qwen3-TTS/blob/022e286b98fbec7e1e916cb940cdf532cd9f488e/README.md) · [CosyVoice 예제](https://github.com/QwenAudio/CosyVoice/blob/074ca6dc9e80a2f424f1f74b48bdd7d3fea531cc/example.py) · [속도 인자](https://github.com/QwenAudio/CosyVoice/blob/074ca6dc9e80a2f424f1f74b48bdd7d3fea531cc/cosyvoice/cli/cosyvoice.py) · [CosyVoice 환경](https://github.com/QwenAudio/CosyVoice/blob/074ca6dc9e80a2f424f1f74b48bdd7d3fea531cc/requirements.txt)

