import {filmIds, firstViewRequired, type FilmId} from './film-catalog.ts';
import {GUIDES, extractGuideAnswers, verifyGuideAnswer} from '../../minigames/guide-contract.mjs';

type Guide = 'sudoku'|'grid'|'akari';
type GuideFrame = HTMLIFrameElement & {
  __xetoGuideAPI?: {widgetState?: {privateContent?: Record<string,{phase?:string}>}};
};
// Same read-only portable guide interface as the audio observer. Child clicks can redraw
// the iframe asynchronously, so sample after the guide has published its own state.
export function watchPractice(host:HTMLElement, reached:(kind:Guide,frame:HTMLIFrameElement)=>void) {
  const frame=host.querySelector<GuideFrame>('iframe.xeto-guide-frame');
  const kind=frame?.closest('dialog')?.dataset.guide;
  if(!frame || (kind!=='sudoku' && kind!=='grid' && kind!=='akari'))return;
  frame.addEventListener('load',()=>{
    const doc=frame.contentDocument;
    if(!doc)return;
    const raw=()=>frame.__xetoGuideAPI?.widgetState?.privateContent?.[GUIDES[kind].key];
    let previous=raw()?.phase;
    const observe=()=>{
      const current=raw();
      if(!current || current.phase===previous)return;
      const wasPractice=previous==='practice'||previous==='bridge-1';
      previous=current.phase;
      if(wasPractice && current.phase==='challenge' &&
          verifyGuideAnswer(kind,'practice',extractGuideAnswers(kind,current).practice)){
        changes.disconnect();
        reached(kind,frame);
      }
    };
    const changes=new MutationObserver(observe);
    changes.observe(doc.documentElement,{childList:true,subtree:true,attributes:true});
  },{once:true});
}

type FilmState = 'idle' | 'waiting' | 'playing' | 'ended' | 'skipped' | 'failed';
type Terminal = 'ended' | 'skipped' | 'failed';

// A new campaign owns a new director. Neither a result nor a game model is passed to it.
export class FilmView {
  readonly id: FilmId;
  readonly seenBefore: boolean;
  private state: FilmState = 'waiting';
  private reason: string | null = null;
  private completed: Set<FilmId>;
  private onFinish: () => void;
  constructor(id: FilmId, completed: Set<FilmId>, onFinish: () => void) {
    this.id = id;
    this.completed = completed;
    this.onFinish = onFinish;
    this.seenBefore = completed.has(id);
  }
  get active() { return this.state === 'waiting' || this.state === 'playing'; }
  inspect() {
    return {state:this.state, seenBefore:this.seenBefore,
      skipAllowed:this.active && (!firstViewRequired(this.id) || this.seenBefore), reason:this.reason};
  }
  playing() { if (this.active) this.state = 'playing'; }
  waiting() { if (this.active) this.state = 'waiting'; }
  finish(state: Terminal, reason: string) {
    if (!this.active || (state === 'skipped' && !this.inspect().skipAllowed)) return false;
    this.state = state;
    this.reason = reason;
    if (state === 'ended') this.completed.add(this.id);
    this.onFinish();
    return true;
  }
}

export class FilmDirector {
  private completed = new Set<FilmId>();
  private views = new Map<FilmId, FilmView>();
  private current?: FilmView;
  private now: () => number;
  private heldSince?: number;
  private heldMs = 0;
  constructor(now = () => performance.now()) { this.now = now; }
  readonly guideNow = () => (this.heldSince ?? this.now()) - this.heldMs;
  get active() { return !!this.current?.active; }
  request(id: FilmId, once = true) {
    if (this.active || (once && this.views.has(id))) return null;
    const start = this.now();
    this.heldSince = start;
    this.current = new FilmView(id, this.completed, () => {
      this.heldMs += this.now() - start;
      this.heldSince = undefined;
    });
    this.views.set(id, this.current);
    return this.current;
  }
  inspect() {
    return Object.fromEntries(filmIds.map(id => [id, this.views.get(id)?.inspect() ??
      {state:'idle', seenBefore:false, skipAllowed:false, reason:null}]));
  }
}
