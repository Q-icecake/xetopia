export type KeySlot = 'key1'|'key2';
export type KeyFlags = Record<KeySlot,boolean>;
export const SLOTS:KeySlot[]=['key1','key2'];
export const NUMERAL={key1:'Ⅰ',key2:'Ⅱ'};
export type LockState='locked'|'ready'|'opening'|'open';

export function keyForDevice(near:string|null):KeySlot|null {
  switch(near){
    case 'riddle':case 'first':return 'key1';
    case 'math':case 'second':case 'grid':case 'akari':return 'key2';
    default:return null;
  }
}

/** A lock remembers opening separately from ownership and the puzzle's verified result. */
export class KeyLocks {
  private owner:KeyFlags|null=null;
  private used:KeyFlags={key1:false,key2:false};
  private uses=0;
  pending:{slot:KeySlot;duration:number;elapsed:number;open:()=>boolean}|null=null;

  bind(keys:KeyFlags,solved:KeyFlags) {
    if(keys===this.owner)return;
    this.cancel();this.owner=keys;this.used={...solved};
  }
  state(slot:KeySlot):LockState {
    if(this.used[slot])return 'open';
    if(this.pending?.slot===slot)return 'opening';
    return this.owner?.[slot]?'ready':'locked';
  }
  start(slot:KeySlot,reduced:boolean,open:()=>boolean) {
    if(this.pending||!this.owner?.[slot])return;
    if(this.used[slot]){open();return;}
    this.pending={slot,duration:reduced?0:this.uses===0?600:300,elapsed:0,open};
    if(reduced)this.advance(0);
    return this.pending;
  }
  advance(ms:number) {
    const use=this.pending;if(!use)return;
    use.elapsed+=ms;
    if(use.elapsed+1e-6<use.duration)return;
    this.pending=null;
    if(this.owner?.[use.slot]&&use.open()){this.used[use.slot]=true;this.uses++;}
  }
  cancel(){this.pending=null;}
}
