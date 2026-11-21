import { MAX_HEARTS, HINT_AFTER, type Cause } from './hearts.ts';
import { GyaruModel } from './gyaru-model.ts';
import { IslandModel } from './island-model.ts';
import { IceModel } from './ice-model.ts';
import { HorrorModel } from './horror-model.ts';
import { validateBossResult } from '../../boss/runtime.mjs';
/** Owns all earned state for this page; scene changes never manufacture quiz results. */
export class Campaign{
  readonly gyaru=new GyaruModel();readonly island=new IslandModel();readonly ice=new IceModel();readonly horror=new HorrorModel();
  readonly runId=crypto.randomUUID();bossFailures=0;bossAttempt:{runId:string;attemptId:string;failures:number}|null=null;readonly bossResults:any[]=[];
  stage:'gyaru'|'island'|'ice'|'horror'|'boss'|'ending'='gyaru';readonly transitions:{from:string;to:string;worldMs:number}[]=[];
  get current(){return this.stage==='gyaru'?this.gyaru:this.stage==='island'?this.island:this.stage==='ice'?this.ice:this.horror;}
  puzzleHearts(slotId:string, cause:Extract<Cause,'quiz'|'guide'>) {
    const map=this.current;
    const read=()=>({hp:map.player.hp, max:MAX_HEARTS, failures:map.hearts.count(slotId), hintAfter:HINT_AFTER});
    return {read, wrong:()=>{
      if(this.current===map && map.mode==='puzzle')map.loseHeart(cause,slotId);
      return read();
    }};
  }
  advance(){if(this.stage==='gyaru'&&this.gyaru.completed&&this.gyaru.mode==='finished'){
    this.transitions.push({from:'gyaru',to:'island',worldMs:this.gyaru.elapsedMs});this.stage='island';return true;}
    if(this.stage==='island'&&this.island.completed&&this.island.mode==='finished'){this.transitions.push({from:'island',to:'ice',worldMs:this.island.elapsedMs});this.stage='ice';return true;}
    if(this.stage==='ice'&&this.ice.completed&&this.ice.mode==='finished'){this.transitions.push({from:'ice',to:'horror',worldMs:this.ice.elapsedMs});this.stage='horror';return true;}
    if(this.stage==='horror'&&this.horror.completed&&this.horror.mode==='finished'&&this.horror.quiz.first&&this.horror.quiz.second){this.transitions.push({from:'horror',to:'boss',worldMs:this.horror.elapsedMs});this.stage='boss';return true;}return false;}
  beginBoss(){if(this.stage!=='boss'||this.bossAttempt)return null;this.bossAttempt={runId:this.runId,attemptId:crypto.randomUUID(),failures:this.bossFailures};return {...this.bossAttempt};}
  acceptBoss(result:any,actual:any){const context=this.bossAttempt;if(this.stage!=='boss'||!context||!validateBossResult(context,result)||actual?.disposed||actual?.attemptId!==context.attemptId||actual?.runId!==this.runId)return false;
    if(result.bossHP!==actual.b?.hp||result.playerHP!==actual.p?.hp)return false;
    if(result.outcome==='victory'&&actual.state!=='won'||result.outcome==='defeat'&&actual.state!=='lost'||result.outcome==='exit'&&!['playing','paused'].includes(actual.state))return false;
    this.bossResults.push(structuredClone(result));this.bossAttempt=null;
    if(result.outcome==='victory'){this.stage='ending';this.horror.curseLifted=true;this.transitions.push({from:'boss',to:'ending',worldMs:result.activeMs});}
    else{if(result.outcome==='defeat')this.bossFailures++;this.stage='horror';this.horror.returnFromBoss();}return true;
  }
  cancelBoss(){if(!this.bossAttempt)return;this.bossAttempt=null;this.stage='horror';this.horror.returnFromBoss();}
  snapshot(){return structuredClone({runId:this.runId,stage:this.stage,hearts:Object.fromEntries([this.gyaru,this.island,this.ice,this.horror].map(w=>[w.stageId,w.hearts.snapshot()])),transitions:this.transitions,gyaru:this.gyaru.snapshot(),island:this.island.snapshot(),ice:this.ice.snapshot(),horror:this.horror.snapshot(),bossFailures:this.bossFailures,bossAttempt:this.bossAttempt,bossResults:this.bossResults});}
}
