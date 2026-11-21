// Measure how the approved master itself meets the shipped canvas through the
// same Edge display pipeline. Only this test substitutes the response body.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const url=process.env.XETOPIA_URL, out=process.env.XETOPIA_EVIDENCE;
if (!url || !out) throw Error('Set checkpoint URL and evidence path');
const b=await chromium.launch({channel:'msedge'});
const master=await readFile('video/out/film-v5/V00/DC/r3/V00-DC.mp4');
try {
  for(const [width,height] of [[960,600],[1280,800]]) {
    const p=await b.newPage({viewport:{width,height}});
    await p.route('**/*.mp4',route=>{
      const range=route.request().headers().range;
      if(!range) return route.fulfill({contentType:'video/mp4',headers:{'Accept-Ranges':'bytes'},body:master});
      const match=/^bytes=(\d+)-(\d*)$/.exec(range);
      assert.ok(match);
      const start=Number(match[1]),end=match[2]?Math.min(master.length-1,Number(match[2])):master.length-1;
      return route.fulfill({status:206,contentType:'video/mp4',
        headers:{'Accept-Ranges':'bytes','Content-Range':`bytes ${start}-${end}/${master.length}`},
        body:master.subarray(start,end+1)});
    });
    await p.goto(url);
    await p.waitForFunction(()=>document.querySelector('video').currentTime>.1);
    await p.locator('video').evaluate(async v=>{
      v.pause();
      const finalFrame=new Promise((resolve,reject)=>{
        const timer=setTimeout(()=>reject(Error('Final master frame not presented')),5000);
        const check=(_,frame)=>{
          if(frame.mediaTime>=73.96){clearTimeout(timer);resolve();}
          else v.requestVideoFrameCallback(check);
        };
        v.requestVideoFrameCallback(check);
      });
      const seeked=new Promise(r=>v.addEventListener('seeked',r,{once:true}));
      v.currentTime=v.duration-.015;
      await seeked; await finalFrame; await new Promise(requestAnimationFrame);
    });
    const clip=await p.locator('video').boundingBox();
    assert.equal(clip.width,width);
    await p.screenshot({path:out+'/master-display-'+width+'.png',clip});
    await p.close();
  }
} finally {await b.close();}
