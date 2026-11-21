import Phaser from 'phaser';import {FEEL,reducedMotion} from './feel.ts';import {HorrorModel} from './horror-model.ts';import {preloadArt,prepareArt,ArtPainter} from './art.ts';
export class HorrorScene extends Phaser.Scene{
 private art!:ArtPainter;private fx!:Phaser.GameObjects.Graphics;private buttonText!:Phaser.GameObjects.Text;
 constructor(private world:HorrorModel,private tick:(delta:number)=>void){super('horror');}
 preload(){preloadArt(this,'horror');}
 create(){prepareArt(this);this.add.image(0,0,'horror-bg').setOrigin(0).setDisplaySize(960,600).setDepth(0);this.art=new ArtPainter(this);this.fx=this.add.graphics().setDepth(25);this.buttonText=this.add.text(650,462,'3초',{fontFamily:'Malgun Gothic',fontSize:'14px',stroke:'#1b1028',strokeThickness:3,color:'#f5dfb6'}).setOrigin(.5).setDepth(26);}
 update(_time:number,delta:number){if(!this.art)return;this.tick(delta);const w=this.world,a=this.art,g=this.fx,p=w.player;g.clear();a.begin();
  for(const s of w.platforms)if(!['raft','raft2','lift','button'].includes(s.id))a.platform(s.id,s,'horror-atlas');
  // Animated poison is decoration + model hazard; no frozen painted platform silhouettes.
  g.fillStyle(0x285510).fillRect(180,562,500,27);g.fillStyle(0x4b9218).fillRect(180,562,500,15);g.fillStyle(0x71be20).fillRect(180,562,500,5);
  g.lineStyle(3,0xb0ff30);g.beginPath();for(let x=180;x<=680;x+=5){const y=563+Math.sin(x*.06+w.elapsedMs*.005)*3;x===180?g.moveTo(x,y):g.lineTo(x,y);}g.strokePath();
  for(let i=0;i<8;i++){const x=194+i*61,y=572-((w.elapsedMs/90+i*7)%23);g.fillStyle(0xaaff3d,.7).fillCircle(x,y,2+(i%2));}
  for(const[id,r]of [['raft',w.raft],['lift',w.lift],['raft2',w.raft2]]as const){
   for(const x of [r.x+12,r.x+r.w-12]){g.lineStyle(1,0xdcc6e9,.7).lineBetween(x,481,x,r.y);for(let y=485;y<r.y;y+=9)g.lineStyle(1,0x9b6bc1,.8).strokeEllipse(x,y,4,7);}
   a.image(id,'raft',r.x,r.y,r.w,r.h,27,'horror-atlas');
  }
  if(!w.bridge){g.lineStyle(1,0xd29fee,.4);for(let x=140;x<540;x+=24)g.strokeRect(x,449,19,8);}
  a.image('button','button',628,414,44,34,20,'horror-atlas').setTint(w.bridge?0xd7ffb4:0xffffff);
  const demo=w.bellPhase==='demo',count=w.bellPhase==='count',result=w.bellPhase==='result';
  const ms=demo?w.bellDemoMs:result?w.bellStoppedAt:w.buttonMs;
  const concealed=count&&ms>FEEL.visibleMs+1e-6;
  const reduced=reducedMotion(),beat=ms%FEEL.beatMs;
  const fading=concealed&&!reduced&&ms<FEEL.visibleMs+FEEL.fogMs;
  const swing=reduced||(concealed&&!fading)||(!count&&!demo&&!result)?0:Math.sin(beat/FEEL.beatMs*Math.PI*2)*Math.exp(-beat/170)*(result&&w.bridge?8:5);
  const bx=692,by=395;
  if(!concealed||fading){
    g.lineStyle(2,0x241230).lineBetween(bx,by-17,bx+swing,by-11);
    g.fillStyle(0x2b1441).fillTriangle(bx+swing,by-13,bx+swing-10,by+5,bx+swing+10,by+5);
    g.fillStyle(result&&w.bridge?0xffefbe:0xe7b978).fillTriangle(bx+swing,by-11,bx+swing-7,by+3,bx+swing+7,by+3);
    g.fillStyle(0xffdda2).fillCircle(bx+swing,by+6,2.5);
    if(reduced&&(count||demo)&&beat<125)g.fillStyle(0xfff0c2).fillCircle(bx+13,by-6,3);
  }
  if(concealed){
    const opacity=reduced?1:Math.min(1,(ms-FEEL.visibleMs)/FEEL.fogMs);
    g.fillStyle(0x3a294d,.80*opacity).fillEllipse(bx,by,38,20);
    g.fillStyle(0x695477,.76*opacity).fillEllipse(bx-7,by-4,21,13).fillEllipse(bx+7,by-2,23,14);
    const tick=w.feel.last('tick');if(reduced&&tick&&w.feel.now-tick.at<17)g.fillStyle(0xfff0c2).fillCircle(bx+13,by-6,3);
  }
  const visible=(count&&!concealed)||demo;
  this.buttonText.setText(result?(w.bellStoppedAt/1000).toFixed(1)+'초':w.bridge?'다리 열림':visible?(ms/1000).toFixed(1)+'초':concealed?'···':'3초');
  if(visible)g.fillStyle(0xf1d394).fillRect(630,450,40*Math.min(1,ms/(demo?FEEL.targetMs:FEEL.visibleMs)),3);
  a.image('ladder','ladder',866,222,28,121,18,'horror-atlas');
  for(const[floor,top,bottom,enabled]of [[2,338,448,w.bridge&&w.quiz.first],[4,118,228,w.quiz.second]]as const){
   g.fillStyle(0x86d9ff,enabled?.12:.025).fillRect(155,top,60,bottom-top);
   for(let i=0;i<3;i++){const y=bottom-((w.elapsedMs/17+i*35)%(bottom-top));g.lineStyle(2,enabled?0xc9ebff:0x6b5985,enabled?.8:.28);g.beginPath().arc(185,y,24,0,Math.PI).strokePath();g.lineBetween(177,y-9,185,y-18).lineBetween(185,y-18,193,y-9);}
  }
  for(const[key,x,y]of [['key1',752,558],['key2',252,338]]as const)if(!w.keys[key])a.image(key,'key',x-15,y-38+Math.sin(w.elapsedMs/260)*2,30,29,20);
  for(const[kind,x,y]of [['first',868,448],['second',328,228]]as const)a.image('chest-'+kind,w.quiz[kind]?'chest-open':'chest',x-32,y-(w.quiz[kind]?62:43),64,w.quiz[kind]?62:43,20,'horror-atlas');
  for(const e of w.enemies){if(!e.hp&&!w.feel.actor(e.id,false).flash)continue;a.enemy(w,e.id,a.image(e.id,e.id,e.x+(e.id==='bat'?-15:-7),e.y-9,e.id==='bat'?58:43,e.id==='bat'?37:39,20,'horror-atlas').setFlipX(e.dir<0));if(!e.hp)continue;for(let i=0;i<3;i++)g.fillStyle(i<e.hp?0xffd67e:0x615172).fillRect(e.x+i*10,e.y-14,7,3);}
  for(const h of w.spikes)a.image(h.id,'spike',h.x-7,h.y-26,40,74,4,'horror-atlas');
  for(const h of w.pendulums){g.lineStyle(2,0xddc5ed).lineBetween(h.anchorX,h.anchorY,h.x+h.w/2,h.y+h.h/2);for(let t=.1;t<.9;t+=.13)g.lineStyle(1,0x8b64a7).strokeEllipse(h.anchorX+(h.x+h.w/2-h.anchorX)*t,h.anchorY+(h.y+h.h/2-h.anchorY)*t,5,8);a.image(h.id,'pendulum',h.x,h.y,h.w,h.h,22,'horror-atlas');}
  const open=w.quiz.first&&w.quiz.second;a.image('gate','gate',854,44,82,74,18,'horror-atlas').setAlpha(open?1:.55);
  for(const[x,y]of [[260,118],[225,228],[345,338],[570,448],[105,558]])a.image('candles-'+y,'flame',x,y-28,30,28,15,'horror-atlas');
  a.player(w);if(w.attackMs>0)g.lineStyle(3,0xffebc8,w.attackMs/240).beginPath().arc(p.x+14,p.y+20,66,p.facing>0?-1:Math.PI-1,p.facing>0?1:Math.PI+1).strokePath();
  if(w.curseLifted)g.fillStyle(0xffedb1,.22).fillRect(0,0,960,600);a.end();
 }
}
