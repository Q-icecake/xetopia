/** Shared lifecycle only. Each board keeps its own mathematical validator. */
export class BoardSession {
  constructor(puzzle,adapter,context,{snapshot=null,onEnd=()=>{},now=()=>performance.now()}={}){
    this.puzzle=puzzle;this.adapter=adapter;this.context=context;this.onEnd=onEnd;this.now=now;
    this.selection=[];this.hintStage=0;this.guided=false;this.reacted=[];this.baseMs=0;this.activeMs=0;this.hintsUsed=0;this.baseHints=0;
    this.active=false;this.started=null;this.ended=false;this.disposed=false;this.submitted=false;
    if(snapshot?.version===1&&snapshot.puzzleId===puzzle?.puzzleId&&snapshot.validatorVersion===adapter.version){
      if(adapter.evaluate(puzzle,snapshot.selection).ok)this.selection=[...snapshot.selection];
      this.hintStage=Number.isInteger(snapshot.hintStage)?Math.max(0,Math.min(3,snapshot.hintStage)):0;
      this.guided=snapshot.guided===true;this.reacted=Array.isArray(snapshot.reacted)?snapshot.reacted.filter(x=>typeof x==='string'):[];
      this.baseMs=Number.isFinite(snapshot.activeMs)?Math.max(0,snapshot.activeMs):0;
      this.baseHints=Number.isInteger(snapshot.hintsUsed)?Math.max(0,snapshot.hintsUsed):0;
      this.submitted=snapshot.submitted===true&&this.evaluate().solved;
    }
  }
  evaluate(){return this.adapter.evaluate(this.puzzle,this.selection);}
  sync(){if(this.started!==null){const t=this.now();this.activeMs+=Math.max(0,t-this.started);this.started=t;}}
  setActive(active){this.sync();this.active=active;this.started=active&&!this.ended&&!this.disposed&&!this.submitted?this.now():null;}
  toggle(id){if(this.ended||this.disposed||this.submitted)return false;const next=this.selection.includes(id)?this.selection.filter(x=>x!==id):[...this.selection,id];if(!this.adapter.evaluate(this.puzzle,next).ok)return false;this.selection=next;return true;}
  replace(selection){if(this.ended||this.disposed||this.submitted||!this.adapter.evaluate(this.puzzle,selection).ok)return false;this.selection=[...selection];return true;}
  reset(){if(this.ended||this.disposed||this.submitted)return false;this.selection=[];return true;}
  hint(){if(this.ended||this.disposed||this.submitted)return;if(this.hintStage<3){this.hintStage++;this.hintsUsed++;}}
  guide(){if(this.ended||this.disposed||this.submitted)return;this.guided=true;}
  submit(){if(this.ended||this.disposed||this.submitted)return this.evaluate();const r=this.evaluate();if(r.solved){this.sync();this.started=null;this.submitted=true;}return r;}
  getSnapshot(){this.sync();return {version:1,puzzleId:this.puzzle?.puzzleId,validatorVersion:this.adapter.version,selection:[...this.selection],hintStage:this.hintStage,guided:this.guided,reacted:[...this.reacted],activeMs:Math.round(this.baseMs+this.activeMs),hintsUsed:this.baseHints+this.hintsUsed,submitted:this.submitted};}
  close(){if(this.ended||this.disposed)return null;this.sync();this.started=null;this.ended=true;
    const result={contractVersion:'XETO-10M-2.0',...this.context,moduleId:this.adapter.moduleId,puzzleId:this.puzzle?.puzzleId,
      outcome:this.submitted&&this.evaluate().solved?'solved':'cancelled',validatorVersion:this.adapter.version,
      answerEvidence:this.adapter.evidence(this.selection),assistanceUsed:this.guided?'guided':this.hintStage?'hint':'none',activeMs:Math.round(this.activeMs),hintsUsed:this.hintsUsed};
    this.onEnd(result,this.getSnapshot());return result;
  }
  destroy(){if(this.disposed)return;this.sync();this.started=null;this.disposed=true;}
}
export function validateBoardResult(puzzle,adapter,context,result){return !!result&&result.contractVersion==='XETO-10M-2.0'&&result.moduleId===adapter.moduleId&&result.validatorVersion===adapter.version&&result.puzzleId===puzzle.puzzleId&&
  ['stageId','slotId','attemptId'].every(k=>result[k]===context[k])&&['solved','cancelled'].includes(result.outcome)&&
  (result.outcome!=='solved'||adapter.evaluate(puzzle,adapter.selection(result.answerEvidence)).solved===true);}
