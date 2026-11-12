# T14_QUIZ_MAP_THEME 구현 보고

- 상태: **완료 — 허용 소스 구현 및 독립 검수 통과**
- 역할: engineering — 구현 책임자 / 작업일: 2026-11-13
- 이전 BLOCKED_ENVIRONMENT 보고를 ACL 복구 후 실제 실행 결과로 갱신했다. 원본 게임 코드의 이전 변경은 없었으며, 이번 실행에서 아래 허용 파일만 작성했다.

## 완료 내용

5개 퀴즈에 stageId 기반 맵 테마를 적용했다. 위치·제목 칩과 닫기, 큰 질문, 장치 패널, 2×2 선택지, 힌트·정답 확인 버튼을 배치했다. 상시 안내 문장은 제거하고 오답·힌트·풀이를 행동 후 말풍선으로 표시한다. 선택은 맵 강조색, 정답 확인 후에는 초록 상태다.

651px 이상은 두 열, 650px 이하는 한 열이다. 원본 장치의 작동·단계·입력 처리는 그대로이고, 작은 화면에서 왕이 넘어져도 넘치지 않게 표시 크기를 조정했다. 장치의 반복/이동 애니메이션은 테마 안에서 정지시키고 말풍선만 180ms로 등장시킨다. OS reduced-motion과 상위/대화상자의 data-motion=off도 따른다.

갸루·아이스·무인도는 인수 패키지의 지정 CSS와 builds의 실제 run-latest.html 화면을 확인했다. 갸루 build에 포함된 기본 토큰도 읽었다. 공포는 명세의 색상 토큰을 적용했다. 장치 내부는 허용된 밝은 면을 사용한다. PNG 원본은 읽기만 하고 설치된 Chromium Canvas2D로 폭 1280, 품질 0.73 WebP 4개를 만들었다. 결과는 모두 1280×801이며 provenance에 원본·결과 해시, 크기, 변환 방법과 브라우저 버전을 기록했다.

## 변경·신규 파일 및 입력 해시

기존 수정은 choice.mjs와 choice.css 2개다. toys.mjs는 수정하지 않았다. 그 외는 명세가 허용한 신규 파일 및 이전 실행의 T14 보고·진단 증거 갱신이다. 아래 표는 이번 산출물 전체 경로와 SHA-256이다. 기계 판독용 목록은 [artifacts.sha256.json](../evidence/t14-quiz-theme/artifacts.sha256.json)에 있다. 보고서와 manifest 자체는 순환 해시를 피하려고 목록에서 제외하고, 보고서 저장 후 해시를 실행 출력에 남겼다.

| 기준 입력 | 수정 전 SHA-256 |
|---|---|
| `AGENTS.md` | `b05429bd6db7f3187785144df479c5e986602d186c91a62b6284170a686ae6ff` |
| `docs/roles/engineering.md` | `8e47984d4eef4b70f907624f2ea069ec3ee2059f4eee3e1d3a5b75a755686492` |
| `docs/specs/T14_QUIZ_MAP_THEME.md` | `5ad3102d0202ae4437f903ef68c06561fa0f9c21b38ab05cf523fb9bb077f287` |
| `game/minigames/choice.mjs` | `1ac0976f1391d30769446b51e25935b4b6d474a60605bf39202b337251a7c5e5` |
| `game/minigames/choice.css` | `e25c7db9f840735dba78c17ff8c430babc64297819459422c3f462c22d4beba5` |
| `game/minigames/toys.mjs` | `3a70c829baddb991e4d13dce85b0fa7fd348b48a3ec235bb8d1549e231e9ed1f` |

| 변경·신규 파일 | SHA-256 |
|---|---|
| `game/minigames/choice.mjs` | `d4082a4292e1aa66ddaecf27058325dd3bde055a92cc17981b3e36220ea7b152` |
| `game/minigames/choice.css` | `a650540370225c5b796c8780576c7a80c44bc05f71d54e48b8aee175bf3f09c2` |
| `game/minigames/quiz-theme.css` | `fcb5c9a7d1eeb88f67ed294a1510599a02d9695edc9599ff1fd08ee732435131` |
| `game/world/tests/quiz-theme.test.mjs` | `d69029cbc2bc692fd3d4d9acbcf046b4b6c51f8f0c7dde7c8b57b929664a6417` |
| `game/browser-tests/quiz-theme.html` | `fe428aff7fb4045fb2479d18e654cdf6d41df347a92d4ef111722475773ebf6a` |
| `game/browser-tests/quiz-theme.mjs` | `266c6f79e6b63712d3ddf8ddbce45c846c66a51f485e28dee8fa02f36e3a51f5` |
| `game/browser-tests/quiz-theme-assets.mjs` | `7c945205d684ada6287387724e24403a4bced9984eda4d334d786e49b21cf856` |
| `game/browser-tests/quiz-theme-review.mjs` | `3e92266c1d45e886df1615e5117624e6689bec910e2cea4db9724f3a2654fc81` |
| `game/minigames/assets/quiz/gyaru-backdrop.webp` | `e8b026b1a972f8f92dace5748b227a77608b834f86609c27f50af8f00149a290` |
| `game/minigames/assets/quiz/horror-backdrop.webp` | `9e1e9f9469fd83a6b8528651fa1168b59b4afa2901aeaf96c94a6d3637e31318` |
| `game/minigames/assets/quiz/ice-backdrop.webp` | `435415543ed78968675a7234c9c90f208dc37a7920dc56b724dd23a6625c12d8` |
| `game/minigames/assets/quiz/island-backdrop.webp` | `adbd3d89e8356da5db10cbb514a33a3258f5e28bb7c6c83c77b182fa411bc48d` |
| `game/minigames/assets/quiz/provenance.json` | `fcbb997e12aa04646798168880d55aba1e4c37a771b77454ac95647b8e60b689` |
| `docs/evidence/t14-quiz-theme/browser-test.log` | `4f8257c5e23a9ac9eadb049d2b416b7ab9889505239df616a9ba3e4b1c1ad097` |
| `docs/evidence/t14-quiz-theme/gyaru-1280x800-correct.png` | `f7d1a1c9836903f1e56c874e2895ecf56ce83070c7e76f738366667185c6c9b1` |
| `docs/evidence/t14-quiz-theme/gyaru-1280x800-feedback.png` | `ae2ebd075607b2021f431553b48a208ab17cfa56e8a88329d88f87fc1275b765` |
| `docs/evidence/t14-quiz-theme/gyaru-1280x800-lifecycle.json` | `25dfd3c0c618c51c8c5bc784e0cb2f5bceeae06380ede2884da61a71f50c79ca` |
| `docs/evidence/t14-quiz-theme/gyaru-1280x800.png` | `5d354460a0010950f259a4ce24e67a3d5083afd9a48cd30aa81322e48dfcdf3e` |
| `docs/evidence/t14-quiz-theme/gyaru-320x568-correct.png` | `72d163e142e663cff48e4e5a09f01f1964ace722ffcc679c43d4bf16cec53bce` |
| `docs/evidence/t14-quiz-theme/gyaru-320x568-feedback.png` | `3cd7fab999fd8c618a3a36e1bf0b0fb07a4c9d89d8329a28411386b368e221e6` |
| `docs/evidence/t14-quiz-theme/gyaru-320x568-lifecycle.json` | `25dfd3c0c618c51c8c5bc784e0cb2f5bceeae06380ede2884da61a71f50c79ca` |
| `docs/evidence/t14-quiz-theme/gyaru-320x568.png` | `be95a6ca4b3915bddddc65462c9ae61f6447bc4e72b3049242a3c0fe91bb44fc` |
| `docs/evidence/t14-quiz-theme/gyaru-390x844-correct.png` | `bafbfb4efd829074dd6de49c490f35ab1eeb92285ccfedea7377e235c0bc3537` |
| `docs/evidence/t14-quiz-theme/gyaru-390x844-feedback.png` | `57ea174097ce185276e3aba19a2b6ec644eba1d57e3cf98f30df135e7bf220bd` |
| `docs/evidence/t14-quiz-theme/gyaru-390x844-lifecycle.json` | `25dfd3c0c618c51c8c5bc784e0cb2f5bceeae06380ede2884da61a71f50c79ca` |
| `docs/evidence/t14-quiz-theme/gyaru-390x844.png` | `398ccc10010c80f19ee2259402851f2b7667e80a31071d0867a9dbb1b291bf45` |
| `docs/evidence/t14-quiz-theme/gyaru-960x600-correct.png` | `00717a2129ebba94a601a4d8c00cc1adf72591c675a1013bb5a8ad55cfcf7e49` |
| `docs/evidence/t14-quiz-theme/gyaru-960x600-feedback.png` | `91011f13956c9c0f44ac4898e3fce118eec7087dd0806dc6285528971b6cc3cf` |
| `docs/evidence/t14-quiz-theme/gyaru-960x600-lifecycle.json` | `25dfd3c0c618c51c8c5bc784e0cb2f5bceeae06380ede2884da61a71f50c79ca` |
| `docs/evidence/t14-quiz-theme/gyaru-960x600.png` | `4ec9d5679c895a6e7dc6fcb6d59a4a121bf909c96940c2b6f37e63469517bc3c` |
| `docs/evidence/t14-quiz-theme/horror-clock-1280x800-correct.png` | `f97497f3f4fe9667f355aad696ae916798fc6e7b4945662e3fd89a8cc3be1e99` |
| `docs/evidence/t14-quiz-theme/horror-clock-1280x800-feedback.png` | `ae962f486961f827ddf966de70100bada17ff5b5001c3e2cd81d38085e1d0a12` |
| `docs/evidence/t14-quiz-theme/horror-clock-1280x800-lifecycle.json` | `e04f2ae443d6cd52812f32450ccde714d31fcb36d2befc4fc96dbd80b989532c` |
| `docs/evidence/t14-quiz-theme/horror-clock-1280x800.png` | `35f288ecedc08456def48b07a326ef4fd822a5987a0ef72bfcd2c9c990e15b32` |
| `docs/evidence/t14-quiz-theme/horror-clock-320x568-correct.png` | `44a2499f5d232e0cae166611cddd5487026c3fab3508a9d3fefe9cfeed5da2ed` |
| `docs/evidence/t14-quiz-theme/horror-clock-320x568-feedback.png` | `039728c6d967c44c7556a8eb67a8567f6237d78f8114d017c101e47f96d07ba6` |
| `docs/evidence/t14-quiz-theme/horror-clock-320x568-lifecycle.json` | `e04f2ae443d6cd52812f32450ccde714d31fcb36d2befc4fc96dbd80b989532c` |
| `docs/evidence/t14-quiz-theme/horror-clock-320x568.png` | `9f36e176e466a0f6788c93a1f9b556f9aa25a04670e1fe4a888479450caaac7b` |
| `docs/evidence/t14-quiz-theme/horror-clock-390x844-correct.png` | `4d2b96f28cc5d1ed9015c9351d944ad2010394d34b3b49b168a16075be728b25` |
| `docs/evidence/t14-quiz-theme/horror-clock-390x844-feedback.png` | `b4f4af04ecd7ee800ce39b7decf590da14972fcb98698229686e4c6ab5920209` |
| `docs/evidence/t14-quiz-theme/horror-clock-390x844-lifecycle.json` | `e04f2ae443d6cd52812f32450ccde714d31fcb36d2befc4fc96dbd80b989532c` |
| `docs/evidence/t14-quiz-theme/horror-clock-390x844.png` | `76b9f69d37bc7fea55bed59183e0e8de88fae15a92e10ec1abb8f6875a236806` |
| `docs/evidence/t14-quiz-theme/horror-clock-960x600-correct.png` | `5f830296de57d9461015cb66173e5796a31d403b6d508c60e9fe6bde69dde0cf` |
| `docs/evidence/t14-quiz-theme/horror-clock-960x600-feedback.png` | `6925a61af5a58d778e69c149ffd208bbbed00fca2709a387436ed25d5dc48c5b` |
| `docs/evidence/t14-quiz-theme/horror-clock-960x600-lifecycle.json` | `e04f2ae443d6cd52812f32450ccde714d31fcb36d2befc4fc96dbd80b989532c` |
| `docs/evidence/t14-quiz-theme/horror-clock-960x600.png` | `2fb295da81902f675c6477f407906954f6f5bc10fd43b7e0bd7a5328f65b2137` |
| `docs/evidence/t14-quiz-theme/horror-marbles-1280x800-correct.png` | `4298988158b21c06fd8735bcd7f4304d0e2e4d009546b216ff7d0ee836d17922` |
| `docs/evidence/t14-quiz-theme/horror-marbles-1280x800-feedback.png` | `c0bd0ed00cc49a337eaeb6547bab1cf1d9c901bcdfc11b627c5b928ce221a8ae` |
| `docs/evidence/t14-quiz-theme/horror-marbles-1280x800-lifecycle.json` | `c5e8ad8066f2b41d33ef0faeb16179d68703d82aa5aa9cfdb295e02f79722519` |
| `docs/evidence/t14-quiz-theme/horror-marbles-1280x800.png` | `d91aa69fdf1f15bf260eba7fc0ec31f950f049c713d73a1e1ed9bb423d047daf` |
| `docs/evidence/t14-quiz-theme/horror-marbles-320x568-correct.png` | `fd9b55355b46e82bca7c06a34de44ccd84bbafbbe60a1af4bc3bb41e52495abe` |
| `docs/evidence/t14-quiz-theme/horror-marbles-320x568-feedback.png` | `fbd54695eb5f4a74ee4fedc13505e260a8f54be77bae205a45cbda69029614c0` |
| `docs/evidence/t14-quiz-theme/horror-marbles-320x568-lifecycle.json` | `c5e8ad8066f2b41d33ef0faeb16179d68703d82aa5aa9cfdb295e02f79722519` |
| `docs/evidence/t14-quiz-theme/horror-marbles-320x568.png` | `c3b084c0c587c36c7f6fe1e55a796c9d52d2fa925e787efa17997153b53e3a7d` |
| `docs/evidence/t14-quiz-theme/horror-marbles-390x844-correct.png` | `736f43318fbef58483e255a0843a9027ae97c0dd8aee4cf44cf5ab4b814b6448` |
| `docs/evidence/t14-quiz-theme/horror-marbles-390x844-feedback.png` | `f2a3c3a25a755d0374dbb8b75e91dcc6c57e6d22c26b99bc07f1fc3bce6a75d9` |
| `docs/evidence/t14-quiz-theme/horror-marbles-390x844-lifecycle.json` | `c5e8ad8066f2b41d33ef0faeb16179d68703d82aa5aa9cfdb295e02f79722519` |
| `docs/evidence/t14-quiz-theme/horror-marbles-390x844.png` | `fc2db985611a314ffda3a48adeea08cf17f87d0e19bd6f50dae159906c90b303` |
| `docs/evidence/t14-quiz-theme/horror-marbles-960x600-correct.png` | `6a7d5892bd0c6e917f9e206ef1e2cd2f3168707e696da1d669821106e0b3c935` |
| `docs/evidence/t14-quiz-theme/horror-marbles-960x600-feedback.png` | `7a6063f5d7757e55ea43d82def52fe43b5fbf986967fb0bc638ab107aaf61e6f` |
| `docs/evidence/t14-quiz-theme/horror-marbles-960x600-lifecycle.json` | `c5e8ad8066f2b41d33ef0faeb16179d68703d82aa5aa9cfdb295e02f79722519` |
| `docs/evidence/t14-quiz-theme/horror-marbles-960x600.png` | `895004eac2b238781eb0c47a9bf925d56de524267999bfbaa7eaaf9e39775a9e` |
| `docs/evidence/t14-quiz-theme/ice-1280x800-correct.png` | `86ad995a4ced8b72daaf810d1dcd267d2c4ba9f3e68d8d993ecd8069751f5507` |
| `docs/evidence/t14-quiz-theme/ice-1280x800-feedback.png` | `1f841cc060c5a0d4145f38224f318f749801354dcdd53550a5299ddc620e26cc` |
| `docs/evidence/t14-quiz-theme/ice-1280x800-lifecycle.json` | `53ae7e9255a95a9e518a10b7f5003db79a7660d8fdaa96bfec3fd54969ab8aee` |
| `docs/evidence/t14-quiz-theme/ice-1280x800.png` | `20ad4e9c51ac4b581198b3de43bc853f4f7a7b98c827dc73d43ca5293baf8550` |
| `docs/evidence/t14-quiz-theme/ice-320x568-correct.png` | `d8cf34386868db3f061f4f28fc0cf4f702d68f65701ff2c8c0ddd836acc66787` |
| `docs/evidence/t14-quiz-theme/ice-320x568-feedback.png` | `40e8887b41e1b5132346b9df7b5c2e3f35c5dfa1c88a8536eba369b82ddde3ff` |
| `docs/evidence/t14-quiz-theme/ice-320x568-lifecycle.json` | `53ae7e9255a95a9e518a10b7f5003db79a7660d8fdaa96bfec3fd54969ab8aee` |
| `docs/evidence/t14-quiz-theme/ice-320x568.png` | `37959c5f5d47382780e5b49b3a23c62fcc0845806178abf4eec04e88aec55e9c` |
| `docs/evidence/t14-quiz-theme/ice-390x844-correct.png` | `af5f264acb8cc62080cbada0c25e38c6f96afbc4a1c32d016fde599177fca1a5` |
| `docs/evidence/t14-quiz-theme/ice-390x844-feedback.png` | `f18eaa6c0637e1942051fcdbd5352951bd31edab57e6bfcc9cf859ba9dada5bb` |
| `docs/evidence/t14-quiz-theme/ice-390x844-lifecycle.json` | `53ae7e9255a95a9e518a10b7f5003db79a7660d8fdaa96bfec3fd54969ab8aee` |
| `docs/evidence/t14-quiz-theme/ice-390x844.png` | `12b92aee70c2023d81893524b1518e377fd0a01caeba3a79ebb9a0356286f242` |
| `docs/evidence/t14-quiz-theme/ice-960x600-correct.png` | `bfd3095a7cfe1b6f5d59c31bdca9ac39806d443329399b7eb1e8c2db172b0f2b` |
| `docs/evidence/t14-quiz-theme/ice-960x600-feedback.png` | `c5fcc36afda36cf1e2430f6938a3d26d5b299fa9f4f00e8254a8bfa021306a49` |
| `docs/evidence/t14-quiz-theme/ice-960x600-lifecycle.json` | `53ae7e9255a95a9e518a10b7f5003db79a7660d8fdaa96bfec3fd54969ab8aee` |
| `docs/evidence/t14-quiz-theme/ice-960x600.png` | `e6381dbe28d3f8fe3a34306453f25b42257cc4b7d8b4af6b5b8a43992d07fad1` |
| `docs/evidence/t14-quiz-theme/input-baseline.json` | `3f7ed705ae690a40be49943309fdce78eed6976678297d240050bd16c1efe828` |
| `docs/evidence/t14-quiz-theme/island-1280x800-correct.png` | `bc3a5477c084fca65ba8c2f038088cca945d3933785c6cccd493ccfa497e62ca` |
| `docs/evidence/t14-quiz-theme/island-1280x800-feedback.png` | `c397e1f7214bea6a97aad27ec0f32e82da28c95025fc6f1f15dd2f514e59d9c3` |
| `docs/evidence/t14-quiz-theme/island-1280x800-lifecycle.json` | `b011567941f902a875e04f0c938ec86610f59cb189e8d664aa615d3cf1d7467e` |
| `docs/evidence/t14-quiz-theme/island-1280x800.png` | `cb4a33cf350212e9d347a62de79d86719450f80b808d63019ca7844bb4110b90` |
| `docs/evidence/t14-quiz-theme/island-320x568-correct.png` | `a7b7dffcc822548094c84176ae169428e2048fec471e1799e5a1365a85e7ac32` |
| `docs/evidence/t14-quiz-theme/island-320x568-feedback.png` | `52f75be2a4e3ced23471084788d69c50493d4d828f8711fa847b4570980fbee1` |
| `docs/evidence/t14-quiz-theme/island-320x568-lifecycle.json` | `b011567941f902a875e04f0c938ec86610f59cb189e8d664aa615d3cf1d7467e` |
| `docs/evidence/t14-quiz-theme/island-320x568.png` | `fdad3d540aa966d0ad023982db0e2e51ca3f8c9fb03bbca59df859f3aa7cce23` |
| `docs/evidence/t14-quiz-theme/island-390x844-correct.png` | `03c54db59ed42d83b7f7fa037251f47dcb48178174c098f2fa78f7be89367637` |
| `docs/evidence/t14-quiz-theme/island-390x844-feedback.png` | `1ce81053bcf9ea5a09eb7d503e058ad55451dfb2f667763cfcf809519f14eaa9` |
| `docs/evidence/t14-quiz-theme/island-390x844-lifecycle.json` | `b011567941f902a875e04f0c938ec86610f59cb189e8d664aa615d3cf1d7467e` |
| `docs/evidence/t14-quiz-theme/island-390x844.png` | `a1bed459cd6bbfa9caa3706b232c41ca80a496f0e2e5ef061404a42945df265f` |
| `docs/evidence/t14-quiz-theme/island-960x600-correct.png` | `5432e14d2b857cdf50523cce21f1c5f7ef057caddfec691c13b2b846fbceb7c6` |
| `docs/evidence/t14-quiz-theme/island-960x600-feedback.png` | `12b080d5173fdde258a7118c4bc92656a526dc4cf7d2e4c69c5dc88a7d08cb56` |
| `docs/evidence/t14-quiz-theme/island-960x600-lifecycle.json` | `b011567941f902a875e04f0c938ec86610f59cb189e8d664aa615d3cf1d7467e` |
| `docs/evidence/t14-quiz-theme/island-960x600.png` | `9353b316306b7213130a28f7abaadb4d2839a1c31561fd6a7478b923364dbaba` |
| `docs/evidence/t14-quiz-theme/measurements.json` | `5c527225ee4c20392e909df7667553df94c52433c9eaa0b58169ffafab0de95a` |
| `docs/evidence/t14-quiz-theme/node-test.log` | `643f6f01ead5f0fc57592d2e877bc2473e74ce97a5ef948b154dc291a2d197b6` |
| `docs/evidence/t14-quiz-theme/overview-1280x800.png` | `9c458294ae66d026237c5310a2c82144115cfea0ea15235fd210866c6dabdf7f` |
| `docs/evidence/t14-quiz-theme/overview-320x568.png` | `7b73501767181f251915aecbf97336120cacdb8f2e4056730e2e7e0a9023897a` |
| `docs/evidence/t14-quiz-theme/overview-390x844.png` | `14c5c60d09936aae266b1a4800bde5b927f99f56c58409816dae874478841602` |
| `docs/evidence/t14-quiz-theme/overview-960x600.png` | `610147ea8423f9efe52f668c3dd76f8bfc6939671d900326d159dbefb326348c` |
| `docs/evidence/t14-quiz-theme/preflight-diagnostics.json` | `c2d34dec22f1fd29e2236b4ce58cfb5c43e129143c149871bc015ec7f96cedae` |
| `docs/evidence/t14-quiz-theme/protected-after.json` | `edb6ef6e2f7efa4cdc8916b94a0e3a24ef501346c01796220f0925481d03fd58` |
| `docs/evidence/t14-quiz-theme/protected-before.json` | `edb6ef6e2f7efa4cdc8916b94a0e3a24ef501346c01796220f0925481d03fd58` |
| `docs/evidence/t14-quiz-theme/reference-gyaru.png` | `253c5a59248093a5c949b5d7e28a62017032c5596644d919ef2b8ab83dfacea1` |
| `docs/evidence/t14-quiz-theme/reference-ice.png` | `f1e621cdd678aff0f011797d903ec971f6ff7b955640b28fced1ac21864cfc58` |
| `docs/evidence/t14-quiz-theme/reference-island.png` | `83a2e67491706dd1513e2a20df19177b80817ca67269a3e962914a1e9d42d093` |

추가 보고 파일: `docs/specs/T14_QUIZ_MAP_THEME.report.md`. 기존 T14 전용 `preflight-diagnostics.json`, `protected-before.json`, `protected-after.json`은 사용자 승인에 따라 이번 실행 값으로 갱신했다.

## 실제 명령과 결과

프로젝트 루트에서 실행했다. 패키지 설치·build·checkpoint 생성·외부 네트워크는 사용하지 않았다.

1. `Get-Content -LiteralPath AGENTS.md -Raw`, 역할 문서, T14 명세: 끝까지 읽음. 필수 choice.mjs/choice.css·의존 모듈 읽기 성공. `.codex-runs`의 T13/T14 기존 progress.log 마지막 기록에서 종료 상태를 확인했고 중복 dispatch를 만들지 않았다.
2. `python -`에 전달한 로컬 표준 라이브러리 스크립트로 입력 텍스트·해시와 보호 파일 109개 전후 SHA-256을 저장·비교했다. Pillow import는 미설치로 실패하여 설치하지 않고 이미 있는 브라우저 인코더를 사용했다.
3. `node game/browser-tests/quiz-theme-assets.mjs`: WebP 4개와 가이드 참고 화면 3개 생성 성공. 첫 실행은 Chrome 기본 경로 부재로 실패했고 msedge 채널로 대체한 실행은 성공했다.
4. `node --test game/world/tests/choice.test.mjs game/world/tests/island.test.mjs game/world/tests/horror.test.mjs game/world/tests/quiz-theme.test.mjs`: **15개 통과, 실패 0**, 종료 코드 0. 최종 출력은 [node-test.log](../evidence/t14-quiz-theme/node-test.log). 새 테스트는 변경 허용 마크업 두 줄을 제외한 choice 로직·정의 동일성, toys/문항/shared CSS/기존 테스트 바이트 보존, 실제 WebP/원본 provenance를 검사한다.
5. `node game/browser-tests/quiz-theme.mjs`: **20개 시나리오, 100개 상태 검사 통과**, 종료 코드 0. 최종 기록은 `2>&1 | Tee-Object -FilePath docs/evidence/t14-quiz-theme/browser-test.log`로 저장했다. 테스트가 별도 로컬 서버 127.0.0.1:5191을 직접 시작했으며 끝에 자기 서버·브라우저만 닫았다. 기존 서버는 종료하지 않았다. 5191 충돌 시 임의의 빈 포트를 선택하며 5173은 사용하지 않는다.
6. `node game/browser-tests/quiz-theme-review.mjs`: 최종 20개 시작 화면을 4개의 검토용 모음 이미지로 생성했다. 3개 참고 화면, 20개 시작 화면 모음, 오답/힌트·정답 대표 화면을 실제 이미지로 검토했다.

브라우저는 기존 Playwright 1.65.0-alpha-2026-10-30과 Microsoft Edge 157.0.4341.46(headless, DPR 1)다. 모든 요청을 이번 localhost 서버로 제한했다.

독립 검수 페이지를 다시 보려면 `PORT=5191` 환경 변수로 `node game/server.mjs`를 실행하고 `http://127.0.0.1:5191/browser-tests/quiz-theme.html`에 접속한다. PowerShell 예: `$env:PORT = '5191'` 다음 줄에 `node game/server.mjs`. 이미 사용 중인 포트는 다른 별도 포트로 바꾼다. 페이지의 5개 링크와 재개 버튼은 검수 호스트이며 본편 상태를 수정하지 않는다.

## 스크린샷 경로 — 5개 × 4크기

모두 `docs/evidence/t14-quiz-theme/` 아래다. 아래 20개는 스크롤 시작 위치의 실제 뷰포트 캡처다. 같은 이름에 `-feedback.png`, `-correct.png`를 붙인 추가 40개는 오답+힌트와 정답 상태이며, 모바일에서는 버튼까지 접근 가능함을 보여 주도록 대화상자 아래쪽을 캡처했다. 각 조합의 `-lifecycle.json` 20개에 스냅샷과 cancelled/solved 결과가 있다.

| 퀴즈 | 1280×800 | 960×600 | 390×844 | 320×568 |
|---|---|---|---|---|
| 갸루 · king | [gyaru-1280x800.png](../evidence/t14-quiz-theme/gyaru-1280x800.png) | [gyaru-960x600.png](../evidence/t14-quiz-theme/gyaru-960x600.png) | [gyaru-390x844.png](../evidence/t14-quiz-theme/gyaru-390x844.png) | [gyaru-320x568.png](../evidence/t14-quiz-theme/gyaru-320x568.png) |
| 무인도 · balance | [island-1280x800.png](../evidence/t14-quiz-theme/island-1280x800.png) | [island-960x600.png](../evidence/t14-quiz-theme/island-960x600.png) | [island-390x844.png](../evidence/t14-quiz-theme/island-390x844.png) | [island-320x568.png](../evidence/t14-quiz-theme/island-320x568.png) |
| 아이스 · temperature | [ice-1280x800.png](../evidence/t14-quiz-theme/ice-1280x800.png) | [ice-960x600.png](../evidence/t14-quiz-theme/ice-960x600.png) | [ice-390x844.png](../evidence/t14-quiz-theme/ice-390x844.png) | [ice-320x568.png](../evidence/t14-quiz-theme/ice-320x568.png) |
| 공포 첫 상자 · clock | [horror-clock-1280x800.png](../evidence/t14-quiz-theme/horror-clock-1280x800.png) | [horror-clock-960x600.png](../evidence/t14-quiz-theme/horror-clock-960x600.png) | [horror-clock-390x844.png](../evidence/t14-quiz-theme/horror-clock-390x844.png) | [horror-clock-320x568.png](../evidence/t14-quiz-theme/horror-clock-320x568.png) |
| 공포 두 번째 상자 · marbles | [horror-marbles-1280x800.png](../evidence/t14-quiz-theme/horror-marbles-1280x800.png) | [horror-marbles-960x600.png](../evidence/t14-quiz-theme/horror-marbles-960x600.png) | [horror-marbles-390x844.png](../evidence/t14-quiz-theme/horror-marbles-390x844.png) | [horror-marbles-320x568.png](../evidence/t14-quiz-theme/horror-marbles-320x568.png) |

모음: [1280x800](../evidence/t14-quiz-theme/overview-1280x800.png), [960x600](../evidence/t14-quiz-theme/overview-960x600.png), [390x844](../evidence/t14-quiz-theme/overview-390x844.png), [320x568](../evidence/t14-quiz-theme/overview-320x568.png).

## 측정값 및 동작 검증

원시 측정은 [measurements.json](../evidence/t14-quiz-theme/measurements.json)에 100개 상태별 실제 DOM 기하·글자·대비 값으로 기록했다. 상태는 초기, 장치 조작 후, 오답+힌트, 정답 선택, 정답 확인이다.

| 항목 | 최종 결과 |
|---|---|
| 문서/대화상자 가로 넘침 | 100상태 모두 0px |
| 가로 경계 밖 자식 / 내부 overflow로 잘린 텍스트 | 0건 / 0건 |
| 대화상자 내부의 중첩 세로 스크롤 영역 | 0개 |
| 질문 글자 | 1280: 28px, 960: 26px, 모바일: 20px |
| 선택지 글자 / 높이 | 데스크톱 20px / ≥76px, 모바일 17px / ≥68px |
| 버튼 / 위치 칩 / 말풍선 / 장치 안 글자 최솟값 | 16 / 14 / 16 / 15px |

| 퀴즈 | 안정된 텍스트 최소 대비 |
|---|---|
| 갸루 · king | 6.979:1 |
| 무인도 · balance | 9.008:1 |
| 아이스 · temperature | 9.008:1 |
| 공포 첫 상자 · clock | 9.008:1 |
| 공포 두 번째 상자 · marbles | 9.008:1 |

대비는 WCAG 상대 휘도 공식으로 계산했다. 투명 패널 아래의 그림을 검정/흰색 극단값으로 놓고 실제 CSS 배경색을 알파 합성한 뒤 더 낮은 비율을 기록했다. 그림자에는 대비 가산을 하지 않았으며 큰 글자에도 4.5:1을 적용했다. 말풍선 등장 중의 과도 상태가 아니라 CSS 애니메이션을 finish()한 안정 상태를 측정·캡처했다. 입력 기호·장치 설명·칩·버튼·말풍선 등 표시 텍스트를 포함한다. 브라우저 안티앨리어싱의 픽셀 단위 측정이나 비텍스트 그래픽 전체의 접근성 인증은 아니다.

20개 조합 모두 실제 Playwright 포인터 click/check와 키보드 Enter/Space/방향키/Tab/Shift+Tab/Escape를 사용했다. 왕 넘기기, 다이아 값 3 맞추기, 온도 4단계, 시계 10단계, 파란 구슬 3개 표시 후 빈 답 확인·오답·힌트·정답을 거쳤다. 데스크톱은 닫기 버튼, 모바일은 Escape로 닫고 재개하여 전체 스냅샷이 같음을 확인했다. 라디오 방향키, 포커스 순환, 힌트·풀이·질문·선택지 문자열, validateChoiceResult 계약도 검사했다.

각 조합의 callback은 cancelled 1회와 solved 1회이며, 성공 타이머를 추가로 진행해도 solved가 중복 발생하지 않았다. 정확한 activeMs 스냅샷 비교와 기존 700ms 자동 종료 전 정답 상태 캡처를 위해 Playwright 가상 시간만 고정했다. 타이머를 두 번 진행하여 종료를 확인했고, 실제 사용자 풀이 시간 측정으로 해석하지 않는다. OS reduced-motion과 data-motion=off에서 말풍선 animationName=none을 별도로 확인했다.

모바일의 아래쪽 콘텐츠가 초기 뷰포트 아래에 있는 것은 명세가 허용한 대화상자 한 곳의 세로 스크롤이다. 가로 잘림/숨김이나 조작 불가로 처리하지 않았다. 실제 버튼 조작으로 아래 영역 접근을 검증했다.

## 원본 보존

- `game/art/generated/*.png` 10개 + `game/checkpoints/cp15-r1/**` 99개 = **109개 전후 SHA-256/바이트 수/경로 동일**, 추가·누락·변경 0. `protected-before.json`, `protected-after.json` 참조.
- `toys.mjs`, 문항 두 모듈, `experience.css`, 기존 choice/island/horror 테스트는 입력 해시와 동일하다. choice.mjs는 dialog 생성 줄의 data-stage 추가와 render의 innerHTML 줄만 바뀌었으며 그 밖의 함수·상태·이벤트·스냅샷 코드 동일성을 검사했다.
- T13 소유 파일, 원본 아트, package/lock, 고정본, world/src에 쓰기 작업을 하지 않았다. T13의 동시 변경을 전체 Git diff로 비교하거나 되돌리지 않았다. 새 checkpoint나 dist 산출물은 생성하지 않았다.

## TODO(design)

- 구현을 막는 미정 사항은 없다. 공포 신규 팔레트 및 5개 테마의 최종 미술 승인은 design 검수 영역이다. 첨부한 20개 화면과 상태 화면을 사용하면 된다.
- 고정본 반영은 T13 종료 후 design이 통합하는 별도 단계다. 이번 완료는 소스와 독립 mountChoice 검수이며 CP15 화면 교체를 의미하지 않는다.

## 자체 추론

- 명세의 기존 설치 브라우저는 Chromium 기능을 필요로 하므로 Chrome 실행 파일 부재 시 기존 Edge로 대체했다. 계정·설치·인증 설정은 바꾸지 않았다.
- 품질 70~75는 Canvas WebP quality 0.73으로 대응했다. 새 그림 제작이 아닌 원본 파생 변환이며 원본·결과를 각각 해시로 추적한다.
- 위치 칩은 기존 location + 구분자 + title 그대로다. 갸루의 제목에 첫 번째 상자가 반복되어도 문구를 임의로 줄이지 않았다. 질문도 원문 그대로이며 좁은 화면은 word-break:keep-all과 글자 하한을 유지하여 자연 줄바꿈한다.

## 명세 이탈

허용 파일 밖 쓰기, 설치, package/lock 변경, 외부 네트워크, 게임 판정/결과 계약/스냅샷 변경은 없다. 도구 환경 차이로 기본 Chrome 대신 설치된 Microsoft Edge를 사용했다. 확인·선택 팝업이나 계정 변경 없이 진행했다.

## 알려진 문제 및 검증 한계

- 초기 검사에서 320px 왕 장치의 15px 가로 넘침과 저울 받침 기호의 3.753:1 대비 부족이 발견되어 수정했다. 캡처 중간의 말풍선 투명도와 구슬이 버튼 공통 규칙의 영향을 받는 문제도 보완했다. 최종 검사에는 실패가 없다.
- Windows의 설치 Edge, DPR 1, 지정 네 뷰포트에서 검수했다. 실제 휴대폰·터치·다른 OS/브라우저·화면 낭독기 전체 사용성·사람의 난이도 평가는 수행하지 않았다.
- 본편 통합 빌드·캠페인 전체 재실행·CP15 고정본 반영은 범위 밖이라 수행하지 않았다. 기존 필수 Node 회귀와 독립 소스 퀴즈 검수를 구분한다.
- Git은 필요하지 않아 이번 실행에서 호출하지 않았다. 이전 보고의 소유권 오류가 해결됐는지 확인하지 않았고 safe.directory/전역 보안 설정도 건드리지 않았다.
- 외부 서비스 연결·로그인·인증·실제 DispatchDock 전달은 시도하지 않았다. 이번 브라우저 연결은 로컬 파일 및 테스트 서버뿐이다.

## Commit 여부

**하지 않음. Git stage·commit·push 및 Git 설정 변경 모두 없음.**
