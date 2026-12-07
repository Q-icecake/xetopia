// Build the normal entry in memory with a driver for otherwise unreachable replay
// requests. Serve only its entry script to the matrix page. Nothing is added to the checkpoint.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const fromWorld=createRequire(new URL('../world/package.json',import.meta.url));

export async function installReplayDriver(page){
  const {build}=await import(pathToFileURL(fromWorld.resolve('vite')).href);
  const hook=`
    window.i03MountPractice = (kind, comparison) => {
      const config={sudoku:[mountMinigame,'gyaru','gyaru.math'],grid:[mountGrid,'island','island.power_console'],
        akari:[mountAkari,'ice','ice.light_console']}[kind];
      const host=document.querySelector('#puzzle-container');
      const context={stageId:config[1],slotId:config[2],attemptId:crypto.randomUUID()};
      const summary={deliveries:0, transitionCount:0};
      const handle=config[0](host,context,result=>{
        if(!comparison)return;
        const validate={sudoku:validateSudokuCourse,grid:validateGridResult,akari:validateAkariResult}[kind];
        summary.deliveries++;
        summary.solved=result.outcome==='solved' && validate(null,context,result);
        summary.hintsUsed=result.hintsUsed;
        handle.destroy();
      });
      window.i03GuideSummary=()=>({...summary});
      window.i03ClosePractice=()=>handle.destroy();
      if(comparison!=='without-film')watchPractice(host,(kind,frame)=>{
        present(practices[kind],()=>frame.contentWindow?.focus());
        if(comparison==='with-film'){
          const layer=document.querySelector('#opening[open]');
          if(layer?.dataset.film===practices[kind]){
            summary.transitionCount++;
            layer.querySelector('[data-film-skip]').click();
          }
        }
      });
      // Project only the public phase. No boards, user inputs or result evidence are exported.
      window.i03PracticePhase=()=>{
        const widget=handle.getSnapshot().widget;
        return Object.values(widget.privateContent)[0]?.phase;
      };
    };
    window.i03ResultCase = async (id, terminal) => {
      const audioUrl='/audio/runtime.mjs';
      const runtime=(await import(/* @vite-ignore */ audioUrl)).getAudioRuntime();
      return new Promise(resolve => {
      const proof = () => {
        const s=window.xetopiaInspect();
        // Equality is evaluated in-page; no model values leave this function.
        return JSON.stringify([s.world.keys,s.world.quiz,s.world.completed,s.world.solvedCount,
          s.world.elapsedMs,s.world.steps,s.campaign,s.boss,
          ...[s.riddle,s.sudoku,s.grid,s.akari,s.iceFirst,s.islandFirst,...Object.values(s.horrorQuizzes)].map(b=>b.results)]);
      };
      const view=films.request(id,false);
      if(!view){resolve({ready:false});return;}
      const before=proof(), skipAllowed=view.inspect().skipAllowed;
      showFilm(view,game.canvas,()=>{
        const same=proof()===before;
        window.i05ResultSound.released=runtime.inspect().film?.releasing===true;
        returned();
        resolve({ready:true,same,state:view.inspect().state,skipAllowed});
      });
      const modal=document.querySelector('#opening'), video=modal.querySelector('video');
      const sound=runtime.inspect();
      const bounds=modal.getBoundingClientRect(), gameBounds=game.canvas.getBoundingClientRect();
      window.i05ResultSound={id,active:sound.film?.id===id,withoutFilmPause:!sound.pauseReasons.includes('film'),
        followsMute:video.muted===sound.buses.master.muted,released:false,
        aligned:['left','top','width','height'].every(k=>Math.abs(bounds[k]-gameBounds[k])<1),
        skipPolicy:modal.querySelector('[data-film-skip]').hidden===!skipAllowed};
      if(terminal==='skipped')modal.querySelector('[data-film-skip]').click();
      if(terminal==='failed')video.dispatchEvent(new Event('error'));
      if(terminal==='ended')video.dispatchEvent(new Event('ended'));
      });
    };
  `;
  const bundle=await build({root:resolve('game/world'),configLoader:'runner',envDir:false,logLevel:'silent',
    build:{write:false},plugins:[{name:'i03-browser-replay-test',enforce:'pre',
      transform(code,id){if(id.replaceAll('\\','/').endsWith('/src/story-main.ts'))return code+hook;}}]});
  const entry=bundle.output.find(f=>f.type==='chunk'&&f.isEntry&&f.name==='game');
  assert(entry&&entry.code.includes('i03ResultCase'));
  await page.route('**/assets/game-*.js',r=>r.fulfill({contentType:'text/javascript',body:entry.code}));
}
