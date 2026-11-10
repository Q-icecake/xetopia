// Local relocation smoke check, not a claim about another physical computer.
import {mkdtemp,cp,mkdir,writeFile,rm,realpath} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {tmpdir} from 'node:os';
import {resolve,dirname,relative,isAbsolute} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createServer} from 'node:net';
import {chromium} from 'playwright';
const repo=resolve(dirname(fileURLToPath(import.meta.url)),'../..'),id=process.argv[2]??'cp15-r1';
if(!/^cp\d{2}-r\d+$/.test(id))throw Error('Invalid checkpoint id');
const output=resolve(repo,process.env.XETOPIA_EVIDENCE??'docs/evidence/'+id.split('-')[0]);
await mkdir(output,{recursive:true});
const tempRoot=await realpath(tmpdir()),temp=await mkdtemp(resolve(tempRoot,'xetopia-portable-'));
const moved=resolve(temp,'새 컴퓨터 경로','game');let child,browser;
try{
 await mkdir(resolve(moved,'checkpoints'),{recursive:true});await cp(resolve(repo,'game/server.mjs'),resolve(moved,'server.mjs'));
 await cp(resolve(repo,'game/checkpoints',id),resolve(moved,'checkpoints',id),{recursive:true,errorOnExist:true,force:false});
 const socket=createServer();await new Promise(r=>socket.listen(0,'127.0.0.1',r));const port=socket.address().port;await new Promise(r=>socket.close(r));
 child=spawn(process.execPath,[resolve(moved,'server.mjs')],{cwd:temp,env:{...process.env,PORT:String(port)},stdio:'ignore',windowsHide:true});
 const url=`http://127.0.0.1:${port}/checkpoints/${id}/`;
 for(let i=0;i<100;i++){try{if((await fetch(url)).ok)break;}catch{}await new Promise(r=>setTimeout(r,50));}
 browser=await chromium.launch({channel:'chrome',headless:true});const page=await browser.newPage({viewport:{width:960,height:600}}),errors=[];
 page.on('pageerror',e=>errors.push(String(e)));page.on('requestfailed',r=>errors.push(r.url()));
 await page.goto(url);await page.waitForFunction(()=>window.xetopiaInspect?.().world.steps>0);const before=await page.evaluate(()=>window.xetopiaInspect().world.player.x);
 await page.keyboard.down('d');await page.waitForTimeout(400);await page.keyboard.up('d');const after=await page.evaluate(()=>window.xetopiaInspect().world.player.x);
 if(after<=before||errors.length)throw Error('Relocated game failed: '+JSON.stringify(errors));
 await writeFile(resolve(output,'portable.json'),JSON.stringify({status:'passed',checkpoint:id,folder:'temporary path with Korean name and spaces, outside the checkout',port,before,after,errors,note:'Only server and frozen checkpoint copied; no node_modules or original absolute path. Same PC, not another device or OneDrive sync.'},null,2)+'\n');
 console.log('Portable '+id+': passed');
}finally{
 await browser?.close();if(child){child.kill();await new Promise(r=>{if(child.exitCode!==null)r();else child.once('exit',r);});}
 // Verify the resolved absolute target remains inside this test's temporary root.
 const actual=await realpath(temp),rel=relative(tempRoot,actual);
 if(rel.startsWith('..')||isAbsolute(rel)||!rel.startsWith('xetopia-portable-'))throw Error('Unsafe temporary cleanup path');
 await rm(actual,{recursive:true,force:true});
}
