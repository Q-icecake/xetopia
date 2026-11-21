import {mkdir,writeFile} from 'node:fs/promises';

// Observe native inputs, post-render pixels and the existing read-only snapshot.
// Samples are encoded together after the hit so PNG compression does not stretch the stop.
export async function observe(page,out,previous=false){
  const dir=out+'/frames';await mkdir(dir,{recursive:true});
  const groups=[],seen=new Set();
  await page.exposeFunction('saveFeelFrames',async(group,png)=>{
    if(seen.has(group.id))return;
    seen.add(group.id);
    if(png)await writeFile(dir+'/'+group.id+'.png',Buffer.from(png.split(',')[1],'base64'));
    groups.push(group);await writeFile(dir+'/events.json',JSON.stringify(groups,null,1));
  });
  await page.addInitScript(({previous})=>{
    if(window!==window.top)return;
    let previousState=null,lastSample=0,nextInput=null;
    const jobs=[],done=new Set(),pending=[];
    const clock=()=>performance.now();
    let worldLayer=null,shake={x:0,y:0},bossStamps=[];
    const draw=CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage=function(source,...args){
      const result=draw.call(this,source,...args);
      if(!this.canvas.isConnected||previous||(!jobs.length&&!pending.length))return result;
      if(source instanceof HTMLCanvasElement&&source.width===960&&source.height===600&&this.canvas.closest('#canvas-host')){
        worldLayer=source;const t=this.getTransform();shake={x:t.e/2,y:t.f/2};
      }
      if(this.canvas.closest('.boss-runtime')){
        const t=this.getTransform(),sx=1000/this.canvas.width,sy=560/this.canvas.height;
        if(source instanceof HTMLImageElement&&source.src.includes('boss-background')){bossStamps=[];shake={x:t.e*sx,y:t.f*sy};}
        if(source instanceof HTMLCanvasElement&&!this.imageSmoothingEnabled&&args.length===2){
          bossStamps.push({source,x:t.e*sx,y:t.f*sy,sx:t.a*sx,sy:t.d*sy,dx:args[0],dy:args[1]});
        }
      }
      return result;
    };
    window.addEventListener('keydown',e=>{
      if(!e.repeat&&['KeyF','KeyE','KeyD','KeyA'].includes(e.code))nextInput={code:e.code,wall:clock()};
    },true);
    const newJob=(kind,stage,x,y,at,target,dir)=>{
      const id=stage+'-'+kind;
      if(done.has(id))return;done.add(id);
      const boss=stage==='boss',canvas=document.querySelector(boss?'.boss-runtime canvas':'#canvas-host canvas');
      if(!canvas)return;
      const job={id,kind,stage,x,y,at,target,dir,input:nextInput?.code,inputWall:nextInput?.wall,canvas,
        cols:6,w:128,h:80,boss,rows:[],pixels:[],start:clock()};
      jobs.push(job);
    };
    for(const kind of ['hit:enemy','hit:enemy-kill','hit:player','hit:boss','hit:boss-big','ice:enter','bell:success','bell:miss']){
      window.addEventListener(kind,e=>{
        const m=e.detail;pending.push([m.kind,m.stageId,m.x,m.y,m.at,m.target,m.dir]);
      });
    }
    function snap(job,s,wall){
      const w=job.boss?s.boss:s.world;if(!w)return;
      const scaleX=job.canvas.width/(job.boss?1000:960),scaleY=job.canvas.height/(job.boss?560:600);
      const c=document.createElement('canvas');c.width=job.w;c.height=job.h;
      const x=Math.max(0,Math.min((job.boss?1000:960)-job.w,job.x-job.w/2));
      const y=Math.max(0,Math.min((job.boss?560:600)-job.h,job.y-job.h/2)),g=c.getContext('2d');
      g.drawImage(job.canvas,x*scaleX,y*scaleY,job.w*scaleX,job.h*scaleY,0,0,job.w,job.h);job.pixels.push(c);
      const feel=w.feel,p=w.player??w.p;
      let cover=null;
      if(!previous){
        const sx=Math.floor(x),sy=Math.floor(y),mask=document.createElement('canvas');mask.width=job.w;mask.height=job.h;
        const mg=mask.getContext('2d',{willReadFrequently:true});
        if(job.boss){for(const stamp of bossStamps){mg.save();mg.translate(stamp.x-sx,stamp.y-sy);mg.scale(stamp.sx,stamp.sy);mg.drawImage(stamp.source,stamp.dx,stamp.dy);mg.restore();}}
        else if(worldLayer)mg.drawImage(worldLayer,sx,sy,job.w,job.h,0,0,job.w,job.h);
        const a=mg.getImageData(0,0,job.w,job.h).data,player=w.player??w.p,enemy=job.boss?w.b:w.enemies?.find(e=>e.id===job.target);
        let painted=0,playerPixels=0,enemyPixels=0,platformPixels=0,hudPixels=0,textPixels=0;
        const canvasBox=job.canvas.getBoundingClientRect(),scale=canvasBox.width/(job.boss?1000:960);
        const areas=job.boss?[{left:0,top:0,right:1000,bottom:95}]:[...document.querySelectorAll('.world-hud,.world-objective')].map(el=>{
          const b=el.getBoundingClientRect();return {left:(b.left-canvasBox.left)/scale,right:(b.right-canvasBox.left)/scale,top:(b.top-canvasBox.top)/scale,bottom:(b.bottom-canvasBox.top)/scale};});
        const textBoxes=[];
        if(!job.boss)for(const parent of document.querySelectorAll('.world-hud,.world-objective')){
          const walker=document.createTreeWalker(parent,NodeFilter.SHOW_TEXT);
          while(walker.nextNode()){
            const n=walker.currentNode;if(!n.textContent.trim())continue;
            const range=document.createRange();range.selectNodeContents(n);
            for(const b of range.getClientRects())textBoxes.push({left:(b.left-canvasBox.left)/scale,right:(b.right-canvasBox.left)/scale,top:(b.top-canvasBox.top)/scale,bottom:(b.bottom-canvasBox.top)/scale});
          }
        }
        const surfaces=job.boss?[{x:0,y:470,w:1000,h:4}]:w.platforms.filter(p=>p.x<sx+job.w&&p.x+p.w>sx&&p.y<sy+job.h&&p.y+p.h>sy);
        const inside=(px,py,r)=>r&&px>=r.x&&px<r.x+r.w&&py>=r.y&&py<r.y+r.h;
        for(let k=3;k<a.length;k+=4){if(a[k]<128)continue;const n=(k-3)/4,px=sx+n%job.w,py=sy+Math.floor(n/job.w);painted++;
          if(inside(px,py,player))playerPixels++;if(inside(px,py,enemy))enemyPixels++;
          if(surfaces.some(p=>inside(px,py,{...p,h:4})))platformPixels++;
          if(areas.some(b=>px<b.right&&px>=b.left&&py<b.bottom&&py>=b.top))hudPixels++;
          if(textBoxes.some(b=>px<b.right&&px>=b.left&&py<b.bottom&&py>=b.top))textPixels++;
        }
        cover={painted,playerFraction:playerPixels/(player.w*player.h),enemyFraction:enemy?enemyPixels/(enemy.w*enemy.h):0,
          platformFraction:platformPixels/(job.w*4),hudPixels,textPixels,shake:{...shake}};
      }
      job.rows.push({wall,elapsed:wall-job.start,cover,visual:feel?.now,stop:feel?.remaining,simulation:job.boss?w.time*1000:w.elapsedMs,
        x:p.x,y:p.y,hp:p.hp,invincibleMs:job.boss?p.inv*1000:w.invincibleMs,box:[x,y,job.w,job.h],
        bell:w.bell?.phase,enemy:w.enemies?.find(e=>e.id===job.target)?.x});
    }
    function finish(j){
      const strip=document.createElement('canvas');strip.width=j.w*j.cols;strip.height=Math.ceil(j.pixels.length/j.cols)*(j.h+16);
      const g=strip.getContext('2d');g.fillStyle='#201c2a';g.fillRect(0,0,strip.width,strip.height);g.font='11px monospace';
      j.pixels.forEach((c,i)=>{const x=i%j.cols*j.w,y=Math.floor(i/j.cols)*(j.h+16);g.drawImage(c,x,y);g.fillStyle='#eee6f2';g.fillText(Math.round(j.rows[i].elapsed)+' ms',x+3,y+j.h+12);});
      const {canvas,pixels,...log}=j;
      void window.saveFeelFrames(log,strip.toDataURL());
    }
    function sample(wall){
      requestAnimationFrame(sample);
      if(!window.xetopiaInspect)return;
      if(!previous&&!pending.length&&!jobs.length)return;
      if(previous&&!jobs.length&&wall-lastSample<20)return;
      lastSample=wall;
      const s=window.xetopiaInspect(),w=s.world,b=s.boss;
      if(previous&&previousState){
        const a=previousState.world;
        if(!b&&w.stageId===a.stageId){
          for(const e of w.enemies??[]){const old=a.enemies?.find(v=>v.id===e.id);if(old&&old.hp>e.hp)newJob(e.hp?'enemy':'kill',w.stageId,e.x+e.w/2,e.y+e.h/2,w.elapsedMs,e.id,w.player.facing);}
          if(w.player.hp<a.player.hp)newJob('player',w.stageId,w.player.x+14,w.player.y+20,w.elapsedMs,'player',1);
          if(w.slippery&&!a.slippery)newJob('iceEnter',w.stageId,w.player.x+14,w.player.y+40,w.elapsedMs,'',1);
          if(w.bridge&&!a.bridge&&w.stageId==='horror')newJob('success','horror',650,393,w.elapsedMs,'',1);
        }
        if(b&&previousState.boss){
          const old=previousState.boss;
          if(b.b.hp<old.b.hp)newJob(old.b.hp-b.b.hp===2?'bossQ':'bossF','boss',b.b.x+43,b.b.y+46,b.time*1000,'boss',1);
          if(b.p.hp<old.p.hp)newJob('player','boss',b.p.x+15,b.p.y+24,b.time*1000,'player',1);
        }
      }
      if(previous)previousState=s;
      while(pending.length)newJob(...pending.shift());
      for(let i=jobs.length-1;i>=0;i--){
        const j=jobs[i];snap(j,s,clock());
        if((wall-j.start>=(j.kind==='player'?1150:360)||j.rows.length>=80)&&j.rows.length){
          jobs.splice(i,1);finish(j);
        }
      }
    }
    requestAnimationFrame(sample);
  },{previous});
}
