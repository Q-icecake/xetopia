import type {StageSelection} from './state';
export type StageSample = StageSelection & {name:string; frame?:number; camera?:{zoom:number;focus:{x:number;y:number}};mood?:number;referenceX?:boolean};
export const STAGE_SAMPLES: readonly StageSample[] = [
  {name:'gyaru_base',map:'gyaru'},
  {name:'gyaru_half',map:'gyaru',state:{chests:[true,false],exitGroove:.5}},
  {name:'gyaru_complete',map:'gyaru',state:{chests:[true,true],exitGroove:1,gateOpen:true}},
  {name:'island_base',map:'island'},
  {name:'island_half',map:'island',state:{chests:[true,false],stele:.5}},
  {name:'island_waiting',map:'island',state:{chests:[true,true],stele:1,bridgeProgress:.5}},
  {name:'island_complete',map:'island',state:{chests:[true,true],stele:1,bridgeProgress:1}},
  {name:'ice_base',map:'ice'},
  {name:'ice_half',map:'ice',state:{chests:[true,false],lights:'off'}},
  {name:'ice_lit',map:'ice',state:{chests:[true,true],lights:'on',wallOpen:false}},
  {name:'ice_complete',map:'ice',state:{chests:[true,true],lights:'on',wallOpen:true}},
  {name:'horror_base',map:'horror'},
  {name:'horror_bridge',map:'horror',state:{bridge:true}},
  {name:'horror_wind',map:'horror',state:{chests:[true,false],bridge:true,wind:true,pendulumPhase:[1,2.3]}},
  {name:'horror_complete',map:'horror',state:{chests:[true,true],bridge:true,wind:true,pendulumPhase:[2,3.3]}},
  {name:'boss_base',map:'boss'},
  {name:'boss_no_guardian',map:'boss',state:{guardian:false}},
  {name:'boss_open',map:'boss',state:{windows:'open',guardian:false}},
  {name:'gyaru_reference_x',map:'gyaru',referenceX:true},
  {name:'ice_camera_mood',map:'ice',camera:{zoom:2,focus:{x:790,y:188}},mood:.6},
];
