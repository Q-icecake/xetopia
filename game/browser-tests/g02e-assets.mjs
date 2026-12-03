// Run from the repository root after placing the ImageGen edit at its versioned path.
import {createHash} from 'node:crypto';
import {readFile, writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';

const art = 'game/art/generated';
const quiz = 'game/minigames/assets/quiz';
const reference = art + '/horror-background-v2.png';
const prompt = 'game/art/horror-quiz-prompts.json';
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const readImage = async path => 'data:image/png;base64,' + (await readFile(path)).toString('base64');
const browser = await chromium.launch({channel:'msedge'});
try {
  const page = await browser.newPage();
  const sourcePng = await page.evaluate(async src => {
    const img = new Image();
    img.src = src;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);
    const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const pixels = frame.data;
    for (let y = 0; y < canvas.height; y++) {
      const v = y / (canvas.height - 1);
      const bounce = Math.pow(Math.max(0, (v - .62) / .38), 1.65);
      for (let x = 0; x < canvas.width; x++) {
        const i = 4 * (y * canvas.width + x);
        const [r,g,b] = [pixels[i],pixels[i+1],pixels[i+2]];
        const max = Math.max(r,g,b);
        const stone = max * .80;
        // Preserve the folds and engraving in relief while cooling the crimson curtains to stone.
        const purple = Math.min(1, Math.max(0, (Math.max(r,b) - g) / 22));
        const edge = .98 - .12 * Math.pow(Math.abs(2*x/(canvas.width-1)-1), 3) - .05*(2*v-1)**2;
        const green = bounce * (.62 + .38 * Math.abs(2*x/(canvas.width-1)-1));
        const tint = [stone*.83,stone*.72,stone];
        for (let k=0;k<3;k++) {
          const muted = (pixels[i+k]*.83*(1-purple) + tint[k]*purple) * edge;
          pixels[i+k] = muted*(1-green*.46) + green*[38,89,12][k];
        }
      }
    }
    ctx.putImageData(frame, 0, 0);
    return canvas.toDataURL('image/png').split(',')[1];
  }, await readImage(reference));
  await writeFile(art + '/horror-quiz-backdrop-b.png', Buffer.from(sourcePng,'base64'));

  const assets = [];
  for (const variant of ['a','b']) {
    const source = art + '/horror-quiz-backdrop-' + variant + '.png';
    const destination = quiz + '/horror-backdrop-' + variant + '.webp';
    const {data,...size} = await page.evaluate(async src => {
      const img = new Image();
      img.src = src;
      await img.decode();
      const canvas = document.createElement('canvas');
      canvas.width = 1280;
      canvas.height = Math.round(1280*img.naturalHeight/img.naturalWidth);
      canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
      return {sourceWidth:img.naturalWidth,sourceHeight:img.naturalHeight,width:canvas.width,height:canvas.height,
        data:canvas.toDataURL('image/webp',.73).split(',')[1]};
    }, await readImage(source));
    const bytes = Buffer.from(data,'base64');
    await writeFile(destination, bytes);
    assets.push({variant,source,sourceSha256:sha256(await readFile(source)),destination,sha256:sha256(bytes),
      bytes:bytes.length,...size,tool:variant==='a'?'Codex built-in image_gen edit':'Canvas2D pixel transformation',
      ...(variant==='a'?{prompt,promptSha256:sha256(await readFile(prompt)),fullPrompt:JSON.parse(await readFile(prompt)).prompt}:{script:'game/browser-tests/g02e-assets.mjs'})});
  }
  const record = {reference,referenceSha256:sha256(await readFile(reference)),method:'Chromium Canvas2D resize + image/webp quality 0.73',
    channel:'msedge',browser:browser.version(),script:'game/browser-tests/g02e-assets.mjs',assets};
  await writeFile(quiz+'/horror-backdrop-v2.provenance.json',JSON.stringify(record,null,2)+'\n');
  console.log(assets.map(({variant,width,height,bytes})=>({variant,width,height,bytes})));
} finally {
  await browser.close();
}
