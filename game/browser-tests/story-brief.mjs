import {chromium} from 'playwright';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'../..'),out=resolve(root,'docs/evidence/story-brief');await mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true}),page=await browser.newPage(),errors=[],requests=[],checks=[];
page.on('pageerror',e=>errors.push(String(e)));page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
const assert=(v,m)=>{if(!v)throw Error(m)};
try{
 for(const file of ['XETOPIA_STORY_BRIEF.html','story_handoff/index.html']){
  await page.setViewportSize({width:1440,height:1000});await page.goto(pathToFileURL(resolve(root,file)).href);await page.addStyleTag({content:'html{scroll-behavior:auto!important}'});
  const media=await page.evaluate(async()=>{const images=[...document.images];for(const i of images)i.loading='eager';await Promise.all(images.map(i=>i.decode()));return images.map(i=>({id:i.closest('[data-media-id]')?.dataset.mediaId,width:i.naturalWidth,height:i.naturalHeight}));});
  assert(media.length>=22&&media.every(m=>m.width>0&&m.height>0),'all reference images decode '+file);
  assert(await page.locator('section').count()===13,'13 content sections');
  assert(await page.locator('#transitions tbody tr').count()===29,'22 main and 7 exceptional transitions');
  await page.locator('[data-copy="gemini-prompt"]').click();assert(await page.locator('#copy-status').textContent().then(t=>t.includes('복사')),'copy or explicit selected-text fallback');
  await page.locator('#open-all').click();assert(await page.locator('details:not([open])').count()===0,'all references open');
  if(file.startsWith('XETOPIA')){
   await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:resolve(out,'cover-1440.png')});
   await page.locator('#characters').evaluate(e=>e.scrollIntoView({block:'start'}));await page.screenshot({path:resolve(out,'characters-1440.png')});
   await page.locator('#maps').evaluate(e=>e.scrollIntoView({block:'start'}));await page.screenshot({path:resolve(out,'maps-1440.png')});
   for(const width of [960,390]){await page.setViewportSize({width,height:width===960?800:844});await page.evaluate(()=>scrollTo(0,0));assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'no horizontal overflow '+width);await page.screenshot({path:resolve(out,'cover-'+width+'.png')});await page.locator('#transitions').scrollIntoViewIfNeeded();assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'table does not widen viewport '+width);}
   await page.emulateMedia({media:'print'});assert(await page.locator('aside').isHidden(),'print hides navigation');await page.emulateMedia({media:'screen'});
  }
  checks.push({file,status:'passed',images:media.length});
 }
 const scenes=JSON.parse(await readFile(resolve(root,'story_handoff/04_SCENE_HANDOFF_TEMPLATE.json'),'utf8'));
 assert(scenes.scenes.length===22&&scenes.approvedByUser===false&&scenes.scenes.every(s=>!s.output.rendered&&!s.output.file),'template never claims approved script or rendered video');
 assert(errors.length===0&&requests.length===0,'no runtime errors or external dependencies');
 const result={status:'passed',checks,scenes:22,viewports:[1440,960,390],errors,externalRequests:requests,scope:'Offline HTML + relative bundle, actual image decode, copy/fallback, expanded references, print styles, responsive overflow and unapproved template. Gemini/Claude ingestion and video rendering are not tested.'};
 await writeFile(resolve(out,'verification.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result));
}catch(error){await page.screenshot({path:resolve(out,'failure.png')});await writeFile(resolve(out,'failure.json'),JSON.stringify({error:String(error.stack??error),errors,requests},null,2));throw error;}
finally{await browser.close();}
