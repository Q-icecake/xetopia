// Reproducible authoring/verification; not imported by the runtime. Does not modify originals.
import {solveAkari} from '../minigames/akari-solver.mjs';
import {writeFile} from 'node:fs/promises';
let seed=1314;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};
for(let attempt=0;attempt<2000;attempt++){
 const board=Array.from({length:6},()=>Array.from({length:6},()=>random()<.29?'#':'.'));const puzzle={puzzleId:'akari_challenge_v1',board};
 if(board.flat().filter(v=>v==='.').length<23||board.flat().filter(v=>v==='.').length>26)continue;
 const first=solveAkari(puzzle,{limit:1}).solutions[0];if(!first||first.length<6||first.length>9)continue;
 for(let r=0;r<6;r++)for(let c=0;c<6;c++)if(board[r][c]==='#')board[r][c]=first.filter(([y,x])=>Math.abs(y-r)+Math.abs(x-c)===1).length;
 let solved=solveAkari(puzzle);if(solved.solutions.length!==1)continue;
 // Remove clues only if uniqueness survives; maintain a few plain walls.
 for(let r=0;r<6;r++)for(let c=0;c<6;c++)if(Number.isInteger(board[r][c])){const old=board[r][c];board[r][c]='#';if(solveAkari(puzzle).solutions.length!==1)board[r][c]=old;}
 if(board.flat().filter(Number.isInteger).length<4)continue;
 solved=solveAkari(puzzle);
 await writeFile(new URL('../minigames/data/akari-challenge.json',import.meta.url),JSON.stringify({...puzzle,provenance:'CP14 provisional authored 6x6 board, seed1314; independent constraint solver verifies unique solution. Not team-final content.'},null,2)+'\n');
 console.log(JSON.stringify({attempt,board,...solved},null,2));break;
}
