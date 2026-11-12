import type {CSSProperties,ReactNode} from 'react';
import {AbsoluteFill,Img,staticFile} from 'remotion';
import {Air,ChalkPieces,mix} from '../../Common';
import type {OpeningWorld,WorldCutProps} from '../../world';

const image=(name:string)=>staticFile(`art/film-v5/K3/originals/${name}.png`);
const Plate=({name,style}:{name:string;style?:CSSProperties})=><Img src={image(name)} style={{position:'absolute',width:960,height:600,...style}}/>;
const Camera=({children,zoom=1,x=480,y=300}:{children:ReactNode;zoom?:number;x?:number;y?:number})=><AbsoluteFill style={{transform:`translate(${480-x*zoom}px,${300-y*zoom}px) scale(${zoom})`,transformOrigin:'0 0'}}>{children}</AbsoluteFill>;
const Chalk=({x,y,h,angle=-10}:{x:number;y:number;h:number;angle?:number})=><Img src={staticFile('art/film-v5/K1/originals/08-chalk.png')} style={{position:'absolute',left:x-h/6,top:y-h,width:h/3,height:h,filter:'saturate(.75)',transform:`rotate(${angle}deg)`,transformOrigin:'50% 95%'}}/>;
const Actor=({frame,x=374,foot=443,size=166,state='young',angle=0,chalk=true,still=false,light=1}:{frame:number;x?:number;foot?:number;size?:number;state?:'young'|'old'|'startled';angle?:number;chalk?:boolean;still?:boolean;light?:number})=><div style={{position:'absolute',left:x-size/2,top:foot-size,width:size,height:size,filter:`brightness(${light})`,transformOrigin:'50% 94%',transform:`rotate(${angle}deg) scaleY(${1+Math.sin(frame/(state==='young'?22:48))*(state==='young'?.007:.0025)})`}}>
  <Img data-v5-x src={image(state==='young'?'04-x-young':state==='old'?'05-x-old':'06-x-startled')} style={{width:size,height:size}}/>
  {chalk&&<Chalk x={size*.5} y={size*.33} h={size*(state==='young'?.29:.17)}/>}
</div>;
type Window={x:number;y:number;w:number;h:number};
const blocks=[{x:19,w:142,y:125},{x:190,w:192,y:220},{x:408,w:197,y:72},{x:633,w:126,y:220},{x:791,w:144,y:107}];
const windows:Window[]=blocks.flatMap(b=>Array.from({length:Math.floor((580-b.y)/52)},(_,row)=>Array.from({length:Math.floor(b.w/40)},(_,col)=>({x:b.x+col*41,y:b.y+row*52,w:32,h:43}))).flat()).filter(w=>!(w.x>245&&w.x<715&&w.y>200&&w.y<478));
const WindowPane=({x,y,w,h,on=0}:{x:number;y:number;w:number;h:number;on?:number})=><div style={{position:'absolute',left:x,top:y,width:w,height:h,overflow:'hidden'}}>
  <Plate name="03-blue-window" style={{left:-w*.23,top:-h*.025,width:w*1.46,height:h*1.05,filter:'brightness(.055) saturate(.1)'}}/>
  {on>0&&<Plate name="03-blue-window" style={{left:-w*.23,top:-h*.025,width:w*1.46,height:h*1.05,opacity:on,filter:'saturate(.5) brightness(.85)',mixBlendMode:'screen'}}/>}
</div>;
const City=({frame,blue=0,children,foreground=true}:{frame:number;blue?:number;children?:ReactNode;foreground?:boolean})=><AbsoluteFill style={{background:'#351c1e'}}>
  <Plate name="01-city"/>
  {windows.map((w,i)=><WindowPane key={i} {...w} on={mix(blue*600,600-w.y-18,600-w.y+4)}/>)}
  {children}
  {foreground&&<Plate name="08-foreground" style={{opacity:.32,filter:'blur(5px)',transform:`translate(${Math.sin(frame/90)*5}px,${Math.cos(frame/100)*3}px)`}}/>}
</AbsoluteFill>;
const Room=({light=1,left=266,top=211,width=211,height=266}:{light?:number;left?:number;top?:number;width?:number;height?:number})=><Plate name="02-warm-room" style={{left,top,width,height,filter:`brightness(${.10+light*.9}) saturate(${.3+light*.7})`}}/>;
const Papers=({amount=1,x=296,foot=443,size=81}:{amount?:number;x?:number;foot?:number;size?:number})=><>{[0,1,2,3].map(i=><Plate key={i} name="07-papers" style={{left:x-size*.5,top:foot-size*.75-i*size*.24*amount,width:size,height:size,opacity:mix(amount,i*.24,i*.24+.18),transform:`rotate(${i%2?3:-3}deg)`}}/>)}</>;
const Goal=({done=0,close=false}:{done?:number;close?:boolean})=>{
  const x=close?605:500,y=close?169:214,w=close?250:192,h=close?282:260;
  return <><WindowPane x={x} y={y} w={w} h={h} on={done}/>{done<.9&&<svg width={960} height={600} style={{position:'absolute'}}><rect x={x+8} y={y+8} width={w-16} height={h-16} fill="none" stroke="#d2b16f" strokeWidth={1.8} strokeDasharray="6 9" opacity={.6*(1-done)}/></svg>}</>;
};
const C03=({frame,durationInFrames}:WorldCutProps)=><Camera zoom={mix(frame,0,durationInFrames-1,1,1.18)} x={mix(frame,0,durationInFrames-1,480,451)} y={mix(frame,0,durationInFrames-1,300,313)}>
  <City frame={frame}><Room/><Goal/><Actor frame={frame} angle={-6}/><Air frame={frame+200} strength={.65}/></City>
</Camera>;
const C04=({frame}:WorldCutProps)=>{
  // Seventeen gentle sky cycles, confined to the skyline; no full-screen flashes.
  const day=(1+Math.sin(frame*Math.PI*2/9))/2;
  return <City frame={frame+150}><AbsoluteFill style={{background:'linear-gradient(#e8ad6e,transparent 44%)',opacity:day*.19}}/>
    <Room light={.78-day*.1}/><Goal/><Papers amount={mix(frame,0,149,.06,1)} x={303}/><Actor frame={frame} x={391} size={155} state={frame<110?'young':'old'} angle={Math.sin(frame/29)*3}/><Air frame={frame+300} strength={.7}/>
  </City>;
};
const C05=({frame}:WorldCutProps)=>{
  const t=frame%75,reach=t<42?mix(t,4,41):mix(t,42,48,1,0);
  return <City frame={frame+330}><Room/><Goal/><Papers/><Actor frame={frame} x={390} size={164} state="old" angle={t<42?mix(t,0,41,0,9):mix(t,47,59,9,-6)}/>
    <svg width={960} height={600} style={{position:'absolute'}}><defs><filter id="k3-light-brush"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves={2} seed={4}/><feDisplacementMap in="SourceGraphic" scale={5}/><feGaussianBlur stdDeviation={1}/></filter></defs><path d={`M434 352Q${440+reach*38} 339 ${440+reach*87} 348`} fill="none" stroke="#ecc96d" strokeWidth={14} opacity={reach*.7} filter="url(#k3-light-brush)"/></svg>
    {t>=43&&t<59&&<div style={{position:'absolute',left:507,top:297,fontFamily:'Malgun Gothic',fontSize:44,fontWeight:900,color:'#f0d28c',opacity:mix(t,50,59,1,0)}}>탁!</div>}
    <Air frame={frame+400} strength={.75}/>
  </City>;
};
const C06=({frame}:WorldCutProps)=><City frame={frame+480}><AbsoluteFill style={{background:'#110c15',opacity:.42}}/><Room left={123} top={59} width={429} height={435} light={.32}/><Goal close/><Papers x={192} size={104}/><Actor frame={frame} x={355} foot={449} size={300} state="old" angle={-8} light={.84}/><Air frame={frame+500} strength={.8}/></City>;
const C07=({frame}:WorldCutProps)=><City frame={frame+620} blue={mix(frame,20,164,0,.42)}><Room light={.55}/><Goal/><Papers/><Actor frame={frame} x={392} state="old" angle={mix(frame,35,49,-4,-10)}/><Air frame={frame+620} strength={.7}/></City>;
const Morning=({frame,frozen=false}:{frame:number;frozen?:boolean})=><City frame={frame+780} blue={mix(frame,0,112,.42,1)}>
  <Room/><Goal done={mix(frame,53,76)}/><Papers/><Actor frame={frame} x={392} state={frame<79?'old':'startled'} angle={mix(frame,80,94,-3,-10)} still={frozen}/>
  {!frozen&&<Air frame={frame+800} strength={.7}/>}
</City>;
const C08=({frame}:WorldCutProps)=><Morning frame={frame}/>;
const Loss=({frame,frozen=false}:{frame:number;frozen?:boolean})=>{
  const fall=mix(frame,26,70),light=frame<20?1:frame<58?(.45+.2*Math.sin((frame-20)*.28))*mix(frame,20,58,1,.5):mix(frame,58,76,.2,0);
  return <City frame={frame+960} blue={1}>
    <AbsoluteFill style={{background:'#100b15',opacity:mix(frame,0,80,.62,.94)}}/>
    <Room left={123} top={59} width={429} height={435} light={light}/><div style={{opacity:mix(frame,20,80,.5,.025)}}><Goal close done={1}/></div>
    <div style={{opacity:.35+light*.65}}><Papers x={192} size={104}/></div>
    <Actor frame={frame} x={355} foot={449} size={300} state="old" angle={mix(frame,76,91,-6,-13)} chalk={frame<26} still={frozen} light={.12+light*.88}/>
    {frame>=26&&frame<71&&<Chalk x={353+fall*152} y={247+fall*fall*184} h={50} angle={-10+fall*103}/>}
    {frame>=71&&<ChalkPieces frame={frozen?119:frame} x={505} y={431}/>}
    {!frozen&&<Air frame={frame+970} strength={.75}/>}
  </City>;
};
const C10=({frame}:WorldCutProps)=><Loss frame={frame}/>;
const C12=({frame}:WorldCutProps)=>{
  const pull=mix(frame,0,134);
  return <AbsoluteFill style={{background:'#241c32'}}>
    <div style={{position:'absolute',inset:0,filter:`blur(${pull*12}px)`,opacity:mix(frame,0,134,1,.25),transform:`scale(${1-pull*.12})`}}><City frame={frame+1100} blue={1}/></div>
    <svg width={960} height={600} style={{position:'absolute'}}>{windows.map((w,i)=><circle key={i} cx={480+(w.x-480)*(1-pull*.4)} cy={(w.y-frame*.9+620)%620-10} r={mix(frame,0,134,2.8,1)} fill="#91b0c8" opacity={mix(frame,25,100)*(.35+i%3*.13)}/>)}</svg>
    <Actor frame={frame} x={mix(frame,0,134,392,480)} foot={mix(frame,0,134,432,470)} size={mix(frame,0,134,166,55)} state="old" angle={mix(frame,0,134,-12,68)} chalk={false}/><Air frame={frame+1110} strength={.65}/>
  </AbsoluteFill>;
};
export const K3:OpeningWorld={id:'K3',scenes:{C03,C04,C05,C06,C07,C08,C10,C12},backgrounds:{C09:({sourceFrame})=><Morning frame={sourceFrame} frozen/>,C11:({sourceFrame})=><Loss frame={sourceFrame} frozen/>}};
