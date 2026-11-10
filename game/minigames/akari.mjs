export const AKARI_VERSION='akari/1';
const key=(r,c)=>`${r},${c}`;
const directions=[[1,0],[-1,0],[0,1],[0,-1]];
export function validateAkari(puzzle) {
  const b=puzzle?.board;
  return typeof puzzle?.puzzleId==='string' && Array.isArray(b) && b.length>0 && b.length<=12 && Array.isArray(b[0]) && b[0].length>0 && b[0].length<=12 &&
    b.every(row=>Array.isArray(row)&&row.length===b[0].length&&row.every(v=>v==='.'||v==='#'||Number.isInteger(v)&&v>=0&&v<=4));
}
export function whiteCells(puzzle) {return puzzle.board.flatMap((row,r)=>row.flatMap((v,c)=>v==='.'?[[r,c]]:[]));}
export function evaluateAkari(puzzle, bulbs) {
  if(!validateAkari(puzzle) || !Array.isArray(bulbs) || bulbs.some(p=>!Array.isArray(p)||p.length!==2||!p.every(Number.isInteger)||puzzle.board[p[0]]?.[p[1]]!=='.'))return {ok:false,solved:false,reason:'data'};
  const b=puzzle.board, placed=new Set(bulbs.map(([r,c])=>key(r,c)));
  if(placed.size!==bulbs.length)return {ok:false,solved:false,reason:'duplicate'};
  const lit=new Set(placed), conflicts=new Set(), pairs=new Set();
  for(const [r,c] of bulbs) for(const [dr,dc] of directions) {
    let y=r+dr,x=c+dc;
    while(b[y]?.[x]==='.') {
      const cell=key(y,x);lit.add(cell);
      if(placed.has(cell)) {conflicts.add(cell);conflicts.add(key(r,c));pairs.add([key(r,c),cell].sort().join('|'));}
      y+=dr;x+=dc;
    }
  }
  const walls=[];
  for(let r=0;r<b.length;r++) for(let c=0;c<b[r].length;c++) if(Number.isInteger(b[r][c])) {
    const count=directions.filter(([dr,dc])=>placed.has(key(r+dr,c+dc))).length;
    walls.push({cell:[r,c],expected:b[r][c],actual:count,ok:count===b[r][c]});
  }
  const unlit=whiteCells(puzzle).filter(([r,c])=>!lit.has(key(r,c)));
  return {ok:true,solved:unlit.length===0&&conflicts.size===0&&walls.every(w=>w.ok),lit:[...lit].sort(),unlit,conflicts:[...conflicts].sort(),pairs:[...pairs].sort(),walls,bulbs:bulbs.map(p=>[...p]).sort((a,b)=>a[0]-b[0]||a[1]-b[1])};
}

/** Independent bit-mask search for small submitted boards, not used to auto-fill UI. */
export function enumerateAkari(puzzle) {
  if(!validateAkari(puzzle))throw Error('Invalid Akari');
  const cells=whiteCells(puzzle), n=cells.length, b=puzzle.board;
  if(n>22)throw Error('Board too large for exhaustive check');
  const positions=new Map(cells.map((p,i)=>[key(...p),i]));
  const cover=[],attack=[],constraints=[];
  for(let i=0;i<n;i++) {
    const [r,c]=cells[i];let mask=1<<i;
    for(const [dr,dc] of directions) {let y=r+dr,x=c+dc;while(b[y]?.[x]==='.') {mask|=1<<positions.get(key(y,x));y+=dr;x+=dc;}}
    cover[i]=mask;attack[i]=mask^(1<<i);
  }
  for(let r=0;r<b.length;r++)for(let c=0;c<b[r].length;c++)if(Number.isInteger(b[r][c])) {
    let mask=0;for(const[dr,dc]of directions){const i=positions.get(key(r+dr,c+dc));if(i!==undefined)mask|=1<<i;}
    constraints.push([mask,b[r][c]]);
  }
  const count=n=>{let total=0;while(n){n&=n-1;total++;}return total;};
  const solutions=[], all=(1<<n)-1;
  for(let bits=0;bits<=all;bits++) {
    if(constraints.some(([mask,target])=>count(bits&mask)!==target))continue;
    let illuminated=0,collision=false;
    for(let i=0;i<n;i++)if(bits&(1<<i)){if(bits&attack[i]){collision=true;break;}illuminated|=cover[i];}
    if(!collision&&illuminated===all)solutions.push(cells.filter((_,i)=>bits&(1<<i)).map(p=>[...p]));
  }
  return {whiteCells:n,combinations:2**n,solutions};
}
