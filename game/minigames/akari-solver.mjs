import {validateAkari,whiteCells,evaluateAkari} from './akari.mjs';
/** Offline verification only. Constraint search, independent of UI hints and full-mask enumerator. */
export function solveAkari(puzzle,{limit=2}={}){
 if(!validateAkari(puzzle))throw Error('Invalid Akari');const cells=whiteCells(puzzle),ids=new Map(cells.map((p,i)=>[p.join(','),i])),b=puzzle.board,groups=[];
 const neighbors=([r,c])=>[[r-1,c],[r+1,c],[r,c-1],[r,c+1]].map(p=>ids.get(p.join(','))).filter(i=>i!==undefined);
 for(let r=0;r<b.length;r++)for(let c=0;c<b[r].length;c++)if(Number.isInteger(b[r][c]))groups.push({ids:neighbors([r,c]),min:b[r][c],max:b[r][c]});
 const rays=cells.map(([r,c])=>{const line=[ids.get(`${r},${c}`)];for(const[dy,dx]of [[1,0],[-1,0],[0,1],[0,-1]]){let y=r+dy,x=c+dx;while(b[y]?.[x]==='.'){line.push(ids.get(`${y},${x}`));y+=dy;x+=dx;}}return line;});
 const seen=new Set();for(const [r,c]of cells)for(const[dy,dx]of[[1,0],[0,1]]){let y=r,x=c;while(b[y-dy]?.[x-dx]==='.'){y-=dy;x-=dx;}const line=[];while(b[y]?.[x]==='.'){line.push(ids.get(`${y},${x}`));y+=dy;x+=dx;}const key=line.join(',');if(!seen.has(key)){seen.add(key);groups.push({ids:line,min:0,max:1});}}
 for(const ids of rays)groups.push({ids,min:1,max:ids.length});
 const degree=cells.map((_,i)=>groups.filter(g=>g.ids.includes(i)).length),solutions=[];let visited=0;
 function search(initial){if(solutions.length>=limit)return;visited++;const a=[...initial];let changed=true;
  while(changed){changed=false;for(const g of groups){const on=g.ids.filter(i=>a[i]===1).length,free=g.ids.filter(i=>a[i]===-1);if(on>g.max||on+free.length<g.min)return;if(!free.length)continue;const v=on===g.max?0:on+free.length===g.min?1:null;if(v!==null){for(const i of free)a[i]=v;changed=true;}}}
  const free=a.map((v,i)=>v===-1?i:-1).filter(i=>i>=0).sort((x,y)=>degree[y]-degree[x]);if(!free.length){const bulbs=cells.filter((_,i)=>a[i]===1);if(!evaluateAkari(puzzle,bulbs).solved)throw Error('Independent solver/evaluator disagreement');solutions.push(bulbs);return;}
  const i=free[0];a[i]=0;search(a);a[i]=1;search(a);
 }
 search(Array(cells.length).fill(-1));return {solutions,visited,whiteCells:cells.length,limit,exhausted:solutions.length<limit};
}
