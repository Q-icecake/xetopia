import {useLayoutEffect,useRef} from 'react';
import {ageFor,ease,tween,quant,power,fatigue,WideEvidence,type MomentProps} from './common';

// 240x150 physical pixels. All rasterization is integer rectangles or scanlines; no antialiasing.
export const PIXEL_PALETTE=['#211e26','#3c3037','#5c4140','#835748','#ae7d55','#d3ac73','#ebd7a1','#f5edcf',
  '#f0ca3c','#bca149','#68704b','#97596b','#1b4480','#286bb8','#45a1ee','#acd9f5'];
export const K=({moment,frame:raw}:MomentProps)=>{
  const ref=useRef<HTMLCanvasElement>(null),frame=quant(raw),age=ageFor(moment,frame),p=power(moment,frame),loss=fatigue(moment,frame);
  const aiX=Math.round((688+(frame-88)*1.7)/4),aiY=56;
  const event=moment===3?88:moment===4?76:999,reaction=ease(frame,event+8,event===999?1030:104);
  const count=moment===0?0:moment===1?Math.min(13,Math.max(0,Math.floor((frame-12)/7)+1)):13;
  useLayoutEffect(()=>{
    const ctx=ref.current?.getContext('2d');if(!ctx)return;
    ctx.imageSmoothingEnabled=false;
    const rect=(x:number,y:number,w:number,h:number,c:number)=>{ctx.fillStyle=PIXEL_PALETTE[c];ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
    const poly=(pts:number[][],c:number)=>{
      const lo=Math.ceil(Math.min(...pts.map(v=>v[1]))),hi=Math.floor(Math.max(...pts.map(v=>v[1])));
      for(let y=lo;y<=hi;y++){const hits:number[]=[];for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];if((a[1]<=y&&b[1]>y)||(b[1]<=y&&a[1]>y))hits.push(a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1]));}hits.sort((a,b)=>a-b);for(let i=0;i<hits.length;i+=2)rect(Math.ceil(hits[i]),y,Math.floor(hits[i+1])-Math.ceil(hits[i])+1,1,c);}
    };
    rect(0,0,240,150,0);rect(11,9,218,108,2);rect(15,13,210,73,1);
    for(let y=16;y<85;y+=9)for(let x=16+(y%2)*6;x<224;x+=16){rect(x,y,14,7,(x+y)%3?2:3);rect(x,y,14,1,4);}
    rect(39,21,161,61,4);rect(42,24,155,55,0);rect(43,25,153,53,1);
    rect(15,87,210,29,3);
    for(let y=89;y<115;y+=7){rect(15,y,210,1,2);for(let x=17+(y%3)*8;x<224;x+=29)rect(x,y,1,7,4);}
    for(let i=0;i<95;i++){const x=17+(i*31+Math.floor(frame/4))%207,y=89+(i*11)%25;rect(x,y,1,1,loss>.5?2:5);}
    // Dithered travelling ambient light, including during the final quiet body pose.
    for(let y=27;y<78;y++)for(let x=45;x<195;x++)if((x+y+frame/4)%19===0)rect(x,y,1,1,2);
    rect(57,99,29,3,5);rect(58,102,2,13,2);rect(83,102,2,13,2);
    for(let i=0;i<count;i++){const x=149+i%2*2,y=108-i*3;rect(x,y,27,3,i%2?5:6);rect(x,y+2,27,1,2);rect(x+2,y,1,2,4);}
    if(p>0)for(let y=13;y<116;y++)for(let x=15;x<225;x++){const d=Math.hypot((x-123)/1.2,y-54);if(d<p*122&&(x+y)%4<(p>.65?2:1))rect(x,y,1,1,p>.6?13:12);}
    for(let i=0;i<27;i+=4){rect(109+i,40,2,1,6);rect(109+i,67,2,1,6);rect(109,40+i,1,2,6);rect(136,40+i,1,2,6);}
    const filled=moment===4||moment===3&&frame>=88;
    if(filled||(moment===3&&frame>=66)){const bx=filled?111:111+Math.round(tween(frame,66,88,56,0));rect(bx,42,24,24,14);rect(bx,42,24,2,15);rect(bx,64,24,2,13);}
    const h=Math.round(14+age*8),xc=98+Math.round(reaction*(moment===3?-1:1)),yf=107;
    for(let y=0;y<h;y++)for(let x=-9;x<=9;x++){
      const dy=y/(h-1),slant=(dy-.5)*14,lean=Math.round(age*dy*2);if(Math.abs(x-slant-lean)<2.3||Math.abs(x+slant-lean)<2.3)rect(xc+x,yf-h+y,1,1,age>.6?9:8);
    }
    rect(xc-1,yf-h/2,1,1,0);rect(xc+2,yf-h/2,1,1,0);
    if(age>.6){rect(xc-5,yf-h+4,2,1,3);rect(xc+4,yf-3,2,1,3);}
    // Two-pose one-pixel respiration accent. Old X's feet stay planted.
    rect(xc-7,yf-h+Math.floor(frame/16)%2+3,1,2,6);
    if(moment===3){poly([[aiX,aiY-17],[aiX+16,aiY-5],[aiX+10,aiY+14],[aiX-10,aiY+14],[aiX-16,aiY-5]],14);
      poly([[aiX,aiY-17],[aiX,aiY+2],[aiX-16,aiY-5]],12);poly([[aiX,aiY-17],[aiX+16,aiY-5],[aiX,aiY+2]],15);
      for(let i=0;i<3;i++){const a=frame/37+i*Math.PI*2/3;rect(aiX+Math.cos(a)*20,aiY+Math.sin(a)*19,2,2,15);}}
    if(moment===4){const fall=tween(frame,8,76),scatter=ease(frame,76,100);if(frame<76)rect(109+fall*3,85+fall*fall*25,2,7,6);else for(let i=0;i<5;i++)rect(112+(i-2)*scatter*5,111-Math.sin(scatter*Math.PI)*5,2,2,loss>.7?5:6);}
    else if(moment>0)rect(105,99,4,1,6);
  },[moment,frame,age,p,loss,aiX,reaction,count]);
  return <><canvas ref={ref} width={240} height={150} data-wide-medium="K" data-art-frame={frame} data-impact={p.toFixed(4)} style={{position:'absolute',width:960,height:600,imageRendering:'pixelated'}}/>
    <div hidden aria-hidden="true"><span data-x-glyph data-age={age.toFixed(4)} data-actor-lean={reaction.toFixed(4)} data-reaction={reaction.toFixed(4)}/>
      <span data-style-blank data-filled={moment===4||moment===3&&frame>=88}/>
      {moment===3&&<span data-ai data-ai-x={aiX*4} data-ai-y={aiY*4}/>}
      {moment===4&&<span data-chalk-state={frame<76?'falling':'broken'}/>}
      {Array.from({length:count},(_,i)=><span key={i} data-book-visible="1"/>)}
    </div><WideEvidence/></>;
};
