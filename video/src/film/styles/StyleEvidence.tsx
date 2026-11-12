import {useLayoutEffect} from 'react';
import {continueRender, delayRender, useCurrentFrame} from 'remotion';
declare const process: {env: Record<string, string | undefined>};

// Evidence is taken from the very DOM that produces the still, never from a mock layout.
export const StyleEvidence = () => {
  const frame = useCurrentFrame();
  useLayoutEffect(() => {
    if (process.env.T05_CAPTURE !== '1') return;
    const handle = delayRender('T05 layout evidence');
    let raf = 0;
    const capture = () => {
      const root = [...document.querySelectorAll<HTMLElement>('[data-style-root]')].find(el => {
        const r = el.getBoundingClientRect();return Math.abs(r.x) < 1 && Math.abs(r.y) < 1 && Math.abs(r.width - 960) < 1 && Math.abs(r.height - 600) < 1;
      });
      if (!root) {raf = requestAnimationFrame(capture);return;}
      const blocks = [...root.querySelectorAll<HTMLElement>('[data-kit-text]')];
      const text = blocks.map(el => {
        const spans = [...el.querySelectorAll<HTMLElement>('[data-glyph-index]')], box = el.getBoundingClientRect();
        const rects = spans.filter(s => s.textContent?.trim()).flatMap(s => [...s.getClientRects()]);
        return {full: el.textContent, visible: spans.filter(s => getComputedStyle(s).visibility !== 'hidden').map(s => s.textContent).join(''),
          box: {x: box.x, y: box.y, width: box.width, height: box.height}, color: getComputedStyle(el).color, background: getComputedStyle(el).backgroundColor,
          overflow: rects.some(r => r.x < 16 || r.right > 944 || r.y < 16 || r.bottom > 584 || r.x < box.x || r.right > box.right || r.y < box.y || r.bottom > box.bottom),
          glyphPositions: spans.map(s => {const r = s.getBoundingClientRect();return [r.x, r.y];})};
      });
      // Paper shadows are excluded by the explicit shadow marker.
      const xs = [...root.querySelectorAll('[data-x-glyph]')].filter(el => !el.closest('[data-paper-shadow]'));
      console.log('T05_FRAME ' + JSON.stringify({frame, style: root.dataset.style, moment: Number(root.dataset.moment), local: Number(root.dataset.local), text,
        xCount: xs.length, ages: xs.map(el => el.getAttribute('data-age')), aiCount: root.querySelectorAll('[data-ai]').length,
        blankFilled: root.querySelector('[data-style-blank]')?.getAttribute('data-filled'), chalk: root.querySelector('[data-chalk-state]')?.getAttribute('data-chalk-state')}));
      continueRender(handle);
    };
    raf = requestAnimationFrame(capture);
    return () => {cancelAnimationFrame(raf);continueRender(handle);};
  }, [frame]);
  return null;
};
