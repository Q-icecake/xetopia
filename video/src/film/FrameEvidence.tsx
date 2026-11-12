import {useLayoutEffect} from 'react';
import {continueRender, delayRender, useCurrentFrame} from 'remotion';
declare const process: {env: Record<string, string | undefined>};

// Enabled only for source stills. Logs layout and actually visible glyphs from the same DOM as the PNG.
export const FrameEvidence = () => {
  const frame = useCurrentFrame();
  useLayoutEffect(() => {
    if (process.env.T01_CAPTURE !== '1') return;
    const handle = delayRender('T01 frame evidence');
    let tick = 0;
    const sample = () => {
      const stage = document.querySelector<HTMLElement>('[data-film-root], [data-kit-gallery]');
      const stageBox = stage?.getBoundingClientRect();
      // Remotion first mounts the composition in its offscreen metadata portal.
      // Wait for the actual capture surface; checkVisibility alone also accepts that portal.
      if (!stage || !stageBox || Math.abs(stageBox.x) > 1 || Math.abs(stageBox.y) > 1 ||
        Math.abs(stageBox.width - 960) > 1 || Math.abs(stageBox.height - 600) > 1) {
        tick = requestAnimationFrame(sample);
        return;
      }
      const visible = (el: Element) => el.checkVisibility({checkOpacity: true, checkVisibilityCSS: true});
      const active = [...stage.querySelectorAll<HTMLElement>('[data-film-cut]')].filter(visible);
      const blocks = [...stage.querySelectorAll<HTMLElement>('[data-kit-text], [data-fitted-text]')].filter(visible);
      const text = blocks.map(el => {
        const spans = [...el.querySelectorAll<HTMLElement>('span')];
        const box = el.getBoundingClientRect();
        // Speech tails intentionally extend outside the bubble; measure glyphs, not scrollHeight.
        // A wrapped trailing space can extend beyond the line box but paints no ink.
        const glyphBoxes = spans.filter(span => span.textContent?.trim()).flatMap(span => [...span.getClientRects()]);
        const overflowRects = glyphBoxes.filter(r => r.left < box.left - 1 || r.right > box.right + 1 ||
          r.top < box.top - 1 || r.bottom > box.bottom + 1 || r.left < 16 || r.right > 944 || r.top < 16 || r.bottom > 584);
        return {kind: el.dataset.kitText ?? 'animatic', full: el.textContent ?? '',
          visible: spans.filter(span => getComputedStyle(span).visibility !== 'hidden').map(span => span.textContent).join(''),
          fontSize: getComputedStyle(el).fontSize,
          overflow: overflowRects.length > 0,
          overflowRects: overflowRects.map(r => ({x: r.x, y: r.y, width: r.width, height: r.height})),
          glyphPositions: spans.map(span => {const r = span.getBoundingClientRect(); return [Math.round(r.x * 100) / 100, Math.round(r.y * 100) / 100];}),
        };
      });
      console.log('T01_FRAME ' + JSON.stringify({frame, active: active.map(el => ({cutId: el.dataset.filmCut,
        mode: el.dataset.filmMode})), text, renderedText: active.map(el => el.innerText).join('\n'),
        defaultView: stage.querySelector('[data-v01-default-view]')?.getAttribute('data-v01-default-view'),
        xCount: [...stage.querySelectorAll('[data-x-sprite]')].filter(visible).length}));
      continueRender(handle);
    };
    tick = requestAnimationFrame(sample);
    return () => {cancelAnimationFrame(tick); continueRender(handle);};
  }, [frame]);
  return null;
};
