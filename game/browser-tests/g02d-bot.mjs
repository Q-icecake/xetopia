// Test-side decisions use only the arena state visible through xetopiaInspect.
export function bossInput(b) {
  const p=b.p, minions=b.minions??[], tiles=b.floorTiles??[], width=125;
  const threatened=b.phase==='warn'||b.phase==='attack';
  const spikes=threatened&&b.pattern==='spikes'&&(b.phase==='warn'||b.timer>.35);
  const floor=threatened&&b.pattern==='floor';
  const minion=minions.reduce((best,m)=>!best||Math.abs(m.x-p.x)<Math.abs(best.x-p.x)?m:best,null);
  const foe=minion??b.b, face=p.x+p.w/2<=foe.x+foe.w/2?1:-1;
  const near=face===1?foe.x-55:foe.x+foe.w+25;
  const safe=x=>(!spikes||b.zones.every(z=>Math.abs(x+15-z)>78))
    &&(!floor||[-9,0,9].every(offset=>!tiles.includes(Math.floor((x+15+offset)/width))));
  let target=near;
  if(!safe(target))target=Array.from({length:46},(_,i)=>28+i*20).filter(safe)
    .reduce((a,x)=>Math.abs(x-near)<Math.abs(a-near)?x:a,Infinity);
  const walk=p.x<target-5?1:p.x>target+5?-1:p.face!==face?face:0;
  const wave=b.hazards.find(h=>h.vx&&Math.sign(p.x+15-h.x-h.w/2)===Math.sign(h.vx)&&Math.abs(p.x+15-h.x-h.w/2)<125);
  const jump=p.y+p.h>=469.9&&b.pattern==='wave'&&
    ((b.phase==='warn'&&b.timer<.22&&Math.abs(p.x-b.b.x)<155)||(b.phase==='attack'&&!!wave));
  const reach=p.face>0?p.x+p.w:p.x-82;
  const within=reach<foe.x+foe.w&&reach+82>foe.x&&p.y+p.h+10>foe.y&&p.y-10<foe.y+foe.h;
  const swing=within&&p.cool<=0&&(minion?b.phase!=='stagger':b.phase==='recover');
  return {walk,jump,swing,shoot:!minion&&b.phase==='recover'&&b.light===2&&p.face===face&&Math.abs(p.x-foe.x)<180};
}
