import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';

const out = 'docs/evidence/cp21-r2';
const world = process.argv[2] ?? 'docs/evidence/cp21-r1/browser/cp21-r1/horror-world.png';
const inputs = {world};
for (const [key,suffix] of [['original',''],['a','-a'],['b','-b']]) {
  inputs[key]='game/minigames/assets/quiz/horror-backdrop'+suffix+'.webp';
}
const browser=await chromium.launch({channel:'msedge'});
try {
  const page=await browser.newPage();
  const metrics={};
  for (const [key,path] of Object.entries(inputs)) {
    const src='data:image/'+(key==='world'?'png':'webp')+';base64,'+(await readFile(path)).toString('base64');
    metrics[key]=await page.evaluate(async src=>{
      const img=new Image();
      img.src=src;
      await img.decode();
      const canvas=document.createElement('canvas');
      const w=canvas.width=img.naturalWidth,h=canvas.height=img.naturalHeight;
      const ctx=canvas.getContext('2d');
      ctx.drawImage(img,0,0);
      const data=ctx.getImageData(0,0,w,h).data;
      const sums=[0,0,0];
      const linear=Array.from({length:256},(_,i)=>i/255<=.04045?i/255/12.92:((i/255+.055)/1.055)**2.4);
      let luminance=0,blue=0,pink=0;
      for(let i=0;i<data.length;i+=4){
        const r=data[i],g=data[i+1],b=data[i+2];
        sums[0]+=r; sums[1]+=g; sums[2]+=b;
        luminance+=.2126*linear[r]+.7152*linear[g]+.0722*linear[b];
        const max=Math.max(r,g,b), delta=max-Math.min(r,g,b);
        if(!delta)continue;
        const hue=(360+60*(max===r?(g-b)/delta:max===g?2+(b-r)/delta:4+(r-g)/delta))%360;
        if(hue>=170&&hue<=220&&delta/max>=.25)blue++;
        if(hue>=300&&hue<=345&&delta/max>=.45)pink++;
      }
      return {width:w,height:h,meanRGB:sums.map(sum=>sum/(w*h)),meanLuminance:luminance/(w*h),
        blueCyanPercent:blue*100/(w*h),pinkMagentaPercent:pink*100/(w*h)};
    },src);
  }
  for(const key of ['original','a','b'])metrics[key].worldGap=Math.abs(metrics[key].meanLuminance-metrics.world.meanLuminance);
  const css=await readFile('game/minigames/quiz-theme.css','utf8');
  const block=css.match(/dialog\.story-quiz\[data-stage=horror\]\s*\{([^}]+)\}/)[1];
  const vars=Object.fromEntries([...block.matchAll(/--quiz-([\w-]+):#([\da-f]+)/g)].map(m=>[m[1],m[2]]));
  const rgb=hex=>hex.slice(0,6).match(/../g).map(pair=>parseInt(pair,16));
  function light(channels){
    const [r,g,b]=channels.map(n=>n/255<=.04045?n/255/12.92:((n/255+.055)/1.055)**2.4);
    return .2126*r+.7152*g+.0722*b;
  }
  function ratio(fg,bg){
    const l=[light(fg),light(bg)].sort((a,b)=>b-a);
    return (l[0]+.05)/(l[1]+.05);
  }
  const pairs={card:['dark','light'],bubble:['accent-ink','bubble'],selected:['accent-ink','accent'],submit:['accent-ink','primary']};
  const contrast=Object.fromEntries(Object.entries(pairs).map(([key,[fg,bg]])=>[key,ratio(rgb(vars[fg]),rgb(vars[bg]))]));
  // Conservative bound for any pixel behind the translucent question panel.
  const alpha=parseInt(vars.panel.slice(6),16)/255;
  contrast.questionMinimum=ratio([255,255,255],rgb(vars.panel).map(c=>c*alpha+255*(1-alpha)));
  const cardLuminance=light(rgb(vars.light));
  const shared=await readFile('game/minigames/choice.css','utf8');
  const opacity=Number(shared.match(/label\.choice-wrong span\{[^}]*opacity:([\d.]+)/)[1]);
  const selected=rgb(vars.accent),ink=rgb(vars['accent-ink']);
  const submittedWrong={opacity,contrast:ratio(ink.map((c,i)=>c*opacity+selected[i]*(1-opacity)),selected)};
  const result={world,method:'All decoded pixels; IEC sRGB to linear WCAG relative luminance, HSV percentages',metrics,vars,contrast,cardLuminance,submittedWrong};
  console.log(JSON.stringify(result,null,2));
  if(process.argv[2]){
    await writeFile(out+'/color.json',JSON.stringify(result,null,2)+'\n');
    const chosen=block.match(/horror-backdrop-([ab])\.webp/)[1];
    for(const key of ['a','b']){
      assert.equal(metrics[key].width,1280);assert.equal(metrics[key].height,801);
      assert(metrics[key].blueCyanPercent<=.5);
      assert(metrics[key].pinkMagentaPercent<metrics.original.pinkMagentaPercent);
    }
    assert(metrics[chosen].worldGap<metrics.original.worldGap);
    assert(cardLuminance<=.55 && Object.values(contrast).every(v=>v>=4.5) && submittedWrong.contrast>=4.5);
  }
}finally{await browser.close();}
