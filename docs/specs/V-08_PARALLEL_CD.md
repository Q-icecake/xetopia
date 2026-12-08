# V-08 부록 · 방향 C·D 동시 실행 규칙

- 근거: 사용자 지시(2026-12-06) “동시에 해도 되는 것들은 해”. 방향 B(`V-08-b`)가 실행 중일 때 C·D를 함께 돌린다. AGENTS.md §3.4(작업은 순차, 겹치는 파일 금지)는 사용자 직접 지시가 우선하지만, **쓰는 파일은 절대 겹치지 않게** 아래로 나눈다.
- 내용·숏 카드·검사·산출물·금지는 `docs/specs/V-08_BOLD_REFERENCE_VARIANTS.md`를 그대로 따른다. 이 부록은 **쓰기 경로와 렌더 방법만** 바꾼다.

## 방향 `<v>`(c 또는 d)만 쓰는 경로
- 코드: `video/src/film/v5/candidates/V08C/<v>/**`만. **`video/src/Root.tsx`를 고치지 않는다.** 대신 이 폴더에 자체 진입 파일 `entry.ts`(`registerRoot`)와 자체 루트 컴포넌트를 만들고, 렌더는 `bundle({entryPoint: <이 entry.ts>})`로 한다. 컴포지션 ID는 `V08-<v>-C04`·`V08-<v>-C08`.
- 원화·자산: `video/public/art/film-v5/V08D/<v>/**`만.
- 소리: 새 파일은 `video/public/audio/film-sfx-20261206/V08-<v>-*`만. 기존 파일은 읽기만.
- 출력: `video/out/film-v5/candidates/V-08/<v>/**`(렌더 번들·임시 파일은 `V-08/<v>/_work/`에 두고 끝나면 지운다).
- 증거: `docs/evidence/V-08/<v>/**`. 보고: `docs/specs/V-08_<v>.report.md`.
- 다른 방향 폴더(`V08C/a`·`V08C/b`·`V08C/` 바로 아래 파일, `V08D/` 바로 아래, `V-08/a`·`V-08/b` 등)는 **읽기만**. 필요한 코드는 자기 폴더로 복사해 쓴다.
- `video/node_modules`·package/lock·Remotion 설정은 바꾸지 않는다.

## 동시 실행 예의
- 렌더 동시성은 `concurrency` 4 이하로 한다(다른 실행과 CPU를 나눠 씀).
- 브라우저·렌더 포트를 쓰면 다른 실행과 겹치지 않는 임의 포트를 쓴다.
- 다른 실행이 만든 파일이 보여도 지우거나 고치지 않는다.

<!-- cp:approval-end -->
