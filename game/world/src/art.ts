import Phaser from 'phaser';
import {FeelClock} from './feel.ts';
import {paintWorld,tintActor} from './vfx.ts';
import {XMotion} from '../../art/x-motion.mjs';
import islandFrames from '../../art/runtime/island-frames.json';
import iceFrames from '../../art/runtime/ice-frames.json';
import horrorFrames from '../../art/runtime/horror-frames.json';
import gyaruFrames from '../../art/runtime/gyaru-frames.json';
export const ART={
  gyaruBg:new URL('../../art/generated/gyaru-background-v1.png',import.meta.url).href,
  gyaruAtlas:new URL('../../art/generated/gyaru-atlas-v1.png',import.meta.url).href,
  islandBg:new URL('../../art/generated/island-background-v1.png',import.meta.url).href,
  islandAtlas:new URL('../../art/generated/island-atlas-v1.png',import.meta.url).href,
  iceBg:new URL('../../art/generated/ice-background-v1.png',import.meta.url).href,
  iceAtlas:new URL('../../art/generated/ice-atlas-v1.png',import.meta.url).href,
  horrorBg:new URL('../../art/generated/horror-background-v2.png',import.meta.url).href,
  horrorAtlas:new URL('../../art/generated/horror-atlas-v1.png',import.meta.url).href,
  bossBg:new URL('../../art/generated/boss-background-v1.png',import.meta.url).href
};
export function preloadArt(scene:Phaser.Scene,theme='island'){
  if(theme==='gyaru')for(const[key,url]of [['gyaru-bg',ART.gyaruBg],['gyaru-atlas',ART.gyaruAtlas]])if(!scene.textures.exists(key))scene.load.image(key,url);
  for(const[key,url]of [['island-atlas',ART.islandAtlas],['island-bg',ART.islandBg],...(theme==='ice'?[['ice-atlas',ART.iceAtlas],['ice-bg',ART.iceBg]]:[]),...(theme==='horror'?[['horror-atlas',ART.horrorAtlas],['horror-bg',ART.horrorBg],['boss-bg',ART.bossBg]]:[])])if(!scene.textures.exists(key))scene.load.image(key,url);
}
export function prepareArt(scene:Phaser.Scene){
  scene.cameras.main.setOrigin(0,0).setZoom(2).setScroll(0,0);
  const tex=scene.textures.get('island-atlas');for(const[name,[x,y,w,h]]of Object.entries(islandFrames.frames))if(!tex.has(name))tex.add(name,0,x,y,w,h);
  if(scene.textures.exists('gyaru-atlas')){const tex=scene.textures.get('gyaru-atlas');for(const[name,[x,y,w,h]]of Object.entries(gyaruFrames.frames))if(!tex.has(name))tex.add(name,0,x,y,w,h);}
  if(scene.textures.exists('ice-atlas')){const tex=scene.textures.get('ice-atlas');for(const[name,[x,y,w,h]]of Object.entries(iceFrames.frames))if(!tex.has(name))tex.add(name,0,x,y,w,h);}
  if(scene.textures.exists('horror-atlas')){const tex=scene.textures.get('horror-atlas');for(const[name,[x,y,w,h]]of Object.entries(horrorFrames.frames))if(!tex.has(name))tex.add(name,0,x,y,w,h);}
}
/** Reused sprites with frame rectangles into the unmodified generated atlas. */
export class ArtPainter{
  private sprites=new Map<string,Phaser.GameObjects.Image>();private seen=new Set<string>();private motion=new XMotion();
  private motionPreference=window.matchMedia('(prefers-reduced-motion: reduce)');
  private damageText?:Phaser.GameObjects.Text;
  private effectLayer:Phaser.Textures.CanvasTexture;
  private hadEffects=false;
  constructor(private scene:Phaser.Scene){
    const key='feel-layer-'+scene.sys.settings.key;
    this.effectLayer=scene.textures.createCanvas(key,960,600)!;
    scene.add.image(0,0,key).setOrigin(0).setDepth(28);
    scene.events.once('shutdown',()=>scene.textures.remove(key));
  }
  private colored(sprite:Phaser.GameObjects.Image,color:string){
    const frame=sprite.frame,key=['feel',frame.texture.key,frame.name,color].join('-');
    if(!this.scene.textures.exists(key)){
      const tex=this.scene.textures.createCanvas(key,frame.cutWidth,frame.cutHeight)!;
      const ctx=tex.context;
      ctx.drawImage(frame.source.image as CanvasImageSource,frame.cutX,frame.cutY,frame.cutWidth,frame.cutHeight,0,0,frame.cutWidth,frame.cutHeight);
      if(color==='#fff9ee'||color==='#ff626c')tintActor(ctx,frame.cutWidth,frame.cutHeight,color);
      else{ctx.globalCompositeOperation='source-in';ctx.fillStyle=color;ctx.fillRect(0,0,frame.cutWidth,frame.cutHeight);}
      tex.refresh();
    }
    sprite.setTexture(key);
  }
  enemy(w:{feel:FeelClock},id:string,sprite:Phaser.GameObjects.Image){
    const hit=w.feel.actor(id,this.motionPreference.matches);
    if(hit.flash)this.colored(sprite,'#fff9ee');
    if(hit.outline){
      const halo=this.image('outline-'+id,String(sprite.frame.name),sprite.x-2,sprite.y-2,sprite.displayWidth+4,sprite.displayHeight+4,sprite.depth-1,sprite.texture.key);
      halo.setFlipX(sprite.flipX);this.colored(halo,'#ffdc94');
    }
  }
  effects(w:{feel:FeelClock;stageId:string}){
    const active=!!w.feel.marks.length;
    if(active||this.hadEffects){
      const ctx=this.effectLayer.context;ctx.clearRect(0,0,960,600);
      if(active)paintWorld(ctx,w.feel,w.stageId,this.motionPreference.matches);
    }
    this.hadEffects=active;
    const shake=w.feel.shake(this.motionPreference.matches);this.scene.cameras.main.setScroll(-shake.x,-shake.y);
  }
  begin(){this.seen.clear();}
  image(id:string,frame:string,x:number,y:number,w:number,h:number,depth=10,atlas='island-atlas'){
    this.seen.add(id);let s=this.sprites.get(id);if(!s){s=this.scene.add.image(x,y,atlas,frame);this.sprites.set(id,s);}s.setTexture(atlas,frame).setOrigin(0,0).setPosition(x,y).setDisplaySize(w,h).setDepth(depth).setVisible(true).setAlpha(1).setTint(0xffffff).setFlipX(false).setAngle(0);return s;
  }
  platform(id:string,p:{x:number;y:number;w:number;h:number},atlas='island-atlas'){
    const count=Math.ceil(p.w/90),width=p.w/count;
    for(let i=0;i<count;i++)this.image(id+'-'+i,'tile',p.x+i*width,p.y,width+1,Math.max(27,p.h),5,atlas);
  }
  player(w:any){const p=w.player,pose=this.motion.sample(p,w.elapsedMs,{attacking:w.attackMs>0,protected:w.invincibleMs>0,reduced:this.motionPreference.matches});
    const hit=w.feel.actor('player',this.motionPreference.matches,w.invincibleMs);
    const x=p.x+p.w/2+hit.recoil,y=p.y+p.h,width=39*pose.scaleX,height=40*pose.scaleY;
    if(pose.protected){
      const outline=this.image('player-outline',pose.frame,x,y+1.5,width+4,height+3,29).setOrigin(.5,1).setFlipX(p.facing<0).setRotation(pose.angle).setAlpha(hit.alpha);
      this.colored(outline,hit.outline||pose.damage?'#ff8699':'#fff0ba');
    }
    const body=this.image('player',pose.frame,x,y,width,height,30).setOrigin(.5,1).setFlipX(p.facing<0).setRotation(pose.angle).setAlpha(hit.alpha);
    if(hit.flash)this.colored(body,'#ff626c');
    this.effects(w);
    if(!this.damageText)this.damageText=this.scene.add.text(0,0,'',{fontFamily:'Malgun Gothic',fontSize:'12px',fontStyle:'bold',color:'#fff1df',stroke:'#4e2339',strokeThickness:3}).setOrigin(.5,1).setDepth(31);
    this.damageText.setVisible(pose.damage>0).setText(pose.damage?`−${pose.damage}`:'').setPosition(x,p.y-5-pose.damageRise);
  }
  end(){for(const[id,s]of this.sprites)if(!this.seen.has(id))s.setVisible(false);}
}
