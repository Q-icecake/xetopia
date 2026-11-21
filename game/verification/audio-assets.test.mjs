import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {EVENTS,GAME_EVENTS} from '../audio/events.mjs';
import {EVENTS as staged} from '../../game-audio-staging/audio/events.mjs';
const root = new URL('../../',import.meta.url);
const json = async path => JSON.parse(await readFile(new URL(path,root)));
const hash = data => createHash('sha256').update(data).digest('hex');

test('all 46 selected events and 80 encoded files match the shipped catalog',async()=>{
  const {slot_choices:selections}=await json('docs/handoff/audio-20261112/XETOPIA_AUDIO_SELECTIONS.json');
  assert.equal(Object.keys(staged).length,46);
  for(const [id,s] of Object.entries(selections)){
    if(id.startsWith('V')){assert.equal(EVENTS[id],undefined);continue;}
    assert.deepEqual(EVENTS[id],staged[id]);assert.equal(EVENTS[id].soundId,s.first);
  }
  const {files}=await json('game-audio-staging/evidence/merge-copy-list.json');
  assert.equal(files.length,83);
  for(const row of files){
    assert.equal(hash(await readFile(new URL(row.source,root))),row.sha256);
    if(!row.destination.endsWith('.mjs'))assert.equal(hash(await readFile(new URL(row.destination,root))),row.sha256);
  }
  assert.equal(GAME_EVENTS['hit:player'],null);
  assert.equal(EVENTS['bell:tick'].soundId,'S61');assert.equal(EVENTS['bell:tick'].mode,'oneshot');
});
test('the game serves both sound formats, runtime and real checkpoint on loopback',async()=>{
  const serverURL=new URL('../server.mjs',import.meta.url);
  const {fileURLToPath}=await import('node:url');
  const start=port=>spawn(process.execPath,[fileURLToPath(serverURL)],{env:{...process.env,PORT:String(port)},windowsHide:true,stdio:['ignore','pipe','pipe']});
  const child=start(0);
  try{
    const [line]=await once(child.stdout,'data');
    const origin=line.toString().match(/http:\/\/127\.0\.0\.1:\d+/)[0];
    const occupied=start(new URL(origin).port);
    const [code]=await once(occupied,'exit');assert.equal(code,1);
    for(const [path,expected] of [['/audio/runtime.mjs','text/javascript'],['/audio/ogg/S03.ogg','audio/ogg'],['/audio/mp3/S03.mp3','audio/mpeg']]){
      const head=await fetch(origin+path,{method:'HEAD'});assert.equal(head.status,200);assert(head.headers.get('content-type').startsWith(expected));
      assert.equal((await head.arrayBuffer()).byteLength,0);
      const body=await fetch(origin+path);assert((await body.arrayBuffer()).byteLength>0);
    }
    const page=await fetch(origin+'/checkpoints/cp20-r1/');assert.equal(page.status,200);assert.match(await page.text(),/XETOPIA/i);
  }finally{child.kill();await once(child,'exit');}
});
