export const GRID_VERSION='power-grid/1';
export function validateGrid(puzzle) {
  if(!puzzle || typeof puzzle.puzzleId!=='string' || !Array.isArray(puzzle.nodes) || !Array.isArray(puzzle.edges) || !Number.isInteger(puzzle.budget) || puzzle.budget<0) return false;
  if(puzzle.nodes.some(n=>!n||typeof n!=='object')||puzzle.edges.some(e=>!e||typeof e!=='object'))return false;
  const ids=puzzle.nodes.map(n=>n.id);
  if(ids.length<2 || ids.some(id=>typeof id!=='string'||!id) || new Set(ids).size!==ids.length || !ids.includes('P'))return false;
  const edgeIds=puzzle.edges.map(e=>e.id);
  return new Set(edgeIds).size===edgeIds.length && puzzle.edges.every(e=>typeof e.id==='string'&&e.id&&ids.includes(e.a)&&ids.includes(e.b)&&e.a!==e.b&&Number.isInteger(e.cost)&&e.cost>0);
}
export function evaluateGrid(puzzle, selection) {
  if(!validateGrid(puzzle) || !Array.isArray(selection) || selection.some(id=>typeof id!=='string') || new Set(selection).size!==selection.length) return {ok:false,solved:false,reason:'data'};
  const selected=new Set(selection), roads=puzzle.edges.filter(e=>selected.has(e.id));
  if(roads.length!==selected.size) return {ok:false,solved:false,reason:'edge'};
  const reachable=new Set(['P']);
  let changed=true;
  while(changed) {changed=false;for(const e of roads) {if(reachable.has(e.a)&&!reachable.has(e.b)){reachable.add(e.b);changed=true;}if(reachable.has(e.b)&&!reachable.has(e.a)){reachable.add(e.a);changed=true;}}}
  const cost=roads.reduce((sum,e)=>sum+e.cost,0);
  const connected=reachable.size===puzzle.nodes.length;
  return {ok:true,solved:connected&&cost<=puzzle.budget,cost,connected,reachable:[...reachable].sort(),selection:[...selected].sort(),reason:!connected?'disconnected':cost>puzzle.budget?'budget':'valid'};
}
export function enumerateGrid(puzzle) {
  if(!validateGrid(puzzle) || puzzle.edges.length>20) throw Error('Unsupported enumeration');
  let minimumCost=Infinity;const solutions=[];
  for(let mask=0;mask<2**puzzle.edges.length;mask++) {
    const selection=puzzle.edges.filter((_,i)=>mask&(1<<i)).map(e=>e.id);
    const result=evaluateGrid(puzzle,selection);
    if(result.connected)minimumCost=Math.min(minimumCost,result.cost);
    if(result.solved)solutions.push(result.selection);
  }
  return {combinations:2**puzzle.edges.length,minimumCost,solutions};
}
