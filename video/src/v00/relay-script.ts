// 기준: docs/specs/V00_STYLE_DRAFT.md, draft-7 코드 블록.
// 이야기 기준: docs/planning/XETOPIA_STORY_RELAY_DRAFT1.md (읽기 전용).
export const relayText = {
  "B1a": "수학은 묻고, 증명하고, 세상과 잇고, 쉽게 풀어 주는 이어달리기다.",
  "B1b": "하지만 박수와 이름은 ‘증명’ 구간의 1등에게만 돌아간다.",
  "B1c": "그 한 자리를 위해, 나는 수십 년을 달렸다.",
  "B2a": "그런데 AI가 단 몇 시간 만에 결승선을 지나 버렸다.",
  "B2b": "그럼 내가 달려온 시간은 다 무의미했던 걸까?",
  "B2c1": "지쳐 잠든 꿈속에서, ",
  "B2c2": "나는 다시 작은 미지수 ‘X’가 되었다.",
  "B3a": "어라, 내 몸이 왜 이렇게 말랑해졌지?",
  "B3b": "바통이 조각났잖아! 바통이 지나가야 다음 길이 깔리는데…",
  "B3c": "저 상자 두 개에 조각이 숨었어. 첫 구간 ‘묻기’부터 달려 보자!"
} as const;
export type RelayId = keyof typeof relayText;
export type RelayBeat = {id:RelayId;start:number;end:number;text:string};
export const relayBeats:RelayBeat[] = [
  {
    "id": "B1a",
    "start": 0,
    "end": 105
  },
  {
    "id": "B1b",
    "start": 105,
    "end": 200
  },
  {
    "id": "B1c",
    "start": 200,
    "end": 300
  },
  {
    "id": "B2a",
    "start": 300,
    "end": 390
  },
  {
    "id": "B2b",
    "start": 390,
    "end": 470
  },
  {
    "id": "B2c1",
    "start": 470,
    "end": 540
  },
  {
    "id": "B2c2",
    "start": 540,
    "end": 630
  },
  {
    "id": "B3a",
    "start": 630,
    "end": 700
  },
  {
    "id": "B3b",
    "start": 700,
    "end": 790
  },
  {
    "id": "B3c",
    "start": 790,
    "end": 890
  }
].map(b=>({...b,id:b.id as RelayId,text:relayText[b.id as RelayId]}));
export const framesPerCharacter7=2.5;
export const mergeFrame7=540+Math.ceil(relayText.B2c2.indexOf('X')*framesPerCharacter7);
export const gammaFrame7=344;
