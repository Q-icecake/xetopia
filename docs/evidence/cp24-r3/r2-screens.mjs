import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile, writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {evidence, localSession} from '../../../game/browser-tests/sound-check-session.mjs';

const sizes = [[1920,1080],[1366,768],[1280,720],[1024,768],[800,600],[844,390],[1180,820]];
const source = JSON.parse(await readFile('game/art/soundcheck/provenance.json', 'utf8'));
const session = await localSession();
try {
  assert.ok(session.sealed);
  const {page} = session;
  const background = page.waitForResponse(response =>
    new URL(response.url()).pathname.includes('/assets/soundcheck-bg-'));
  await page.goto(session.url);
  const response = await background;
  assert.equal(response.status(), 200);
  const sha256 = createHash('sha256').update(await response.body()).digest('hex');
  assert.equal(sha256, source.sha256);
  await page.waitForFunction(() => document.activeElement?.hasAttribute('data-start'));
  const screens = [];
  for (const [width, height] of sizes) {
    await page.setViewportSize({width, height});
    const metrics = await page.locator('#sound-check').evaluate(async root => {
      await document.fonts.ready;
      await new Promise(requestAnimationFrame);
      const contains = (outer, inner) => inner.top >= outer.top - 0.5 && inner.bottom <= outer.bottom + 0.5
        && inner.left >= outer.left - 0.5 && inner.right <= outer.right + 0.5;
      const card = root.querySelector('.sound-card').getBoundingClientRect();
      const controls = [...root.querySelectorAll('button,input,.sound-readout')];
      return {
        cardFits: contains(root.getBoundingClientRect(), card),
        controlsFit: controls.every(el => contains(card, el.getBoundingClientRect())),
        minButtonPx: Math.min(...[...root.querySelectorAll('button')].map(el => el.getBoundingClientRect().height)),
        cardWidth: card.width, cardHeight: card.height,
        background: getComputedStyle(root).backgroundImage,
      };
    });
    assert.ok(metrics.cardFits && metrics.controlsFit && metrics.minButtonPx >= 44 && metrics.cardWidth <= 560);
    assert.ok(metrics.background.includes(response.url()));
    delete metrics.background;
    const file = 'screens/' + width + 'x' + height + '.png';
    await page.screenshot({path: join(evidence, file)});
    screens.push({width, height, file, ...metrics});
  }
  assert.ok(Object.values(session.counters).every(value => value === 0));
  const result = {target:'cp24-r3', edge:session.browser.version(), backgroundSha256:sha256, screens, counters:session.counters};
  await writeFile(join(evidence, 'r2-screens.json'), JSON.stringify(result, null, 2) + '\n');
  console.log(JSON.stringify({screens:screens.length, counters:session.counters}));
} finally {
  await session.close();
}
