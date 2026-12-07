// A11 first choices from the staging catalog. Gameplay mappings below follow A-11 §§3–4.
const freeze = value => { if (value && typeof value === 'object') { Object.values(value).forEach(freeze); Object.freeze(value); } return value; };
export const CATALOG_INPUTS = freeze([
  {
    "path": "docs/handoff/audio-20261112/XETOPIA_AUDIO_SELECTIONS.json",
    "sha256": "6b5eb263f34541d9bf48178a477acf5e7dfa5ba2c697b2d4f0d37ba0d030d082"
  },
  {
    "path": "docs/handoff/audio-20261112/AUDIO_LEVEL_PLAN_20261112.json",
    "sha256": "f3de03988018bf021a847799f44e69d91cc6490cd6b3532c3c9975994dda328f"
  },
  {
    "path": "video/public/audio/game-20261112/processed/PROCESSED_MANIFEST.json",
    "sha256": "b79b1961a7a74a20fab7d4cc6e9b20411152232560a0a043de7aef39fdca1642"
  }
]);
const firstChoices = freeze({
  "A01": {
    "id": "A01",
    "label": "무인도 바탕 소리",
    "trigger": "맵에 있는 동안 작게",
    "soundId": "S38",
    "secondChoiceReference": null,
    "category": "amb",
    "bus": "amb",
    "mode": "loop",
    "files": {
      "ogg": "ogg/S38_loop.ogg",
      "mp3": "mp3/S38_loop.mp3"
    },
    "durationSeconds": 10.75,
    "maxVoices": 1,
    "cooldownMs": 0
  },
  "A02": {
    "id": "A02",
    "label": "아이스 바탕 소리",
    "trigger": "맵에 있는 동안 작게",
    "soundId": "S39",
    "secondChoiceReference": null,
    "category": "amb",
    "bus": "amb",
    "mode": "loop",
    "files": {
      "ogg": "ogg/S39_loop.ogg",
      "mp3": "mp3/S39_loop.mp3"
    },
    "durationSeconds": 9,
    "maxVoices": 1,
    "cooldownMs": 0
  },
  "A03": {
    "id": "A03",
    "label": "공포 바탕 소리",
    "trigger": "맵에 있는 동안 작게",
    "soundId": "S61",
    "secondChoiceReference": null,
    "category": "amb_event",
    "bus": "amb",
    "mode": "interval",
    "files": {
      "ogg": "ogg/S61.ogg",
      "mp3": "mp3/S61.mp3"
    },
    "durationSeconds": 5.783923,
    "maxVoices": 1,
    "cooldownMs": 0,
    "intervalMs": [
      8000,
      25000
    ]
  },
  "A04": {
    "id": "A04",
    "label": "갸루 바탕 소리 (네온 윙)",
    "trigger": "맵에 있는 동안 작게",
    "soundId": "S63",
    "secondChoiceReference": null,
    "category": "amb",
    "bus": "amb",
    "mode": "loop",
    "files": {
      "ogg": "ogg/S63_loop.ogg",
      "mp3": "mp3/S63_loop.mp3"
    },
    "durationSeconds": 6.353787,
    "maxVoices": 1,
    "cooldownMs": 0
  },
  "M01": {
    "id": "M01",
    "label": "갸루 · 빛을 잃은 거리",
    "trigger": "맵 배경음악",
    "soundId": "B09",
    "secondChoiceReference": null,
    "category": "bgm",
    "bus": "bgm",
    "mode": "loop",
    "files": {
      "ogg": "ogg/B09_loop.ogg",
      "mp3": "mp3/B09_loop.mp3"
    },
    "durationSeconds": 132.173923,
    "maxVoices": 1,
    "cooldownMs": 0
  },
  "M02": {
    "id": "M02",
    "label": "무인도 · 잠든 유적",
    "trigger": "맵 배경음악",
    "soundId": "B06",
    "secondChoiceReference": "B05",
    "category": "bgm",
    "bus": "bgm",
    "mode": "gap",
    "files": {
      "ogg": "ogg/B06.ogg",
      "mp3": "mp3/B06.mp3"
    },
    "durationSeconds": 162.845147,
    "maxVoices": 1,
    "cooldownMs": 0,
    "gapMs": 1500
  },
  "M03": {
    "id": "M03",
    "label": "아이스 · 얼음 속의 빛",
    "trigger": "맵 배경음악",
    "soundId": "B02",
    "secondChoiceReference": null,
    "category": "bgm",
    "bus": "bgm",
    "mode": "gap",
    "files": {
      "ogg": "ogg/B02.ogg",
      "mp3": "mp3/B02.mp3"
    },
    "durationSeconds": 153.6,
    "maxVoices": 1,
    "cooldownMs": 0,
    "gapMs": 1500
  },
  "M04": {
    "id": "M04",
    "label": "공포 · 침묵한 성당",
    "trigger": "맵 배경음악",
    "soundId": "B04",
    "secondChoiceReference": null,
    "category": "bgm",
    "bus": "bgm",
    "mode": "gap",
    "files": {
      "ogg": "ogg/B04.ogg",
      "mp3": "mp3/B04.mp3"
    },
    "durationSeconds": 82.285714,
    "maxVoices": 1,
    "cooldownMs": 0,
    "gapMs": 1500
  },
  "M05": {
    "id": "M05",
    "label": "퍼즐 창",
    "trigger": "퍼즐 중 (또는 맵 음악을 작게 낮추기)",
    "soundId": "B08",
    "secondChoiceReference": null,
    "category": "bgm_puzzle",
    "bus": "bgm",
    "mode": "loop",
    "files": {
      "ogg": "ogg/B08_loop.ogg",
      "mp3": "mp3/B08_loop.mp3"
    },
    "durationSeconds": 113.454535,
    "maxVoices": 1,
    "cooldownMs": 0
  },
  "M06": {
    "id": "M06",
    "label": "보스전",
    "trigger": "보스전 동안",
    "soundId": "B15",
    "secondChoiceReference": null,
    "category": "bgm",
    "bus": "bgm",
    "mode": "gap",
    "files": {
      "ogg": "ogg/B15.ogg",
      "mp3": "mp3/B15.mp3"
    },
    "durationSeconds": 31.286531,
    "maxVoices": 1,
    "cooldownMs": 0,
    "gapMs": 1500
  },
  "M07": {
    "id": "M07",
    "label": "엔딩",
    "trigger": "엔딩 화면",
    "soundId": "B02",
    "secondChoiceReference": null,
    "category": "bgm",
    "bus": "bgm",
    "mode": "gap",
    "files": {
      "ogg": "ogg/B02.ogg",
      "mp3": "mp3/B02.mp3"
    },
    "durationSeconds": 153.6,
    "maxVoices": 1,
    "cooldownMs": 0,
    "gapMs": 1500
  },
  "P01": {
    "id": "P01",
    "label": "칸·전구·전선·선택지 누르기",
    "trigger": "누를 때마다 같은 소리 (넣기/빼기만 구분 가능)",
    "soundId": "S03",
    "secondChoiceReference": "S06",
    "category": "ui",
    "bus": "ui",
    "mode": "oneshot",
    "files": {
      "ogg": "ogg/S03.ogg",
      "mp3": "mp3/S03.mp3"
    },
    "durationSeconds": 0.174104,
    "maxVoices": 2,
    "cooldownMs": 80
  },
  "P02": {
    "id": "P02",
    "label": "힌트·안내 열기",
    "trigger": "힌트 버튼을 눌러 단계가 올라갈 때",
    "soundId": "S04",
    "secondChoiceReference": "S33",
    "category": "feedback",
    "bus": "sfx",
    "mode": "oneshot",
    "files": {
      "ogg": "ogg/S04.ogg",
      "mp3": "mp3/S04.mp3"
    },
    "durationSeconds": 0.156803,
    "maxVoices": 3,
    "cooldownMs": 150
  },
  "P03": {
    "id": "P03",
    "label": "제출했는데 아직 아님",
    "trigger": "확인 버튼 → 게임 검사 결과 미해결일 때 1회",
    "soundId": "S80",
    "secondChoiceReference": null,
    "category": "feedback",
    "bus": "sfx",
    "mode": "oneshot",
    "files": {
      "ogg": "ogg/S80.ogg",
      "mp3": "mp3/S80.mp3"
    },
    "durationSeconds": 0.4,
    "maxVoices": 3,
    "cooldownMs": 150
  },
  "P04": {
    "id": "P04",
    "label": "정답 확인",
    "trigger": "확인 버튼 → 게임 검증기가 solved로 판정한 직후 1회",
    "soundId": "S09",
    "secondChoiceReference": null,
    "category": "success",
    "bus": "sfx",
    "mode": "oneshot",
    "files": {
      "ogg": "ogg/S09.ogg",
      "mp3": "mp3/S09.mp3"
    },
    "durationSeconds": 1.279864,
    "maxVoices": 3,
    "cooldownMs": 150
  },
  "P05": {
    "id": "P05",
    "label": "연습 단계 통과",
    "trigger": "연습(course practice) 해결 시",
    "soundId": "S33",
    "secondChoiceReference": null,
    "category": "feedback",
    "bus": "sfx",
    "mode": "oneshot",
    "files": {
      "ogg": "ogg/S33.ogg",
      "mp3": "mp3/S33.mp3"
    },
    "durationSeconds": 4.810703,
    "maxVoices": 3,
    "cooldownMs": 150
  },
  "P06": {
    "id": "P06",
    "label": "퍼즐 닫기·나중에 하기",
    "trigger": "닫기(결과 cancelled)",
    "soundId": "S03",
    "secondChoiceReference": null,
    "category": "ui",
    "bus": "ui",
    "mode": "oneshot",
    "files": {
      "ogg": "ogg/S03.ogg",
      "mp3": "mp3/S03.mp3"
    },
    "durationSeconds": 0.174104,
    "maxVoices": 2,
    "cooldownMs": 80
  },
  "P07": {
    "id": "P07",
    "label": "맵 장치 복구 (섬 전력·동굴 빛길·상자 열림)",
    "trigger": "게임 쪽 검증 통과 후 맵으로 돌아올 때 1회",
    "soundId": "S27",
    "secondChoiceReference": "S26",
    "category": "success",
    "bus": "sfx",
    "mode": "oneshot",
    "files": {
      "ogg": "ogg/S27.ogg",
      "mp3": "mp3/S27.mp3"
    },
    "durationSeconds": 1.209456,
    "maxVoices": 3,
    "cooldownMs": 150
  },
  "W01": {
    "id": "W01",
    "label": "점프",
    "trigger": "실제로 땅에서 떠날 때 (키만 눌렀다고 울리지 않음)",
    "soundId": "S43",
    "secondChoiceReference": null,
    "category": "move",
    "bus": "sfx",
    "mode": "oneshot",
    "files": {
      "ogg": "ogg/S43.ogg",
      "mp3": "mp3/S43.mp3"
    },
    "durationSeconds": 0.412517,
    "maxVoices": 2,
    "cooldownMs": 100
  },
  "W02": {
    "id": "W02",
    "label": "착지",
    "trigger": "공중 → 바닥으로 바뀔 때 (아주 낮은 착지는 생략 검토)",
    "soundId": "S44",
    "secondChoiceReference": "S45",
    "category": "move",
    "bus": "sfx",
    "mode": "oneshot",
    "files": {
      "ogg": "ogg/S44.ogg",
      "mp3": "mp3/S44.mp3"
    },
    "durationSeconds": 0.464082,
    "maxVoices": 2,
    "cooldownMs": 100
  },
  "W03": {
    "id": "W03",
    "label": "스윙 (F)",
    "trigger": "공격이 실제로 시작될 때 1회",
    "soundId": "S47",
    "secondChoiceReference": "S19",
    "category": "move",
    "bus": "sfx",
    "mode": "oneshot",
    "files": {
      "ogg": "ogg/S47.ogg",
      "mp3": "mp3/S47.mp3"
    },
    "durationSeconds": 0.643741,
    "maxVoices": 2,
    "cooldownMs": 100
  },
  "W04": {
    "id": "W04",
    "label": "적 명중",
    "trigger": "적 체력이 줄 때",
    "soundId": "S20",
    "secondChoiceReference": null,
    "category": "combat",
    "bus": "sfx",
    "mode": "oneshot",
    "files": {
      "ogg": "ogg/S20.ogg",
      "mp3": "mp3/S20.mp3"
    },
    "durationSeconds": 0.176939,
    "maxVoices": 3,
    "cooldownMs": 150
  },
  "W05": {
    "id": "W05",
    "label": "적 처치",
    "trigger": "적 체력이 0이 될 때",
    "soundId": "S04",
    "secondChoiceReference": null,
    "category": "feedback",
    "bus": "sfx",
    "mode": "oneshot",
    "files": {
      "ogg": "ogg/S04.ogg",
      "mp3": "mp3/S04.mp3"
    },
    "durationSeconds": 0.156803,
    "maxVoices": 3,
    "cooldownMs": 150
  },
  "W06": {
    "id": "W06",
    "label": "X가 다침",
    "trigger": "체력이 줄고 무적 1초가 시작될 때 1회",
    "soundId": "S86",
    "secondChoiceReference": "S87",
    "category": "combat",
    "bus": "sfx",
    "mode": "oneshot",
    "files": {
      "ogg": "ogg/S86.ogg",
      "mp3": "mp3/S86.mp3"
    },
    "durationSeconds": 0.435102,
    "maxVoices": 3,
    "cooldownMs": 150
  },
  "W07": {
    "id": "W07",
    "label": "쓰러짐 → 다시 시작",
    "trigger": "체력 0 → 안전 지점 복귀",
    "soundId": "S16",
    "secondChoiceReference": null,
    "category": "feedback",
    "bus": "sfx",
    "mode": "oneshot",
    "files": {
      "ogg": "ogg/S16.ogg",
      "mp3": "mp3/S16.mp3"
    },
    "durationSeconds": 0.440771,
    "maxVoices": 3,
    "cooldownMs": 150
  },
  "W08": {
    "id": "W08",
    "label": "열쇠 획득",
    "trigger": "열쇠가 없음 → 있음으로 바뀔 때 1회",
    "soundId": "S101",
    "secondChoiceReference": "S23",
    "category": "success",
    "bus": "sfx",
    "mode": "oneshot",
    "files": {
      "ogg": "ogg/S101.ogg",
      "mp3": "mp3/S101.mp3"
    },
    "durationSeconds": 0.762358,
    "maxVoices": 3,
    "cooldownMs": 150
  },
  "W09": {
    "id": "W09",
    "label": "“열쇠가 필요해” 안내",
    "trigger": "열쇠 없이 상자 앞에서 E",
    "soundId": "S14",
    "secondChoiceReference": null,
    "category": "feedback",
    "bus": "sfx",
    "mode": "oneshot",
    "files": {
      "ogg": "ogg/S14.ogg",
      "mp3": "mp3/S14.mp3"
    },
    "durationSeconds": 0.199002,
    "maxVoices": 3,
    "cooldownMs": 150
  },
  "W10": {
    "id": "W10",
    "label": "상자 열기 (퍼즐 창 열림)",
    "trigger": "퍼즐 시작이 실제로 허용됐을 때",
    "soundId": "S22",
    "secondChoiceReference": null,
    "category": "feedback",
    "bus": "sfx",
    "mode": "oneshot",
    "files": {
      "ogg": "ogg/S22.ogg",
      "mp3": "mp3/S22.mp3"
    },
    "durationSeconds": 1.15805,
    "maxVoices": 3,
    "cooldownMs": 150
  },
  "W11": {
    "id": "W11",
    "label": "갸루 장치: 하트 버튼·발판·돌",
    "trigger": "버튼 작동, 발판 이동 시작/정지, 돌이 홈에 들어감",
    "soundId": "S60",
    "secondChoiceReference": null,
    "category": "feedback",
    "bus": "sfx",
    "mode": "oneshot",
    "files": {
      "ogg": "ogg/S60.ogg",
      "mp3": "mp3/S60.mp3"
    },
    "durationSeconds": 2.051429,
    "maxVoices": 3,
    "cooldownMs": 150
  },
  "W12": {
    "id": "W12",
    "label": "출구 → 다음 맵",
    "trigger": "출구 사용과 다음 단계 전환이 성공했을 때",
    "soundId": "S32",
    "secondChoiceReference": null,
    "category": "success",
    "bus": "sfx",
    "mode": "oneshot",
    "files": {
      "ogg": "ogg/S32.ogg",
      "mp3": "mp3/S32.mp3"
    },
    "durationSeconds": 1.334399,
    "maxVoices": 3,
    "cooldownMs": 150
  },
  "W13": {
    "id": "W13",
    "label": "일시정지·계속",
    "trigger": "Esc/P",
    "soundId": "S02",
    "secondChoiceReference": null,
    "category": "ui",
    "bus": "ui",
    "mode": "oneshot",
    "files": {
      "ogg": "ogg/S02.ogg",
      "mp3": "mp3/S02.mp3"
    },
    "durationSeconds": 0.163515,
    "maxVoices": 2,
    "cooldownMs": 80
  },
  "X01": {
    "id": "X01",
    "label": "전투 시작",
    "trigger": "보스전이 시작될 때",
    "soundId": "S36",
    "secondChoiceReference": null,
    "category": "boss_cue",
    "bus": "sfx",
    "mode": "oneshot",
    "files": {
      "ogg": "ogg/S36.ogg",
      "mp3": "mp3/S36.mp3"
    },
    "durationSeconds": 4.655601,
    "maxVoices": 3,
    "cooldownMs": 150
  },
  "X02": {
    "id": "X02",
    "label": "공격 예고 (충격파 / 가시)",
    "trigger": "예고 단계 시작. 예고 시간(1.2~2.4초)에 맞춤",
    "soundId": "S36",
    "secondChoiceReference": "S35",
    "category": "boss_cue",
    "bus": "sfx",
    "mode": "oneshot",
    "files": {
      "ogg": "ogg/S36.ogg",
      "mp3": "mp3/S36.mp3"
    },
    "durationSeconds": 4.655601,
    "maxVoices": 3,
    "cooldownMs": 150
  },
  "X03": {
    "id": "X03",
    "label": "회피 성공 · 빛 +1",
    "trigger": "맞지 않고 공격이 끝났을 때",
    "soundId": "S30",
    "secondChoiceReference": null,
    "category": "soft",
    "bus": "sfx",
    "mode": "oneshot",
    "files": {
      "ogg": "ogg/S30.ogg",
      "mp3": "mp3/S30.mp3"
    },
    "durationSeconds": 1.3,
    "maxVoices": 3,
    "cooldownMs": 150
  },
  "X04": {
    "id": "X04",
    "label": "반격 성공",
    "trigger": "빈틈 시간에 스윙 명중",
    "soundId": "S90",
    "secondChoiceReference": null,
    "category": "combat",
    "bus": "sfx",
    "mode": "oneshot",
    "files": {
      "ogg": "ogg/S90.ogg",
      "mp3": "mp3/S90.mp3"
    },
    "durationSeconds": 0.5,
    "maxVoices": 3,
    "cooldownMs": 150
  },
  "X05": {
    "id": "X05",
    "label": "보호막에 막힘",
    "trigger": "빈틈이 아닐 때 명중",
    "soundId": "S58",
    "secondChoiceReference": null,
    "category": "combat",
    "bus": "sfx",
    "mode": "oneshot",
    "files": {
      "ogg": "ogg/S58.ogg",
      "mp3": "mp3/S58.mp3"
    },
    "durationSeconds": 0.694286,
    "maxVoices": 3,
    "cooldownMs": 150
  },
  "X06": {
    "id": "X06",
    "label": "합친 빛 발사 (Q)",
    "trigger": "발사가 실제로 성공했을 때",
    "soundId": "S28",
    "secondChoiceReference": null,
    "category": "combat",
    "bus": "sfx",
    "mode": "oneshot",
    "files": {
      "ogg": "ogg/S28.ogg",
      "mp3": "mp3/S28.mp3"
    },
    "durationSeconds": 1.400771,
    "maxVoices": 3,
    "cooldownMs": 150
  },
  "X07": {
    "id": "X07",
    "label": "빛이 부족함",
    "trigger": "Q를 눌렀지만 발사 실패",
    "soundId": "S02",
    "secondChoiceReference": null,
    "category": "ui",
    "bus": "ui",
    "mode": "oneshot",
    "files": {
      "ogg": "ogg/S02.ogg",
      "mp3": "mp3/S02.mp3"
    },
    "durationSeconds": 0.163515,
    "maxVoices": 2,
    "cooldownMs": 80
  },
  "X08": {
    "id": "X08",
    "label": "합친 빛 적중 −2",
    "trigger": "빈틈 시간에 빛이 보스에 맞을 때",
    "soundId": "S105",
    "secondChoiceReference": "S104",
    "category": "combat",
    "bus": "sfx",
    "mode": "oneshot",
    "files": {
      "ogg": "ogg/S105.ogg",
      "mp3": "mp3/S105.mp3"
    },
    "durationSeconds": 1.223923,
    "maxVoices": 3,
    "cooldownMs": 150
  },
  "X09": {
    "id": "X09",
    "label": "보스 분노 (체력 절반 이하)",
    "trigger": "처음 절반 이하가 될 때 1회",
    "soundId": "S35",
    "secondChoiceReference": null,
    "category": "boss_cue",
    "bus": "sfx",
    "mode": "oneshot",
    "files": {
      "ogg": "ogg/S35.ogg",
      "mp3": "mp3/S35.mp3"
    },
    "durationSeconds": 4.245442,
    "maxVoices": 3,
    "cooldownMs": 150
  },
  "X10": {
    "id": "X10",
    "label": "X가 다침 −4",
    "trigger": "피격 + 무적 시작",
    "soundId": "S15",
    "secondChoiceReference": null,
    "category": "combat",
    "bus": "sfx",
    "mode": "oneshot",
    "files": {
      "ogg": "ogg/S15.ogg",
      "mp3": "mp3/S15.mp3"
    },
    "durationSeconds": 1.386667,
    "maxVoices": 3,
    "cooldownMs": 150
  },
  "X11": {
    "id": "X11",
    "label": "승리",
    "trigger": "전투 상태가 실제로 승리로 바뀔 때 1회",
    "soundId": "S10",
    "secondChoiceReference": null,
    "category": "big",
    "bus": "sfx",
    "mode": "oneshot",
    "files": {
      "ogg": "ogg/S10.ogg",
      "mp3": "mp3/S10.mp3"
    },
    "durationSeconds": 0.968299,
    "maxVoices": 3,
    "cooldownMs": 150
  },
  "X12": {
    "id": "X12",
    "label": "패배",
    "trigger": "전투 상태가 패배로 바뀔 때",
    "soundId": "S16",
    "secondChoiceReference": null,
    "category": "feedback",
    "bus": "sfx",
    "mode": "oneshot",
    "files": {
      "ogg": "ogg/S16.ogg",
      "mp3": "mp3/S16.mp3"
    },
    "durationSeconds": 0.440771,
    "maxVoices": 3,
    "cooldownMs": 150
  },
  "X13": {
    "id": "X13",
    "label": "엔딩 진입",
    "trigger": "승리 결과가 게임에서 검증된 뒤 엔딩 단계로 바뀔 때",
    "soundId": "S99",
    "secondChoiceReference": null,
    "category": "big",
    "bus": "sfx",
    "mode": "oneshot",
    "files": {
      "ogg": "ogg/S99.ogg",
      "mp3": "mp3/S99.mp3"
    },
    "durationSeconds": 1.86585,
    "maxVoices": 3,
    "cooldownMs": 150
  },
  "X14": {
    "id": "X14",
    "label": "충격파 발생",
    "trigger": "공격 단계 시작 (충격파 패턴)",
    "soundId": "S54",
    "secondChoiceReference": null,
    "category": "combat",
    "bus": "sfx",
    "mode": "oneshot",
    "files": {
      "ogg": "ogg/S54.ogg",
      "mp3": "mp3/S54.mp3"
    },
    "durationSeconds": 1.643333,
    "maxVoices": 3,
    "cooldownMs": 150
  },
  "X15": {
    "id": "X15",
    "label": "가시 떨어짐",
    "trigger": "공격 단계 시작 (가시 패턴)",
    "soundId": "S55",
    "secondChoiceReference": null,
    "category": "combat",
    "bus": "sfx",
    "mode": "oneshot",
    "files": {
      "ogg": "ogg/S55.ogg",
      "mp3": "mp3/S55.mp3"
    },
    "durationSeconds": 1.718163,
    "maxVoices": 3,
    "cooldownMs": 150
  }
});

// Approved A-11 §4 aliases. A null entry intentionally has no sound.
export const GAME_EVENTS = freeze({
  'heart:lost': {world:'W06', wave:'X10', quiz:'W06', guide:'W06'},
  'heart:gained':'X03', 'heart:bonus':'X03', 'map:restart':'W07', 'puzzle:return':'P06',
  'hit:enemy':'W04', 'hit:enemy-kill':'W05', 'hit:player':null,
  'hit:boss':'X04', 'hit:boss-big':'X08',
  'ice:enter':null, 'ice:slide':null, iceMark:null, chest:'W10', device:'P07',
  'bell:tick':{first:'bell:tick', beat:'P01'}, 'bell:stop':'P01',
  'bell:success':'P04', 'bell:miss':'P03',
});
export const EVENTS = freeze({...firstChoices,
  'bell:tick': {...firstChoices.A03, id:'bell:tick', bus:'sfx', mode:'oneshot', cooldownMs:150},
});
export const SUCCESS_IDS = Object.freeze(['P04','P05','P07','W08','W12','X11','X13']);
