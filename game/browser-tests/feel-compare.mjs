import assert from 'node:assert/strict';
import {stat, writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {chromium} from 'playwright';
const dir = resolve('docs/evidence/cp19-r1/compare');
const url = pathToFileURL(resolve(dir, 'index.html')).href;
const browser = await chromium.launch({channel: 'msedge'});
const checks = [], external = [], errors = [];

try {
  const page = await browser.newPage();
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.route(/^https?:/, route => {
    external.push(route.request().url());
    return route.abort();
  });

  for (const [width, height] of [[1280, 800], [320, 568]]) {
    await page.setViewportSize({width, height});
    await page.goto(url);
    const report = await page.evaluate(async () => {
      await Promise.all([...document.images].map(image => image.decode()));
      const missingAnchors = [...document.querySelectorAll('a[href^="#"]')]
        .filter(link => !document.getElementById(link.hash.slice(1))).map(link => link.hash);
      return {width: innerWidth, content: document.documentElement.scrollWidth,
        pictures: document.images.length, links: [...document.links].map(link => link.href), missingAnchors};
    });
    assert.equal(report.pictures, 24);
    assert(report.content <= width + 1);
    assert.deepEqual(report.missingAnchors, []);
    for (const link of report.links) {
      const target = new URL(link);
      assert.equal(target.protocol, 'file:');
      assert((await stat(fileURLToPath(target))).isFile());
    }

    if (width === 1280) {
      const movies = report.links.filter(link => link.endsWith('.mp4'));
      assert.equal(movies.length, 15);
      report.videos = await page.evaluate(async sources => {
        const played = [];
        for (const src of sources) {
          const name = src.split('/').pop();
          const video = document.createElement('video');
          video.muted = true;
          video.style.cssText = 'position:fixed;left:0;bottom:0;width:160px';
          document.body.append(video);
          let timer;
          try {
            await new Promise((resolve, reject) => {
              timer = setTimeout(() => reject(Error('Playback timed out: ' + name)), 10000);
              video.onended = resolve;
              video.onerror = () => reject(Error('Playback failed: ' + name));
              video.src = src;
              video.play().catch(reject);
            });
            played.push({name, width: video.videoWidth, height: video.videoHeight, seconds: video.duration,
              ended: video.ended, frames: video.getVideoPlaybackQuality().totalVideoFrames});
          } finally {
            clearTimeout(timer);
            video.remove();
          }
        }
        return played;
      }, movies);
      assert(report.videos.every(video => video.ended && video.frames > 1));
    }
    await page.screenshot({path: resolve(dir, `offline-${width}.png`)});
    checks.push({...report, links: report.links.length});
  }
  assert.deepEqual(external, []);
  assert.deepEqual(errors, []);
  await writeFile(resolve(dir, 'check.json'), JSON.stringify({checks, external, errors, browser: browser.version()}, null, 1));
  console.log(checks.map(({width, pictures, links, videos}) => ({width, pictures, links, moviesPlayed: videos?.length})));
} finally {
  await browser.close();
}
