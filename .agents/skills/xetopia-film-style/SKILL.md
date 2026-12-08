---
name: xetopia-film-style
description: XETOPIA cutscene film style learned from the reference videos — flat outline-free planes, one dominant hue per place, speech bubbles beside the speaker, one change per shot, silent beats, and how each film hands off to the game. Use this whenever you design, specify, generate key art for, build, or review any XETOPIA film cut (V00–V24) or a short test clip, write a film spec for Codex, or analyse a new reference video for this project — even if the request only says "make the scene look like the reference", "fix the subtitles", "redo this cut" or "make it more professional". Works together with xetopia-drama, xetopia-cinematic-director and xetopia-visual; it does not replace them.
---

# XETOPIA 영상 스타일 (xetopia-film-style)

참고 영상에서 **실제 이미지로 확인한** 그림·전달 문법을 XETOPIA 컷신에 옮기는 제작 순서다. 기준은 관찰 근거(영상·시각·이미지)와 우리 시범 결과로만 만든다. 평균을 낸 “대충 그런 느낌”은 쓰지 않는다.

저장소는 공개다. 명세·보고서·커밋 제목에 참고 작가 이름, UID, 영상 주소, 그 이름이 든 로컬 폴더 경로를 쓰지 않고 ‘참고 영상’, `<참고 원본 폴더>`, `<참고 전처리 폴더>`로 쓴다. 실제 출처와 폴더 대응은 git에서 빠지는 `references/frames/SOURCE_LOCAL.md`에만 있다(사용자 결정 2026-12-08).

## 먼저 정할 것 (규칙 우선순위)

`AGENTS.md` → 작업 명세 → 이 스킬. 게임의 맵·퍼즐·정답·실제 상태 의미는 바꾸지 않는다. 자막·컷·길이·연출은 바꿀 수 있고, 바뀐 것은 새 시안 기록에만 남긴다(V5 JSON은 뜻의 기준, 수정 금지). 영상에는 목소리가 없다. 영상 완료는 승리·풀이의 증거가 아니다.

## 지금의 기준판

사용자가 고른 방향은 **M3**다. 종이 겹 세계 + 크기 대비 + 빛 싸움 + 개념 장면 한 번으로 이루어진다.
- 다듬은 판은 V20 C04 r7·C08 r3이다.
- 새 컷은 이 판과 나란히 비교한다. 무엇이 M3이고 어떻게 찾았는지는 `references/direction-m3.md`에 있다.
- 기준판을 바꾸는 것은 사용자 결정이다.

## 제작 순서

1. **게임 연결부터 확인** — `references/game-link.md`의 다섯 질문(시작 조건·직전 상황·영상이 새로 줄 정보·끝 화면·다음 행동)을 코드와 실제 게임 캡처로 채운다. 답이 없으면 만들지 않는다.
2. **컷마다 정보 카드** — `references/shot-card.md`. 컷마다 “새로 알게 되는 것 하나”가 없으면 컷을 합치거나 뺀다.
3. **그림·전달 규칙 고르기** — `references/style-rules.md`(그림)와 `references/delivery-rules.md`(자막·컷·멈춤)에서 이 장면에 맞는 규칙만 고른다. 규칙마다 “적용하지 않을 때”를 확인한다.
4. **참고 이미지를 직접 연다** — 고른 규칙의 이미지(`references/frames/`, 색인 `references/frames-index.md`)를 이미지 도구로 실제로 열어 본다. 글 설명만 보고 그림을 판단하지 않는다. Codex는 `view_image` 도구로 연다(이미지를 base64 글자로 출력하는 것은 “본 것”이 아니다 — V-07에서 확인된 문제). Codex에게 넘길 때도 열어 볼 파일 경로를 명세에 적는다.
5. **원화 → 자산 → 합성** — `references/image-gen.md`. 기준 원화(key art)를 먼저 만들고, 같은 원화에서 자산을 분리해 합성한다. 단계마다 손실을 비교 이미지로 남긴다.
6. **명세 넘기기 전** — `references/spec-checklist.md`(프레임 번호, 게임 값은 코드에서 읽어 코드로 그리기, 화면비 변환, 끝 정지에 풍선 없음, 길이 안전 문장).
7. **검수** — `references/review.md`. 뜻을 먼저 맞히게 하는 블라인드 비교를 하고, 그림·뜻·게임 연결을 따로 판정한다. 집중 수정은 최대 두 번이고, 남은 문제는 기록한다.
8. **다듬기** — `references/polish.md`. 사용자가 방향을 고른 뒤에는 완성도를 높인다. 다듬는 판마다 다음을 지킨다.
   - Master가 프레임을 직접 연다.
   - 명세에는 고칠 곳만 쓰고, 이전 판에서 고친 것을 되돌리지 않게 건다.
   - 항목마다 잴 수 있는 검사를 붙인다.
   - **수치가 통과해도 그림으로 다시 본다.**
   - 자주 무너지는 곳은 X 모델(강체로만 움직임), 발 닿음, 빈 아래 절반, 숏마다 같은 물건, 뜻 있는 자리의 물건, 바뀐 숏의 전환이다.

## 다른 스킬과 나누는 일

- 연기·감정·침묵의 길이 → `xetopia-drama`
- 숏 선택·카메라·편집 리듬 → `xetopia-cinematic-director`
- 화풍 잠금·색 대본·가독성 → `xetopia-visual` (이 스킬의 그림 규칙은 그 안에서 쓰는 참고 문법)
- 렌더·코드 → Remotion 스킬, 실제 구현은 Codex(engineering)

## 새 참고 영상을 분석할 때만

`references/observation-axes.md`를 읽는다. 평소 제작 때는 읽지 않아도 된다. 원본 영상은 저장소 밖(`<참고 원본 폴더>/`)에 있고 전처리 자료는 `<참고 전처리 폴더>/`(목차·원본 크기 프레임·`tools/pull.mjs`)에 있다.

## 하지 않는 것

- 참고 영상의 인물·구도·그림을 베끼거나 게임 자산으로 쓰기, 참고 프레임을 공개 저장소에 올리기(개인 참고용, `frames/`는 git 제외).
- 사람 얼굴·손, 영어 글자, 퍼즐의 실제 값·배치·정답을 화면에 넣기.
- AI 검수 결과를 사용자 취향 승인으로 기록하기. 사용자가 고른 것만 `references/approvals.md`에 적는다.
