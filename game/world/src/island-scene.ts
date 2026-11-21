import Phaser from 'phaser';import {IslandModel} from './island-model.ts';import {preloadArt,prepareArt,ArtPainter} from './art.ts';
export class IslandScene extends Phaser.Scene{
  private art!:ArtPainter;private fx!:Phaser.GameObjects.Graphics;
  constructor(private world:IslandModel,private tick:(delta:number)=>void){super('island');}
  preload(){preloadArt(this);}
  create(){prepareArt(this);this.add.image(0,0,'island-bg').setOrigin(0).setDisplaySize(960,600).setDepth(0);this.art=new ArtPainter(this);this.fx=this.add.graphics().setDepth(25);}
  update(_time:number,delta:number){if(!this.art)return;this.tick(delta);const w=this.world,a=this.art,g=this.fx,p=w.player;g.clear();a.begin();
    for(const s of w.platforms)if(s.id!=='log')a.platform(s.id,s);
    g.fillStyle(0x0b8c9b).fillRect(350,552,240,40);for(let i=0;i<6;i++){const x=350+(i*43+w.elapsedMs*.018)%218;g.lineStyle(2,0x9df5d9,.65).lineBetween(x,557+(i%2)*11,x+22,557+(i%2)*11);}
    a.image('log','log',w.log.x,w.log.y,w.log.w,27,27);
    if(!w.keys.key1)a.image('key1','key',709,511+Math.sin(w.elapsedMs/250)*2,30,29,20);
    if(!w.keys.key2)a.image('key2','key',174,343+Math.sin(w.elapsedMs/250)*2,30,29,20);
    a.image('chest1',w.quiz.first?'chest-open':'chest',312,w.quiz.first?310:326,76,w.quiz.first?70:54,20);
    a.image('chest2',w.quiz.second?'chest-open':'chest',327,w.quiz.second?142:158,76,w.quiz.second?70:54,20);
    a.image('pedestal','pedestal',604,160,47,52,18).setTint(w.powerRestored?0xffffff:0xc0d1b1);
    a.image('exit','exit',845,125,95,87,18).setAlpha(w.bridgeReady?1:.72);
    if(!w.bridgeReady){g.lineStyle(2,0xf7e9ba,.55).strokeRect(650,204,120,9);g.lineStyle(3,0xead497,.5).lineBetween(648,117,648,212);}
    for(const e of w.enemies){if(!e.hp&&!w.feel.actor(e.id,false).flash)continue;a.enemy(w,e.id,a.image(e.id,'rock',e.x-3,e.y-5,46,41,20).setFlipX(e.dir<0));if(!e.hp)continue;for(let i=0;i<2;i++)g.fillStyle(i<e.hp?0xffd67e:0x4c6552).fillRoundedRect(e.x+8+i*14,e.y-10,10,3,1);}
    a.player(w);if(w.attackMs>0)g.lineStyle(3,0xffe2ad,w.attackMs/240).beginPath().arc(p.x+14,p.y+22,66,p.facing>0?-1:Math.PI-1,p.facing>0?1:Math.PI+1).strokePath();a.end();
  }
}
