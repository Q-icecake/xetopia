import {evaluateAkari} from './akari.mjs';
import {evaluateGrid} from './power-grid.mjs';
import {countDigits, RING_CELLS, CORNER_CELLS, validateSolvedGrid} from '../logic/rules.mjs';
import sudoku from './guides/sudoku-definition.json' with {type:'json'};
import gridPractice from './data/power-grid.json' with {type:'json'};
import gridChallenge from './data/power-grid-challenge.json' with {type:'json'};
import akariPractice from './data/akari-main.json' with {type:'json'};
import akariChallenge from './data/akari-challenge.json' with {type:'json'};

export const GUIDE_VERSION='confirmed-guide/1';
/** The standalone shell is part of the presentation contract, not a second stylesheet. */
export function createGuideDocument(page,fragment,hostStyle=''){
 const start=page.indexOf(fragment);
 if(!fragment||start<0||page.indexOf(fragment,start+fragment.length)!==-1)throw Error('Expected one unchanged guide fragment');
 let prefix=page.slice(0,start);
 const adapters=[...prefix.matchAll(/<script>\/\/ Portable local adapter\.[\s\S]*?<\/script>/g)];
 if(adapters.length!==1)throw Error('Expected one portable local adapter');
 prefix=prefix.replace(adapters[0][0],'<script>window.openai=frameElement.__xetoGuideAPI;window.addEventListener("keydown",e=>{if(e.key==="Escape"){e.preventDefault();frameElement.__xetoGuideEscape();}},true);</script>');
 const csp='<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data: blob:; media-src data: blob:; font-src data:; connect-src \'none\'">';
 if(hostStyle)prefix=prefix.replace('</head>','<style data-sudoku-coach>'+hostStyle+'</style></head>');
 return prefix.replace('<head>','<head>'+csp)+fragment+page.slice(start+fragment.length);
}
export const GUIDES={
 sudoku:{id:'sudoku-guide/1',key:'gyaruSudokuGuideV3',puzzleId:sudoku.puzzleId,title:'스도쿠',resultPhase:'challenge-result'},
 grid:{id:'grid-guide/1',key:'islandGridGuideV1',puzzleId:gridChallenge.puzzleId,title:'전력망',resultPhase:'result'},
 akari:{id:'akari-guide/1',key:'iceAkariGuideV1',puzzleId:akariChallenge.puzzleId,title:'아카리',resultPhase:'result'},
};
const clone=v=>structuredClone(v);
const validContext=c=>['stageId','slotId','attemptId'].every(k=>typeof c?.[k]==='string'&&c[k].length>0);
const sameContext=(a,b)=>['stageId','slotId','attemptId'].every(k=>a?.[k]===b?.[k]);

// Recompute from a valid witness grid, never the guide's expected/solved values.
export function sudokuGuideExpected(question=sudoku.challenge){
 if(!validateSolvedGrid(sudoku.solution).ok)throw Error('Invalid guide Sudoku witness');
 const corners=countDigits(sudoku.solution,CORNER_CELLS),ring=countDigits(sudoku.solution,RING_CELLS);
 if(Object.keys(ring).some(d=>ring[d]!==corners[d]))throw Error('Ring identity mismatch');
 const shown=countDigits(sudoku.solution,sudoku.revealed);
 return question.digits.reduce((sum,d)=>sum+ring[d]-(question.scope==='hidden'?shown[d]:0),0);
}
function sudokuAnswer(answer,question){
 if(!answer||!Number.isInteger(answer.answer)||answer.answer!==sudokuGuideExpected(question))return false;
 const total=countDigits(sudoku.solution,RING_CELLS),shown=countDigits(sudoku.solution,sudoku.revealed),work=answer.work;
 if(!work||typeof work!=='object'||Array.isArray(work))return false;
 if(question.requiredWork.some(k=>!Number.isInteger(work[k])))return false;
 for(const [key,value] of Object.entries(work)){
  const match=/^([1-9])-(total|shown|hidden)$/.exec(key);
  if(!match||!question.digits.includes(Number(match[1])))return false;
  if(value===null)continue;
  const [,digit,scope]=match,expected=scope==='total'?total[digit]:scope==='shown'?shown[digit]:total[digit]-shown[digit];
  if(!Number.isInteger(value)||value!==expected)return false;
 }
 return true;
}
export function extractGuideAnswers(kind,raw){
 if(kind==='sudoku')return {practice:Array.isArray(raw?.bridge)?raw.bridge.slice(0,2):null,challenge:raw?.bridge?.[2]};
 if(kind==='grid')return {practice:raw?.boards?.practice,challenge:raw?.boards?.challenge};
 return {practice:raw?.boards?.practice?.bulbs,challenge:raw?.boards?.challenge?.bulbs};
}
export function verifyGuideAnswer(kind,phase,answer){
 try{
  if(kind==='sudoku')return phase==='practice'?Array.isArray(answer)&&answer.length===2&&sudoku.practice.every((q,i)=>sudokuAnswer(answer[i],q)):sudokuAnswer(answer,sudoku.challenge);
  if(kind==='grid')return evaluateGrid(phase==='practice'?gridPractice:gridChallenge,answer).solved===true;
  if(kind==='akari'){
   if(!Array.isArray(answer)||answer.some(k=>typeof k!=='string'||!/^\d+,\d+$/.test(k)))return false;
   return evaluateAkari(phase==='practice'?akariPractice:akariChallenge,answer.map(k=>k.split(',').map(Number))).solved===true;
  }
 }catch{return false;}
 return false;
}
export function validateGuideResult(kind,unused,context,result){
 const spec=GUIDES[kind];
 if(!spec||!validContext(context)||!sameContext(context,result)||result?.contractVersion!=='XETO-10M-2.0'||result.moduleId!==spec.id||result.validatorVersion!==GUIDE_VERSION||result.course?.id!==spec.id||result.puzzleId!==spec.puzzleId||!['solved','cancelled'].includes(result.outcome))return false;
 if(result.outcome==='cancelled')return true;
 return verifyGuideAnswer(kind,'practice',result.answerEvidence?.practice)&&verifyGuideAnswer(kind,'challenge',result.answerEvidence?.challenge);
}

function checked(kind,raw){
 return kind==='sudoku'?raw?.bridgeChecked?.[2]:raw?.checked?.challenge;
}
function boardKey(kind,raw){
 const value=extractGuideAnswers(kind,raw).challenge;
 if(kind==='sudoku'){
  if(!value || !value.work || typeof value.work!=='object')return null;
  return JSON.stringify([value.answer,Object.entries(value.work).sort(([a],[b])=>a.localeCompare(b))]);
 }
 return Array.isArray(value)&&value.every(id=>typeof id==='string')?JSON.stringify([...value].sort()):null;
}

// The frozen guides clear their check flag on an edit, then persist a separate
// false -> true transition on an explicit check. Help, restore and review also persist.
export function checkedWrongBoard(kind,previous,next){
 if(previous?.phase!=='challenge'||next?.phase!=='challenge'||checked(kind,previous)!==false||checked(kind,next)!==true)return null;
 const key=boardKey(kind,next);
 if(key===null||key!==boardKey(kind,previous)||verifyGuideAnswer(kind,'challenge',extractGuideAnswers(kind,next).challenge))return null;
 return key;
}

export function guideReturnTimer(session, schedule=setTimeout, cancel=clearTimeout, automatic=true){
 let timer=null;
 const stop=()=>{if(timer!==null)cancel(timer);timer=null;};
 return {refresh(){
   if(!automatic||!session.resultVisible||!session.solved){stop();return;}
   if(timer===null)timer=schedule(()=>{timer=null;if(session.resultVisible&&session.solved)session.finish();},800);
 },stop};
}

/** Owns evidence and one-shot delivery; the iframe owns presentation only. */
export function createGuideSession(kind,context,saved,onComplete,clock=()=>performance.now(),onWrong=()=>{}){
 if(!GUIDES[kind]||!validContext(context))throw Error('Invalid guide context');
 const spec=GUIDES[kind],compatible=saved?.courseVersion===2&&saved.courseId===spec.id&&saved.stageId===context.stageId&&saved.slotId===context.slotId;
 let widget=compatible?clone(saved.widget):{privateContent:{[spec.key]:kind==='sudoku'?{v:3,phase:'goal'}:{v:1,phase:'intro'}}};
 let practice=compatible&&verifyGuideAnswer(kind,'practice',saved.practiceEvidence)?clone(saved.practiceEvidence):null;
 let disposed=false,ended=false,last=clock(),hints=compatible&&Number.isInteger(saved.hintsUsed)&&saved.hintsUsed>=0?saved.hintsUsed:0;
 const charged=new Set(compatible&&Array.isArray(saved.chargedBoards)?saved.chargedBoards.filter(k=>typeof k==='string'):[]);
 const hintBaseline=hints;
 const totals={guideMs:0,practiceMs:0,challengeMs:0};
 if(compatible)for(const k of Object.keys(totals))if(Number.isFinite(saved.timing?.[k])&&saved.timing[k]>=0)totals[k]=saved.timing[k];
 const baseline=totals.guideMs+totals.practiceMs+totals.challengeMs;
 const raw=()=>widget?.privateContent?.[spec.key];
 const tick=()=>{const now=clock(),phase=typeof raw()?.phase==='string'?raw().phase:'',key=phase.startsWith('challenge')||phase==='result'?'challengeMs':phase.startsWith('bridge')||phase==='practice'?'practiceMs':'guideMs';totals[key]+=Math.max(0,now-last);last=now;};
 const proof=()=>{
  const answers=extractGuideAnswers(kind,raw());
  if(verifyGuideAnswer(kind,'practice',answers.practice))practice=clone(answers.practice);
  return practice&&verifyGuideAnswer(kind,'challenge',answers.challenge)?{practice:clone(practice),challenge:clone(answers.challenge)}:null;
 };
 const snapshot=()=>{if(!disposed&&!ended)tick();return clone({courseVersion:2,courseId:spec.id,stageId:context.stageId,slotId:context.slotId,widget,chargedBoards:[...charged],practiceEvidence:practice,timing:totals,hintsUsed:hints});};
 return {
  get widget(){return clone(widget);},
  update(next){if(disposed||ended)return false;tick();const previous=raw(),prior=previous?.help;widget=clone(next);const wrong=checkedWrongBoard(kind,previous,raw());if(wrong!==null&&!charged.has(wrong)){charged.add(wrong);onWrong();}for(const [key,value] of Object.entries(raw()?.help??{}))if(value?.open&&(!prior?.[key]?.open||value.level!==prior[key].level))hints++;proof();return true;},
  get solved(){return !!proof();},
  get challengeVisible(){return raw()?.phase==='challenge';},
  get resultVisible(){return raw()?.phase===spec.resultPhase;},
  snapshot,
  finish(){
   if(disposed||ended)return false;
   const answerEvidence=proof(),saved=snapshot();ended=true;
   const result={contractVersion:'XETO-10M-2.0',...context,moduleId:spec.id,validatorVersion:GUIDE_VERSION,puzzleId:spec.puzzleId,outcome:answerEvidence?'solved':'cancelled',answerEvidence,activeMs:Math.max(0,totals.guideMs+totals.practiceMs+totals.challengeMs-baseline),hintsUsed:hints-hintBaseline,assistanceUsed:hints?'hint':'none',course:{id:spec.id,timing:clone(totals)}};
   onComplete(result,saved);return true;
  },
  destroy(){if(disposed)return;snapshot();disposed=true;},
 };
}
