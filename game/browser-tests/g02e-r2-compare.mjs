import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';

const out='docs/evidence/cp21-r3';
const json=async name=>JSON.parse(await readFile(out+'/'+name));
const png=async name=>'data:image/png;base64,'+(await readFile(out+'/browser/'+name+'.png')).toString('base64');
const sha=file=>createHash('sha256').update(file).digest('hex');
const browser=await chromium.launch({channel:'msedge'});
try{
  const page=await browser.newPage();
  const maps={};
  for(const stage of ['gyaru','island','ice']){
    const versions=['cp21-r1','cp21-r3'];
    const [old,now]=await Promise.all(versions.map(cp=>json('browser/'+stage+'-'+cp+'.json')));
    assert.equal(old.question,now.question);assert.equal(old.selection,now.selection);assert.equal(old.hp,now.hp);
    const pairs=[];
    for(const state of ['open','selected']){
      const paths=versions.map(cp=>'browser/'+stage+'-'+cp+'-'+state+'.png');
      const images=await Promise.all(paths.map(path=>readFile(out+'/'+path)));
      const comparison=await page.evaluate(async sources=>{
        const frames=[];
        for(const src of sources){
          const img=new Image();img.src=src;await img.decode();
          const canvas=document.createElement('canvas');
          canvas.width=img.width;canvas.height=img.height;
          const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0);
          frames.push(ctx.getImageData(0,0,img.width,img.height));
        }
        const [a,b]=frames;
        if(a.width!==b.width||a.height!==b.height)throw Error('different viewport');
        const aa=new Uint32Array(a.data.buffer),bb=new Uint32Array(b.data.buffer);
        let pixelsDifferent=0;
        for(let i=0;i<aa.length;i++)if(aa[i]!==bb[i])pixelsDifferent++;
        return {width:a.width,height:a.height,comparedPixels:aa.length,pixelsDifferent};
      },images.map(bytes=>'data:image/png;base64,'+bytes.toString('base64')));
      pairs.push({state,paths,sha256:images.map(sha),...comparison});
    }
    maps[stage]={urls:[old.url,now.url],question:old.question,selection:old.selection,hp:old.hp,pairs};
  }
  const other={method:'전체 뷰포트의 모든 RGBA 화소 일치. 마스크·허용 오차 없음. 같은 브라우저, 고정 시계, 실제 이동 키 입력.',browser:browser.version(),maps};
  const pairs=Object.values(maps).flatMap(m=>m.pairs);
  other.totalPixels=pairs.reduce((s,p)=>s+p.comparedPixels,0);
  other.differentPixels=pairs.reduce((s,p)=>s+p.pixelsDifferent,0);
  await writeFile(out+'/other-maps-unchanged.json',JSON.stringify(other,null,2)+'\n');
  assert.equal(other.differentPixels,0);

  const checkpoints=['cp21-r1','cp21-r2','cp21-r3'];
  const captures={world:await png('horror-world')};
  const runs=await Promise.all(checkpoints.map(cp=>json('browser/horror-'+cp+'.json')));
  for(const [i,run] of runs.entries()){
    const cp=checkpoints[i];
    assert.equal(run.question,runs[0].question);
    assert.equal(run.selection,runs[0].selection);
    assert.equal(run.hp,runs[0].hp);
    assert.deepEqual(run.quizRect,runs[0].quizRect);
    assert.equal(run.wrongMessage,runs[0].wrongMessage);
    assert.deepEqual(run.samples.map(s=>s.state),['open','selected','wrong']);
    for(const sample of run.samples){
      captures[cp+'-'+sample.state]=await png(sample.filename.replace(/\.png$/,''));
    }
  }
  const sheet=await page.evaluate(async sources=>{
    const images={};
    for(const [name,src] of Object.entries(sources)){
      const img=new Image();img.src=src;await img.decode();images[name]=img;
    }
    const canvas=document.createElement('canvas');
    const pad=40,gap=22,w=800,h=500,header=440,step=607;
    canvas.width=2*pad+3*w+2*gap;canvas.height=header+3*step+18;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#1b1820';ctx.fillRect(0,0,canvas.width,canvas.height);
    function text(value,x,y,size,color,bold=false){
      ctx.font=(bold?'700 ':'400 ')+size+'px "Malgun Gothic", sans-serif';
      ctx.fillStyle=color;ctx.fillText(value,x,y);
    }
    ctx.drawImage(images.world,pad,28,608,380);
    text('공포 월드 · 첫 번째 상자 앞',680,76,26,'#d8bc86',true);
    text('성당 시계의 수수께끼',680,159,64,'#fbf4e9',true);
    text('세 판에서 같은 시계 문제를 열고 ‘3시’를 고른 뒤 오답을 제출했다.',683,233,32,'#ece2d4');
    text('왼쪽부터 기존 배경, 회보라 돌벽, 보라 휘장이 남은 성당이다.',683,285,32,'#ece2d4');
    text('cp21-r3 적용판은 후보 (나)   ·   세 고정본에서 직접 캡처   ·   1280 × 800',683,365,27,'#c5b5c9');
    const columns=['cp21-r1 · 기존 배경','cp21-r2 (가) · 돌벽과 촛불','cp21-r3 (나) · 보라 성당'];
    const variants=['cp21-r1','cp21-r2','cp21-r3'],states=['open','selected','wrong'];
    const labels=['연 직후','보기 선택','오답 제출'];
    const notes=[
      ['분홍 휘장과 장미, 밝은 연보라 카드','쇠사슬과 돌벽, 촛불 아래 양피지 카드','휘장과 장미의 채도를 낮추고 아래에 초록빛'],
      ['고른 ‘3시’와 확인 버튼이 주황색','‘3시’는 바랜 장밋빛, 확인 버튼은 촛불 금빛','같은 선택 색과 버튼 색, 배경은 원화 가공판'],
      ['틀린 보기에 × 표시, 밝은 연보라 말풍선','양피지 말풍선에 하트 하나를 잃었다는 안내','같은 말풍선과 오답 표시, 하단은 초록빛']
    ];
    for(let row=0;row<3;row++){
      const y=header+row*step;
      for(let col=0;col<3;col++){
        const x=pad+col*(w+gap);
        text(columns[col]+'   /   '+labels[row],x,y+34,27,col===2?'#ead091':'#e4d8e6',true);
        ctx.drawImage(images[variants[col]+'-'+states[row]],x,y+51,w,h);
        text(notes[row][col],x+2,y+588,24,'#e2d7db');
      }
    }
    return canvas.toDataURL('image/png').split(',')[1];
  },captures);
  await writeFile(out+'/horror-quiz-compare.png',Buffer.from(sheet,'base64'));
  console.log('다른 맵',other.differentPixels,'/',other.totalPixels,'화소 차이 · 월드 1장과 퀴즈 9장');
}finally{await browser.close();}
