// Pure geometry shared by the rendered layers and the per-frame coordinate checks.
export const lerp10=(f:number,a:number,b:number,x=0,y=1)=>x+(y-x)*Math.max(0,Math.min(1,(f-a)/(b-a)));
const smooth10=(f:number,a:number,b:number)=>{const t=lerp10(f,a,b);return t*t*(3-2*t);};
export const runnerStart10=(i:number)=>140+Math.max(i*26-10,Math.min(100,(i+1)*26+10))*15+(i%2?27:-27);
export const runnerState10=(f:number)=>{
 const t=smooth10(f,100,125),award=lerp10(f,105,125);
 const x={x:runnerStart10(1)+(1400-runnerStart10(1))*t,foot:lerp10(t,0,1,392-Math.abs(Math.sin(100*.29+1))*18,403),size:2+.1*t,angle:lerp10(t,0,1,Math.sin(100*.29+1)*.04,-.035)};
 const gray=[0,2,3].map(i=>{
  const hop=Math.abs(Math.sin(f*.29+i))*18;
  const initialPivot=394-Math.abs(Math.sin(100*.29+i))*18;
  const pivot=lerp10(f,100,i===2?110:125,initialPivot,i===2?240:300);
  return {i,x:lerp10(f,100,145,runnerStart10(i),i===0?600:i===2?1190:1815),foot:pivot+hop-2,f,size:lerp10(f,100,145,1,.7),dim:lerp10(f,114,142),opacity:1-lerp10(f,145,190)};
 });
 return {x,gray,pan: f<=100?lerp10(f,0,100,0,1010):f<=125?lerp10(f,100,125,1010,1120):lerp10(f,125,200,1120,1133),award,xLayerCount:1};
};
export type Bounds10={left:number;right:number;top:number;bottom:number};
export const grayBounds10=(r:ReturnType<typeof runnerState10>['gray'][number]):Bounds10=>{
 const elastic=1+Math.sin(r.f*.58+r.i)*.09,angle=Math.sin(r.f*.29+r.i)*.04;
 const pivot=r.foot-Math.abs(Math.sin(r.f*.29+r.i))*18+2;
 const corners=[[-48,-88],[48,-88],[-48,0],[48,0]].map(([x,y])=>{const a=x*r.size/elastic,b=y*r.size*elastic;return {x:r.x+a*Math.cos(angle)-b*Math.sin(angle),y:pivot+a*Math.sin(angle)+b*Math.cos(angle)};});
 return {left:Math.min(...corners.map(p=>p.x)),right:Math.max(...corners.map(p=>p.x)),top:Math.min(...corners.map(p=>p.y)),bottom:Math.max(...corners.map(p=>p.y))};
};
export const protectedBounds10=(f:number)=>{
 const {x}=runnerState10(f),a=x.angle;
 const corners=[[-19.5,-40],[19.5,-40],[-19.5,0],[19.5,0]].map(([h,v])=>({x:x.x+x.size*(h*Math.cos(a)-v*Math.sin(a)),y:x.foot+x.size*(h*Math.sin(a)+v*Math.cos(a))}));
 const rise=f<=108?130:f<=120?lerp10(f,108,120,130,-12):f<=126?lerp10(f,120,126,-12,5):lerp10(f,126,132,5,0);
 return {
  // Entire transformed sprite bounds, expanded by 60px on every side (stricter than the torso alone).
  xBody:{left:Math.min(...corners.map(p=>p.x))-60,right:Math.max(...corners.map(p=>p.x))+60,top:Math.min(...corners.map(p=>p.y))-60,bottom:Math.max(...corners.map(p=>p.y))+60},
  podium:{left:1580-86*1.08,right:1580+86*1.08,top:350+rise-21*1.08,bottom:350+rise+78*1.08},
  trophy:{left:1580-50*1.08,right:1580+50*1.08,top:350+rise-87*1.08,bottom:350+rise-18*1.08},
  board:{left:1456.5,right:1803.5,top:76.5,bottom:218.5},
 };
};
