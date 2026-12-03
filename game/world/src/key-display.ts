import {NUMERAL,SLOTS,type KeyFlags,type KeyLocks,type KeySlot} from './key-locks.ts';
import {reducedMotion} from './feel.ts';

type Point=[number,number];
type Site={key:Point;lock:Point};
const terraces={key1:{key:[725,526],lock:[380,318]},key2:{key:[190,357],lock:[397,151]}} satisfies Record<KeySlot,Site>;
const sites:Record<string,Record<KeySlot,Site>>={
  gyaru:{key1:{key:[862,537],lock:[431,361]},key2:{key:[115,279],lock:[847,64]}},
  island:terraces,ice:terraces,
  horror:{key1:{key:[752,534],lock:[894,397]},key2:{key:[252,314],lock:[359,179]}},
};
const captions={locked:'잠김',ready:'열 수 있음',opening:'여는 중',open:'열림'};

export class KeyDisplay {
  private host:HTMLElement;
  private layer=document.createElement('div');
  private badges:Record<KeySlot,HTMLElement>;
  private previous:KeyFlags={key1:false,key2:false};
  private stage='';
  private flights=new Set<HTMLElement>();
  constructor(host:HTMLElement){
    this.host=host;this.layer.className='key-layer';
    const badge=(slot:KeySlot)=>{
      const el=document.createElement('span');el.className='world-lock';el.dataset.slot=slot;
      el.innerHTML='<i aria-hidden="true"></i><b>'+NUMERAL[slot]+'</b><small></small>';this.layer.append(el);return el;
    };
    this.badges={key1:badge('key1'),key2:badge('key2')};host.append(this.layer);
  }
  update(stage:string,owned:KeyFlags,locks:KeyLocks,visible:boolean) {
    this.layer.hidden=!visible;
    if(stage!==this.stage){
      this.clear();this.stage=stage;this.previous={key1:false,key2:false};
      for(const slot of SLOTS){
        const [x,y]=sites[stage][slot].lock,el=this.badges[slot];
        el.style.left=x/9.6+'%';el.style.top=y/6+'%';
      }
    }
    for(const slot of SLOTS){
      const state=locks.state(slot),el=this.badges[slot];
      if(el.dataset.state!==state){
        el.dataset.state=state;el.querySelector('small')!.textContent=captions[state];
        el.setAttribute('aria-label','자물쇠 '+NUMERAL[slot]+' '+captions[state]);
      }
      if(visible&&owned[slot]&&!this.previous[slot]&&!reducedMotion()){
        this.fly(slot,sites[stage][slot].key,360);
        el.animate([{filter:'brightness(1)'},{filter:'brightness(1.75)',boxShadow:'0 0 12px 4px #ffe59a'},{filter:'brightness(1)'}],{duration:650});
      }
    }
    this.previous={...owned};
  }
  shake(slot:KeySlot) {
    if(reducedMotion())return;
    this.badges[slot].animate([0,-5,5,-3,3,0].map(x=>({translate:x+'px 0'})),{duration:300});
  }
  fly(slot:KeySlot,pickup:Point|null,duration:number) {
    if(!duration||reducedMotion())return;
    const hud=this.host.querySelector<HTMLElement>('#inventory [data-slot="'+slot+'"]');
    if(!hud)return;
    const root=this.host.getBoundingClientRect();
    const center=(el:HTMLElement):Point=>{
      const r=el.getBoundingClientRect();return [r.x+r.width/2-root.x,r.y+r.height/2-root.y];
    };
    const hudPoint=center(hud), lock=center(this.badges[slot]);
    const [ax,ay]=pickup?[pickup[0]*root.width/960,pickup[1]*root.height/600]:hudPoint;
    const [bx,by]=pickup?hudPoint:lock;
    const icon=document.createElement('i');icon.className='flying-key';icon.dataset.flight=pickup?'pickup':'use';
    icon.setAttribute('aria-hidden','true');icon.style.left=ax+'px';icon.style.top=ay+'px';
    this.layer.append(icon);this.flights.add(icon);
    const dx=bx-ax,dy=by-ay;
    const pose=(x:number,y:number,angle:number)=>'translate(-50%,-50%) translate('+x+'px,'+y+'px) rotate('+angle+'deg)';
    const animation=icon.animate([
      {transform:pose(0,0,-24)}, {transform:pose(dx*.5,dy*.5-26,-10),offset:.43},
      {transform:pose(dx,dy,0),offset:.76}, {transform:pose(dx,dy,pickup?8:88)},
    ],{duration,easing:'ease-in-out',fill:'forwards'});
    if(!pickup)this.badges[slot].style.setProperty('--key-use',duration+'ms');
    if(!pickup)this.badges[slot].querySelector('i')!.animate([
      {transform:'rotate(0deg)'},{transform:'rotate(0deg)',offset:.72},{transform:'rotate(-26deg)'},
    ],{duration});
    animation.finished.then(()=>{icon.remove();this.flights.delete(icon);},()=>{});
  }
  clear(){
    for(const el of this.flights){el.getAnimations().forEach(a=>a.cancel());el.remove();}
    this.flights.clear();
    for(const slot of SLOTS)this.badges[slot].getAnimations({subtree:true}).forEach(a=>a.cancel());
  }
  destroy(){this.clear();this.layer.remove();}
}
