import type {RealId} from './model';
import {mix,smooth,state,X_PATH} from './model';
type RoomProps={id:RealId;moment:number;frame:number;s:ReturnType<typeof state>};
const Shelf=({id}:{id:RealId})=><g data-prop="bookshelf">
  <path d="M747 93L927 107V358L747 342Z" fill="#0e1010" opacity=".6" transform="translate(5 5)" filter="url(#soft)"/>
  <path d="M747 93L916 105V349L747 337Z" fill="#35271f" stroke="#8a6745" strokeWidth={id==='R1'?4:1.2}/>
  <path d="M916 105L930 98V342L916 349Z" fill="#271c18"/>
  {[0,1,2].map(row=><g key={row}>
    {Array.from({length:8},(_,i)=>{const h=45+(i*11+row*7)%24,x=757+i*19,y=183+row*75+(x-747)*.07;return <g key={i} transform={`translate(${x} ${y}) rotate(${i===6?-6:0})`}>
      <path d={`M0 0V-${h}L${13+i%3} ${-h+1}V1Z`} fill={['#8b7152','#655651','#bc9970','#52604e','#79554a'][i%5]} stroke="#28221b" strokeWidth={id==='R1'?2:.8}/>
      <path d={`M2 -${h-2}V-3M3 -${h-8}h8M3 -9h9`} stroke="#d8c09b" opacity=".34" strokeWidth="1"/>
      <path d={`M12 -${h}V0`} stroke="#161512" opacity=".6"/>
    </g>;})}
    <path d={`M745 ${186+row*75}L919 ${198+row*75}V${205+row*75}L745 ${193+row*75}Z`} fill="url(#wood-edge)"/>
  </g>)}
  <path d="M750 94V335M918 106V349" stroke="#c29c6c" opacity=".3"/>
  <path d="M752 340L750 360M911 351L911 368" stroke="#30221d" strokeWidth="9"/>
  <ellipse cx="834" cy="365" rx="107" ry="12" fill="#100f0d" opacity=".65" filter="url(#penumbra)"/>
</g>;

const Window=({id,moment,frame,s}:RoomProps)=>{
  const cycle=moment===1?frame/134*Math.PI*4:1.7;
  return <g data-prop="window">
    <path d="M77 53L247 58V255L77 272Z" fill="#171717" stroke="#746256" strokeWidth={id==='R1'?6:2}/>
    <path d="M87 64L237 68V246L87 261Z" fill="#8b7b65"/>
    <g clipPath="url(#window-clip)">
      <rect x="87" y="64" width="153" height="200" fill={id==='R1'?'#34303c':'#444447'}/>
      <rect x="87" y="64" width="153" height="200" fill="#dfba79" opacity={(id==='R1'||id==='R3')?s.day*.8:.06}/>
      <circle cx={157+Math.cos(cycle)*61} cy={177-Math.sin(cycle)*70} r="20" fill="#f4d38d" opacity={(id==='R1'||id==='R3')?1:.18}/>
      <path data-prop="moon" transform={`translate(${157-Math.cos(cycle)*61} ${177+Math.sin(cycle)*70})`} d="M0 -19A21 21 0 1 0 12 17A23 23 0 0 1 0 -19" fill="#c8c2b6"/>
      <path d="M80 217Q121 196 157 218T248 210V270H80Z" fill="#242425" opacity=".8"/>
      <path d="M89 193L205 66M99 248L238 102M119 258L240 128" stroke="#fff2d7" strokeWidth="7" opacity=".075"/>
      <rect x="87" y="64" width="153" height="200" fill="#459fff" opacity={s.takeover*(id==='R3'?.9:.38)}/>
    </g>
    <path d="M162 67V254M88 160L236 157" fill="none" stroke="#282322" strokeWidth="9"/>
    <path d="M158 67V252M88 157L236 154" stroke="#8c7862" strokeWidth="2" opacity=".65"/>
    <path d="M76 265L243 248L255 260L74 279Z" fill="url(#wood)" stroke="#2a201b" strokeWidth="2"/>
    <path d="M74 279L255 260V267L74 286Z" fill="#392c23"/>
  </g>;
};

const ClockCalendar=({moment,frame}:RoomProps)=>{
  const t=moment===1?frame*12:frame*.09;
  return <g>
    <g data-prop="wall-clock" transform="translate(696 71)">
      <circle cx="4" cy="5" r="28" fill="#090807" opacity=".6" filter="url(#soft)"/>
      <circle r="28" fill="#352a25" stroke="#a18c6c" strokeWidth="2"/>
      <circle r="23" fill="#c6b694"/>
      {Array.from({length:12},(_,i)=><path key={i} d="M0 -17V-20" transform={`rotate(${i*30})`} stroke="#50453a" strokeWidth="1.7"/>)}
      <path d="M0 3V-17" transform={`rotate(${t})`} stroke="#37342c" strokeWidth="1.7"/>
      <path d="M0 1V-12" transform={`rotate(${t/12+70})`} stroke="#37342c" strokeWidth="2.5"/>
      <circle r="2" fill="#45362b"/>
      <path d="M-16 -13Q-1 -26 17 -11" fill="none" stroke="#fff8dc" strokeWidth="2" opacity=".28"/>
    </g>
    <g data-prop="calendar" transform="translate(686 135)">
      <path d="M-13 -7H34V74H-13Z" fill="#11100e" opacity=".4" transform="translate(3 4)"/>
      <path d="M-13 -7H34V74Q13 69 -13 73Z" fill="url(#paper)" stroke="#655341" strokeWidth="1"/>
      <path d="M-13 -7H34V7H-13Z" fill="#81564a"/>
      <path d="M-3 -12V-1M24 -12V-1" stroke="#b6a88d" strokeWidth="3"/>
      {[0,1,2,3].map(i=><path key={i} d={`M-4 ${19+i*11}H25`} stroke="#8c7b65" strokeWidth="1"/>)}
      {moment===1&&<path d={`M-12 7H33L${32-((frame%27)/27)*23} ${73-((frame%27)/27)*60}Q5 70 -12 72Z`} fill="#e9d8b7" opacity=".8"/>}
    </g>
  </g>;
};

export const Architecture=(p:RoomProps)=>{
  const {id,moment,frame,s}=p;
  const rearBlur=id==='R8'?mix(.35,1.5,s.focus):id==='R2'?.35:id==='R6'?.8:0;
  return <>
    <g data-depth="back" style={{filter:rearBlur?`blur(${rearBlur}px)`:undefined}}>
      <path d="M0 0H960L846 36H113Z" fill="#211c20"/>
      <path d="M0 0L113 36V327L0 407Z" fill="url(#side)"/>
      <path d="M113 36H846V327H113Z" fill="url(#wall)"/>
      {id!=='R1'&&<path d="M113 36H846V327H113Z" fill="#958575" filter="url(#plaster)" opacity=".16"/>}
      <path d="M846 36L960 0V405L846 327Z" fill="url(#side)"/>
      <path d="M0 407L113 327H846L960 405V600H0Z" fill="url(#floor)"/>
      <path d="M0 407L113 327H846L960 405M113 36H846M113 36V327M846 36V327" stroke="#c5a07c" opacity=".18" fill="none" strokeWidth={id==='R1'?3:1.5}/>
      <path d="M113 319H846V328H113Z" fill="#342923"/>
      {Array.from({length:17},(_,i)=>{const bottom=-700+i*146;return <path key={i} d={`M${520+(bottom-520)*.38} 327L${bottom} 600`} stroke="#151512" strokeWidth={id==='R1'?2:1.2} opacity=".6"/>;})}
      {[354,391,444,521].map(y=><path key={y} d={`M0 ${y}H960`} stroke="#191813" opacity=".45"/>)}
      {id!=='R1'&&<path d="M0 407L113 327H846L960 405V600H0Z" fill="url(#woodgrain)" opacity=".65"/>}
      <Window {...p}/>
      {/* Neutral moonlight is deliberately low saturation; saturated blue has an AI cause. */}
      <g data-window-light data-travel={s.lightTravel} data-daylight={s.day} opacity={id==='R3'?.25+s.day*.29:id==='R1'?.16:.07}>
        <path d={`M91 258L235 245L${735+s.lightTravel} ${490-s.day*17}L${250+s.lightTravel} ${478-s.day*17}Z`} fill={s.takeover>.05?'#62b7ff':'#d6c8a7'}/>
        <path d={`M161 251L${494+s.lightTravel} ${484-s.day*17}M${142+s.lightTravel*.25} 308L${368+s.lightTravel*.5} 326`} stroke="#292723" strokeWidth={10+(1-s.day)*7}/>
      </g>
      <Shelf id={id}/>
      <ClockCalendar {...p}/>
      <path data-prop="curtain" d="M39 41Q57 50 77 41L91 292Q70 280 45 298Z" fill="url(#cloth)" stroke="#211d20" strokeWidth="2"/>
      <path d="M48 51Q57 152 54 283M70 49Q66 180 82 282" fill="none" stroke="#ae9b84" opacity=".16"/>
      <g data-prop="plant" transform="translate(126 256)">
        <ellipse cx="2" cy="20" rx="28" ry="5" fill="#151312" opacity=".65"/>
        <path d="M-21 -9L-16 20H15L22 -9Z" fill="#7d5745" stroke="#33261f" strokeWidth="2"/>
        <ellipse cy="-9" rx="22" ry="6" fill="#302b22" stroke="#ac7c5e" strokeWidth="2"/>
        <path d="M0 -8Q-8 -43 5 -78" fill="none" stroke="#687253" strokeWidth="3"/>
        {[0,1,2,3].map(i=><path key={i} d={`M0 ${-20-i*14}q${i%2?36:-34} -24 ${i%2?29:-24} -7q-7 17 ${i%2?-29:24} 7`} fill={i%2?'#78856a':'#46543d'} stroke="#26382b" strokeWidth=".7"/>)}
        <path d="M-13 -2L-10 15" stroke="#c39470" opacity=".45"/>
      </g>
      <g data-prop="chalkboard">
        <rect x="310" y="63" width="364" height="226" rx="4" fill="#0e1010" opacity=".6" transform="translate(4 6)" filter="url(#soft)"/>
        <rect x="310" y="63" width="364" height="226" rx="4" fill="url(#wood-edge)" stroke="#241c1a" strokeWidth={id==='R1'?5:2}/>
        <rect x="323" y="74" width="336" height="202" rx="2" fill="url(#board)" stroke="#b39360" strokeOpacity=".32"/>
        {id!=='R1'&&<rect x="324" y="75" width="334" height="201" fill="#839082" filter="url(#fibers)" opacity=".10"/>}
        <g clipPath="url(#board-clip)" stroke="#ced0b6" fill="none" strokeWidth="1.2" opacity=".15">
          {Array.from({length:12},(_,i)=><path key={i} d={`M${330+i%3*103} ${95+Math.floor(i/3)*45}q40 -5 77 3m-74 5q34 -5 63 0`}/>)}
        </g>
        <g fill="#b9c2a9" fontFamily="Georgia, serif" fontStyle="italic" opacity={moment===0?.45:.68}>
          {['∫ f','∂','∞','f ∘ g','∑','∃','lim f','λ','∴','∫'].map((mark,i)=><text key={i} x={i<5?337+(i%2)*55:593+(i%2)*29} y={102+(i%5)*36} fontSize={i%2?16:20}>{mark}</text>)}
        </g>
        <path d="M310 281H674V290H310Z" fill="url(#wood)"/>
        <path d="M334 282h48m164 0h37" stroke="#acb29c" strokeWidth="2" opacity=".45"/>
      </g>
      {id==='R4'&&<g data-cast-shadow data-shadow-opacity={s.shadow} opacity={s.shadow} filter="url(#soft)" transform={`translate(315 282) skewX(-15) rotate(${s.shadowBend}) scale(${s.shadowScale})`}><path d={X_PATH} fill="#090809"/></g>}
    </g>
    {id==='R6'&&<path d="M24 452L916 452L947 477L84 492Z" fill="url(#wood-edge)" stroke="#b79d75" strokeWidth="2"/>}
  </>;
};

const Papers=({x,y,n,age,id}:{x:number;y:number;n:number;age:number;id:RealId})=><g data-prop="paper-towers">
  <ellipse cx={x+10} cy={y+8} rx="70" ry="8" fill="#120e0a" opacity=".7" filter="url(#penumbra)"/>
  {Array.from({length:n},(_,i)=>{const reveal=smooth(age,Math.max(0,(i-2)/n),Math.min(1,(i+2)/n));return <g key={i} opacity={reveal} transform={`translate(${x+Math.sin(i*6)*3} ${y-i*5.5-(1-reveal)*10})`}>
    <path d="M-49 0L40 -5L62 6L-55 12Z" fill="url(#paper)" stroke="#3e3023" strokeWidth={id==='R1'?1.5:.7}/>
    <path d="M-54 12Q8 10 62 6V9Q14 14 -54 15Z" fill="#8d795f"/>
    <path d="M-45 2Q-7 -1 36 -2M-40 4L19 1M-41 6L28 2" stroke="#84705a" strokeWidth=".7" opacity=".75"/>
    <path d="M40 -5Q41 1 53 3L62 6" stroke="#f8edd4" fill="none" opacity=".65"/>
    {id!=='R1'&&i%4===0&&<path d="M-49 0L40 -5L62 6L-55 12Z" fill="#ecddba" filter="url(#fibers)" opacity=".24"/>}
  </g>;})}
</g>;

export const Desk=(p:RoomProps)=>{
  const {id,moment,frame,s}=p,night=id==='R5';
  const focusBlur=id==='R8'&&moment===1?mix(1.5,.1,s.focus):0;
  const lampX=id==='R4'?614:289,lampY=id==='R4'?337:276;
  return <g data-depth="middle" style={{filter:focusBlur?`blur(${focusBlur}px)`:undefined}}>
    <path d="M152 379L675 383L818 462L214 471Z" fill="#0c0b09" opacity=".56" filter="url(#penumbra)"/>
    <path d="M159 380L183 380L177 487L157 487ZM629 382H651L662 489H640Z" fill="url(#wood-edge)" stroke="#241b16" strokeWidth="2"/>
    <path d="M192 318L203 320V441H191ZM580 322H592V441H581Z" fill="#38291d"/>
    <path d="M170 432L650 434V447L170 445Z" fill="#422c1e"/>
    <path data-prop="desk" d={`M193 ${id==='R6'?289:312}H599L690 376H130Z`} fill="url(#wood)" stroke="#201713" strokeWidth={id==='R1'?4:1.2}/>
    {id!=='R1'&&<g clipPath="url(#desk-clip)"><rect x="130" y="286" width="560" height="90" fill="url(#woodgrain)"/>
      <path d="M172 356Q343 333 637 352M201 318Q374 327 593 314M145 368Q369 360 674 369" fill="none" stroke="#d2ad71" strokeWidth=".8" opacity=".5"/>
    </g>}
    <path d="M130 376H690V390L130 392Z" fill="url(#wood-edge)" stroke="#211812" strokeWidth={id==='R1'?3:1}/>
    <path d="M132 377H688" stroke="#e0b880" opacity=".65" strokeWidth="1.5"/>
    <path d="M323 392H521V421H323Z" fill="#513822" stroke="#9a7147" strokeWidth=".6"/>
    <path d="M399 402H444V409H399Z" fill="#2b231d"/><path d="M404 403H438" stroke="#b29a70" strokeWidth="1.4"/>
    <ellipse cx={night?418:lampX+67} cy="353" rx={id==='R4'?116:199} ry="44" fill="url(#warm)" opacity={night?s.emission:s.lamp*(1-.82*s.takeover)}/>
    <Papers x={215} y={350} n={moment===0?4:22} age={moment===0?1:moment===1?Math.max(.12,s.age):1} id={id}/>
    <Papers x={587} y={354} n={moment===0?3:16} age={moment===0?1:moment===1?Math.max(.16,s.age):1} id={id}/>
    <path d="M335 355Q376 337 419 351L460 372Q398 362 350 373Z" fill="url(#paper)" stroke="#746047" strokeWidth=".7"/>
    <path d="M339 356Q378 343 417 353M355 361Q388 351 422 360M364 366Q398 357 435 367" fill="none" stroke="#9c8565" opacity=".7"/>
    <g data-prop="lamp" data-lamp-strength={s.lamp*(1-s.takeover*.86)}>
      <ellipse cx={lampX-12} cy="352" rx="32" ry="7" fill="#110f0c" opacity=".6"/>
      <ellipse cx={lampX-15} cy="347" rx="27" ry="6" fill="url(#ceramic)" stroke="#34251a" strokeWidth="2"/>
      <path d={`M${lampX-15} 346V322L${lampX+11} ${lampY+4}`} fill="none" stroke="#1a1713" strokeWidth="9"/>
      <path d={`M${lampX-17} 345V322L${lampX+9} ${lampY+2}`} fill="none" stroke="#b39463" strokeWidth="3"/>
      <circle cx={lampX-15} cy="322" r="5" fill="#51442d" stroke="#c0a46f"/>
      <path d={`M${lampX-14} ${lampY-15}Q${lampX+10} ${lampY-40} ${lampX+34} ${lampY-13}L${lampX+48} ${lampY+5}Q${lampX+12} ${lampY+18} ${lampX-25} ${lampY+4}Z`} fill="url(#ceramic)" stroke="#3b2b1c" strokeWidth={id==='R1'?3:1}/>
      <ellipse cx={lampX+12} cy={lampY+5} rx="35" ry="7" fill={night?'#5a503d':'#ffe2a4'} opacity={night?.4:1-s.takeover*.76}/>
      <path d={`M${lampX-21} ${lampY+9}L${lampX-130} 371H${lampX+201}L${lampX+45} ${lampY+9}Z`} fill="#f7cc83" opacity={s.lamp*(1-s.takeover)*.07}/>
    </g>
    <g data-prop="mugs" data-count={moment===0?1:moment===1?1+Math.floor(s.age*2.99):3}>
      {[0,1,2].map(i=>{const a=i===0?1:moment===0?0:moment===1?smooth(frame,20+i*24,32+i*24):1;return <g key={i} opacity={a} transform={`translate(${494+i*30} ${353-i%2*9})`}>
        <ellipse cy="4" rx="17" ry="4" fill="#15100d" opacity=".6"/>
        <path d="M11 -17Q29 -18 23 -3L11 -1" fill="none" stroke="#af8e65" strokeWidth="4"/>
        <path d="M-12 -23H13L10 2Q0 7 -10 2Z" fill="url(#ceramic)" stroke="#45352a" strokeWidth={id==='R1'?2:.7}/>
        <ellipse cy="-23" rx="12" ry="4" fill="#392c21" stroke="#d5b78e" strokeWidth="1.5"/>
        <path d="M-7 -17V-5" stroke="#eadac0" strokeWidth="2" opacity=".5"/>
        <path data-steam data-steam-strength={moment===1?1-smooth(frame,24,112):moment===0?1:0} d={`M-3 -29q${Math.sin(frame/16)*7} -10 0 -16t2 -16`} stroke="#dfc8a8" strokeWidth="1.5" opacity={(moment===1?1-smooth(frame,24,112):moment===0?1:0)*.38} fill="none" filter="url(#dustblur)"/>
      </g>;})}
    </g>
    <path d={`M193 ${id==='R6'?289:312}H599L690 376H130Z`} fill="url(#blue-reflect)" opacity={id==='R7'?.65:.4}/>
    <path d="M132 377H688M157 392V486M660 392V487" stroke="#7cb9ff" opacity={s.takeover*.5} strokeWidth="1.5"/>
  </g>;
};

export const Foreground=({id,moment,frame,s}:RoomProps)=>{
  const blur=id==='R8'?mix(.2,3.3,s.focus):id==='R6'?3:id==='R1'?0:1.7;
  return <g data-depth="front" style={{filter:`blur(${blur}px)`}}>
    <g data-prop="chair" transform="translate(80 388) rotate(-8)">
      <path d="M-40 -22Q0 -35 39 -15L36 56L-39 49Z" fill="#493e32" stroke="#211b17" strokeWidth="6"/>
      <path d="M-31 -14Q0 -24 30 -11L27 41L-30 38Z" fill="url(#cloth)"/>
      <path d="M-39 48L47 57L39 77L-52 70Z" fill="url(#wood)" stroke="#211b17" strokeWidth="5"/>
      <path d="M-42 71L-51 125M35 76L42 132" stroke="#33271e" strokeWidth="9"/>
    </g>
    <g transform="translate(814 455)">
      {[0,1,2].map(i=><g key={i} transform={`translate(${i*4} ${-i*18}) rotate(${i%2?3:-3})`}>
        <path d="M-72 0L40 -16L84 2L-32 23Z" fill={i%2?'#695246':'#4b4d3d'} stroke="#151512" strokeWidth="3"/>
        <path d="M-32 23L84 2V14L-32 35Z" fill="url(#paper)" stroke="#312a21"/>
        <path d="M-72 0L-32 23V35L-72 12Z" fill="#6c4e34"/>
      </g>)}
    </g>
    {Array.from({length:12},(_,i)=><circle key={i} cx={(i*147+frame*.21)%960} cy={430-((i*97+frame*.18)%370)} r={.7+i%3*.7} fill="#dfc9a4" opacity=".12"/>)}
  </g>;
};
