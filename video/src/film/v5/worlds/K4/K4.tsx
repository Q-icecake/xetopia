import type {CSSProperties, ReactNode} from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Air, ChalkPieces, mix} from '../../Common';
import type {OpeningWorld, WorldCutProps} from '../../world';

const image=(name:string)=>staticFile(`art/film-v5/K4/originals/${name}.png`);
const Plate=({name,style}:{name:string;style?:CSSProperties})=><Img src={image(name)} style={{position:'absolute',width:960,height:600,...style}}/>;
const Camera=({children,zoom=1,x=480,y=300}:{children:ReactNode;zoom?:number;x?:number;y?:number})=><AbsoluteFill style={{transform:`translate(${480-x*zoom}px,${300-y*zoom}px) scale(${zoom})`,transformOrigin:'0 0'}}>{children}</AbsoluteFill>;
const Chalk=({x,y,h,angle=-12}:{x:number;y:number;h:number;angle?:number})=><Img src={staticFile('art/film-v5/K1/originals/08-chalk.png')} style={{position:'absolute',left:x-h/6,top:y-h,width:h/3,height:h,transform:`rotate(${angle}deg)`,transformOrigin:'50% 95%'}}/>;
const Actor=({frame,x=278,foot=426,size=132,state='young',angle=0,chalk=true}:{frame:number;x?:number;foot?:number;size?:number;state?:'young'|'old'|'startled';angle?:number;chalk?:boolean})=><div style={{position:'absolute',left:x-size/2,top:foot-size,width:size,height:size,transformOrigin:'50% 94%',transform:`rotate(${angle}deg) scaleY(${1+Math.sin(frame/(state==='young'?24:48))*(state==='young'?.006:.002)})`}}>
  <Img data-v5-x src={image(state==='young'?'04-x-young':state==='old'?'06-x-old':'07-x-startled')} style={{width:size,height:size}}/>
  {chalk&&<Chalk x={size*.50} y={size*.26} h={size*(state==='young'?.27:.16)}/>}
</div>;
const routes=[
 'M86 130 Q166 167 255 118 T420 122 Q454 163 449 197',
 'M95 270 Q185 214 278 246 Q337 266 375 220 Q410 196 449 197',
 'M141 441 Q211 383 277 407 Q350 431 399 370 Q418 344 430 330',
 'M835 110 Q733 154 695 139 Q653 117 622 161',
 'M862 314 Q783 325 751 359 Q710 400 648 368',
 'M786 492 Q710 446 612 478 Q529 491 460 421 Q433 397 430 330',
 'M255 118 Q233 184 278 246 Q295 301 277 407',
 'M420 122 Q487 77 560 104 Q598 127 622 161',
 'M751 359 Q799 235 695 139',
 'M399 370 Q366 322 375 220',
 'M612 478 Q651 412 648 368',
 'M86 130 Q67 211 95 270 Q115 367 141 441',
];
const goal='M466 171 Q494 149 531 160 L568 149 Q593 160 622 161 Q653 181 648 220 L660 250 Q638 277 651 310 Q660 345 630 362 L589 365 Q552 388 526 362 L479 370 Q450 358 445 333 Q412 313 430 281 L419 247 Q437 222 449 197Z';
const Ink=({amount=1,blue=0,goalDone=0}:{amount?:number;blue?:number;goalDone?:number})=><svg width={960} height={600} style={{position:'absolute',inset:0}}>
  <defs><filter id="k4-ink"><feTurbulence type="fractalNoise" baseFrequency=".065" numOctaves={2} seed={12}/><feDisplacementMap in="SourceGraphic" scale={2.8}/></filter><clipPath id="k4-land"><path d={goal}/></clipPath></defs>
  <path d={goal} fill="#f5dfaa" opacity={.92} stroke="#815c36" strokeWidth={2}/>
  <g fill="none" strokeLinecap="round" strokeLinejoin="round" filter="url(#k4-ink)">
    {routes.map((d,i)=><path key={`y${i}`} d={d} stroke="#f6cc48" strokeWidth={4.5} pathLength={1} strokeDasharray={1} strokeDashoffset={1-mix(amount*routes.length,i,i+1)}/>)}
    {routes.map((d,i)=><g key={`b${i}`}><path d={d} stroke="#295b99" strokeWidth={10} opacity={.6} pathLength={1} strokeDasharray={1} strokeDashoffset={1-mix(blue*routes.length,i,i+1)}/><path d={d} stroke="#70b9f1" strokeWidth={5.5} pathLength={1} strokeDasharray={1} strokeDashoffset={1-mix(blue*routes.length,i,i+1)}/></g>)}
  </g>
  <g clipPath="url(#k4-land)" opacity={goalDone} filter="url(#k4-ink)" stroke="#3485c5" fill="none" strokeWidth={5} strokeLinecap="round">
    <path d="M420 280 Q470 230 520 262 T665 245 M450 197Q495 220 520 262Q550 315 630 362 M430 330Q490 294 520 262L622 161"/>
    {[0,1,2,3,4,5].map(i=><g key={i} transform={`translate(${468+(i%3)*58} ${205+Math.floor(i/3)*102})`}><path d="M-12 4L0-7L12 4M-9 3V17H9V3M-3 17V9H3V17" strokeWidth={3.5}/><path d="M21 18L33-3L46 18M29 4L34 10L38 4" strokeWidth={2.7}/></g>)}
  </g>
</svg>;
const Paper=({frame,age=1,shade=.78,foreground=true,children}:{frame:number;age?:number;shade?:number;foreground?:boolean;children?:ReactNode})=><AbsoluteFill style={{background:'#29201c'}}>
  <div style={{position:'absolute',inset:0,filter:`brightness(${shade})`}}><Plate name="01-map"/><Plate name="02-aged-map" style={{opacity:age}}/></div>
  {children}{foreground&&<Plate name="08-foreground" style={{opacity:.25,filter:'blur(5px)',transform:`translate(${Math.sin(frame/90)*6}px,${Math.cos(frame/100)*3}px)`}}/>}
</AbsoluteFill>;
const C03=({frame,durationInFrames}:WorldCutProps)=><Camera zoom={mix(frame,0,durationInFrames-1,1,1.05)}><Paper frame={frame} age={0} shade={.87}><Ink amount={0}/><Actor frame={frame} x={768} foot={451} size={112} angle={-7}/><Air frame={frame+180} strength={.85}/></Paper></Camera>;
const C04=({frame}:WorldCutProps)=>{
  const p=mix(frame,0,149),x=205+Math.sin(p*Math.PI*2)*108,foot=330+Math.cos(p*Math.PI*2)*91;
  return <Paper frame={frame+150} age={p} shade={mix(frame,0,149,.91,.64)}><Ink amount={p}/>
    <AbsoluteFill style={{background:'linear-gradient(115deg,#deb46450,transparent 55%,#5c293455)',opacity:Math.sin(p*Math.PI)**2}}/>
    <Actor frame={frame} x={x} foot={foot} size={121} state={frame<114?'young':'old'} angle={Math.sin(frame/14)*5}/><Air frame={frame+300} strength={.85}/>
  </Paper>;
};
const C05=({frame}:WorldCutProps)=>{
  const t=frame%75,reach=t<43?mix(t,0,42):mix(t,43,52,1,0);
  return <Camera zoom={1.08} x={460} y={302}><Paper frame={frame+300} shade={.67}><Ink/>
    <svg width={960} height={600} style={{position:'absolute'}}><path d={`M330 316Q390 290 ${420+reach*76} ${280-reach*28}`} stroke="#ffe17b" strokeWidth={6} strokeLinecap="round" fill="none"/>{t>=43&&t<64&&Array.from({length:14},(_,i)=><ellipse key={i} cx={496+Math.cos(i*2.4)*(t-40)*1.7} cy={252+Math.sin(i*2.4)*(t-40)} rx={3+i%3} ry={2+i%2} fill="#aa7338" opacity={mix(t,44,64,1,0)}/>)}</svg>
    <Actor frame={frame} x={335+reach*48} foot={382} size={162} state="old" angle={t<43?mix(t,0,42,0,9):mix(t,43,58,9,-7)}/>
    {t>=43&&t<60&&<div style={{position:'absolute',left:492,top:248,fontFamily:'Malgun Gothic',fontSize:42,fontWeight:900,color:'#563e27',opacity:mix(t,48,60,1,0)}}>탁!</div>}<Air frame={frame+450} strength={.9}/>
  </Paper></Camera>;
};
const Low=({frame,loss=false,frozen=false}:{frame:number;loss?:boolean;frozen?:boolean})=>{
  const fade=loss?mix(frame,0,90):0,fall=mix(frame,26,70);
  return <AbsoluteFill style={{background:'#29201c'}}><div style={{position:'absolute',inset:0,filter:`saturate(${1-fade*.72}) brightness(${.72-fade*.09})`}}><Plate name="03-low-map" style={{transform:`scale(1.05) translateY(${loss?0:mix(frame,0,119,7,-4)}px)`}}/>
    {loss&&<svg width={960} height={600} style={{position:'absolute'}}><path d="M476 340Q612 215 905 239M538 384Q654 291 950 333" fill="none" stroke="#78acd1" strokeWidth={8} opacity={.65}/><path d="M824 0L698 600" stroke="#281e1b" strokeWidth={mix(frame,40,119,2,38)} opacity={.55}/></svg>}</div>
    <div style={{filter:`saturate(${1-fade*.35})`}}><Actor frame={frame} x={337} foot={452} size={310} state="old" angle={loss?mix(frame,76,91,-6,-13):-7} chalk={!loss||frame<26}/></div>
    {loss&&frame>=26&&frame<71&&<Chalk x={337+fall*218} y={223+fall*fall*211} h={50} angle={-12+fall*125}/>}
    {loss&&frame>=71&&<ChalkPieces frame={frozen?119:frame} x={555} y={434}/>}
    {!frozen&&<Air frame={frame+(loss?1100:600)} strength={.85}/>}
  </AbsoluteFill>;
};
const C06=({frame}:WorldCutProps)=><Camera zoom={mix(frame,0,119,1,1.08)} x={470} y={310}><Low frame={frame}/></Camera>;
const C07=({frame}:WorldCutProps)=><Paper frame={frame+650} shade={.53}><Ink blue={mix(frame,12,164,0,.23)}/><Actor frame={frame} x={360} foot={416} size={146} state="old" angle={mix(frame,35,50,-3,-9)}/><Air frame={frame+650} strength={.8}/></Paper>;
const Morning=({frame,frozen=false}:{frame:number;frozen?:boolean})=><Paper frame={frame+815} shade={.58}>
  <Ink blue={mix(frame,0,82,.23,1)} goalDone={mix(frame,60,78)}/><Actor frame={frame} x={360} foot={416} size={153} state={frame<84?'old':'startled'} angle={mix(frame,84,98,-4,-10)}/>
  {!frozen&&<Air frame={frame+815} strength={.8}/>}
</Paper>;
const C08=({frame}:WorldCutProps)=><Morning frame={frame}/>;
const C10=({frame}:WorldCutProps)=><Low frame={frame} loss/>;
const C12=({frame}:WorldCutProps)=>{
  const p=mix(frame,0,134);
  return <AbsoluteFill style={{background:'#40364b'}}>
    <div style={{position:'absolute',inset:0,clipPath:`polygon(0 0,${50-p*38}% 0,${45-p*38}% 100%,0 100%)`,transform:`rotate(${-p*12}deg) translateX(${-p*100}px)`}}><Paper frame={1200+frame} shade={.58}><Ink blue={1} goalDone={1}/></Paper></div>
    <div style={{position:'absolute',inset:0,clipPath:`polygon(${50+p*38}% 0,100% 0,100% 100%,${45+p*38}% 100%)`,transform:`rotate(${p*12}deg) translateX(${p*100}px)`}}><Paper frame={1200+frame} shade={.58}><Ink blue={1} goalDone={1}/></Paper></div>
    <Plate name="08-foreground" style={{opacity:.5,filter:`blur(${8+p*20}px)`,transform:`scale(${1+p*1.6})`}}/>
    <Actor frame={frame} x={mix(frame,0,134,360,478)} foot={mix(frame,0,134,415,510)} size={mix(frame,0,134,153,55)} state="old" angle={mix(frame,0,134,-10,65)} chalk={false}/><Air frame={frame+1210} strength={.9}/>
  </AbsoluteFill>;
};
export const K4:OpeningWorld={id:'K4',scenes:{C03,C04,C05,C06,C07,C08,C10,C12},backgrounds:{C09:({sourceFrame})=><Morning frame={sourceFrame} frozen/>,C11:({sourceFrame})=><Low frame={sourceFrame} loss frozen/>}};
