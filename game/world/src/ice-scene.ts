import Phaser from 'phaser';import {IceModel} from './ice-model.ts';import {preloadArt,prepareArt,ArtPainter} from './art.ts';
export class IceScene extends Phaser.Scene{
 private art!:ArtPainter;private fx!:Phaser.GameObjects.Graphics;
 constructor(private world:IceModel,private tick:(delta:number)=>void){super('ice');}
 preload(){preloadArt(this,'ice');}
 create(){prepareArt(this);this.add.image(0,0,'ice-bg').setOrigin(0).setDisplaySize(960,600).setDepth(0);this.art=new ArtPainter(this);this.fx=this.add.graphics().setDepth(25);}
 update(_time:number,delta:number){if(!this.art)return;this.tick(delta);const w=this.world,a=this.art,g=this.fx,p=w.player;g.clear();a.begin();
  for(const s of w.platforms)a.platform(s.id,s,'ice-atlas');
  a.image('slippery','ice',350,548,240,29,8,'ice-atlas');
  if(!w.keys.key1)a.image('key1','key',709,511+Math.sin(w.elapsedMs/250)*2,30,29,20);
  if(!w.keys.key2)a.image('key2','key',174,343+Math.sin(w.elapsedMs/250)*2,30,29,20);
  a.image('chest1',w.quiz.first?'chest-open':'chest',312,w.quiz.first?310:326,76,w.quiz.first?70:54,20,'ice-atlas');
  a.image('chest2',w.quiz.second?'chest-open':'chest',327,w.quiz.second?142:158,76,w.quiz.second?70:54,20,'ice-atlas');
  a.image('pedestal','pedestal',706,164,42,48,18,'ice-atlas');
  a.image('exit','exit',845,123,95,89,18,'ice-atlas').setAlpha(w.gateOpen?1:.65);
  for(const x of [755,790,825]){
   if(w.pathLit){g.fillStyle(0xa1efff,.12).fillCircle(x,188,27);g.fillStyle(0xd9f8ff,.15).fillCircle(x,188,15);}
   a.image('lamp-'+x,w.pathLit?'crystal-lit':'crystal',x-10,180,20,32,20,'ice-atlas').setAlpha(w.pathLit?1:.45);
  }
  if(!w.gateOpen){g.fillStyle(0xb3eaff,.45).fillRect(782,108,12,104);g.lineStyle(2,0xe5faff,.8).strokeRect(782,108,12,104);}
  for(const h of w.icicles){g.lineStyle(2,0xa8d5f0,.55).lineBetween(h.x+13,237,h.x+13,h.y);a.image(h.id,'icicle',h.x,h.y,h.w,h.h,22,'ice-atlas');a.image(h.id+'-mount','step',h.x-13,231,52,17,23,'ice-atlas');}
  for(const e of w.enemies){if(!e.hp&&!w.feel.actor(e.id,false).flash)continue;a.enemy(w,e.id,a.image(e.id,'snowman',e.x-4,e.y-12,48,48,20,'ice-atlas').setFlipX(e.dir<0));if(!e.hp)continue;for(let i=0;i<2;i++)g.fillStyle(i<e.hp?0xffd67e:0x3c6088).fillRoundedRect(e.x+8+i*14,e.y-17,10,3,1);}
  a.player(w);if(w.attackMs>0)g.lineStyle(3,0xffe2ad,w.attackMs/240).beginPath().arc(p.x+14,p.y+22,66,p.facing>0?-1:Math.PI-1,p.facing>0?1:Math.PI+1).strokePath();a.end();
 }
}
