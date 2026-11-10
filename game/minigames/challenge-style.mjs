/** Material styling only: no preview calculation, listeners, observer or animation loop. */
export function challengeStyle(dialog,theme){
 dialog.classList.add('scene-puzzle','challenge-puzzle');dialog.dataset.sceneTheme=theme;
 return {getSnapshot:()=>undefined,clear(){},destroy(){}};
}
