import {useLayoutEffect} from 'react';
import {continueRender, delayRender, useCurrentFrame} from 'remotion';
declare const process: {env: Record<string, string | undefined>};

// Measurements are emitted by the actual Chromium render, never inferred from JSX.
export const Evidence5 = () => {
  const frame = useCurrentFrame();
  useLayoutEffect(() => {
    if (process.env.V5_CAPTURE !== '1') return;
    const handle = delayRender('V5 DOM evidence');
    let tick = 0;
    const sample = () => {
      const root = document.querySelector<HTMLElement>('[data-v5-root]');
      if (!root || Math.abs(root.getBoundingClientRect().width - 960) > .1) {tick = requestAnimationFrame(sample); return;}
      const visible = (el: Element) => el.checkVisibility({checkOpacity: true, checkVisibilityCSS: true});
      const active = [...root.querySelectorAll<HTMLElement>('[data-v5-cut]')].filter(visible);
      const rect = (el: Element) => {const r = el.getBoundingClientRect(); return {x: r.x, y: r.y, width: r.width, height: r.height};};
      const text = active.flatMap(c => [...c.querySelectorAll<HTMLElement>('[data-kit-text]')].map(el => {
        const glyphs = [...el.querySelectorAll<HTMLElement>('[data-glyph-index]')], box = rect(el), cs = getComputedStyle(el);
        return {kind: el.dataset.kitText, full: glyphs.map(g => g.textContent).join(''),
          visible: glyphs.filter(g => getComputedStyle(g).visibility !== 'hidden').map(g => g.textContent).join(''),
          box, fontSize: cs.fontSize, color: cs.color, background: cs.backgroundColor, opacity: cs.opacity,
          // Speech-bubble tails deliberately extend below the box. Test actual glyphs,
          // not scrollHeight (which includes that decorative SVG).
          overflow: glyphs.some(g => {const r = rect(g); return r.x < box.x - 1 || r.x + r.width > box.x + box.width + 1 || r.y < box.y - 1 || r.y + r.height > box.y + box.height + 1;})
            || box.x < 16 || box.x + box.width > 944 || box.y < 16 || box.y + box.height > 584,
          glyphPositions: glyphs.map(g => {const r = rect(g);return [Math.round(r.x * 10) / 10, Math.round(r.y * 10) / 10];})};
      }));
      console.log('V5_FRAME ' + JSON.stringify({frame, cuts: active.map(el => ({cutId: el.dataset.v5Cut, frame: Number(el.dataset.localFrame)})), text,
        characters: active.flatMap(c => [...c.querySelectorAll('[data-v5-x]')].filter(visible).map(rect))}));
      continueRender(handle);
    };
    tick = requestAnimationFrame(sample);
    return () => {cancelAnimationFrame(tick);continueRender(handle);};
  }, [frame]);
  return null;
};
