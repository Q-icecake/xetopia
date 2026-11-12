import {WideFrame,X,Blank,AI,Books,Chalk,power,fatigue,type MomentProps} from './common';
export const M=({moment,frame}:MomentProps)=>{
  const p=power(moment,frame),loss=fatigue(moment,frame);
  return <WideFrame id="M" moment={moment} frame={frame}>
    <defs><filter id="M-bleed"><feGaussianBlur stdDeviation={1.4}/></filter><filter id="M-dry"><feTurbulence baseFrequency=".035 .19" numOctaves={2} seed={22}/><feDisplacementMap in="SourceGraphic" scale={5}/></filter></defs>
    <g filter="url(#M-dry)" opacity={1-loss*.5}>
      <path d="M122 438Q249 424 374 439T757 443L828 451Q483 437 147 451Z" fill="#2c2924" opacity={.5}/>
      <path d="M161 427Q247 409 342 427M651 443Q722 427 794 440" stroke="#2c2924" strokeWidth={2} fill="none" opacity={.35}/>
      <path d="M473 114Q499 105 544 120M549 134Q557 188 548 237" stroke="#61584b" strokeWidth={3} opacity={.17} fill="none"/>
      {Array.from({length:14},(_,i)=><path key={i} d={`M${120+i*31} ${448+i%3}Q${200+i*23} ${438+i%5} ${350+i*28} ${449+i%4}`} stroke="#f1eadb" strokeWidth={.5+i%2} opacity={.65} fill="none"/>)}
    </g>
    <g opacity={p*.62} filter="url(#M-dry)" transform={`translate(490 214) scale(${.2+.8*p}) translate(-490 -214)`}>
      <path d="M246 224Q284 148 373 167Q419 96 506 127Q599 94 650 158Q729 157 765 226L711 243 748 261Q653 307 563 276Q494 325 404 289L322 304 346 276Q272 286 246 224Z" fill="#407ca6" opacity={.37} filter="url(#M-bleed)"/>
      <path d="M306 218Q442 155 635 211L723 236Q594 212 493 256L349 273 398 244Z" fill="#245f8e" opacity={.23}/>
      {Array.from({length:16},(_,i)=><path key={i} d={`M${298+i*7} ${221+i*3}Q481 ${171+i*6} ${698-i*5} ${231+i*2}`} stroke={i%3?'#376c93':'#f1eadb'} strokeWidth={i%3?1.2:2.5} opacity={.36} fill="none"/>)}
    </g>
    <g filter="url(#M-dry)" opacity={1-p*.13-loss*.2}><Books id="M" moment={moment} frame={frame} x={611} y={432}/></g>
    <g filter="url(#M-dry)"><Blank id="M" moment={moment} frame={frame}/></g>
    <X id="M" moment={moment} frame={frame} size={moment===0?.66:.85}/>
    {moment===3&&<g filter="url(#M-dry)"><AI id="M" frame={frame} size={115}/></g>}
    <Chalk id="M" moment={moment} frame={frame}/>
    <ellipse cx={190+Math.sin(frame/75)*4} cy={368} rx={72+Math.sin(frame/41)*5} ry={18} fill="#8c806e" opacity={.045} filter="url(#M-bleed)"/>
  </WideFrame>;
};
