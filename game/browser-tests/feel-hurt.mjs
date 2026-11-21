import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
const url=process.env.XETOPIA_URL,out=process.env.XETOPIA_EVIDENCE;
assert(url?.endsWith('/checkpoints/cp19-r1/')&&new URL(url).hostname==='127.0.0.1'&&out?.startsWith('docs/evidence/cp19-r1/'));
await mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'msedge'}),runs=[];
try{
  for(const reduced of [false,true]){
    const page=await browser.newPage({viewport:{width:960,height:600},reducedMotion:reduced?'reduce':'no-preference'});
    const errors=[],external=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    await page.route('**/*',r=>{const a=new URL(r.request().url());if(/^https?:$/.test(a.protocol)&&a.origin!==new URL(url).origin){external.push(a.href);return r.abort();}return r.continue();});
    await page.addInitScript(()=>{
      let active=null,body=null,camera=null;const colorClass=new WeakMap();
      window.damagePaint=[];
      window.addEventListener('hit:player',e=>{if(e.detail.stageId==='ice'){active={hp:e.detail.hp,start:performance.now(),rows:[]};window.damagePaint.push(active);}});
      const draw=CanvasRenderingContext2D.prototype.drawImage;
      CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
        const result=draw.call(this,image,...args);if(!active||!this.canvas.closest?.('#canvas-host'))return result;
        if(image instanceof HTMLCanvasElement&&image.width===960&&image.height===600){
          const m=this.getTransform();camera={x:m.e/2,y:m.f/2};
        }
        if(args.length===8&&args[0]===90&&args[1]===89&&args[2]===189&&args[3]===195){
          body={flash:false,alpha:this.globalAlpha};
        }else if(image instanceof HTMLCanvasElement&&image.width===189&&image.height===195){
          if(!colorClass.has(image)){
            const c=image.getContext('2d').getImageData(0,0,189,195).data,colors=new Set();
            for(let i=0;i<c.length;i+=4)if(c[i+3]>245)colors.add(c[i]*65536+c[i+1]*256+c[i+2]);
            colorClass.set(image,colors.size>3?'body':'outline');
          }
          if(colorClass.get(image)==='body')body={flash:true,alpha:this.globalAlpha};
        }
        return result;
      };
      function sample(){requestAnimationFrame(sample);if(!active||!body)return;
        const w=window.xetopiaInspect().world;
        active.rows.push({ms:performance.now()-active.start,inv:w.invincibleMs,sim:w.elapsedMs,x:w.player.x,y:w.player.y,...body,camera});
        if(w.invincibleMs<=0&&active.rows.length>2||active.rows.at(-1).ms>1500)active=null;
      }requestAnimationFrame(sample);
    });
    await page.goto(url+'?inspectStage=ice');
    const wait=(f,a)=>page.waitForFunction(f,a,{timeout:18000});
    await wait(()=>window.xetopiaInspect?.().world.steps>0);
    const move=async x=>{const right=await page.evaluate(n=>window.xetopiaInspect().world.player.x<n,x),key=right?'d':'a';await page.keyboard.down(key);
      try{await wait(({right,x})=>right?window.xetopiaInspect().world.player.x>=x:window.xetopiaInspect().world.player.x<=x,{right,x});}finally{await page.keyboard.up(key);}};
    await move(850);for(const y of [506,464,422]){await page.keyboard.press('Space');await wait(y=>{const p=window.xetopiaInspect().world.player;return p.grounded&&p.y+40===y;},y);}
    await page.keyboard.press('Space');await move(818);await wait(()=>window.xetopiaInspect().world.floor===2);
    await move(500);await wait(()=>window.damagePaint.some(g=>g.hp===1));
    await page.screenshot({path:out+'/'+(reduced?'reduce':'normal')+'-one-heart.png'});
    await page.keyboard.down('d');await page.waitForTimeout(650);await page.keyboard.up('d');await page.waitForTimeout(650);
    const groups=await page.evaluate(()=>window.damagePaint);
    const low=groups.find(g=>g.hp===1);assert(low?.rows.length>30);
    const rows=groups.flatMap(g=>g.rows),peak=Math.max(...low.rows.map(r=>Math.hypot(r.camera?.x??0,r.camera?.y??0)));
    runs.push({reduced,peak,groups,errors,external});
    assert(reduced?peak===0:peak>2);
    if(reduced)assert(rows.every(r=>r.alpha===1&&!r.flash));
    else assert(rows.some(r=>r.flash)&&rows.some(r=>r.alpha<.5));
    assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
    await page.close();
  }
}catch(e){runs.push({failure:String(e.stack??e)});process.exitCode=1;}
finally{await writeFile(out+'/report.json',JSON.stringify(runs,null,1));await browser.close();console.log(JSON.stringify(runs.map(r=>({reduced:r.reduced,peak:r.peak,failure:r.failure}))));}
