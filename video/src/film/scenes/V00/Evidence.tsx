import {useLayoutEffect} from 'react';
import {continueRender, delayRender, useCurrentFrame} from 'remotion';
declare const process: {env: Record<string, string | undefined>};

/** Read-only measurements of the actual render surface, enabled only for evidence stills. */
export const Evidence = () => {
  const frame = useCurrentFrame();
  useLayoutEffect(() => {
    if (process.env.V00_CAPTURE !== '1') return;
    const handle = delayRender('V00 actual surface evidence');
    let tick = 0;
    const sample = () => {
      const root = document.querySelector<HTMLElement>('[data-film-root]'), box = root?.getBoundingClientRect();
      if (!root || !box || Math.abs(box.x) > 1 || Math.abs(box.width - 960) > 1) {tick = requestAnimationFrame(sample); return;}
      const visible = (el: Element) => el.checkVisibility({checkOpacity: true, checkVisibilityCSS: true});
      const active = [...root.querySelectorAll<HTMLElement>('[data-film-cut]')].filter(visible);
      const art = active[0]?.querySelector<HTMLElement>('[data-v00-art]');
      if (!art) {continueRender(handle); return;}
      const rect = (el: Element) => {const r = el.getBoundingClientRect(); return {x: r.x, y: r.y, width: r.width, height: r.height};};
      const characters = [...art.querySelectorAll('[data-x-glyph], [data-x-sprite], [data-v00-legacy-x]')].filter(visible)
        .map(el => ({kind: el.hasAttribute('data-x-glyph') ? 'glyph' : el.hasAttribute('data-x-sprite') ? 'sprite' : 'reference',
          box: rect(el.hasAttribute('data-x-glyph') ? el : el.firstElementChild!)}));
      const blank = art.querySelector('[data-v00-blank] svg');
      const bubble = active[0]?.querySelector<HTMLElement>('[data-kit-text]');
      console.log('V00_FRAME ' + JSON.stringify({cutId: art.dataset.v00Art, localFrame: Number(art.dataset.v00Frame),
        characters, blank: blank ? rect(blank) : null, bubbleOpacity: bubble ? Number(getComputedStyle(bubble).opacity) : null,
        defaultView: art.querySelector('[data-v00-default-view]')?.getAttribute('data-v00-default-view')}));
      continueRender(handle);
    };
    tick = requestAnimationFrame(sample);
    return () => {cancelAnimationFrame(tick); continueRender(handle);};
  }, [frame]);
  return null;
};
