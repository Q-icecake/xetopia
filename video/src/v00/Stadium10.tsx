import {cloneElement,type ReactElement} from 'react';
import {X} from '../shared/Comic';
import {Runner8} from './Art8';
import {Stadium8} from './Stadium8';
import {Stadium9} from './Stadium9';
import {runnerState10} from './runner-state10';
// Retire the same B1a symbols; keep every background/award/effect element from draft9.
export const Stadium10=({f}:{f:number})=>{
 if(f<100||f>=190)return <Stadium9 f={f}/>;
 const base=(f<105?Stadium8({f}):Stadium9({f})) as ReactElement<{children:ReactElement[]}>;
 const outer=base.props.children;
 const world=outer[1] as ReactElement<{children:unknown[]}>;
 if(world.props.children.length!==4)throw Error('Unexpected frozen stadium layer contract');
 const {x,gray,award}=runnerState10(f);
 const singleX=<div key="x10" data-x10="single" style={{opacity:1}}><div style={{filter:`drop-shadow(3px -2px 7px #f6ce78${Math.round(85*award).toString(16).padStart(2,'0')})`}}><X {...x}/></div></div>;
 const retiring=gray.map(({opacity,...r})=><div key={`gray10-${r.i}`} data-gray10={r.i} style={{opacity}}><Runner8 {...r}/></div>);
 // Replace only the three character slots, including both former X layers.
 const revised=cloneElement(world,{},world.props.children[0] as ReactElement,singleX,retiring);
 return cloneElement(base,{},...outer.map((child,i)=>i===1?revised:child));
};
