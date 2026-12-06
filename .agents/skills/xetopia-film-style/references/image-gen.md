# 원화 → 자산 → 합성 (image_gen 연결)

원화 생성은 Codex 내장 `image_gen`(사용자 승인 2026-11-12, `game/art/README.md` 방식)으로 한다. Claude는 프롬프트 방향과 참조 이미지를 명세에 적고, 결과를 이미지로 열어 검수한다.

## 순서
1. **기준 원화(key art)** — 숏의 대표 순간 하나를 완성 일러스트로(16:10, 1920×1200 목표, 실제 크기는 `provenance.json`에 기록). 이 한 장이 그 숏의 그림 기준이다.
2. **자산 분리** — 같은 원화에서(또는 같은 프롬프트 문법의 분리용 판에서) 인물·물건·배경 층을 떼어 낸다. 인물 동작이 더 필요하면 “동작 시트” 판을 따로 생성하되 모델 시트를 참조로 준다.
3. **합성** — Remotion에서 층을 놓고 셀 12fps + 카메라 30fps로 움직인다.
4. **단계 비교** — 같은 순간을 원화 | 자산 | 합성으로 나란히(`stages.jpg`). 색·선·세부가 단계에서 사라졌으면 기록하고 고친다.

## 참조로 주는 것
- 캐릭터 모델 시트: `video/public/art/film-v5/V02D/**`(X·파수꾼). 정체성만 참조, 자세·구도는 새로.
- 그림 문법 참고: `references/frames/`의 해당 규칙 이미지 1–3장. **인물·구도·그림을 베끼지 말고 문법(면·그림자·색)만** 쓰라고 프롬프트에 적는다.
- 같은 장면의 이전 판 프레임(무엇을 바꾸는지 비교용).

## 프롬프트에 꼭 넣는 문장 (검증된 것)
- `No outline … flat matte ink with absolutely no highlights, gradients, light rims, bevel` (S1·S2)
- 인물: `one hard-edged … shadow plane` 한쪽에만 (S2)
- 바탕: 장소 지배색 하나를 이름으로(`dusty plum field`) (S3)
- 문서: `thin continuous handwritten waves for unreadable lines`, 핵심 낱말은 정확한 한국어 문자열과 위치 퍼센트 (D5)
- 금지: `No hands, no people, no faces besides eyes on X, no English, no literal numbers` + 퍼즐 값 금지
- 애니메이션용 분리: `Separate entire objects with a broad gap for animation cutouts`
- 배경은 이번에 부족했던 것: `two or three overlapping silhouette layers of <장소 상징 형태> and one light source` (S6, 후보 — 다음 시험에서 확인)
- 실제 사용 예: `video/public/art/film-v5/V06D/r4/prompts.json`
- 종이 겹 세계(M3, 확인): `layered cut-paper library-cathedral, torn paper edges, two or three receding shelf layers below, cool plum moonlight from lattice windows, warm cream paper` 그리고 `no pure black`. 실제 예는 `video/public/art/film-v5/V08D/m3-r7/`의 prompts 기록이다.

## 생성한 인물이 모델과 다를 때 (V-08 확인)
- image_gen으로 만든 X 동작 셀이 모델 시트와 다르면 쓰지 않는다. 다른 예는 팔 비례가 다르거나, 두께·접힌 면이 있거나, 팔이 원근으로 줄어든 경우다.
- 대신 모델 원화를 강체 회전·같은 비율 배율·이동·눈동자 이동으로 만든다(`polish.md` P1).
- r7은 새 원화 없이 이렇게 해서 사용자 승인을 받았다.

## 기록
- `prompts.json`(파일·참조·프롬프트), `provenance.json`(원화·참조·파생물 해시, 실제 크기), 재생성 횟수. 같은 요청 재추출은 횟수로 보고한다.
