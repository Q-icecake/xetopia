# CP24-r1 검증 기록

I-05-r1의 입력은 커밋 `0ad133c90cab60ef487e17abb6e1a77f0054ca5b`, 이전 고정본 `cp23-p3`, A-18 청음 승인 목록이다. 로컬에서 `node game/server.mjs`를 실행하면 고정본을 열 수 있다. [게임 열기](http://127.0.0.1:5173/checkpoints/cp24-r1/)

## 입력 확인

- Git 소유권 검사로 샌드박스 CLI 조회가 거절됐다. 실제 사용자 계정에서 작성한 Master의 실행 직전 기록은 C11 PASS, FAIL 0건이었다. 현재 분기 ref, 승인 커밋 객체, 루트 트리, 체크섬이 맞는 Git 인덱스를 읽기 전용으로 대조했다. 인덱스로 재구성한 `game/` 트리와 커밋의 트리 ID가 모두 `8ef43d0b6d60cf75033bd49532931cb9d1e99c79`이었다. [Master 검사](control/out/check-I-05.json)
- 수정 전 추적 파일 1,797개가 기준과 일치했다. 텍스트 90개는 CRLF를 LF로 정규화해 Git blob과 대조했다. 추가 파일은 명세의 단일 예외였고 그 파일의 SHA-256은 `399656365c637917aace11417fe0991314bcff84002cdb39a22e8be7d26c0c20`이다. `verify-checkpoint.mjs cp23-p3`는 48/48을 통과했다.
- 승인 목록 자체의 SHA-256은 `09e84731d10bba95194f8933ad1c38fe0ff7053d28080f488f7b52d8c6abcfa3`이다. 목록 전체 254개와 §1 직접 입력 50개를 대조했다. 25편 모두 WAV를 사용했고, 승인 MP4에서 디코딩한 스테레오와의 상관 최솟값은 0.99943979, 시간차는 0샘플이었다. [청음 승인 목록](evidence/A-18/user-accepted-2026-12-07.sha256)

## 납품 영상과 고정본

25편은 총 13,159프레임, 438.633초, 56,404,617바이트다. 가장 큰 V00은 10,833,220바이트다. 전편이 960×600, 30fps, H.264 High yuv420p, AAC-LC 48kHz 스테레오, faststart 조건을 충족했다. 영상당 SSIM 범위는 0.975729–0.993817, 출력 소리와 승인 게임용 소리의 채널별 최소 상관은 0.99702908이다. 전편 시간차는 0샘플, 최대 통합 음량 차이는 0.04 LU였다. 전체 범위로 표기된 소스 6편은 변환할 때 제한 범위를 명시하고 같은 범위에서 SSIM을 비교했다. [25편별 출처·명령·해시·측정값](../game/media/film/s1/provenance.json)

분리 빌드를 만든 뒤 기존 체크포인트 명령의 입력만 호출 한정으로 그 경로에 연결했다. 고정본을 생성하고 검증한 다음 목록에 한 항목을 추가했다. 빌드와 고정본은 48개 경로·크기·해시가 일치하고, 그중 영상 25개는 납품 MP4와 바이트가 같다. 고정본은 기존 서버의 공용 `/audio/runtime.mjs`와 게임 음원을 사용한다. [고정본 매니페스트](../game/checkpoints/cp24-r1/checkpoint.json) · [무결성 결과](evidence/cp24-r1/integrity.json)

기존 5173 포트에서 게임 주소가 HTTP 200을 반환했다. 서버가 전송한 오디오 런타임의 SHA-256은 `a84ae64ec2fecebb38f2397269d7aa82b9f70f9eb2e8ff659393117769805939`로 작업 폴더와 같았고, 서버에서 읽은 영상 한 편의 해시도 고정본 매니페스트와 일치했다.

## 실제 게임과 청음 녹음

Edge에서 25개 재생 시점을 자연 재생과 구간 탐색으로 각각 확인했다. 두 실행 모두 교차 중심은 큐에서 최대 1프레임 차이였다. 포커스 상실과 복귀, 음소거, 수동 재생 버튼, 건너뛰기와 재생 실패는 별도로 실행했다. 소리의 크기는 승인한 시청판에서 영상 효과음과 음악의 차이를 구한 뒤, 게임이 실제로 재생한 구간의 같은 차이와 비교했다. 최대 절댓값은 자연 재생 0.096 LU, 구간 탐색 0.273 LU였다. [자연 재생 캠페인](evidence/cp24-r1/campaign/report.json) · [자연 재생 음량](evidence/cp24-r1/natural-balance.json) · [구간 탐색 캠페인](evidence/cp24-r1/audio-audit/report.json) · [구간 탐색 음량](evidence/cp24-r1/campaign-balance.json) · [브라우저 정책 검사](evidence/cp24-r1/sound-policy.json)

V00·V01·V05·V15·V20·V21의 청음 파일에는 실제 게임 앞뒤 각 3초가 들어 있다. 여섯 파일의 상대 음량 오차는 최대 0.07 LU였고, 본편의 절대 음량은 승인 시범판보다 8.95–12.86 LU 낮았다. 파일별 해시와 편집 전 브라우저 원시 녹음의 파형 대조를 기록했다. [녹음 6편의 수치와 해시](evidence/cp24-r1/listening.json) · [무인도 도착 V05 듣기](evidence/cp24-r1/listen/V05.mp4)

## 검사 재현

아래 명령은 프로젝트 루트 기준이다. Vite 한 줄은 `game/world`에서 실행했다. 브라우저 검사 도구는 허용된 증거 폴더 아래에 임시 프로필을 두고 원시 드라이버·TAP 출력을 메모리에서 집계한다.

```powershell
python -X utf8 -B docs/evidence/cp24-r1/media.py
python -X utf8 -B docs/evidence/cp24-r1/balance.py --verify
node game/world/node_modules/typescript/bin/tsc --project game/world/tsconfig.json --noEmit
node --input-type=module -e "import {build} from 'vite'; await build({configLoader:'runner',envDir:false,logLevel:'warn',build:{outDir:'../../docs/evidence/cp24-r1/build',emptyOutDir:true}})"
$env:XETOPIA_CHECKPOINT_BUILD='../../docs/evidence/cp24-r1/build'
node --import ./game/browser-tests/guide-checkpoint-source.mjs game/world/scripts/checkpoint.mjs cp24-r1
node game/world/scripts/verify-checkpoint.mjs cp24-r1
python -X utf8 -B docs/evidence/cp24-r1/integrity.py
python -X utf8 -B docs/evidence/cp24-r1/check.py regression
python -X utf8 -B docs/evidence/cp24-r1/check.py unit
python -X utf8 -B docs/evidence/cp24-r1/check.py results
python -X utf8 -B docs/evidence/cp24-r1/check.py guide-clock
python -X utf8 -B docs/evidence/cp24-r1/check.py policy
python -X utf8 -B docs/evidence/cp24-r1/check.py campaign
python -X utf8 -B docs/evidence/cp24-r1/check.py audit
python -X utf8 -B docs/evidence/cp24-r1/balance.py --campaign
python -X utf8 -B docs/evidence/cp24-r1/balance.py --natural
python -X utf8 -B docs/evidence/cp24-r1/handles.py
python -X utf8 -B docs/evidence/cp24-r1/listen.py
python -X utf8 -B docs/evidence/cp24-r1/summary.py
```

처음 여섯 파일을 바로잡을 때는 미리 기록한 자기 산출물의 해시를 확인한 뒤 `media.py --repair-format`을 실행했다. 체크포인트 생성 명령은 기존 ID가 있으면 거절한다. 새 청음 녹음은 두 캠페인의 녹화가 끝난 뒤 위 명령으로 생성한다. 이번 납품에는 첫 자연 재생 원시 녹음에서 앞의 네 편을 사용해 `listen.py --first-take`로 대조했다. [편별 게임 측정과 청음 비교](specs/I-05_FILM_SOUND_IN_GAME.report.md)

납품 MP4 6개의 SHA-256과 원시 파형을 확인한 뒤 임시 녹화 파일 8개(762,242,167바이트)와 빈 임시 폴더를 정리했다. OneDrive 밖의 `i05-work`는 사용하지 않았다.
