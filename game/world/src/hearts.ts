import {FEEL_EVENTS, FeelClock} from './feel.ts';
export const MAX_HEARTS = 4;
export const HINT_AFTER = 3;
export const HEART_EVENTS = Object.freeze({
  lost: 'heart:lost', gained: 'heart:gained', bonus: 'heart:bonus',
  restart: 'map:restart', returned: 'puzzle:return',
  ...FEEL_EVENTS,
});
export const HEART_LABELS = {
  quiz: '퀴즈 오답', guide: '실전 오답', enemy: '적', bat: '박쥐', ghost: '유령',
  spike: '가시', icicle: '고드름', pendulum: '진자', lava: '용암', water: '물', fall: '낙하',
  wave: '충격파', correct: '정답!',
} as const;
export type Cause = Exclude<keyof typeof HEART_LABELS, 'correct'>;
export type HeartSite = {id:string; cause:Cause; x:number; y:number};
type SiteCount = HeartSite & {count:number};
type HeartEvent = {name:string; hp:number; text:string; site?:HeartSite};

/** The map owns its life total. Session-wide counts survive a route restart. */
export class MapHearts {
  restarts = 0;
  failures:Record<string,SiteCount> = {};
  private thisRun:Record<string,SiteCount> = {};
  lastWorst:SiteCount|null = null;
  onEvent?: (event:HeartEvent)=>void;
  onEmpty?: (site:HeartSite, restart:()=>void)=>void;

  lose(player:{hp:number}, site:HeartSite, restart:()=>void) {
    if (player.hp <= 0) return;
    player.hp--;
    for (const counts of [this.failures, this.thisRun]) {
      counts[site.id] = {...site, count:(counts[site.id]?.count ?? 0) + 1};
    }
    this.onEvent?.({name:HEART_EVENTS.lost, hp:player.hp, text:HEART_LABELS[site.cause]+' −1', site});
    if (player.hp === 0) {
      if (this.onEmpty) this.onEmpty(site,restart);
      else restart();
    }
  }
  reward(player:{hp:number}) {
    this.onEvent?.({name:HEART_EVENTS.returned, hp:player.hp, text:''});
    if (player.hp <= 0 || player.hp >= MAX_HEARTS) return;
    player.hp++;
    this.onEvent?.({name:HEART_EVENTS.gained, hp:player.hp, text:HEART_LABELS.correct+' +1'});
  }
  restarted() {
    this.restarts++;
    this.lastWorst = Object.values(this.thisRun).sort((a,b)=>b.count-a.count)[0] ?? null;
    this.thisRun = {};
    this.onEvent?.({name:HEART_EVENTS.restart, hp:MAX_HEARTS, text:''});
  }
  count(id:string) { return this.failures[id]?.count ?? 0; }
  snapshot() {
    return structuredClone({restarts:this.restarts, failures:this.failures, lastWorst:this.lastWorst});
  }
}

export abstract class HeartWorld {
  onSound?: (id:string)=>void;
  protected sound(id:string) {
    try { this.onSound?.(id); } catch { /* Optional observer cannot interrupt a physics step. */ }
  }
  readonly hearts = new MapHearts();
  readonly feel = new FeelClock();
  abstract player:{hp:number; x:number; y:number; w:number; h:number};
  abstract mode:string;
  abstract restartMap():void;

  loseHeart(cause:Cause, id:string=cause, position=this.player as {x:number;y:number;w:number;h:number}) {
    if (this.mode !== 'world' && this.mode !== 'puzzle') return;
    const site = {cause, id, x:position.x+position.w/2, y:position.y+position.h/2};
    this.hearts.lose(this.player,site,()=>this.restartMap());
  }
}
