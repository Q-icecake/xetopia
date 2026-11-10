# Xetopia 통합 런타임

현재 최신 고정본 **CP09**. 갸루→무인도→아이스→공포→기존 보스→엔딩. [루트 인수인계](../../XETOPIA_HANDOFF.md)와 [검수](../../docs/CP09_VERIFICATION.md)를 우선 읽는다.

Phaser3.90.0·TypeScript7.0.2·Vite8.3.6. DOM 퍼즐과 기존 스도쿠 API를 유지하며 순수 물리·진행 모델을 Phaser 렌더러와 분리했다. 제출 원본을 직접 실행/편집하지 않는다.

아래 명령은 **이 game/world 폴더**에서 실행:

~~~powershell
npm ci --cache ../.npm-cache
npm test
npm run build
~~~

개발 서버는 npm run dev로5174. 빌드 확인은 루트에서 node game/server.mjs를 실행한 뒤 /world/dist/에서 한다. 개발 출력은 고정본이 아니다. world/dist는 예전 해시 자산도 보관하므로 CP09에는 사용하지 않는 이전 번들 파일이 일부 포함되어 있다.

검사를 마친 새 버전은 npm run checkpoint -- cp10-r1처럼 새 ID로 고정한다. 기존 ID는 덮어쓸 수 없다. 코드·데이터·PNG·파일별 SHA256을 game/checkpoints에 함께 복사한다. 검사 뒤 checkpoints/index.json에 추가한다.

game/world/tests의49개는 수학/상태/물리 회귀 검사다. 실제 전체 입력 재현은 game/browser-tests CLI에서 시행하며 각 suite의 증거와 범위를 구분한다. 소예/승한 원본 이미지에서 편집한 자산과 프레임 정보는 game/art에 있다.
