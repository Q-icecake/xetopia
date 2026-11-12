// T08: one room, fixed story beats; only materials, exposure and motivated light vary.
export const REAL_IDS = ['R1','R2','R3','R4','R5','R6','R7','R8'] as const;
export type RealId = typeof REAL_IDS[number];
export const REAL_NAMES: Record<RealId,string> = {
  R1:'draft-10 다듬기',R2:'램프 서재',R3:'창 빛 시계',R4:'벽 그림자',
  R5:'X가 빛',R6:'미니어처 모형',R7:'3D 애니메이션 영화풍',R8:'다큐 카메라',
};
export const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
export const ramp=(f:number,a:number,b:number)=>Math.max(0,Math.min(1,(f-a)/(b-a)));
export const smooth=(f:number,a:number,b:number)=>{const t=ramp(f,a,b);return t*t*(3-2*t);};
export const X_PATH='M-36 -89C-50 -106 -30 -119 -17 -104L0 -84L18 -105C32 -121 51 -106 39 -89L18 -61L43 -27C56 -8 33 7 19 -10L0 -33L-20 -10C-35 7 -56 -10 -42 -27L-19 -61Z';
export const propsList=['desk','paper-towers','chalkboard','wall-clock','window','moon','plant','bookshelf','mugs','calendar','lamp','chair','curtain'] as const;
export function state(id:RealId,m:number,f:number){
  const age=m===0?0:m===1?f/134:1;
  const quiet=(m===2||m===4)&&f>=104;
  const cameraFrame=(m===2||m===4)?Math.min(f,104):f;
  const takeover=m===3?smooth(f,88,108):m===4?.65:0;
  const emission=id==='R5'?(m===4?1-smooth(f,76,104):m===3?(1-takeover)*.4:mix(1,.4,age)):1;
  const lamp=id==='R5'?0:id==='R6'?.45:id==='R4'?.85:1;
  const day=m===1?(1+Math.cos(f/134*Math.PI*3))/2:.12;
  const shakeX=id==='R8'?1.1*Math.sin(cameraFrame/23):0;
  const shakeY=id==='R8'?.65*Math.sin(cameraFrame/31+1):0;
  const zoom=id==='R7'?1+cameraFrame/134*.027:id==='R8'?1.012:1+cameraFrame/134*.012;
  const focus=id==='R8'&&m===1?smooth(f,24,108):1;
  return {age,quiet,cameraFrame,takeover,emission,lamp,day,shakeX,shakeY,zoom,focus,
    filled:m===4||m===3&&f>=88,aiX:-280+8*f,aiY:184,
    shadow:id==='R4'?(1-takeover)*.76:0,
    shadowScale:mix(2.35,1.7,age),shadowBend:mix(-7,14,age),
    lightTravel:id==='R3'&&m===1?mix(-130,335,f/134):50,
    exposure:id==='R8'&&m===3?1+.22*smooth(f,88,94)-.22*smooth(f,94,112):1,
    ageLean:age*7+(m===3?smooth(f,94,106)*5:m===4?5+smooth(f,0,94)*7:0),
  };
}
