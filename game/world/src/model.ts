export type Mode = 'world' | 'puzzle' | 'paused' | 'finished';
export type Input = { left: boolean; right: boolean; jump: boolean };
export type Rect = { x: number; y: number; w: number; h: number };
export const MOTION = Object.freeze({ speed: 180, jump: 360, gravity: 1000, width: 28, height: 40 });
export const DEVICE = Object.freeze({ x: 446, y: 480, range: 64 });
export const GATE = Object.freeze({ x: 710, y: 302, w: 24, h: 178 });
export const EXIT = Object.freeze({ x: 866, y: 480, range: 44 });
export const overlaps = (a: Rect, b: Rect) => a.x < b.x+b.w && a.x+a.w > b.x && a.y < b.y+b.h && a.y+a.h > b.y;

/** Serializable world state. Phaser and DOM never own progress or gate decisions. */
export class WorldModel {
  stageId = 'training';
  mode: Mode = 'world';
  player = { x: 120, y: 440, w: MOTION.width, h: MOTION.height, vy: 0, grounded: true, facing: 1, hp: 8 };
  elapsedMs = 0;
  gateOpen = false;
  solvedCount = 0;
  completed = false;
  invincibleMs = 0;
  steps = 0;
  safe = { x: 120, y: 440 };

  get platforms(): Rect[] {
    return [{ x: 24, y: 480, w: 912, h: 60 }, { x: 236, y: 428, w: 104, h: 16 },
      { x: 544 + Math.sin(this.elapsedMs/1800)*24, y: 412, w: 72, h: 14 }];
  }
  step(dt: number, input: Input) {
    if (this.mode !== 'world' || !Number.isFinite(dt) || dt <= 0) return;
    dt = Math.min(dt, 1/20);
    this.elapsedMs += dt*1000;
    this.invincibleMs = Math.max(0,this.invincibleMs-dt*1000);
    this.steps++;
    const p=this.player;
    const direction=Number(input.right)-Number(input.left);
    if(direction) p.facing=direction;
    p.x=Math.max(24,Math.min(936-p.w,p.x+direction*MOTION.speed*dt));
    if(!this.gateOpen && overlaps(p,GATE)) p.x=direction>=0 ? GATE.x-p.w : GATE.x+GATE.w;
    if(input.jump && p.grounded) { p.vy=-MOTION.jump; p.grounded=false; }
    const previousBottom=p.y+p.h;
    p.vy+=MOTION.gravity*dt;
    p.y+=p.vy*dt;
    p.grounded=false;
    for(const platform of this.platforms) {
      if(p.vy>=0 && previousBottom<=platform.y+.1 && p.y+p.h>=platform.y && p.x+p.w>platform.x && p.x<platform.x+platform.w) {
        p.y=platform.y-p.h; p.vy=0; p.grounded=true;
      }
    }
    if(p.y>620) this.hurt(1);
  }
  nearby(): 'device' | 'exit' | null {
    const p=this.player, center=p.x+p.w/2, feet=p.y+p.h;
    if(Math.abs(center-DEVICE.x)<=DEVICE.range && Math.abs(feet-DEVICE.y)<=45) return 'device';
    if(this.gateOpen && Math.abs(center-EXIT.x)<=EXIT.range && Math.abs(feet-EXIT.y)<=45) return 'exit';
    return null;
  }
  beginPuzzle() {
    if(this.mode!=='world' || this.gateOpen || this.nearby()!=='device') return false;
    this.safe={x:DEVICE.x-40,y:440};
    this.player.vy=0;
    this.mode='puzzle';
    return true;
  }
  finishPuzzle(solved: boolean) {
    if(this.mode!=='puzzle') return false;
    if(solved && !this.gateOpen) { this.gateOpen=true; this.solvedCount++; }
    this.player.x=this.safe.x; this.player.y=this.safe.y; this.player.vy=0; this.player.grounded=true;
    this.mode='world';
    return true;
  }
  useExit() {
    if(this.mode!=='world' || !this.gateOpen || this.nearby()!=='exit') return false;
    this.completed=true; this.mode='finished'; return true;
  }
  pause() { if(this.mode==='world') this.mode='paused'; }
  resume() { if(this.mode==='paused') this.mode='world'; }
  respawn() {
    this.player={...this.player,x:this.safe.x,y:this.safe.y,vy:0,hp:8,grounded:true};
    this.invincibleMs=1000; this.mode='world';
  }
  hurt(amount: number) {
    if(this.mode!=='world' || this.invincibleMs>0 || !Number.isFinite(amount) || amount<=0) return;
    this.player.hp=Math.max(0,this.player.hp-amount);
    this.player.x=this.safe.x; this.player.y=this.safe.y; this.player.vy=0;
    this.invincibleMs=1000;
    if(this.player.hp===0) this.respawn();
  }
  snapshot() { return structuredClone({stageId:this.stageId,mode:this.mode,player:this.player,elapsedMs:this.elapsedMs,
    platforms:this.platforms,gateOpen:this.gateOpen,solvedCount:this.solvedCount,completed:this.completed,safe:this.safe,steps:this.steps}); }
}
