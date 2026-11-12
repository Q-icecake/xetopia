// Build XETOPIA_STORY_V5.json from V4 + the approved V5 dialogue draft.
// Usage: node docs/planning/tools_build-story-v5.mjs <repoRoot>
// Line sources (single source each): tools_check-v00-v5.mjs (new V00 cuts), tools_check-dialogue-v5.mjs (V01–V24 lines).
import fs from 'node:fs';
import crypto from 'node:crypto';
const root = process.argv[2] || '.';
const P = (f) => `${root}/docs/planning/${f}`;
const v4 = JSON.parse(fs.readFileSync(P('XETOPIA_STORY_V4.json'), 'utf8'));
const v4sha = crypto.createHash('sha256').update(fs.readFileSync(P('XETOPIA_STORY_V4.json'))).digest('hex');

// --- read line sources
const lineSrc = fs.readFileSync(P('tools_check-dialogue-v5.mjs'), 'utf8');
const L = Object.fromEntries([...lineSrc.matchAll(/'(V\d\d_C\d\d)':'([^']*)'/g)].map((m) => [m[1], m[2]]));
const v00Src = fs.readFileSync(P('tools_check-v00-v5.mjs'), 'utf8');
const v00 = [...v00Src.matchAll(/\['(C\d\d)',([\d.]+),'([^']*)','([^']*)','([^']*)'\]/g)]
  .map((m) => ({ id: m[1], sec: +m[2], who: m[3], text: m[4], visual: m[5] }));
if (v00.length !== 16) throw new Error(`expected 16 V00 cuts, got ${v00.length}`);

const SPK = {
  '내레이션': { speaker: 'narration', style: 'subtitle_monologue' },
  '제목 카드': { speaker: 'narration', style: 'title_card' },
  'X': { speaker: 'char_x', style: 'bubble_casual' },
};
const read = (t) => ({ charCount: t.length, minReadSec: +((Math.ceil(t.length * 2.5) + 45) / 30).toFixed(2) });

// --- screen-direction fixes (draft §4 S1–S3: no limbs, no AI body, no English)
const VIS = {
  V04_C02: '생각 거품의 상금 주머니와 이름판이 한 줄로 날아가 1인용 시상대 위 이름판 하나로 빨려 들어간다. 2등 자리는 아예 없다. X가 통 튀어 쫓아가다 놓치고, 남은 ! 하나를 V자 홈에 꼭 끼운다.',
  V05_C01: '문 너머 길을 걷는 X. 머릿속에 1인용 시상대와, 칠판 방의 파랗게 채워진 칸이 스친다.',
  V05_C04: '멀리 섬이 보인다. 섬에는 이미 파란 ∎ 결과물이 수북이 쌓여 있고 육지로 가는 돌다리는 끊겨 있다. AI의 몸은 보이지 않는다.',
  V09_C03: '그 질문 하나에서 길이 여러 갈래로 뻗어 나가고, 갈래마다 파란 빛이 따라 흐르며 계산을 채운다.',
  V09_C04: '돌다리 블록이 쿵쿵 솟아 출구까지 이어지고 육지 창문이 하나둘 켜진다. X가 다리 위에 서고, 다리 돌 사이로 파란 빛이 함께 흐른다.',
  V10_C01: 'X가 돌다리를 건넌다. 난간을 따라 파란 ∎ 결과물이 저절로 줄지어 옮겨진다.',
  V14_C03: '서랍장 틈으로 파란 빛이 스며들어 서랍을 하나씩 비추지만 서랍은 텅 비어 있다. X가 몸을 기울여 빈 서랍에 분필로 첫 줄을 적는다. 얼음벽이 열린다.',
  V17_C02: '시계판이 숫자와 바늘 없는 네 칸 고리로 바뀐다. 질문(분홍), 증명(파랑, AI 표식), 현실과 잇기(연두)에 이름표가 붙고 빛이 고리를 돌기 시작한다. 넷째 칸은 어둡고 이름표가 없다.',
  V20_C02: 'X가 몸을 기울여 홈의 분필 끝을 돋보기처럼 비춘다. 사람이 쓴 증명 두루마리에도 빨간 수정 표시가 군데군데 보인다.',
  V20_C08: 'X가 몸을 쭉 펴 홈의 분필을 높이 세우고, 머리 위에 빛 두 개(● + ●)를 띄운다.',
  V21_C03: 'X가 맵마다 그어 온 분필 길(갸루 거리, 무인도 돌다리, 아이스 조명길)이 성당까지 이어져 V17의 고리와 같은 둥근 트랙이 된다. 기호 주자들 곁으로 파란 빛줄기가 함께 흐른다.',
};

const out = structuredClone(v4);
out.documentType = 'XETOPIA_STORY_CONSOLIDATED_DRAFT';
out.version = 'CP15-story-draft5';
out.status = 'USER_APPROVED_DIRECTION';
out.approvedByUser = true;
out.approval = {
  date: '2026-11-12',
  quote: '이대로 진행',
  scope: 'docs/planning/XETOPIA_DIALOGUE_V5_DRAFT.md: 새 16컷 오프닝, 3인칭 내레이션, V01–V24 대사, 화면 규칙 S1–S7. 컷 단위 화면 지시는 컨셉 선택 뒤 다시 다듬을 수 있다.',
};
out.date = '2026-11-12';
out.supersedes = { file: 'docs/planning/XETOPIA_STORY_V4.json', sha256: v4sha };
out.readingRule = '대사는 컷 0프레임에 시작, 글자당 2.5프레임, 마지막 글자 뒤 45프레임 이상 유지';
out.narrationVoice = '내레이션은 3인칭 이야기꾼(“X는…”). “우리”는 관객과 수학자 모두. X의 말은 말풍선으로만.';
out.screenRules = [
  'S1 X는 팔다리가 없다. 분필은 X 위쪽 V자 홈에 끼워져 다닌다. 쓸 때는 몸을 기울여 분필 끝을 댄다.',
  'S2 AI는 몸이 없다. 파란 결과물·파란 빛·이미 끝나 있는 흔적으로만 보인다. 떠다니는 큐브·로봇·구체 금지.',
  'S3 화면 글자는 한국어 효과음과 V00_C11 제목 카드만. 영어 문구·디지털 타이머 금지.',
  'S4 비유 축은 분필(X의 길)·칸(비어 있는 몫)·빛(이해) 셋. 시상대·시계는 보스 맵 안에서만, 바통·이어달리기는 엔딩에서 한 번.',
  'S5 감정 컷(늙은 X, 분필이 깨짐)에서 X는 화면 높이 30% 이상.',
  'S6 진짜처럼 보이는 가짜 수식 금지. 손글씨 줄과 도형 낙서로.',
  'S7 화면 속 글자와 자막이 같은 높이에서 겹치지 않게.',
  '파랑·청록은 AI와 AI가 만든 것에만.',
];

let changed = [];
for (const sc of out.scenes) {
  if (sc.sceneId === 'V00') {
    sc.cuts = v00.map((c) => {
      const lines = c.text ? [{ ...SPK[c.who], text: c.text }] : [];
      return { cutId: `V00_${c.id}`, durationSec: c.sec, frames: Math.round(c.sec * 30), visualAction: c.visual, lines, ...(c.text ? read(c.text) : { charCount: 0, minReadSec: 0 }) };
    });
    sc.theme = '오프닝: x는 아직 모르는 수';
    sc.notes = [
      '마지막 프레임은 M01 시작 화면과 동일해야 한다.',
      '앞 3컷이 x의 뜻 → 주인공 X(수학자) → 그의 문제를 소개한다. C07이 지금 세상의 일, C11이 게임 전체의 질문, C13이 게임의 목표.',
      'C03·C04·C07·C08의 장소는 선택된 컨셉(docs/design/08_CONCEPT_DIVERGENCE.md)에 맞춰 바뀐다.',
      '효과음 글자는 탁!·휙—!·쨍!·퐁·쏙·통!만 사용.',
    ];
    changed.push('V00 (16 cuts rebuilt)');
  } else {
    for (const c of sc.cuts) {
      for (const l of c.lines || []) {
        const nw = L[c.cutId];
        if (!nw) throw new Error(`no V5 line for ${c.cutId}`);
        if (nw !== l.text) changed.push(c.cutId);
        l.text = nw;
      }
      if (c.lines?.length) Object.assign(c, read(c.lines.map((l) => l.text).join('')));
      if (VIS[c.cutId]) { c.visualAction = VIS[c.cutId]; changed.push(`${c.cutId} (visual)`); }
    }
  }
  sc.durationSec = +sc.cuts.reduce((a, c) => a + c.durationSec, 0).toFixed(2);
  sc.frames = sc.cuts.reduce((a, c) => a + c.frames, 0);
  for (const c of sc.cuts) if (c.lines?.length && Math.ceil(c.charCount * 2.5) + 45 > c.frames) throw new Error(`reading rule fails ${c.cutId}`);
}
const totalSec = out.scenes.reduce((a, s) => a + s.durationSec, 0);
const totalCuts = out.scenes.reduce((a, s) => a + s.cuts.length, 0);
out.totals = { ...(v4.totals || {}), scenes: out.scenes.length, cuts: totalCuts, durationSec: +totalSec.toFixed(2), frames: out.scenes.reduce((a, s) => a + s.frames, 0) };
const text = JSON.stringify(out, null, 1) + '\n';
fs.writeFileSync(P('XETOPIA_STORY_V5.json'), text);
console.log('scenes', out.scenes.length, 'cuts', totalCuts, 'sec', totalSec.toFixed(1), 'changed', changed.length);
console.log('sha256', crypto.createHash('sha256').update(text).digest('hex'));
