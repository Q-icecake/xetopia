// Local contact sheets for reviewing all 20 required viewport captures together.
import {chromium} from 'playwright';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const out=resolve(import.meta.dirname,'../../docs/evidence/t14-quiz-theme');
const browser=await chromium.launch({channel:process.env.XETOPIA_BROWSER||'msedge',headless:true});
try {
 const page=await browser.newPage();
 for(const [width,height] of [[1280,800],[960,600],[390,844],[320,568]]) {
  const column=width>650?600:width,columns=width>650?2:3;
  await page.setViewportSize({width:columns*(column+16)+16,height:900});
  const figures=await Promise.all(['gyaru','island','ice','horror-clock','horror-marbles'].map(async key=>{
   const bytes=await readFile(resolve(out,`${key}-${width}x${height}.png`));
   return `<figure><figcaption>${key} · ${width}×${height}</figcaption><img src="data:image/png;base64,${bytes.toString('base64')}" width="${column}"></figure>`;
  }));
  await page.setContent(`<style>body{margin:16px;background:#111;color:#fff;font:16px sans-serif;display:grid;grid-template-columns:repeat(${columns},${column}px);gap:16px}figure{margin:0}figcaption{padding:0 0 8px}img{display:block}</style>${figures.join('')}`);
  await page.evaluate(()=>Promise.all([...document.images].map(img=>img.decode())));
  await page.screenshot({path:resolve(out,`overview-${width}x${height}.png`),fullPage:true});
 }
 console.log('Created 4 local review sheets from the 20 final viewport screenshots.');
} finally {await browser.close();}
