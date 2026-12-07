import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {mkdir,access} from 'node:fs/promises';
import {resolve,basename} from 'node:path';
import {chromium} from 'playwright';

export const checkpointId = process.env.XETOPIA_FILM_CHECKPOINT ?? 'cp22-r1';
assert(['cp22-r1', 'cp22-r2','cp24-r1','cp24-r2'].includes(checkpointId));
export const evidence=resolve('docs/evidence', checkpointId);
export async function localBrowser(options={}) {
  const scratch=resolve(evidence,'browser-scratch');
  await mkdir(scratch,{recursive:true});
  process.env.TMP=scratch;process.env.TEMP=scratch;
  const server=spawn(process.execPath,['game/server.mjs'],{
    env:{...process.env,PORT:'0'},stdio:['ignore','pipe','ignore'],windowsHide:true});
  const [line]=await once(server.stdout,'data');
  const origin=line.toString().match(/http:\/\/127\.0\.0\.1:\d+/)[0];
  let browser;
  try { browser=await chromium.launch({channel:'msedge',ignoreDefaultArgs:['--mute-audio'],...options}); }
  catch(error){server.kill();throw error;}
  const prefix = '/checkpoints/' + checkpointId + '/';
  const url=origin+prefix;
  const checkpoint=await access('game/checkpoints/'+checkpointId+'/checkpoint.json').then(()=>true,()=>false);
  async function page() {
    const p=await browser.newPage({viewport:{width:960,height:600}});
    p.setDefaultTimeout(12000);
    // Exercise the candidate before sealing it. After sealing, use the ordinary game server.
    if(!checkpoint)await p.route(url+'**',async route=>{
      const path=new URL(route.request().url()).pathname.slice(prefix.length)||'index.html';
      assert(/^(index\.html|puzzles\.html|assets\/[\w.-]+)$/.test(path));
      if(path.endsWith('.mp4')){
        const id=basename(path).match(/^(V\d\d)-/)[1];
        const edition=checkpointId.startsWith('cp24-')?'s1':'v5cel';
        await route.continue({url:origin+'/media/film/'+edition+'/'+id+'.mp4'});
      }else await route.fulfill({path:resolve(evidence,'build',path)});
    });
    return p;
  }
  return {origin,url,browser,checkpoint,page,async close(){try{await browser.close();}finally{server.kill();}}};
}
