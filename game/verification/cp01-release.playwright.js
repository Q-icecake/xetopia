async(page)=>{
  const root='C:/Users/q_ice/OneDrive/Main/Codex/수과탐게임/docs/evidence/cp01';
  const prefix='http://127.0.0.1:5173/checkpoints/cp01-r1/';
  const requests=[],errors=[];
  const request=r=>requests.push(r.url());
  const error=e=>errors.push(String(e));
  const assert=(ok,message)=>{if(!ok)throw Error(message);};
  await page.setViewportSize({width:960,height:600});await page.goto('http://127.0.0.1:5173/dev/');
  const link=page.getByRole('link',{name:'01 · 장치와 스도쿠 연결 ↗'});await link.waitFor();
  await page.screenshot({path:root+'/menu-checkpoint.png'});
  page.on('request',request);page.on('pageerror',error);
  try {
    await link.click();await page.locator('canvas').waitFor();
    assert(page.url()===prefix,'menu links to immutable artifact');
    assert(requests.every(url=>url.startsWith(prefix)),'runtime has no working-tree or external dependencies');
    await page.keyboard.down('d');await page.waitForFunction(()=>window.xetopiaInspect().world.player.x>=422);await page.keyboard.up('d');
    await page.keyboard.press('e');await page.locator('dialog[open]').waitFor();await page.locator('[data-act="skip"]').click();
    for(const[d,n]of [[5,2],[1,1],[3,3]])await page.locator(`label:has(input[data-digit="${d}"][value="${n}"])`).click();
    await page.locator('button[type="submit"]').click();
    const start=Date.now();await page.locator('dialog').waitFor({state:'detached'});const delay=Date.now()-start;
    const s=await page.evaluate(()=>window.xetopiaInspect());
    assert(s.world.gateOpen&&s.world.solvedCount===1&&s.puzzle.results.at(-1).outcome==='solved','automatic verified completion in fixed build');
    assert(delay>=1050&&delay<2200,'feedback timing');
    assert(!errors.length,'no page errors');
    await page.goto(prefix);await page.locator('canvas').waitFor();await page.screenshot({path:root+'/entry-fixed.png'});
    return {status:'passed',checks:['developer menu opens immutable self-contained checkpoint; automatic success returns once after feedback'],autoReturnMs:delay,requests,errors};
  } finally {page.off('request',request);page.off('pageerror',error);}
}
