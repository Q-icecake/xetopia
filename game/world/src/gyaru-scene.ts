import Phaser from 'phaser';
import {preloadArt,prepareArt,ArtPainter} from './art.ts';
import {GyaruModel,GYARU} from './gyaru-model.ts';
export class GyaruScene extends Phaser.Scene{
 private art!:ArtPainter;private fx!:Phaser.GameObjects.Graphics;
 constructor(private world:GyaruModel,private tick:(delta:number)=>void){super('gyaru');}
 preload(){preloadArt(this,'gyaru');}
 create(){prepareArt(this);this.add.image(0,0,'gyaru-bg').setOrigin(0).setDisplaySize(960,600).setDepth(0);this.add.rectangle(480,300,960,600,0x241036,.18).setDepth(1);this.art=new ArtPainter(this);this.fx=this.add.graphics().setDepth(24);}
 update(_time:number,delta:number){if(!this.art)return;this.tick(delta);const w=this.world,a=this.art,g=this.fx,p=w.player;g.clear();a.begin();
 for(const s of w.platforms)if(!['stone','lift','ledge'].includes(s.id))a.platform(s.id,s,'gyaru-atlas');
 for(let i=0;i<3;i++)a.image('ledge-body'+i,'block',714+i*74,104,75,88,4,'gyaru-atlas');
 a.platform('ledge-top',{...GYARU.ledge,h:24},'gyaru-atlas');
 const lava=GYARU.lava;g.fillStyle(0x6e159d).fillRect(lava.x,558,lava.w,23);g.fillStyle(0xd969ff).fillRect(lava.x,558,lava.w,5);
 g.lineStyle(3,0xf3b6ff).beginPath();for(let x=lava.x;x<=lava.x+lava.w;x+=4){const y=558+Math.sin(x*.14+w.elapsedMs*.004)*2;x===lava.x?g.moveTo(x,y):g.lineTo(x,y);}g.strokePath();
 for(let i=0;i<4;i++)g.fillStyle(0xe8a2ff,.8).fillCircle(lava.x+10+i*19,564-((w.elapsedMs/90+i*4)%15),2);
 for(const x of [82,168]){g.lineStyle(1,0xf5c7e8,.8).lineBetween(x,392,x,w.lift.y);for(let y=395;y<w.lift.y;y+=9)g.strokeEllipse(x,y,4,7);}
 a.image('lift','lift',70,w.lift.y,110,12,20,'gyaru-atlas');
 a.image('button','button',277,463,46,15,21,'gyaru-atlas').setTint(w.lift.activated?0xffedb5:0xffffff);
 // Wire only indicates the mechanical button/lift relationship.
 g.lineStyle(2,w.lift.activated?0xffe29a:0xb17ec5,.7).lineBetween(300,483,125,483).lineBetween(125,483,125,w.lift.y+12);
 a.image('ladder','ladder',845,297,30,114,18,'gyaru-atlas');
 if(!w.keys.key1)a.image('key1','key',850,519+Math.sin(w.elapsedMs/280)*2,24,38,20,'gyaru-atlas');
 if(w.allEnemiesDefeated&&!w.keys.key2)a.image('key2','key',103,261+Math.sin(w.elapsedMs/280)*2,24,38,20,'gyaru-atlas');
 for(const[kind,x,y]of [['riddle',400,408],['math',816,104]]as const)a.image(kind,w.quiz[kind]?'chest-open':'chest',x-26,y-(w.quiz[kind]?54:42),52,w.quiz[kind]?54:42,20,'gyaru-atlas');
 g.lineStyle(2,0xffe0a1,.8).strokeRect(672,156,42,36);
 a.image('stone','stone',w.stone.x,w.stone.y,w.stone.w,w.stone.h,21,'gyaru-atlas');
 a.image('gate','gate',891,49,45,55,19,'gyaru-atlas').setTint(w.quiz.riddle&&w.quiz.math?0xfff1bd:0xbd94cc);
 for(const e of w.enemies){if(!e.hp&&!w.feel.actor(e.id,false).flash)continue;a.enemy(w,e.id,a.image(e.id,'slime',e.x-4,e.y-6,38,36,20,'gyaru-atlas'));if(!e.hp)continue;for(let i=0;i<2;i++)g.fillStyle(i<e.hp?0xffefa8:0x684274).fillRect(e.x+4+i*13,e.y-11,9,4);}
 a.player(w);if(w.attackMs>0)g.lineStyle(4,0xffe5af,w.attackMs/240).beginPath().arc(p.x+14,p.y+20,78,p.facing>0?-.7:Math.PI-.7,p.facing>0?.7:Math.PI+.7).strokePath();
 a.end();
 }
}
