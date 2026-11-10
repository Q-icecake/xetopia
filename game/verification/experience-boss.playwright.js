// Continue the genuine campaign-to-boss traversal in the same browser page.
async(page,options={})=>{
  const root=options.outputDir??'docs/evidence/cp10',checks=[],errors=[];
  const state=()=>page.evaluate(()=>window.xetopiaInspect()),assert=(ok,msg)=>{if(!ok)throw Error(msg);},onError=e=>errors.push(String(e));page.on('pageerror',onError);
  let left=false,right=false;const steer=async next=>{if(left&&next!=='a'){await page.keyboard.up('a');left=false;}if(right&&next!=='d'){await page.keyboard.up('d');right=false;}if(next==='a'&&!left){await page.keyboard.down('a');left=true;}if(next==='d'&&!right){await page.keyboard.down('d');right=true;}};
  try{
    // Two intentional losses use real hazards, never HP assignment or fabricated results.
    while((await state()).campaign.bossFailures<2){
      if(!(await state()).boss){await page.keyboard.press('e');await page.locator('.boss-runtime canvas').waitFor();}
      if((await state()).campaign.bossFailures===1){
        await page.keyboard.press('Escape');const time=(await state()).boss.time;await page.waitForTimeout(180);assert((await state()).boss.time===time,'boss pause freezes simulation');await page.keyboard.press('Escape');
      }
      const failures=(await state()).campaign.bossFailures;await page.waitForFunction(n=>window.xetopiaInspect().campaign.bossFailures===n+1,failures,{timeout:20000});
      const s=await state();assert(s.campaign.stage==='horror'&&s.world.quiz.first&&s.world.quiz.second&&s.world.player.hp===8,'loss restores gate and preserves both answers');await page.screenshot({path:root+'/boss-defeat-'+s.campaign.bossFailures+'.png'});
    }
    checks.push('two real hazard defeats return to gate, preserve questions, restore HP8; pause stops active battle');
    await page.keyboard.press('e');await page.locator('.boss-runtime canvas').waitFor();let s=await state();assert(s.boss.b.hp===30&&s.boss.p.hp===8,'retry resets30/8');assert(s.boss.help&&s.boss.warning===1.6&&s.boss.config.bossDamage===4,'two defeats extend warning without reducing damage');await page.screenshot({path:root+'/boss-assisted-entry.png'});
    const start=Date.now(),battle=[];let lastHP=30,minPlayerHP=8,mathHits=0,shotsFired=0,bossMinX=760,bossMaxX=0;
    while(Date.now()-start<130000){
      s=await state();if(s.campaign.stage==='ending')break;if(!s.boss)throw Error('The player lost during win traversal');const b=s.boss;
      minPlayerHP=Math.min(minPlayerHP,b.p.hp);mathHits=Math.max(mathHits,b.mathHits);shotsFired=Math.max(shotsFired,b.shotsFired);bossMinX=Math.min(bossMinX,b.b.x);bossMaxX=Math.max(bossMaxX,b.b.x);
      if(b.b.hp!==lastHP){battle.push({time:b.time,bossHP:b.b.hp,playerHP:b.p.hp,phase:b.phase});lastHP=b.b.hp;}
      if(b.state==='won'){await steer(null);await page.screenshot({path:root+'/boss-victory-lit.png'});await page.locator('[data-boss="exit"]').click();checks.push('closing the verified victory transition returns victory once');continue;}
      const retreat=b.pattern==='spikes'&&(b.phase==='warn'||b.phase==='attack'&&b.timer>.35),near=b.b.x-64;
      const candidates=Array.from({length:42},(_,j)=>40+j*20).filter(x=>b.zones.every(z=>Math.abs(x+15-z)>72));
      const target=retreat?candidates.sort((a,c)=>Math.abs(a-near)-Math.abs(c-near))[0]:near;
      await steer(b.p.x<target-6?'d':b.p.x>target+6?'a':b.phase==='recover'&&b.p.face<0?'d':null);
      if(b.phase==='warn'&&b.pattern==='wave'&&b.timer<.35&&b.p.y>=421.99)await page.keyboard.press('Space');
      if(b.phase==='recover'&&b.p.face>0){if(b.light===2)await page.keyboard.press('q');if(b.p.cool<=0)await page.keyboard.press('f');}
      await page.waitForTimeout(35);
    }
    await steer(null);s=await state();assert(s.campaign.stage==='ending','actual battle victory reaches ending');assert(s.campaign.bossResults.filter(r=>r.outcome==='victory').length===1,'victory once');assert(s.campaign.bossResults.filter(r=>r.outcome==='defeat').length===2,'exactly two recorded losses');
    assert(await page.getByRole('heading',{name:'수식 세계의 균형이 회복되었습니다!'}).isVisible(),'required ending text');await page.screenshot({path:root+'/campaign-ending.png'});
    assert(errors.length===0,'no boss runtime errors');assert(mathHits>0&&shotsFired>0&&bossMaxX-bossMinX>100,'actual Q hits and moving boss');checks.push('real keyboard movement, jump, F swings and Q math weapon defeat moving HP30 boss; ending and victory recorded once');
    assert(s.world.curseLifted,'actual victory lifts the cathedral curse');
    for(const size of [{width:390,height:844},{width:320,height:568}]){await page.setViewportSize(size);const visible=await page.locator('#explore').evaluate(el=>{const r=el.getBoundingClientRect(),p=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return el===p||el.contains(p);});assert(visible,'small-screen new game accessible');await page.screenshot({path:root+'/ending-'+size.width+'.png'});}
    await page.setViewportSize({width:960,height:600});await page.locator('#explore').click();await page.waitForFunction(()=>window.xetopiaInspect?.().campaign.stage==='gyaru');const fresh=await state();
    assert(fresh.campaign.runId!==s.campaign.runId&&fresh.campaign.bossFailures===0&&fresh.campaign.bossResults.length===0,'new game clears battle progress and run identity');assert(!fresh.campaign.gyaru.quiz.math&&!fresh.campaign.island.quiz.first&&!fresh.campaign.island.quiz.second&&!fresh.campaign.ice.quiz.first&&!fresh.campaign.ice.quiz.second&&!fresh.campaign.horror.quiz.first&&!fresh.campaign.horror.curseLifted,'new game resets all maps');await page.screenshot({path:root+'/new-game-entry.png'});checks.push('ending at390/320 remains reachable; explicit new game resets all eight puzzles, maps and boss results');
    return {status:'passed',checks,battle,minPlayerHP,mathHits,shotsFired,bossMinX,bossMaxX,wallMs:Date.now()-start,final:s,newGame:{runId:fresh.campaign.runId,stage:fresh.campaign.stage,results:fresh.campaign.bossResults},errors};
  }catch(e){return {status:'failed',checks,failure:String(e.stack??e),state:await state(),errors};}
  finally{await steer(null);page.off('pageerror',onError);}
}
