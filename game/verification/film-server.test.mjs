import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {open} from 'node:fs/promises';

test('local MP4 supports GET / HEAD, byte ranges and unsatisfiable requests', async t => {
  const server = spawn(process.execPath,['game/server.mjs'],{
    env:{...process.env,PORT:'0'},stdio:['ignore','pipe','inherit'],windowsHide:true
  });
  t.after(() => server.kill());
  const [line] = await once(server.stdout,'data');
  const base = line.toString().match(/http:\/\/127\.0\.0\.1:\d+/)[0];
  const url = base+'/media/film/V00.mp4';
  const file = await open('game/media/film/V00.mp4');
  t.after(() => file.close());
  const {size} = await file.stat();
  const head = await fetch(url,{method:'HEAD'});
  assert.equal(head.status,200);
  for (const [key,value] of Object.entries({'content-type':'video/mp4','content-length':String(size),
    'accept-ranges':'bytes','cache-control':'no-store','x-content-type-options':'nosniff'})) {
    assert.equal(head.headers.get(key),value);
  }
  for (const [range,start,end] of [['bytes=0-7',0,7],['bytes=-9',size-9,size-1],
    [`bytes=${size-10}-`,size-10,size-1],[`bytes=${size-3}-${size+12}`,size-3,size-1]]) {
    const response = await fetch(url,{headers:{range}});
    const expected = Buffer.alloc(end-start+1);
    await file.read(expected,0,expected.length,start);
    assert.equal(response.status,206);
    assert.equal(response.headers.get('content-range'),`bytes ${start}-${end}/${size}`);
    assert.deepEqual(Buffer.from(await response.arrayBuffer()),expected);
  }
  const partialHead = await fetch(url,{method:'HEAD',headers:{range:'bytes=0-3'}});
  assert.equal(partialHead.status,206);
  assert.equal((await partialHead.arrayBuffer()).byteLength,0);
  for (const range of ['n/a','bytes=8-2','bytes=-0','bytes=-',`bytes=${size}-`]) {
    const invalid = await fetch(url,{headers:{range}});
    assert.equal(invalid.status,416);
    assert.equal(invalid.headers.get('content-range'),'bytes */'+size);
  }
  assert.equal((await fetch(base+'/dev/',{method:'HEAD',headers:{range:'bytes=0-3'}})).status,200);
});
