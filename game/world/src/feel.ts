export const FEEL = Object.freeze({
  enemy: {stop:70, flash:100, particles:5}, kill: {stop:110, flash:120, particles:8},
  player: {stop:90, flash:120, particles:0}, bossF: {stop:60, flash:80, particles:5},
  bossQ: {stop:100, flash:120, particles:10}, enemyPush:18, recoil:8, recoilMs:120,
  lastHeartShake: {px:4, ms:150}, bigShake: {px:6, ms:180}, invincibleMs:1000, blinkHz:10,
  burstMs:300, iceSpeed:120, iceAccel:600, iceBrake:900, iceDrag:240, trailMs:120,
  beatMs:500, visibleMs:1000, targetMs:3000, marginMs:300, resultMs:800, fogMs:120,
});
export const FEEL_EVENTS = Object.freeze({
  enemy:'hit:enemy', kill:'hit:enemy-kill', player:'hit:player', bossF:'hit:boss', bossQ:'hit:boss-big',
  iceEnter:'ice:enter', iceSlide:'ice:slide', tick:'bell:tick', stop:'bell:stop', success:'bell:success', miss:'bell:miss',
} as const);
export type Impact = 'enemy'|'kill'|'player'|'bossF'|'bossQ';
export type Cue = Impact|'iceEnter'|'iceSlide'|'iceMark'|'tick'|'stop'|'success'|'miss'|'chest'|'device';
export type Mark = {kind:Cue; x:number; y:number; dir:number; target:string; hp:number; at:number; serial:number};
type Body = {x:number; y:number; w:number; h:number};
export const reducedMotion = () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
export const impactSpec = (k:Cue) => k==='enemy'||k==='kill'||k==='player'||k==='bossF'||k==='bossQ'?FEEL[k]:null;

/** Visual time runs through a hit. A fixed physics step can never straddle a stop. */
export class FeelClock {
  now=0;
  private stopUntil=0;
  private remainder=0;
  private serial=0;
  marks:Mark[]=[];
  onCue?: (mark:Mark)=>void;
  get remaining(){return Math.max(0,this.stopUntil-this.now);}
  cue(kind:Cue,x:number,y:number,dir=1,target='',hp=4){
    const mark={kind,x,y,dir:dir<0?-1:1,target,hp,at:this.now,serial:++this.serial};
    const impact=impactSpec(kind);
    if(impact)this.stopUntil=Math.max(this.stopUntil,this.now+impact.stop);
    this.marks.push(mark);
    this.onCue?.(mark);
  }
  frame(ms:number,step:(dt:number)=>void){
    if(!Number.isFinite(ms)||ms<=0)return;
    const end=this.now+ms, fixed=1000/120;
    while(this.now<end-1e-7){
      if(this.remaining>0){this.now=Math.min(end,this.stopUntil);continue;}
      const slice=Math.min(end-this.now,fixed-this.remainder);
      this.now+=slice;this.remainder+=slice;
      if(this.remainder>=fixed-1e-7){this.remainder=0;step(1/120);}
    }
    while(this.marks.length&&this.now-this.marks[0].at>1200)this.marks.shift();
  }
  clearStep(){this.remainder=0;}
  reset(){this.remainder=0;this.stopUntil=this.now;this.marks=[];}
  last(kind:Cue,target?:string){return this.marks.findLast(m=>m.kind===kind&&(target===undefined||target===m.target));}
  strike(enemy:Body&{id:string;hp:number;home:number;flash:number},dir:number,patrol:number,surfaces:Body[]){
    enemy.hp--;
    const kind=enemy.hp?'enemy':'kill';
    const x=enemy.x+enemy.w/2;
    if(enemy.hp){
      const dest=Math.max(enemy.home-patrol,Math.min(enemy.home+patrol,enemy.x+dir*FEEL.enemyPush));
      const foot=enemy.y+enemy.h, lo=Math.min(enemy.x,dest), hi=Math.max(enemy.x,dest);
      // Every point along the push needs support. Adjacent tiles on the same floor form one run.
      const ground=surfaces.filter(s=>Math.abs(s.y-foot)<1).sort((a,b)=>a.x-b.x);
      let supported=lo;
      for(const s of ground)if(s.x<=supported+enemy.w/2&&s.x+s.w>=supported+enemy.w/2)supported=Math.max(supported,s.x+s.w-enemy.w/2);
      if(supported>=hi)enemy.x=dest;
    }
    enemy.flash=FEEL[kind].flash;
    this.cue(kind,x,enemy.y+enemy.h/2,dir,enemy.id,enemy.hp);
  }
  playerHit(player:Body&{hp:number},source:Body,facing:number){
    const x=player.x+player.w/2,dir=Math.sign(x-source.x-source.w/2)||-facing;
    this.cue('player',x,player.y+player.h/2,dir,'player',player.hp-1);
  }
  actor(target:string,reduced:boolean,invincibleMs=0){
    const m=this.marks.findLast(m=>m.target===target&&!!impactSpec(m.kind));
    const age=m?this.now-m.at:Infinity;
    const lit=!!m&&age<impactSpec(m.kind)!.flash;
    const recoil=!reduced&&m?.kind==='player'&&age<FEEL.recoilMs?m.dir*FEEL.recoil*(1-age/FEEL.recoilMs):0;
    const alpha=!reduced&&invincibleMs>0 ? .42+.58*(1+Math.cos((FEEL.invincibleMs-invincibleMs)*.002*Math.PI*FEEL.blinkHz))/2 : 1;
    return {flash:lit&&!reduced,outline:lit&&reduced,recoil,alpha};
  }
  shake(reduced:boolean){
    if(reduced)return {x:0,y:0};
    const m=this.marks.findLast(m=>m.kind==='bossQ'||m.kind==='player'&&m.hp<=1);
    if(!m)return {x:0,y:0};
    const spec=m.kind==='bossQ'?FEEL.bigShake:FEEL.lastHeartShake,age=this.now-m.at;
    if(age>=spec.ms)return {x:0,y:0};
    const amp=spec.px*(1-age/spec.ms);
    return {x:amp*Math.cos(age*.11),y:amp*.45*Math.sin(age*.17)};
  }
  snapshot(){return {now:this.now,remaining:this.remaining,marks:this.marks.map(m=>({...m}))};}
}
