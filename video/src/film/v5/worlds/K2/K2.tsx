import type {CSSProperties, ReactNode} from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Air, ChalkPieces, mix} from '../../Common';
import type {OpeningWorld, WorldCutProps} from '../../world';

const image=(name:string)=>staticFile(`art/film-v5/K2/originals/${name}.png`);
const Plate=({name,style}:{name:string;style?:CSSProperties})=><Img src={image(name)} style={{position:'absolute',width:960,height:600,...style}}/>;
const Chalk=({x,y,h,angle=-12}:{x:number;y:number;h:number;angle?:number})=><Img src={staticFile('art/film-v5/K1/originals/08-chalk.png')} style={{position:'absolute',left:x-h/6,top:y-h,width:h/3,height:h,transform:`rotate(${angle}deg)`,transformOrigin:'50% 95%'}}/>;
const Actor=({frame,x=310,foot=464,size=170,state='young',angle=0,chalk=true,still=false}:{frame:number;x?:number;foot?:number;size?:number;state?:'young'|'old'|'startled';angle?:number;chalk?:boolean;still?:boolean})=><div style={{position:'absolute',left:x-size/2,top:foot-size,width:size,height:size,transformOrigin:'50% 93%',transform:`rotate(${angle}deg) scaleY(${1+Math.sin(frame/(state==='young'?21:49))*(state==='young'?.008:.003)})`}}>
  <Img data-v5-x src={image(state==='young'?'06-x-young':state==='old'?'07-x-old':'08-x-startled')} style={{width:size,height:size}}/>
  {chalk&&<Chalk x={size*.5} y={size*.31} h={size*(state==='young'?.28:.17)}/>}
</div>;
const Flower=({x,foot,h,frame,opacity=1}:{x:number;foot:number;h:number;frame:number;opacity?:number})=><Plate name="04-glass-flower" style={{left:x-h/3,top:foot-h,width:h*2/3,height:h,opacity,transform:`rotate(${Math.sin(frame/55+x)*1.3}deg)`,transformOrigin:'50% 95%'}}/>;
const Field=({frame,blue='none',includeBase=true}:{frame:number;blue?:'none'|'partial'|'all';includeBase?:boolean})=><AbsoluteFill>
  {includeBase&&<Plate name="01-meadow"/>}
  {blue==='all'&&Array.from({length:160},(_,i)=>{const row=Math.floor(i/20),col=i%20,h=24+row*15+Math.sin(i*13)*6;return <Flower key={i} x={col*52+(row%2)*25-10+Math.sin(i*17)*8} foot={220+row*48+Math.cos(i*11)*8} h={h} frame={frame+i*7}/>;})}
  {blue==='partial'&&Array.from({length:12},(_,i)=><Flower key={i} x={90+(i%4)*245+(i%3)*9} foot={210+Math.floor(i/4)*10} h={31+Math.floor(i/4)*5} frame={frame+i} opacity={mix(frame,22+i*9,37+i*9)}/>)}
</AbsoluteFill>;
const Pot=({x=580,top=218,size=260,done=false}:{x?:number;top?:number;size?:number;done?:boolean})=><div style={{position:'absolute',left:x-size/2,top,width:size,height:size}}>
  <Plate name="03-pot" style={{width:size,height:size}}/>
  <svg width={size} height={size} style={{position:'absolute',inset:0}}><rect x={size*.315} y={size*.51} width={size*.37} height={size*.145} rx={3} fill={done?'#6686b744':'none'} stroke={done?'#84b6de':'#f6da80'} strokeWidth={2} strokeDasharray={done?undefined:'5 6'}/></svg>
</div>;
const Foreground=({frame}:{frame:number})=><Plate name="10-foreground" style={{top:70,opacity:.65,transform:`translate(${Math.sin(frame/70)*7}px,${Math.cos(frame/100)*3}px)`,filter:'blur(1px)'}}/>;
const Garden=({frame,children,night=false,blue='none',lift=0,foreground=true}:{frame:number;children?:ReactNode;night?:boolean;blue?:'none'|'partial'|'all';lift?:number;foreground?:boolean})=><AbsoluteFill style={{background:'#574125'}}>
  <div style={{position:'absolute',inset:0,filter:night?'brightness(.25) saturate(.3)':undefined,transform:`translateY(${lift*.025}px) scale(1.04)`}}><Field frame={frame} blue="none"/></div>
  {blue!=='none'&&<div style={{position:'absolute',inset:0,transform:`translateY(${lift*.025}px) scale(1.04)`}}><Field frame={frame} blue={blue} includeBase={false}/></div>}
  <div style={{position:'absolute',inset:0,transform:`translateY(${lift}px)`}}>
    <Plate name="02-wall-terrace" style={{top:-25,height:650,filter:night?'brightness(.3) saturate(.4)':undefined}}/>
    {children}{foreground&&<Foreground frame={frame}/>}
  </div>
</AbsoluteFill>;
const Can=({x,foot=468,size=110,angle=0}:{x:number;foot?:number;size?:number;angle?:number})=><Plate name="05-watering-can" style={{left:x-size*.75,top:foot-size,width:size*1.5,height:size,transform:`rotate(${angle}deg)`}}/>;
const Seasons=({frame}:{frame:number})=>{
  const phase=Math.floor(frame/38);
  return <><AbsoluteFill style={{background:phase===1?'radial-gradient(ellipse at 20% 0%,#fff0b466,transparent 70%)':phase===2?'linear-gradient(#a35a3030,#b16d3925)':phase===3?'linear-gradient(#e5dfd345,#f1e7da77)':'#665b5d22'}}/>
    <svg width={960} height={600} style={{position:'absolute',inset:0}}>{Array.from({length:50},(_,i)=>{const x=(i*173.1+frame*(phase===0?1:.4))%980,y=(i*71.3+frame*(phase===0?9:2))%620-20;return phase===0?<path key={i} d={`M${x} ${y}l-5 18`} stroke="#e9e0b9" opacity={.4}/>:phase===2?<path key={i} d="M-6 0Q0 -9 6 0Q0 8 -6 0" fill={i%2?'#c98636':'#9d522e'} opacity={.6} transform={`translate(${x} ${y}) rotate(${frame+i*30})`}/>:phase===3?<circle key={i} cx={x} cy={y} r={2+i%3} fill="#f0e6da" opacity={.6}/>:null;})}</svg>
  </>;
};
const C03=({frame}:WorldCutProps)=><AbsoluteFill style={{transform:`scale(${1+frame*.0002})`,transformOrigin:'55% 58%'}}><Garden frame={frame}><Pot/><Actor frame={frame} size={148} x={340} angle={-7}/><Air frame={frame+100} strength={.7}/></Garden></AbsoluteFill>;
const C04=({frame}:WorldCutProps)=><Garden frame={frame+180}>
  <Seasons frame={frame}/><Pot/>{[0,1,2,3].map(i=><div key={i} style={{opacity:mix(frame,i*32,i*32+15)}}><Can x={750+i%2*80} foot={470-Math.floor(i/2)*75} size={95} angle={i%2?17:-9}/></div>)}
  <Actor frame={frame} x={330} size={166} angle={Math.sin(frame/31)*5} state={frame<100?'young':'old'}/><Air frame={frame+200} strength={.7}/>
</Garden>;
const C05=({frame}:WorldCutProps)=>{
  const t=frame%75,grow=mix(t,5,39),wilt=mix(t,42,59);
  return <Garden frame={frame+330}><Pot top={195} size={300}/><Can x={814}/>
    <Plate name="09-sprout" style={{left:535,top:253-92*grow,width:92,height:122*grow,opacity:t<42?1:mix(t,47,65,1,0),filter:`saturate(${1-wilt}) sepia(${wilt})`,transform:`rotate(${wilt*65}deg) scaleY(${1-wilt*.75})`,transformOrigin:'50% 80%'}}/>
    <Actor frame={frame} x={330} size={196} state="old" angle={t<42?-7:mix(t,47,60,-7,3)}/>
    {t>=43&&t<59&&<div style={{position:'absolute',left:650,top:230,fontSize:44,fontWeight:900,fontFamily:'Malgun Gothic',color:'#f8e8b4',WebkitTextStroke:'1px #654326',opacity:mix(t,50,59,1,0)}}>탁!</div>}
    <Air frame={frame+350} strength={.75}/>
  </Garden>;
};
const C06=({frame}:WorldCutProps)=><Garden frame={frame+480} night><Pot x={624} top={193} size={300}/><Can x={815} size={100}/><Actor frame={frame} x={321} size={305} state="old" angle={-8}/><Air frame={frame+480} strength={.8}/></Garden>;
const C07=({frame}:WorldCutProps)=><Garden frame={frame} night blue="partial"><Pot/><Can x={808}/><Actor frame={frame} x={330} size={184} state="old" angle={mix(frame,44,58,-3,-11)}/><Air frame={frame+620} strength={.7}/></Garden>;
const Morning=({frame,frozen=false}:{frame:number;frozen?:boolean})=>{
  const lift=frame<55?mix(frame,0,55,0,360):frame<95?360:mix(frame,95,149,360,0);
  return <><AbsoluteFill style={{filter:'brightness(.65)'}}><Garden frame={frame+780} blue="all" lift={lift}>
    <Pot done/><Flower x={580} foot={279} h={174} frame={frame}/><Can x={808}/>
    <Actor frame={frame} x={330} size={184} state={frame<25?'old':'startled'} angle={mix(frame,28,44,-3,-10)} still={frozen}/>
  </Garden></AbsoluteFill>
    {!frozen&&<Air frame={frame+800} strength={.7}/>}
  </>;
};
const C08=({frame}:WorldCutProps)=><Morning frame={frame}/>;
const Loss=({frame,frozen=false}:{frame:number;frozen?:boolean})=>{
  const t=mix(frame,26,70);
  return <><AbsoluteFill style={{filter:`saturate(${mix(frame,25,100,1,.35)})`}}><Garden frame={frame+960} blue="all">
    <Pot x={650} top={255} size={340} done/><Flower x={650} foot={326} h={180} frame={frame}/><Can x={825}/>
    <Actor frame={frame} x={330} size={303} state="old" angle={mix(frame,76,91,-5,-13)} chalk={frame<26} still={frozen}/>
  </Garden></AbsoluteFill>
    {frame>=26&&frame<71&&<Chalk x={326+t*227} y={252+t*t*91} h={52} angle={-12+t*88}/>}
    {frame>=71&&<ChalkPieces frame={frozen?119:frame} x={554} y={344}/>}
    {frame>=72&&frame<88&&<div style={{position:'absolute',left:540,top:289,fontSize:44,fontWeight:900,fontFamily:'Malgun Gothic',color:'#f9e7b3',WebkitTextStroke:'1px #654326',opacity:mix(frame,80,88,1,0)}}>쨍!</div>}
    {!frozen&&<Air frame={frame+970} strength={.75}/>}
  </>;
};
const C10=({frame}:WorldCutProps)=><Loss frame={frame}/>;
const C12=({frame}:WorldCutProps)=>{
  const pull=mix(frame,20,125);
  return <AbsoluteFill style={{background:'#34263a'}}>
    <div style={{position:'absolute',inset:0,opacity:mix(frame,20,120,1,0),filter:`blur(${pull*7}px)`}}><Garden frame={frame+1100} blue="all"><Pot done/></Garden></div>
    <Actor frame={frame} x={mix(frame,20,134,330,480)} foot={mix(frame,20,134,465,470)} size={mix(frame,20,134,184,55)} state="old" angle={mix(frame,20,134,-12,65)} chalk={false}/>
    <svg width={960} height={600} style={{position:'absolute'}}><defs><linearGradient id="k2-petal"><stop stopColor="#aecce7"/><stop offset=".5" stopColor="#658eb9"/><stop offset="1" stopColor="#385a87"/></linearGradient></defs>
      {Array.from({length:64},(_,i)=>{const a=i*2.399+frame*.032,r=(70+(i%9)*49)*(1-pull*.7),s=.6+(i%5)*.21;return <path key={i} d="M-11 0Q-9 -19 0 -24Q13 -14 11 0Q4 10 -11 0Z" fill="url(#k2-petal)" stroke="#bed4df" strokeWidth={.8} opacity={mix(frame,2,29)*(.45+i%3*.15)} transform={`translate(${480+Math.cos(a)*r} ${300+Math.sin(a)*r*.7}) rotate(${a*57}) scale(${s*(1-pull*.55)})`}/>;})}
    </svg><Air frame={frame+1100} strength={.65}/>
  </AbsoluteFill>;
};
export const K2:OpeningWorld={id:'K2',scenes:{C03,C04,C05,C06,C07,C08,C10,C12},backgrounds:{C09:({sourceFrame})=><Morning frame={sourceFrame} frozen/>,C11:({sourceFrame})=><Loss frame={sourceFrame} frozen/>}};
