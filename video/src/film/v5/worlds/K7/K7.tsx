import type {CSSProperties, ReactNode} from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Air, ChalkPieces, mix} from '../../Common';
import type {OpeningWorld, WorldCutProps} from '../../world';

const Plate = ({name, style}: {name:string; style?:CSSProperties}) => <Img src={staticFile(`art/film-v5/K7/originals/${name}.png`)} style={{position:'absolute',width:960,height:600,...style}}/>;
const Camera = ({children,zoom=1,x=480,y=300}:{children:ReactNode;zoom?:number;x?:number;y?:number}) => <AbsoluteFill style={{transform:`translate(${480-x*zoom}px,${300-y*zoom}px) scale(${zoom})`,transformOrigin:'0 0'}}>{children}</AbsoluteFill>;
const Chalk = ({x,y,h=42,angle=-10}:{x:number;y:number;h?:number;angle?:number}) => <Img src={staticFile('art/film-v5/K8/originals/12-chalk.png')} style={{position:'absolute',left:x-h/3,top:y-h,width:h*2/3,height:h,transform:`rotate(${angle}deg)`,transformOrigin:'50% 100%'}}/>;
const Actor = ({frame,x=315,foot=453,size=185,state='young',angle=0,chalk=true,still=false}:{frame:number;x?:number;foot?:number;size?:number;state?:'young'|'old'|'startled';angle?:number;chalk?:boolean;still?:boolean}) => <div style={{position:'absolute',left:x-size/2,top:foot-size*.89,width:size,height:size,transformOrigin:'50% 89%',transform:`rotate(${angle}deg) scaleY(${still?1:1+Math.sin(frame/(state==='young'?21:47))*(state==='young'?.007:.0025)})`}}>
  <Plate name={state==='young'?'07-x-young':state==='old'?'08-x-old':'09-x-startled'} style={{width:size,height:size}}/>
  {/* The measured sprite box is the actor, including transparent margin, as in T11. */}
  <div data-v5-x style={{position:'absolute',inset:0}}/>
  {chalk&&<Chalk x={size*.50} y={size*.30} h={size*(state==='young'?.28:.16)}/>}
</div>;
const Paper = ({x,y,w=100,angle=0,blue=false,opacity=1}:{x:number;y:number;w?:number;angle?:number;blue?:boolean;opacity?:number}) => <Plate name={blue?'05-blue-paper':'04-paper'} style={{left:x-w/2,top:y-w/2,width:w,height:w,opacity,transform:`rotate(${angle}deg)`,filter:blue?'saturate(.75) brightness(.82)':undefined}}/>;
const Block = ({x,y,size=135,angle=0,blue=false,opacity=1}:{x:number;y:number;size?:number;angle?:number;blue?:boolean;opacity?:number}) => <div style={{position:'absolute',left:x-size/2,top:y-size/2,width:size,height:size,opacity,transform:`rotate(${angle}deg)`}}>
  <Plate name="06-type-block" style={{width:size,height:size,filter:blue?'sepia(1) saturate(4) hue-rotate(165deg) brightness(.82)':undefined}}/>
</div>;
const Board = ({frame,done=false,left=375,top=157,width=560}:{frame:number;done?:boolean;left?:number;top?:number;width?:number}) => {
  const h=width*330/560;
  return <div data-k7-board style={{position:'absolute',left,top,width,height:h}}>
    <Plate name="02-composing-board" style={{width,height:h,filter:'brightness(.88)'}}/>
    <svg width={width} height={h} style={{position:'absolute'}}><rect data-k7-blank x={width*.398} y={h*.345} width={width*.203} height={h*.255} fill="none" stroke={done?'#7b9bc6':'#f6cf3a'} strokeWidth={2.3} strokeDasharray={done?undefined:'7 6'} opacity={.73+Math.sin(frame/36)*.1}/></svg>
    {done&&<Block x={width*.5} y={h*.473} size={width*.29} blue/>}
  </div>;
};
const Drying = ({frame,amount=0}:{frame:number;amount?:number}) => <>
  {[0,1,2].map(row=><svg key={row} width={960} height={600} style={{position:'absolute'}}><path d={`M264 ${43+row*79}Q430 ${53+row*79} 544 ${46+row*79}`} stroke="#a4967b" strokeWidth={2}/></svg>)}
  {Array.from({length:15},(_,i)=>{const show=mix(amount,i/15,(i+1)/15),x=288+i%5*52,y=78+Math.floor(i/5)*79;return <div key={i} style={{opacity:show}}><Paper x={x} y={y} w={76} angle={Math.sin(frame/43+i)*2}/></div>;})}
</>;
const Workshop = ({frame,children,amount=0,night=false,shake=0,bench=true}:{frame:number;children?:ReactNode;amount?:number;night?:boolean;shake?:number;bench?:boolean}) => <AbsoluteFill style={{background:'#151414'}}>
  <Plate name="01-workshop" style={{filter:`brightness(${night?.39:.51}) saturate(.2)`,transform:`translateX(${shake}px) scale(1.008)`}}/>
  <Drying frame={frame} amount={amount}/>
  {bench&&<Plate name="10-workbench" style={{left:-10,top:410,width:980,height:277,filter:'brightness(.70)'}}/>}
  {children}
</AbsoluteFill>;
const Effect = ({frame,at,text,x,y}:{frame:number;at:number;text:'탁!'|'쨍!';x:number;y:number}) => frame>=at&&frame<at+18?<div style={{position:'absolute',left:x,top:y,fontFamily:'Malgun Gothic',fontSize:44,fontWeight:900,color:'#f7e6bd',WebkitTextStroke:'1px #302515',transform:'rotate(-6deg)',opacity:mix(frame,at+10,at+18,1,0)}}>{text}</div>:null;

const C03 = ({frame}:WorldCutProps) => <Camera zoom={mix(frame,0,149,1,1.035)} x={490}>
  <Workshop frame={frame}><Board frame={frame}/><Actor frame={frame} size={185} angle={-8}/><Air frame={frame+120} strength={.7}/></Workshop>
</Camera>;
const C04 = ({frame}:WorldCutProps) => {
  const t=frame%50,print=mix(t,13,23)*(1-mix(t,25,32)),hang=mix(t,29,47),cycle=Math.floor(frame/50);
  return <Workshop frame={frame+150} amount={mix(frame,0,149,0,1)}>
    <Board frame={frame}/>
    {/* Body touches the block; the small press descends; a fresh sheet rises to the line. */}
    {t<20&&<Block x={mix(t,0,16,452,550)} y={mix(t,0,16,390,359)} size={80} angle={mix(t,0,16,-11,0)}/>}
    <svg width={960} height={600} style={{position:'absolute'}}><g transform={`translate(0 ${print*37})`}><path d="M66 309L232 318L231 334L65 325Z" fill="#beb5a0" stroke="#24201c" strokeWidth={5}/><path d="M75 316L215 323" stroke="#f1e5c9" strokeWidth={3}/></g></svg>
    {t>=24&&<Paper x={mix(hang,0,1,175,340+cycle*55)} y={mix(hang,0,1,350,120+cycle*34)} w={95} angle={mix(hang,0,1,-4,3)}/>}
    <Actor frame={frame} x={t<20?mix(t,0,16,390,476):mix(t,20,48,476,350)} size={183} state={frame<103?'young':'old'} angle={t<20?mix(t,0,16,-4,12):mix(t,20,44,10,-5)}/>
    <Air frame={frame+250} strength={.75}/>
  </Workshop>;
};
const C05 = ({frame}:WorldCutProps) => {
  const t=frame%75,reach=mix(t,0,39),fall=mix(t,42,65),x=t<42?mix(reach,0,1,493,655):655-fall*143,y=t<42?mix(reach,0,1,399,314):314-Math.sin(fall*Math.PI)*82+fall*115;
  return <Camera zoom={1.08} x={516} y={307}><Workshop frame={frame+300} amount={1}>
    <Board frame={frame}/><Block x={x} y={y} size={174} angle={t<42?mix(reach,0,1,-17,14):14+fall*115}/>
    <Actor frame={frame} x={t<42?mix(reach,0,1,393,493):mix(fall,0,1,493,389)} size={200} state="old" angle={t<42?mix(reach,0,1,-4,14):mix(fall,0,1,14,-9)}/>
    <Effect frame={t} at={43} text="탁!" x={733} y={269}/><Air frame={frame+350} strength={.7}/>
  </Workshop></Camera>;
};
const C06 = ({frame}:WorldCutProps) => <Workshop frame={frame+450} amount={1} night>
  <Board frame={frame} left={393} top={167} width={570}/><Actor frame={frame} x={315} size={319} state="old" angle={-9}/><Air frame={frame+480} strength={.75}/>
</Workshop>;
const C07 = ({frame}:WorldCutProps) => {
  const enter=mix(frame,22,164),shake=Math.sin(frame*.47)*Math.sin(frame*.12)*1.4*enter;
  return <Workshop frame={frame+570} amount={1} night shake={shake}>
    <svg width={960} height={600} style={{position:'absolute'}}><defs><filter id="k7-seam"><feTurbulence type="fractalNoise" baseFrequency=".08 .2" numOctaves={2} seed={9}/><feDisplacementMap in="SourceGraphic" scale={2}/><feGaussianBlur stdDeviation={1}/></filter></defs>
      <g opacity={enter*.7} stroke="#7b9cc9" filter="url(#k7-seam)"><path d="M742 80L743 402M557 408L916 408" strokeWidth={4}/></g>
    </svg>
    <div style={{position:'absolute',left:700,top:110,width:120,height:300,background:'radial-gradient(ellipse,#608ec44a,transparent 66%)',opacity:enter}}/>
    <Board frame={frame}/><Actor frame={frame} x={315} size={205} state="old" angle={mix(frame,48,61,-6,-12)}/><Air frame={frame+600} strength={.75}/>
  </Workshop>;
};
const Machine = ({frame,open=1}:{frame:number;open?:number}) => <div style={{position:'absolute',left:417,top:25,width:543,height:410,overflow:'hidden',clipPath:`inset(0 ${(1-open)*50}% 0 ${(1-open)*50}%)`}}>
  <div style={{position:'absolute',inset:0,background:'#161e2c'}}/>
  <Plate name="03-blue-press" style={{left:-5,top:4,width:540,height:360,filter:'saturate(.7) brightness(.86)'}}/>
  <svg width={543} height={410} style={{position:'absolute'}}><g transform={`translate(476 195) rotate(${frame*3}) scale(.70 1)`} fill="none" stroke="#9ab7d7" opacity={.6}>
    <circle r={62} strokeWidth={9}/><circle r={14} strokeWidth={6}/>{[0,1,2,3,4].map(i=><path key={i} d="M15 0L57 0" strokeWidth={8} transform={`rotate(${i*72})`}/>)}</g>
  </svg>
  <div style={{position:'absolute',left:0,top:0,width:5,height:410,background:'#827768'}}/><div style={{position:'absolute',right:0,top:0,width:5,height:410,background:'#827768'}}/>
</div>;
const BluePile = ({frame,amount=1}:{frame:number;amount?:number}) => <>
  {Array.from({length:48},(_,i)=>{const layer=Math.floor(i/12),x=40+(i%12)*79+(layer%2)*22,y=488-layer*34-Math.sin(i*4)*14;return <Paper key={i} x={x} y={y} w={123+layer*13} angle={-75+(i%7)*22} blue opacity={mix(amount,i/64,(i+8)/64)}/>;})}
</>;
const Morning = ({frame,frozen=false}:{frame:number;frozen?:boolean}) => {
  const open=mix(frame,0,42),flood=mix(frame,22,130);
  return <Workshop frame={frame+735} amount={1} night>
    <Machine frame={frame} open={open}/>
    <BluePile frame={frame} amount={flood}/>
    <Board frame={frame} left={465} top={269} width={460} done={frame>=52}/>
    {Array.from({length:15},(_,i)=>{const t=(frame-i*7-20)/42;if(t<0||t>1)return null;return <Paper key={i} x={mix(t,0,1,585,120+(i%6)*130)} y={300-Math.sin(t*Math.PI)*90+t*160} w={100} angle={t*140+i*29} blue opacity={open}/>;})}
    <Actor frame={frame} x={290} size={230} state={frame<55?'old':'startled'} angle={mix(frame,57,72,-4,-13)} still={frozen}/>
    {!frozen&&<Air frame={frame+780} strength={.75}/>}
  </Workshop>;
};
const C08 = ({frame}:WorldCutProps) => <Morning frame={frame}/>;
const Loss = ({frame,frozen=false}:{frame:number;frozen?:boolean}) => {
  const fall=mix(frame,26,70);
  return <>
    <AbsoluteFill style={{filter:`saturate(${mix(frame,10,100,1,.24)}) brightness(.68)`}}><Workshop frame={frame+960} amount={1} night><Machine frame={frozen?119:frame}/><BluePile frame={frame}/></Workshop></AbsoluteFill>
    <Board frame={frame} left={411} top={228} width={530} done/>
    <Actor frame={frame} x={300} size={320} state="old" angle={mix(frame,77,90,-7,-13)} chalk={frame<26} still={frozen}/>
    {frame>=26&&frame<71&&<Chalk x={296+fall*238} y={264+fall*fall*130} h={52} angle={-10+fall*103}/>}
    {frame>=71&&<ChalkPieces frame={frozen?119:frame} x={534} y={394}/>}
    <Effect frame={frame} at={72} text="쨍!" x={565} y={333}/>
    {!frozen&&<Air frame={frame+980} strength={.75}/>}
  </>;
};
const C10 = ({frame}:WorldCutProps) => <Loss frame={frame}/>;
const C12 = ({frame}:WorldCutProps) => {
  const pull=mix(frame,12,134);
  return <AbsoluteFill style={{background:'#1e1b29'}}>
    <AbsoluteFill style={{opacity:mix(frame,14,134,1,.08),filter:`blur(${pull*7}px)`}}><Workshop frame={frame+1100} amount={1} night><Machine frame={frame}/><BluePile frame={frame}/></Workshop></AbsoluteFill>
    <Actor frame={frame} x={mix(frame,18,134,290,480)} foot={mix(frame,18,134,468,350)} size={mix(frame,18,134,230,48)} state="old" angle={mix(frame,18,134,-13,65)} chalk={false}/>
    {Array.from({length:72},(_,i)=>{const depth=(i/72+frame*.003)%1,angle=i*2.399+frame*(.022+depth*.012),radius=(65+depth*500)*(1-pull*.78);return <Paper key={i} x={480+Math.cos(angle)*radius} y={300+Math.sin(angle)*radius*.73} w={(34+depth*130)*(1-pull*.65)} angle={angle*57+i*17} blue={i%5!==0} opacity={mix(frame,0,25)*(.4+depth*.5)}/>;})}
    <Air frame={frame+1110} strength={.7}/>
  </AbsoluteFill>;
};
export const K7:OpeningWorld={id:'K7',scenes:{C03,C04,C05,C06,C07,C08,C10,C12},backgrounds:{C09:({sourceFrame})=><Morning frame={sourceFrame} frozen/>,C11:({sourceFrame})=><Loss frame={sourceFrame} frozen/>}};
