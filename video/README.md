# XETOPIA 영상 환경

기존 Phaser 게임과 같은 저장소의 독립 npm 패키지다. 승인 대본을 사용하는 실제 컷신은 아직 없다.

```powershell
npm --prefix video ci --ignore-scripts
npm --prefix video run typecheck
npm --prefix video run studio
npm --prefix video run render:silent
npm --prefix video run render:smoke
npm --prefix video run finalize:smoke
```

Studio: http://localhost:3100. Windows의 기존 Chrome 경로를 `remotion.config.ts`에서 재사용한다. 다른 컴퓨터에서는 해당 경로를 확인한다. 모든 Remotion 패키지는 4.0.542로 고정했다.

`SetupSilent` / `SetupAudio`: 960×600, 30fps, 90프레임(3초). 후자는 `public/audio/setup-sfx.wav`를 15프레임에서 재생한다. 샘플은 무료 CC0 MP3의 로컬 WAV 변환본이며 원본 품질이 개선됐다는 뜻이 아니다. 출처와 해시는 `../docs/setup/INSTALL_MANIFEST.json`에 기록한다. 실제 게임에는 연결하지 않았다.

`finalize:smoke`는 원래 Remotion 렌더를 보존하고 AAC 패딩을 정리한 정확히 3초의 `setup-audio-delivery.mp4`를 새로 만든다. 영상은 재인코딩하지 않는다. `-n`으로 기존 전달 파일 덮어쓰기를 거부한다.

`out/`는 Git 제외된 재생성 가능 출력이다. 코드, lock, 샘플 출처 기록은 관리 후보이며 이번 작업은 커밋하지 않는다. 설치·복구·호출 정책은 `../docs/setup/INSTALL_REPORT.md`와 `SKILL_REGISTRY.md`를 따른다.
