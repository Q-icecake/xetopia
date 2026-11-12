import type {ReactNode} from 'react';
import {useLayoutEffect} from 'react';
import {continueRender, delayRender, useCurrentFrame, interpolateColors} from 'remotion';
import {Svg, ageFor, ease, tween, type MomentProps} from '../../styles/shared';
export {Svg, ageFor, ease, tween};
export type {MomentProps};
declare const process: {env: Record<string, string | undefined>};
export type Medium = 'F' | 'G' | 'H' | 'I' | 'J' | 'L' | 'M';
export const BLUE = '#409ff1', BLUE_DARK = '#1957af', BLUE_LIGHT = '#b7deff';
export const power = (m: number, f: number) => m === 3 ? ease(f, 88, 112) : m === 4 ? .26 : 0;
export const fatigue = (m: number, f: number) => m === 4 ? ease(f, 76, 104) : 0;
export const quant = (f: number) => Math.floor(f / 4) * 4;
export const quietFrame = (m: number, f: number) => m === 2 || m === 4 ? Math.min(f, 104) : f;
export const INK = {F:'#79705c',G:'#24211c',H:'#62462d',I:'#f2db6a',J:'#5f5a53',L:'#24201c',M:'#36312b'};
export const PAPER = {F:'#f5edda',G:'#e9dbb6',H:'#dec39b',I:'#09090d',J:'#eee9de',L:'#3b3224',M:'#f1eadb'};

export const Texture = ({id, frame, ink, opacity=.12}: {id:string;frame:number;ink:string;opacity?:number}) => <g pointerEvents="none">
  <defs><pattern id={`${id}-fibres`} width={31} height={29} patternUnits="userSpaceOnUse" patternTransform={`translate(${frame*.43%31} ${frame*.29%29})`}>
    <path d="M1 6l3 -1M17 19l2 1M8 27l4 -1M26 4l1 3M24 24h2" stroke={ink} strokeWidth={.85} opacity={opacity}/>
  </pattern></defs><rect width={960} height={470} fill={`url(#${id}-fibres)`}/>
</g>;
export const WideFrame = ({id,moment,frame,children,texture=true}: MomentProps & {id:Medium;children:ReactNode;texture?:boolean}) => <>
  <Svg data-wide-medium={id} data-art-frame={frame} data-impact={power(moment,frame).toFixed(4)}>
    <rect width={960} height={600} fill={PAPER[id]}/>{children}
    {texture&&<Texture id={id} frame={frame} ink={id==='I'||id==='L'?'#ede4c4':INK[id]} opacity={id==='M'?.14:.16}/>}
  </Svg><WideEvidence/>
</>;

export const X = ({id,moment,frame,x=390,foot=425,size=1}: MomentProps & {id:Medium;x?:number;foot?:number;size?:number}) => {
  const age=ageFor(moment,frame), h=52+age*33, w=14-age*3;
  const event=moment===3?88:moment===4?76:999;
  const reaction=ease(frame,event+8,event===999?1030:104);
  const curious=moment===0?-6*Math.sin(tween(frame,0,110)*Math.PI):0;
  const lean=curious+(moment===3?-5:moment===4?5:0)*reaction+age*3;
  const breath=1+Math.sin(frame/(age>.98?29:19))*(age>.98?.006:.012);
  const shrink=1-fatigue(moment,frame)*.06;
  const color=interpolateColors(age,[0,1],['#edc337','#bca64f']);
  const line=id==='I'?color:INK[id];
  const d=`M${-h*.35} ${-h}L${h*.35} 0M${h*.35} ${-h}L${-h*.35} 0`;
  const rough=id==='G'||id==='J'||id==='M';
  return <g data-x-glyph data-age={age.toFixed(4)} data-reaction={reaction.toFixed(4)} data-actor-lean={lean.toFixed(4)}
    transform={`translate(${x} ${foot}) rotate(${lean}) scale(${size*shrink} ${size*shrink*breath})`}>
    {id==='H'&&<path d={d} transform="translate(5 5)" stroke="#795223" strokeWidth={w+5} fill="none"/>}
    {id==='F'&&<path d={d} stroke="#f7d04d" strokeWidth={w+13} opacity={.23} fill="none" strokeLinecap="round" filter="url(#F-wet)"/>}
    {id==='J'&&<path d={d} stroke="#e9d051" strokeWidth={w+13} opacity={.4} fill="none"/>}
    <path d={d} stroke={line} strokeWidth={w+(id==='L'?8:id==='I'?0:3)} strokeLinecap={age<.2&&id!=='G'?'round':'butt'} fill="none"/>
    {id!=='I'&&<path d={d} stroke={color} strokeWidth={w} strokeLinecap={age<.2&&id!=='G'?'round':'butt'} fill="none"/>}
    {rough&&Array.from({length:id==='M'?8:5},(_,i)=><path key={i} d={d} transform={`translate(${(i-2)*1.6} ${i%2})`} stroke={id==='J'?'#7c744b':PAPER[id]} strokeWidth={id==='G'?1.2:.55} opacity={id==='M'?.5:.35} fill="none"/>)}
    {id==='L'&&<path d={`M-14 ${-h*.72}l23 8M-21 ${-h*.24}l24 -7M13 ${-h*.8}l13 9`} stroke={INK.L} strokeWidth={3}/>}
    {age>.6&&<path d={`M-20 ${-h*.8}l6 7-3 6M19 -17l-4 6`} stroke={INK[id]} opacity={(age-.6)*2} strokeWidth={id==='G'?2.2:1.1} fill="none"/>}
    <g fill={id==='I'?'#f2db6a':INK[id]}><circle cx={-5} cy={-h*.54} r={1.8}/><circle cx={5} cy={-h*.54} r={1.8}/></g>
  </g>;
};

export const Blank = ({id,moment,frame,cx=490,cy=214,size=104}:MomentProps&{id:Medium;cx?:number;cy?:number;size?:number}) => {
  const filled=moment===4||moment===3&&frame>=88;
  const moving=moment===3&&frame>=66&&frame<88;
  const fillX=cx+(moving?tween(frame,66,88,225,0):0);
  const sw=id==='G'?6:id==='L'?8:id==='M'?3:id==='I'?2:2.5;
  return <g data-style-blank data-filled={filled} data-anchor-x={cx} data-anchor-y={cy}>
    <rect x={cx-size/2} y={cy-size/2} width={size} height={size} fill={id==='G'?PAPER.G:id==='L'?'#d2af64':'none'} stroke={id==='I'?'#eee6d1':INK[id]} strokeWidth={sw} strokeDasharray={id==='L'?undefined:'10 6'}/>
    {id==='J'&&<path d={`M${cx-55} ${cy+50}l3 -105 109 3 -2 105Z`} stroke="#777169" opacity={.5} fill="none" strokeWidth={1.2}/>}
    {(filled||moving)&&<g data-proof-block transform={`translate(${fillX} ${cy})`}>
      {id==='F'&&<rect x={-size/2+2} y={-size/2+2} width={size-4} height={size-4} fill={BLUE} opacity={.42} filter="url(#F-wet)"/>}
      <rect x={-size/2+7} y={-size/2+7} width={size-14} height={size-14} fill={id==='I'?'#112a42':BLUE} stroke={id==='G'||id==='L'?INK[id]:BLUE_LIGHT} strokeWidth={id==='L'?5:2}/>
      {id==='I'&&<path d={`M${-size/2+13} ${size/2-13}v${-size+26}h${size-26}`} stroke={BLUE_LIGHT} strokeWidth={2} fill="none"/>}
      {id==='J'&&Array.from({length:12},(_,i)=><path key={i} d={`M-44 ${-40+i*7}L44 ${-48+i*7}`} stroke={BLUE_DARK} strokeWidth={1.5} opacity={.65}/>)}
    </g>}
  </g>;
};

export const AI = ({id,frame,cy=227,base=688,size=130}: {id:Medium;frame:number;cy?:number;base?:number;size?:number}) => {
  const x=base+(frame-88)*1.7;
  return <g data-ai data-ai-x={x} data-ai-y={cy} transform={`translate(${x} ${cy}) scale(${size/100})`}>
    <path d="M0 -48L44 -13L29 39H-29L-44 -13Z" fill={id==='I'?'#0c1925':BLUE} stroke={id==='G'||id==='L'?INK[id]:BLUE_LIGHT} strokeWidth={id==='G'||id==='L'?3:1.5}/>
    <path d="M0 -48V8L-44 -13M0 8L29 39H-29Z" fill={id==='I'?'none':BLUE_DARK} stroke={id==='I'?BLUE:BLUE_DARK} strokeWidth={1.2}/>
    <path d="M0 -48L44 -13L0 8Z" fill={id==='I'?'none':BLUE_LIGHT} stroke={BLUE_LIGHT}/>
    {[0,1,2].map(i=>{const a=frame/37+i*Math.PI*2/3;return <rect key={i} x={Math.cos(a)*58-3} y={Math.sin(a)*55-3} width={6} height={6} fill={BLUE_LIGHT}/>;})}
  </g>;
};

export const Books = ({id,moment,frame,x=596,y=432}:MomentProps&{id:Medium;x?:number;y?:number}) => <g data-notebooks>
  {moment>0&&Array.from({length:13},(_,i)=>{
    const t=moment===1?ease(frame,i*7,i*7+12):1, dx=Math.sin(i*7)*5;
    const paper=id==='I'?'none':id==='G'?PAPER.G:id==='L'?['#a8762f','#784755','#657347'][i%3]:id==='H'?['#d9b976','#a97848','#e8d5a7'][i%3]:PAPER[id];
    return <g key={i} data-book-visible={t>.98?'1':'0'} opacity={t} transform={`translate(${x+dx} ${y-i*12-(1-t)*9})`}>
      {id==='H'&&<path d="M0 1L15 -5H120L108 1Z" fill="#f3dfb4"/>}
      <rect width={108} height={10} fill={paper} stroke={id==='I'?'#ed5e9d':INK[id]} strokeWidth={id==='L'?4:id==='G'?2:1.4}/>
      <path d="M10 1v8M17 7h85" stroke={id==='I'?'#ed5e9d':INK[id]} opacity={.5} fill="none"/>
      {(id==='F'||id==='M')&&<path d="M1 2Q42 -2 105 2" stroke={INK[id]} strokeWidth={3} opacity={.2}/>} 
    </g>;
  })}
</g>;
export const Chalk = ({id,moment,frame,x=437,floor=441}:MomentProps&{id:Medium;x?:number;floor?:number}) => {
  if(moment!==4)return moment>0?<path d={`M${x-27} ${floor-43}l14 -9`} stroke={id==='I'?'#f3db88':'#ddc579'} strokeWidth={5}/>:null;
  const p=tween(frame,8,76),t=ease(frame,76,100),broken=frame>=76;
  return <g data-chalk-state={broken?'broken':'falling'}>
    {!broken?<g transform={`translate(${x+p*13} ${floor-100+100*p*p}) rotate(${p*130})`}><rect x={-4} y={-16} width={8} height={32} fill={id==='I'?'none':'#d9c27c'} stroke={id==='I'?'#eee0b2':INK[id]} strokeWidth={id==='L'?3:1.2}/></g>:
      Array.from({length:5},(_,i)=><path key={i} d="M-4 -6L4 -5 3 6 -5 3Z" transform={`translate(${x+13+(i-2)*t*19} ${floor-Math.sin(t*Math.PI)*(12+i*3)}) rotate(${i*44*t})`} fill={id==='I'?'none':'#cabc8b'} stroke={id==='I'?'#c9c5ad':INK[id]} strokeWidth={id==='L'?2:.8}/>)}
  </g>;
};

// Captures the rendered drawing, not a separate model. Canvas adds corresponding semantic DOM marks.
export const WideEvidence = () => {
  const frame=useCurrentFrame();
  useLayoutEffect(()=>{
    if(process.env.T05_CAPTURE!=='1')return;
    const handle=delayRender('T07 rendered evidence');let raf=0;
    const capture=()=>{
      const root=[...document.querySelectorAll<HTMLElement>('[data-style-root]')].find(e=>{const r=e.getBoundingClientRect();return Math.abs(r.x)<1&&Math.abs(r.width-960)<1;});
      if(!root){raf=requestAnimationFrame(capture);return;}
      const get=(s:string,a:string)=>root.querySelector(s)?.getAttribute(a)??null;
      const canvas=root.querySelector<HTMLCanvasElement>('canvas');
      let palette:string[]|null=null;
      if(canvas){const ctx=canvas.getContext('2d');if(ctx){const data=ctx.getImageData(0,0,canvas.width,canvas.height).data,colors=new Set<string>();for(let i=0;i<data.length;i+=4)colors.add([data[i],data[i+1],data[i+2],data[i+3]].join(','));palette=[...colors];}}
      console.log('T07_SEMANTIC '+JSON.stringify({frame,style:root.dataset.style,moment:Number(root.dataset.moment),local:Number(root.dataset.local),
        artFrame:get('[data-art-frame]','data-art-frame'),impact:get('[data-impact]','data-impact'),
        aiX:get('[data-ai]','data-ai-x'),aiY:get('[data-ai]','data-ai-y'),actorLean:get('[data-x-glyph]','data-actor-lean'),
        reaction:get('[data-x-glyph]','data-reaction'),books:root.querySelectorAll('[data-book-visible="1"]').length,
        cameraYaw:get('[data-camera-yaw]','data-camera-yaw'),roomGeometry:get('[data-room-geometry]','d'),
        canvas:canvas?{width:canvas.width,height:canvas.height,displayWidth:canvas.getBoundingClientRect().width,displayHeight:canvas.getBoundingClientRect().height,rendering:getComputedStyle(canvas).imageRendering,palette}:null}));
      continueRender(handle);
    };raf=requestAnimationFrame(capture);return()=>{cancelAnimationFrame(raf);continueRender(handle);};
  },[frame]);return null;
};
