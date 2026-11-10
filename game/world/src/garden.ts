import Phaser from 'phaser';
import { WorldModel, DEVICE, GATE, EXIT } from './model.ts';

export class GardenScene extends Phaser.Scene {
  private world: WorldModel;
  private tick: (delta: number) => void;
  private drawing!: Phaser.GameObjects.Graphics;
  private deviceLabel!: Phaser.GameObjects.Text;
  private exitLabel!: Phaser.GameObjects.Text;
  private reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  constructor(world: WorldModel, tick: (delta: number) => void) { super('garden'); this.world=world; this.tick=tick; }
  create() {
    const g=this.add.graphics();
    g.fillStyle(0xe2e9d8).fillRect(0,0,960,600);
    g.fillStyle(0xf5eed1).fillCircle(754,135,67);
    g.fillStyle(0xf9f6e6,.75).fillEllipse(292,153,189,21).fillEllipse(148,182,152,16).fillEllipse(818,214,190,17);
    g.fillStyle(0xc8d8cc).fillTriangle(0,366,193,199,380,366).fillTriangle(276,374,509,175,752,374).fillTriangle(606,380,827,225,1040,380);
    g.fillStyle(0xb6cdc2).fillTriangle(-100,427,115,292,383,427).fillTriangle(291,433,634,270,952,433).fillTriangle(752,428,1004,296,1110,428);
    // Quiet silhouettes of the world beyond this single test device.
    for(const [x,y,w,h] of [[58,279,55,129],[136,316,36,88],[790,300,60,119],[867,256,39,161]]) {
      g.fillStyle(0x9ab9ae,.54).fillRoundedRect(x,y,w,h,4);
      g.fillStyle(0xd8e4d3,.64).fillRect(x+12,y+15,6,25).fillRect(x+w-18,y+15,6,25);
    }
    g.fillStyle(0x87aa9b).fillRect(0,420,960,104);
    for(let i=0;i<12;i++) { g.fillStyle(i%2?0x95b3a2:0x9db9a5).fillCircle(i*88+20,425,48+i%3*7); }
    g.fillStyle(0x385a50).fillRect(0,510,960,90);
    g.fillStyle(0x486b59).fillRect(0,530,960,10);
    g.fillStyle(0x587f64).fillRect(0,478,960,38);
    g.fillStyle(0xe1dcb3).fillRoundedRect(24,478,912,14,3);
    g.fillStyle(0xb7bc91).fillRect(24,491,912,9);
    for(let x=30;x<940;x+=44) { g.lineStyle(1,0x7d986f,.5).lineBetween(x,500,x-4,519); g.fillStyle(0x54785b).fillRect(x+12,504,24,3); }
    for(const x of [57,173,352,644,909]) {
      g.lineStyle(2,0x526f54).lineBetween(x,479,x+2,462);
      g.fillStyle(0x557f58).fillEllipse(x-5,467,15,6).fillEllipse(x+7,472,14,7);
      g.fillStyle(0xe3cf89).fillCircle(x+2,460,3);
    }
    // The console and gate are physical, readable objects, not a screenshot background.
    g.fillStyle(0x6d8c75).fillRoundedRect(395,471,102,9,3);
    g.fillStyle(0xa7b18b).fillRect(414,456,64,17);
    g.fillStyle(0xd9d9af).fillRoundedRect(420,412,52,49,4);
    g.fillStyle(0x648c7c).fillRect(428,424,36,22);
    g.lineStyle(2,0x4b7569).strokeRoundedRect(420,412,52,49,4);
    g.fillStyle(0xcfbc87).fillRect(415,404,62,9);
    g.fillStyle(0x395f54).fillRect(429,450,34,3);
    for(const x of [GATE.x-8,GATE.x+GATE.w+1]) {
      g.fillStyle(0x96a984).fillRect(x,294,7,185);
      g.fillStyle(0xe1d2a1).fillRect(x-3,291,13,8);
    }
    g.fillStyle(0x345b51).fillRoundedRect(EXIT.x-30,405,60,75,4);
    g.lineStyle(4,0xc7c999).strokeRoundedRect(EXIT.x-30,405,60,75,4);
    g.fillStyle(0xb4c6a2,.55).fillRect(EXIT.x-21,415,42,65);
    const labels: [string,number,number][]=[['01',DEVICE.x,385],['연결 장치',DEVICE.x,494],['출구',EXIT.x,494]];
    for(const [text,x,y] of labels) {
      this.add.text(x,y,String(text),{fontFamily:'Malgun Gothic, sans-serif',fontSize:'11px',color:'#345b4e'}).setOrigin(.5);
    }
    this.drawing=this.add.graphics();
    this.deviceLabel=this.add.text(DEVICE.x,373,'',{fontFamily:'Malgun Gothic',fontSize:'12px',color:'#315d4e'}).setOrigin(.5);
    this.exitLabel=this.add.text(EXIT.x,388,'',{fontFamily:'Malgun Gothic',fontSize:'11px',color:'#315d4e'}).setOrigin(.5);
    this.drawWorld();
  }
  update(_time: number, delta: number) { this.tick(delta); if(this.drawing) this.drawWorld(); }
  private drawWorld() {
    const g=this.drawing, w=this.world, p=w.player, pulse=this.reduceMotion?.5:.5+.5*Math.sin(w.elapsedMs/700);
    g.clear();
    for(const platform of w.platforms.slice(1)) {
      g.fillStyle(0x78967c).fillRoundedRect(platform.x,platform.y+4,platform.w,platform.h,3);
      g.fillStyle(0xd1d4a8).fillRoundedRect(platform.x-3,platform.y,platform.w+6,7,2);
      g.lineStyle(1,0x4d7666,.6).lineBetween(platform.x+7,platform.y+12,platform.x+platform.w-7,platform.y+12);
    }
    g.fillStyle(w.gateOpen?0x9ee5c4:0xf0d88f,.12+pulse*.08).fillCircle(DEVICE.x,429,34);
    for(let i=0;i<4;i++) for(let j=0;j<4;j++) {
      if(i===0||i===3||j===0||j===3) g.fillStyle(w.gateOpen?0xb5f5cc:0xf6dc98).fillRect(433+j*7,418+i*7,5,5);
    }
    if(!w.gateOpen) {
      g.fillStyle(0xa68c55,.8).fillRect(GATE.x,GATE.y,GATE.w,GATE.h);
      for(let y=GATE.y+7;y<480;y+=19) { g.fillStyle(0xe5cc8d).fillRect(GATE.x-2,y,GATE.w+4,6); }
      g.fillStyle(0xf0ddb2).fillCircle(GATE.x+12,390,13);
      g.lineStyle(2,0x9b7d43).strokeCircle(GATE.x+12,390,8);
      g.fillStyle(0x8a7043).fillRect(GATE.x+10,386,4,9);
    } else {
      g.fillStyle(0xb8e6b1,.35).fillRect(GATE.x,GATE.y,GATE.w,178);
      g.lineStyle(2,0xc7e8b1,.8).lineBetween(485,468,833,468);
      for(let x=508;x<830;x+=42) g.fillStyle(0xe6f2bc).fillCircle(x,467,2);
    }
    g.fillStyle(w.gateOpen?0xd6f4b5:0x54765e,.7).fillRect(EXIT.x-16,423,32,55);
    if(w.gateOpen) { g.fillStyle(0xe5f4c2).fillTriangle(EXIT.x-6,445,EXIT.x+7,451,EXIT.x-6,457); }
    this.deviceLabel.setText(w.gateOpen?'고리 해독 완료':'');
    this.exitLabel.setText(w.gateOpen?'길이 열렸어요':'');
    // X uses the same collision size as the simulation, with a scarf silhouette.
    g.fillStyle(0x223e38,.18).fillEllipse(p.x+14,p.y+41,38,8);
    const blink=w.invincibleMs>0 && Math.floor(w.elapsedMs/90)%2===0;
    if(!blink) {
      g.fillStyle(0x355c57).fillRect(p.x+3,p.y+32,8,8).fillRect(p.x+18,p.y+32,8,8);
      g.fillStyle(0xa1c7ba).fillRect(p.x+2,p.y+17,24,18);
      g.fillStyle(0xeef2dc).fillRoundedRect(p.x,p.y,28,22,3);
      g.lineStyle(1,0x50736b).strokeRoundedRect(p.x,p.y,28,22,3);
      g.fillStyle(0x2e514e).fillRect(p.x+(p.facing>0?17:5),p.y+8,6,4);
      g.fillStyle(0x8d7caf).fillRect(p.x,p.y+19,28,5).fillTriangle(p.x+14,p.y+22,p.x+14-p.facing*23,p.y+34,p.x+14-p.facing*19,p.y+24);
      g.fillStyle(0xe7d69e).fillRect(p.x+18,p.y+24,5,5);
    }
  }
}
