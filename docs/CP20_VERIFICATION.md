# CP20 고정본 검증

**A-11 · A-11-r2 · 2026-11-21.** cp19-r1의 월드·퍼즐·보스에 사용자가 고른 게임 소리를 연결했다. 엔딩까지 실제 입력으로 검증한 고정본은 `cp20-r1`이다. [전체 구현·검수 보고](specs/A-11_GAME_AUDIO_LINK.report.md)

## 실행

저장소 루트에서 `node game/server.mjs`를 실행하고 아래 링크를 연다. 첫 키 입력·클릭·터치에서 Web Audio가 활성화된다. `M` 또는 일시정지 화면의 소리 버튼이 전체 음소거를 전환한다. 설정은 같은 탭에서 유지된다. [게임 열기](http://127.0.0.1:5173/checkpoints/cp20-r1/) · [퍼즐 연습](http://127.0.0.1:5173/checkpoints/cp20-r1/puzzles.html?puzzle=grid)

다른 컴퓨터에 옮길 때는 프로젝트의 기존 로컬 서버와 `game/checkpoints/cp20-r1/`, `game/audio/`를 같은 구조로 둔다. 전체 86개 공용 오디오 파일의 경로와 해시는 매니페스트의 `externalAudio`에서 확인할 수 있다. 기본 서버의 시작 안내에는 기존 cp19 주소가 남아 있다. [배포 매니페스트](../game/checkpoints/cp20-r1/checkpoint.json)

## 실제 플레이 결과

| 항목 | 확인한 결과 |
|---|---|
| 캠페인 | 8개 퍼즐, 보스 패배 후 재도전, F·Q 적중과 승리, 엔딩, 새 게임 복귀. 정상 음원 204.786초, 전체 음원 404 203.974초 |
| 입력과 타격 | 점프 최대 15.4ms, 스윙 15.5ms, 퀴즈 입력·제출 각 0.1ms. 타격 57/57이 같은 프레임·물리 스텝에서 재생, 최대 4.5ms |
| 하트와 경고 | 하트 0 뒤 첫 이동이 cp19 1.671초, cp20 정상 1.670초, 404 1.653초. 보스 공격 예고는 7/7 선행 |
| 퍼즐과 종 | 전력망·아카리 연습 및 도전은 기존 검증 뒤 한 번씩 재생. 실제 종 시도 4회 모두 첫 1초 뒤 자동 박자 0건, 조작 중 무작위 종 0건 |
| 운영 | 탭 이탈·복귀와 ‘계속’ 절차, M 키·일시정지 버튼, 유효 버스 5개 음소거 확인. V00 자연 종료와 스킵 뒤 해결·승리 0건 |

[정상 완주](evidence/cp20-r1/campaign-round3/report.json) · [404 완주](evidence/cp20-r1/campaign-404-delivery/report.json) · [타격별 시각](evidence/cp20-r1/timing.json) · [재시작·음소거](evidence/cp20-r1/availability/comparison.json) · [종 시도](evidence/cp20-r1/bell/result.json)

선택 이벤트 46개 모두 실제 Web Audio 재생 시작을 확인했다. 엔딩 BGM은 승리 수락 뒤에만 시작했다. [46개 이벤트별 증거](evidence/cp20-r1/event-coverage.json)

## 무결성과 검사

```powershell
node game/world/scripts/verify-checkpoint.mjs cp20-r1
python -B docs/evidence/cp20-r1/verify-delivery.py
node --test game/world/tests/audio-*.test.mjs game/verification/audio-*.test.mjs
```

- 고정본 매니페스트 SHA-256은 `228b2d7c6c1d978cb6682cf9dff68af2257ae797f0600e3cef5461b526f9d5a1`이다. 현재 빌드 24개와 1차 검수 번들 3개, 공용 오디오 86개를 대조했다. 기존 고정본 23개·멤버 944개도 통과했다. [보존 기록](evidence/cp20-r1/preservation.json)
- 오디오 검사 28/28, staging 25/25, TypeScript와 Vite 빌드 통과. 전체 회귀는 166/168로 cp19부터 실패하던 T14 두 건이 남았다. [오디오 로그](evidence/cp20-r1/audio-suite-final.log) · [회귀 로그](evidence/cp20-r1/regression-delivery.log)
- OGG 40개·MP3 40개가 원본과 바이트 단위로 일치했다. 최대 true peak −1.10dBTP, 측정 가능한 70개 파일의 통합 LUFS 오차 최대 0.06 LU. 400ms 미만인 10개에는 통합 측정값이 없다. [파일별 측정](evidence/cp20-r1/audio-levels-r2.json)

오답에 따른 피해음은 하트 감소 사건에서 120ms 지연 예약한다. 최종 실측에서 오답음 시작부터 피해음 시작까지는 164.2ms였다. 체감 음량·장면과의 어울림·실제 부스 스피커는 사용자 청취 대상으로 남아 있다. [측정 조건과 남은 판단](specs/A-11_GAME_AUDIO_LINK.report.md)

## cp20-r2 · 오답음과 하트 피해음

A-11-r3의 현재 고정본이다. 실제 하트 감소가 공개되면 같은 퍼즐 시도의 오답음 시작을 기준으로 피해음을 예약한다. 퍼즐 통과 뒤 회복도 같은 월드 장치 복구음의 시작을 기준으로 맞췄다. [전체 게임](http://127.0.0.1:5173/checkpoints/cp20-r2/) · [구현과 비교 보고](specs/A-11-r3_WRONG_HEART_TIMING.report.md)

| 브라우저에서 확인한 항목 | 결과 |
|---|---|
| 새 퀴즈·가이드 오답 → 피해음 | 일반·재도전·추가 실플레이 합계 7/7에서 120.0ms. 피해 소스는 모두 하트 공개 뒤에 예약 |
| 하트 차감 없는 오답 | 빈 제출·같은 보기·가이드 연습 오류·같은 실전 보드 8건에서 오답음 8회, 피해음 0회 |
| 성공음 → 회복음 | 실제 하트 회복 28/28에서 150.0ms |
| 타격 사건 → 시작 | 비교 1·2·3차 최대 5.6 / 4.7 / 4.8ms. 1차 아이스 맵 물리 피격 한 건이 상한 5.5ms를 0.1ms 초과 |
| 검사 | 오디오 35/35, 전체 회귀 173/175. 기존 T14 실패 두 건, 새 단위 검사 7개 통과 |

새 매니페스트의 SHA-256은 `a4ddcada36066381c5a1ac7697f785cafe78f5384a9513add8c7c7e763dfe3e3`이다. 이번 패키지도 `game/checkpoints/cp20-r2/`와 `game/audio/`를 함께 사용한다. 이전 패키지의 공용 JS 두 파일의 원본 바이트는 증거 폴더에 보관했다. [매니페스트](../game/checkpoints/cp20-r2/checkpoint.json) · [이전·이번 측정](evidence/cp20-r2/comparison.json) · [보존 검사](evidence/cp20-r2/preservation.json)
