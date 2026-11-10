import {CORNER_CELLS,RING_CELLS,countDigits,validateSolvedGrid} from './rules.mjs';
const row=r=>Array.from({length:9},(_,c)=>[r,c]);
const col=c=>Array.from({length:9},(_,r)=>[r,c]);
const box=(r,c)=>Array.from({length:9},(_,i)=>[r+Math.floor(i/3),c+i%3]);
export const ORANGE_UNITS=Object.freeze({r2:row(2),r6:row(6),b3:box(3,0),b5:box(3,6)});
export const BLUE_UNITS=Object.freeze({c0:col(0),c1:col(1),c7:col(7),c8:col(8)});
const keys=cells=>cells.map(c=>c.join(','));
export const ORANGE_CELLS=Object.values(ORANGE_UNITS).flat();
export const BLUE_CELLS=Object.values(BLUE_UNITS).flat();
export const COMMON=ORANGE_CELLS.filter(c=>keys(BLUE_CELLS).includes(c.join(',')));
export const ERASE_GROUPS={top:COMMON.filter(([r])=>r===2),bottom:COMMON.filter(([r])=>r===6),left:COMMON.filter(([r,c])=>r>2&&r<6&&c<2),right:COMMON.filter(([r,c])=>r>2&&r<6&&c>6)};
export const transferGrid=grid=>grid[0].map((_,r)=>grid.map(row=>row[r]%9+1));
const empty=()=>({version:2,step:0,a:[],b:[],digit:9,firstA:false,firstB:false,removed:[],transfer:null,sum:false,meaning:false});
const subset=(xs,allowed)=>Array.isArray(xs)&&new Set(xs).size===xs.length&&xs.every(x=>allowed.includes(x));
export function validVideoProof(p,grid){
 if(!p||p.version!==2||!Number.isInteger(p.step)||p.step<0||p.step>8||!subset(p.a,Object.keys(ORANGE_UNITS))||!subset(p.b,Object.keys(BLUE_UNITS))||!subset(p.removed,Object.keys(ERASE_GROUPS))||!Number.isInteger(p.digit)||p.digit<1||p.digit>9||!['firstA','firstB','sum','meaning'].every(k=>typeof p[k]==='boolean')||!(p.transfer===null||Number.isInteger(p.transfer)&&p.transfer>=0&&p.transfer<=4))return false;
 if(p.step>0&&p.a.length!==4||p.step>1&&p.b.length!==4||p.step>2&&p.digit!==2||p.step>3&&!p.firstB||p.firstB&&!p.firstA||p.step>4&&p.removed.length!==4||p.step>5&&p.transfer!==countDigits(transferGrid(grid),RING_CELLS)[3]||p.step>6&&!p.sum||p.step>7&&!p.meaning)return false;
 if(p.step<1&&p.b.length||p.step<3&&(p.firstA||p.firstB)||p.step<4&&p.removed.length||p.step<5&&p.transfer!==null||p.step<6&&p.sum||p.step<7&&p.meaning)return false;
 return true;
}
/** Counts real cells on a separate, fully public learning grid. No main puzzle data enters here. */
export class VideoProof{
 constructor(grid,saved){if(!validateSolvedGrid(grid).ok)throw Error('Invalid teaching grid');this.grid=grid;this.data=validVideoProof(saved,grid)?structuredClone(saved):empty();}
 snapshot(){return structuredClone(this.data);}
 get firstCell(){return COMMON.find(([r,c])=>this.grid[r][c]===2).join(',');}
 get ready(){const p=this.data;return [()=>p.a.length===4,()=>p.b.length===4,()=>p.digit===2,()=>p.firstB,()=>p.removed.length===4,()=>p.transfer===countDigits(transferGrid(this.grid),RING_CELLS)[3],()=>p.sum,()=>p.meaning,()=>false][p.step]();}
 act(action,value){const p=this.data,no=()=>({changed:false,ok:false,reason:'inactive'}),yes=()=>({changed:true,ok:true});
  if(action==='advance'&&this.ready){p.step++;return yes();}
  const toggle=(field,allowed)=>{if(!Object.hasOwn(allowed,value))return no();p[field]=p[field].includes(value)?p[field].filter(v=>v!==value):[...p[field],value];return yes();};
  if(action==='proof-a'&&p.step===0)return toggle('a',ORANGE_UNITS);
  if(action==='proof-b'&&p.step===1)return toggle('b',BLUE_UNITS);
  if(action==='proof-digit'&&p.step===2&&Number(value)===2){p.digit=2;return yes();}
  if(action==='proof-first-a'&&p.step===3&&!p.firstA&&value===this.firstCell){p.firstA=true;return yes();}
  if(action==='proof-first-b'&&p.step===3&&p.firstA&&!p.firstB&&value===this.firstCell){p.firstB=true;return yes();}
  if(action==='proof-remove'&&p.step===4&&Object.hasOwn(ERASE_GROUPS,value)&&!p.removed.includes(value)){p.removed.push(value);return yes();}
  if(action==='proof-transfer'&&p.step===5&&Number.isInteger(Number(value))&&Number(value)>=0&&Number(value)<=4){p.transfer=Number(value);return {changed:true,ok:this.ready,reason:this.ready?null:'prediction'};}
  if(action==='proof-sum'&&p.step===6||action==='proof-meaning'&&p.step===7){if(value!=='counts')return {changed:false,ok:false,reason:'compare'};p[p.step===6?'sum':'meaning']=true;return yes();}
  return no();
 }
 weights(kind){const p=this.data,units=kind==='a'?ORANGE_UNITS:BLUE_UNITS,selected=new Set(p[kind].flatMap(id=>keys(units[id]))),erased=new Set(p.removed.flatMap(id=>keys(ERASE_GROUPS[id])));
  if(kind==='a'?p.firstA:p.firstB)erased.add(this.firstCell);
  return Array.from({length:9},(_,r)=>Array.from({length:9},(_,c)=>Number(selected.has(`${r},${c}`)&&!erased.has(`${r},${c}`))));
 }
 counts(kind){const weights=this.weights(kind);return countDigits(this.grid,this.grid.flatMap((row,r)=>row.flatMap((_,c)=>weights[r][c]?[[r,c]]:[])));}
}
