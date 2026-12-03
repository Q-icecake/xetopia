# V-02 · V-02-r10

## 완료 내용

1단계 c4 렌더와 검사를 완료했다. 2단계는 후보 8개의 출처를 확인하고 첫 WAV를 요청한 시점에 SFXMint가 HTTP 429 `download_limit`을 반환했다. 서버는 무료 계정 로그인과 연결을 요구했다. 사용자 지시에 따라 이 지점에서 종료했다.

## 그림 수정

| 컷 | c4에서 바뀐 내용 |
|---|---|
| V21_C01 | X의 중심을 왼쪽 아래 (185, 376)에 놓고 카메라가 오른쪽 파수꾼에게 조금씩 다가가도록 했다. 960×600 좌표에서 120프레임 동안 X의 전신 높이는 최소 186px, 발끝은 최대 y=473.36이다. 말풍선 상단은 y=478이며 꼬리는 파수꾼 쪽을 가리킨다. |
| V21_C06 | 홈에 있던 분필이 25–26프레임에 살짝 들리고 27프레임부터 오른쪽 아래 획 끝에 쥐어진다. 팔을 당긴 뒤 42–62프레임에 내밀며, 관객을 향한 단면이 커지고 끝에서 반짝인다. 분필 밑동을 덮은 노란 획과 눈 아래로 내려간 동작선은 내미는 손의 위치를 함께 보여 준다. |

원본 V21의 여섯 컷 모두 첫 프레임이 키프레임이었다. C01과 C06만 Remotion으로 다시 렌더하고 중간 675프레임은 H.264 스트림으로 복사했다. V00·V20은 c3 파일을 복사했다. [두 컷 비교](../../video/out/film-v5/candidates/V-02/c4/V21-fix-compare.png)

## 스킬과 적용 범위

| 읽은 파일 | 적용 결과 또는 중단 시점 |
|---|---|
| `.agents/skills/remotion-best-practices/SKILL.md` | 프로젝트 설치본 사용, 사용자가 요청한 후보만 렌더 |
| `.agents/skills/remotion-markup/SKILL.md`, `audio.md`, `sfx.md`, `compositions.md` | 프레임 기준 애니메이션과 로컬 정적 자산, 편별 고정 composition 길이 |
| `.agents/skills/remotion-render/SKILL.md` | 명시한 composition과 프레임 범위, 이 저장소 렌더 설정에 등록된 Chrome 사용 |
| `.agents/skills/sfx-sources/SKILL.md` | A-12에서 지정한 CC0 항목과 HQ MP3 프리뷰 형식 구분 |
| `.agents/skills/procedural-audio/SKILL.md` | 생성 레시피·시드, 48kHz/24bit PCM WAV 절차를 읽음. 합성 전 중단 |
| `.agents/skills/audio-mixing/SKILL.md` | 두 패스 정규화와 최종 AAC 디코딩 측정 절차를 읽음. 믹스 전 중단 |
| `docs/setup/sound-skills/INSTALL.md`, `docs/setup/SKILL_REGISTRY.md` | 설치된 도구와 프로젝트 스킬 우선순위, 한글 경로·라이선스·네트워크 범위 |
| SFXMint 1.0.10 `skills/sfxmint/SKILL.md` | 원본 취득에 계정 필요. 제공된 WAV 주소로 일반 다운로드 요청 1회, 429 확인 후 종료 |

## 변경 파일

- `video/src/film/v5/candidates/V02C/`의 `acting.ts`, `props.ts`, `Stage.tsx`, `Films.tsx`에서 두 컷의 배치·동작·말풍선을 수정했다. 같은 그림을 a1에서 불러올 수 있게 기존 Film 컴포넌트를 export했다. `render-fixes.mjs`를 추가했다.
- [c4 출력 폴더](../../video/out/film-v5/candidates/V-02/c4/)에 V00·V20·V21 무음 MP4, 수정한 컷별 렌더, 조립 목록, DOM 측정 JSON, 검사 JSON, 시트를 저장했다.
- [c4 검사 폴더](../evidence/V-02/c4/)에 `verify-c4.py`, 검사 요약, 편별 qa-film 결과, 전체 프레임 비교, X 시트, 수정 전후 비교와 보존 증거를 저장했다. 이 문서는 작업 보고서다.

## 테스트와 한계

| 실제 명령 또는 검사 | 결과 |
|---|---|
| `node video/src/film/v5/candidates/V02C/render-fixes.mjs` | V21_C01 120프레임, V21_C06 135프레임 신규 렌더 |
| `python -B -X utf8 docs/evidence/V-02/c4/verify-c4.py` | c4 조립, 프레임 해시, 자막·얼굴·높이·빛·색 검사 PASS |
| `node docs/evidence/V-01/kit/qa-film.mjs docs/planning/XETOPIA_STORY_V5.json <편> <c4 MP4>` | V00 2,220 / V20 1,035 / V21 930프레임, 모두 1920×1200, 30fps, 무음 PASS |
| `ffmpeg -i <MP4> -map 0:v:0 -pix_fmt yuv420p -f framehash -hash sha256 -` | 디코딩한 28컷 3,930프레임 동일. 차이가 있는 255프레임은 C01·C06에만 존재 |
| `npm.cmd --prefix video run typecheck` | 종료 코드 0 |
| SFXMint `get_sound(classroom-ambience-02)` / 원본 WAV GET | 음원 정보와 CC0-1.0 확인. 원본 GET HTTP 429. 파일 취득 0개 |

자막 원문·조판 오류, 두 번째 쪽 첫 글자 튐, AI 영역 밖 파란 픽셀, 셀 얼굴의 하단 띠 침범, 완성된 X의 높이 위반은 모두 0이다. 1초당 섬광 최댓값은 1회, V00 마지막 화면의 인계 원본 대비 RGB 평균 절대 차는 1.6375/255였다. c3와 동일한 판정에서 탄생 전 획과 셀 변형 구간, 인계 원본의 고정 게임 플레이어를 별도로 취급한다. 비교 이미지에서 C01의 파수꾼 전신과 C06의 분필 밑동·오른쪽 획의 접점을 직접 확인했다. [검사 요약](../evidence/V-02/c4/checks.json) · [30컷 X 시트](../evidence/V-02/c4/x-consistency.png) · [C01 스트립](../../video/out/film-v5/candidates/V-02/c4/V21_C01-strip.png) · [C06 스트립](../../video/out/film-v5/candidates/V-02/c4/V21_C06-strip.png)

## 소리 a1 진행 상태

A-12 후보는 분필·종이·파절·얼음 각 두 개, 모두 SFXMint다. 첫 항목의 메타데이터와 다운로드 가능 여부를 별도로 확인했다. 현재 환경의 SFXMint API 키는 미설정이다. 서비스는 무료 계정 연결 뒤에도 하루 3개까지 무료라고 응답했다. 이 실행에서 보유·다운로드·신규 합성 음원의 배치 사건은 모두 0개다. 효과음 합성, V02A 등록, 큐 정렬·덕킹, SFX/MIX 본편과 휴대폰본, 크기·최고점·파형·크레딧은 미완료다. B09의 A-12 계획은 V00 1,515프레임에서 곡 108.673923초로 진입해 영상 끝에서 게임 루프 0초로 잇는 것이다. 실제 PCM·AAC 이음이나 게임 재생은 아직 측정하지 않았다.

## 원본 보존

실행 기록명은 `V-02-r10`, 기준 커밋은 `3ef5c4669710192219985e29feb143a9fc98ffba`, 체크포인트는 `cp20-r2`다. 현재 명세·전달문·승인 범위 SHA-256을 등록값과 대조했다. Git은 샌드박스 계정의 소유권 차이로 `rev-parse`를 거부해 .git의 HEAD와 해당 ref를 직접 읽었다. `cp.mjs check`는 허용 경로 밖의 `docs/control/out`에 기록하므로 Master가 이미 실행한 검사와 현재 해시를 대조했다. 해당 사전 검사 결과는 WARN이었으며 승인 범위 C04는 PASS였다.

c3의 원본 MP4 여섯 개, 셀 자산 170개, Root를 제외한 기존 입력 198개의 해시가 일치했다. 등록 전 Root는 c3 최종본과 일치했다. [기준 해시 대조](../evidence/V-02/c4/preservation.json)

## TODO(design) · 자체 추론 · 명세 이탈 · 알려진 문제 · commit 여부

Master의 그림 검수 대상은 C01에서 시선이 파수꾼에게 가는지와 C06이 바통 전달로 읽히는지다. 사람의 청취 검수는 음향 제작 이후에 가능하다. C01에서 전신 크기와 말풍선 상단을 함께 지키도록 X의 중심을 왼쪽 아래 사분면에 뒀다. 렌더 임시 번들은 이번 허용 경로 제약에 맞춰 c4 아래 전용 임시 폴더에 생성하고 종료 시 정리했다. PowerShell의 기존 실행 정책이 `sound-env.ps1` 로드를 거부해 doctor 호출은 성립하지 않았다. 설치 기록에는 같은 값을 쓰는 Git Bash용 `sound-env.sh`가 있다. 로그인·결제·설정 변경·외부 업로드·Git stage·commit·push는 수행하지 않았다.
