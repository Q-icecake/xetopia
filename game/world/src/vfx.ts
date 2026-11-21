import {createFx,createFrame,clearFrame,composite} from '../../vfx/pixelfx/core/fx.js';
import * as spark from '../../vfx/pixelfx/fx/impacts/hit-spark.js';
import * as crit from '../../vfx/pixelfx/fx/impacts/crit-hit.js';
import * as hurt from '../../vfx/pixelfx/fx/impacts/hit-flash.js';
import * as flakes from '../../vfx/pixelfx/fx/ice/snowflake-burst.js';
import * as frost from '../../vfx/pixelfx/fx/ice/frost-nova.js';
import * as halo from '../../vfx/pixelfx/fx/holy/halo.js';
import * as miss from '../../vfx/pixelfx/fx/ui/exclamation.js';
import * as loot from '../../vfx/pixelfx/fx/pickups/loot-beam.js';
import * as lost from '../../vfx/pixelfx/fx/ui/heart-lost.js';
import * as gain from '../../vfx/pixelfx/fx/pickups/heart-pickup.js';
import * as iris from '../../vfx/pixelfx/fx/transitions/iris.js';
import * as sparks from '../../vfx/xetopia/impact-particles.js';
import {impactSpec,reducedMotion,type Cue,type FeelClock} from './feel.ts';

// Keep the illustrator's dark ink and eyes visible during a contact frame.
export function tintActor(ctx:CanvasRenderingContext2D,w:number,h:number,hex:string){
  const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)),im=ctx.getImageData(0,0,w,h),rgba=im.data;
  for(let i=0;i<rgba.length;i+=4){
    if(!rgba[i+3])continue;
    const brightest=Math.max(rgba[i],rgba[i+1],rgba[i+2]);
    const amount=.87*Math.max(0,Math.min(1,(brightest-38)/94));
    for(let c=0;c<3;c++)rgba[i+c]+=amount*(rgb[c]-rgba[i+c]);
  }
  ctx.putImageData(im,0,0);
}
export const PALETTES:Record<string,string[]>={
  gyaru:['#531f7d','#7e35a1','#9843b6','#b350c6','#fb6de9','#faaeea','#fdf7fd'],
  island:['#00291e','#034c3c','#075442','#13654e','#84ae02','#fccc69','#fdecb1'],
  ice:['#001a3f','#002c69','#013880','#023e8a','#54a3e7','#cbe6fc','#fcfdfd'],
  horror:['#0f0526','#2b104c','#2c114d','#331456','#69378c','#c673e4','#fbdffb'],
  boss:['#130825','#26133d','#351b4f','#3e205a','#683389','#9d52b3','#e2afeb'],
};
type EffectName=Exclude<Cue,'stop'|'tick'>|'lost'|'gain'|'zero';
type Module={meta:{duration:number}};
type Look={mod:Module; ms:number; w:number; h:number; cy:number; zoom:number; offset?:number};
const looks:Record<EffectName,Look>={
  enemy:{mod:spark,ms:300,w:24,h:20,cy:-20,zoom:1}, kill:{mod:crit,ms:300,w:32,h:26,cy:-26,zoom:1},
  bossF:{mod:spark,ms:300,w:24,h:20,cy:-20,zoom:1}, bossQ:{mod:crit,ms:300,w:38,h:30,cy:-26,zoom:1},
  player:{mod:hurt,ms:120,w:50,h:44,cy:-26,zoom:.85},
  iceEnter:{mod:flakes,ms:300,w:86,h:58,cy:-48,zoom:.48,offset:.14},
  iceSlide:{mod:frost,ms:215,w:64,h:34,cy:-7,zoom:.35,offset:.18},
  iceMark:{mod:frost,ms:350,w:86,h:18,cy:-2,zoom:.45,offset:.25},
  success:{mod:halo,ms:650,w:46,h:25,cy:-46,zoom:1.2},miss:{mod:miss,ms:450,w:42,h:40,cy:-49,zoom:.8,offset:.10},
  chest:{mod:loot,ms:550,w:48,h:105,cy:-70,zoom:.48,offset:.12},device:{mod:loot,ms:550,w:48,h:105,cy:-70,zoom:.48,offset:.12},
  lost:{mod:lost,ms:320,w:64,h:55,cy:3,zoom:.6},gain:{mod:gain,ms:420,w:48,h:42,cy:-18,zoom:.7},
  zero:{mod:iris,ms:550,w:80,h:64,cy:0,zoom:.55,offset:.58},
};
const emptyActor={mask:{w:0,h:0,data:[]},pixels:[],x:0,y:0,chest:[0,-26],head:[0,-45]};
const images=new Map<string,HTMLCanvasElement|null>();
const channels=(hex:string)=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
const luminance=(rgb:number[])=>rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722;
const tables=new Map<string,number[][]>();
function rampMap(stage:string){
  let table=tables.get(stage);
  if(!table){
    const colors=PALETTES[stage].map(channels);
    table=Array.from({length:256},(_,l)=>colors.reduce((a,b)=>Math.abs(l-luminance(a))<=Math.abs(l-luminance(b))?a:b));
    tables.set(stage,table);
  }
  return table;
}
function frameImage(stage:string,name:EffectName,index:number,reduced:boolean){
  const key=[stage,name,index,reduced].join('/');
  if(images.has(key))return images.get(key);
  try{
    const look=looks[name],impact=impactSpec(name as Cue),age=index/30;
    const count=impact?.particles??0;
    const w=Math.max(count?76:0,Math.ceil(look.w*look.zoom))+4,h=Math.max(count?54:0,Math.ceil(look.h*look.zoom))+4;
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
    const ctx=canvas.getContext('2d',{willReadFrequently:true})!;
    function layer(mod:Module,width:number,height:number,cy:number,zoom:number,t:number,opts:object={}){
      const frame=createFrame(width,height,-Math.floor(width/2),cy-Math.floor(height/2));
      const fx=createFx(mod,{palette:PALETTES[stage],seed:19,...opts});
      if(t>0)fx.update(t);
      clearFrame(frame);fx.draw(frame);
      const raw=document.createElement('canvas');raw.width=width;raw.height=height;
      const c=raw.getContext('2d')!,im=c.createImageData(width,height);
      composite(frame,im.data);
      if(mod===spark||mod===crit){
        for(let y=0;y<height;y++)for(let x=0;x<width;x++){
          const edge=Math.hypot((x+.5-width/2)/(width/2),(y+.5-height/2)/(height/2));
          im.data[(y*width+x)*4+3]*=Math.max(0,Math.min(1,(1-edge)*3));
        }
      }
      c.putImageData(im,0,0);
      const dw=Math.round(width*zoom),dh=Math.round(height*zoom);ctx.imageSmoothingEnabled=false;
      ctx.drawImage(raw,Math.round((w-dw)/2),Math.round((h-dh)/2),dw,dh);
    }
    if(!(reduced&&name==='iceEnter')&&(!count||(!reduced&&age<.064))){
      // Short cropped contact flare. The actor itself is always the game's original sprite.
      const sourceTime=(look.offset??0)+(reduced?.12:age)*(impact?1:1.6);
      layer(look.mod,look.w,look.h,look.cy,look.zoom,sourceTime,
        name==='player'?{actor:emptyActor}:name==='zero'?{focus:[0,0]}:{});
    }
    if(count||reduced&&name==='iceEnter')layer(sparks,76,54,0,reduced&&name==='iceEnter'?.5:1,age,{count:reduced?2:count,smoke:name==='kill'&&!reduced,shards:name==='bossQ',still:reduced});
    const src=ctx.getImageData(0,0,w,h).data,out=ctx.createImageData(w,h),dst=out.data;
    const table=rampMap(stage),ink=channels(PALETTES[stage][0]);
    for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
      const i=(y*w+x)*4,a=src[i+3];
      if(a>35){
        const color=table[Math.round(src[i]*.2126+src[i+1]*.7152+src[i+2]*.0722)];
        dst[i]=color[0];dst[i+1]=color[1];dst[i+2]=color[2];dst[i+3]=a;
      }else if([i-4,i+4,i-w*4,i+w*4].some(j=>src[j+3]>=100)){
        dst[i]=ink[0];dst[i+1]=ink[1];dst[i+2]=ink[2];dst[i+3]=232;
      }
    }
    ctx.putImageData(out,0,0);images.set(key,canvas);return canvas;
  }catch{images.set(key,null);return null;}
}
export function paintEffect(ctx:CanvasRenderingContext2D,stage:string,name:EffectName,age:number,x:number,y:number,dir=1,reduced=reducedMotion()){
  const look=looks[name];
  if(age<0||age>=look.ms||reduced&&['iceSlide','iceMark','player','zero'].includes(name))return;
  const image=frameImage(stage,name,reduced?0:Math.floor(age*.03),reduced);
  if(!image)return;
  ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(Math.round(x),Math.round(y));ctx.scale(dir<0?-1:1,1);
  ctx.drawImage(image,-Math.floor(image.width/2),-Math.floor(image.height/2));ctx.restore();
}
export function paintWorld(ctx:CanvasRenderingContext2D,clock:FeelClock,stage:string,reduced:boolean){
  for(const m of clock.marks){
    if(m.kind==='stop'||m.kind==='tick')continue;
    const impact=impactSpec(m.kind);
    const x=m.x+(impact&&m.kind!=='player'?m.dir*8:0);
    paintEffect(ctx,stage,m.kind,clock.now-m.at,x,m.y-(m.kind==='iceEnter'?5:0),m.dir,reduced);
  }
}
export function hudEffect(canvas:HTMLCanvasElement,target:Element,stage:string,gained:boolean,empty:boolean){
  const host=canvas.offsetParent?.getBoundingClientRect(),box=target.getBoundingClientRect();
  if(!host||!box.width)return;
  canvas.style.left=(box.x+box.width/2-host.x)+'px';canvas.style.top=(box.y+box.height/2-host.y)+'px';
  const seq=String(Number(canvas.dataset.sequence??0)+1);canvas.dataset.sequence=seq;
  const ctx=canvas.getContext('2d');if(!ctx)return;
  const start=performance.now();
  const frame=(ms:number)=>{
    if(canvas.dataset.sequence!==seq||!canvas.isConnected)return;
    const age=ms-start;ctx.clearRect(0,0,canvas.width,canvas.height);
    paintEffect(ctx,stage,gained?'gain':'lost',age,32,24);
    if(empty)paintEffect(ctx,stage,'zero',age-130,32,24);
    if(age<(empty?680:450))requestAnimationFrame(frame);
  };
  frame(start);
}
