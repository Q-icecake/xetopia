import { validateHostResult } from '../../logic/session.mjs';
export interface PuzzleWorld { stageId: string; beginPuzzle(): boolean; finishPuzzle(solved: boolean): boolean }

export interface PuzzleHandle { getSnapshot(): any; destroy(): void }
export type Mount = (container: HTMLElement, options: any, done: (result: any, snapshot: any) => void) => PuzzleHandle;

/** One active attempt. Saved education is not an awarded world result. */
export class SudokuBridge {
  private handle: PuzzleHandle | null = null;
  private saved: any = null;
  private active: { stageId: string; slotId: string; attemptId: string } | null = null;
  private received = new Set<string>();
  private ended = false;
  readonly results: any[] = [];
  private world: PuzzleWorld;
  private puzzle: any;
  private mount: Mount;
  private container: HTMLElement;
  private returned: () => void;
  private slotId: string;
  private validator: typeof validateHostResult;

  constructor(world: PuzzleWorld, puzzle: any, container: HTMLElement, mount: Mount, returned: () => void, slotId='training.sudoku',validator=validateHostResult) {
    this.world=world; this.puzzle=puzzle; this.container=container; this.mount=mount; this.returned=returned;
    this.slotId=slotId;this.validator=validator;
  }
  open() {
    if(this.ended || this.active || !this.world.beginPuzzle()) return false;
    const context={stageId:this.world.stageId,slotId:this.slotId,attemptId:crypto.randomUUID()};
    this.active=context;
    try {
      if(this.saved?.state==='error') this.saved=null;
      this.handle=this.mount(this.container,{...context,puzzle:this.puzzle,snapshot:this.saved},(result,saved)=>{
        if(this.ended || this.active!==context || this.received.has(result?.attemptId) || !this.validator(this.puzzle,context,result)) return;
        this.received.add(result.attemptId);
        this.saved=structuredClone(saved);
        this.results.push(structuredClone(result));
        this.active=null;
        const previous=this.handle; this.handle=null; previous?.destroy();
        this.world.finishPuzzle(result.outcome==='solved');
        this.returned();
      });
      return true;
    } catch {
      this.active=null; this.handle?.destroy(); this.handle=null;
      this.world.finishPuzzle(false); this.returned();
      return false;
    }
  }
  suspend() {
    if(!this.active) return;
    this.active=null;
    if(this.handle) { this.saved=this.handle.getSnapshot(); this.handle.destroy(); this.handle=null; }
    this.world.finishPuzzle(false);
    this.returned();
  }
  destroy() { if(this.ended) return; this.suspend(); this.ended=true; }
  inspect() { return structuredClone({ mounted:!!this.handle,context:this.active,snapshot:this.handle?.getSnapshot()??this.saved,
    results:this.results,disposed:this.ended }); }
}
