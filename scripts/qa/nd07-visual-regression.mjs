// Compare screenshots made on the same runner. The reference revision is a candidate until explicitly approved.
import fs from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';
const out='artifacts/qa/ND-07-VISUAL';
const referenceSha=process.env.VISUAL_REFERENCE_SHA;
const candidateSha=process.env.VISUAL_CANDIDATE_SHA;
const baselineStatus=process.env.VISUAL_BASELINE_STATUS||'REVIEW_REQUIRED';
if(!/^[a-f0-9]{40}$/.test(referenceSha||'')||!/^[a-f0-9]{40}$/.test(candidateSha||''))throw Error('Missing pinned revisions');
const index=JSON.parse(await fs.readFile('data/new-development-media/index.json','utf8'));
if(index.projects.length!==85)throw Error('Unexpected project count');
const routes=[...index.projects.map(p=>p.route),'development-viceroy-residences.html','developments.html','developments-draft.html'];
const representative={
 'development-st-regis-brickell.html':['#information','#gallery','#floorplans','#brochures'],
 'development-pier-6.html':['#gallery','#floorplans'],
 'development-888-brickell.html':['#gallery','#amenities'],
 'development-riva-residences.html':['#gallery'],
 'development-millux-place.html':['#gallery','#floorplans'],
 'development-viceroy-brickell.html':['#gallery','#floorplans','#brochures'],
 'developments-draft.html':['form.filters','article.card'],
};
const sizes=[{width:1440,height:900},{width:390,height:844}];
const cases=routes.flatMap(route=>sizes.flatMap(viewport=>[
 {route,viewport,section:null},
 ...(representative[route]||[]).map(section=>({route,viewport,section}))
]));
const report={task:'ND-07-VISUAL-REGRESSION-001',referenceSha,candidateSha,baselineStatus,threshold:{pixelColor:0.1,maxChangedRatio:0.001},browser:'chromium',scope:'All 88 routes above the fold; targeted content sections; live R2; third-party requests blocked; not full-page coverage',cases:[]};
for(const dir of ['reference','candidate','diff'])await fs.mkdir(path.join(out,dir),{recursive:true});
const browser=await chromium.launch({headless:true});
const origins={reference:'http://127.0.0.1:4174/',candidate:'http://127.0.0.1:4173/'};
function filename(c){return c.route.replace('.html','')+'-'+c.viewport.width+(c.section?'-'+c.section.replace(/[^a-z0-9]/gi,'-'):'-viewport')+'.png'}
async function capture(context,c,kind,name){
 const page=await context.newPage();
 try{
  await page.setViewportSize(c.viewport);
  const base=origins[kind];
  await page.route('**/*',r=>r.request().url().startsWith(base)||r.request().url().startsWith('https://media.molinagroup.co/')?r.continue():r.abort());
  const r=await page.goto(base+c.route,{waitUntil:'domcontentloaded',timeout:30000});
  if(!r?.ok())throw Error('Route HTTP '+r?.status());
  await page.evaluate(()=>Promise.race([document.fonts.ready,new Promise((_,reject)=>setTimeout(()=>reject(Error('Font timeout')),15000))]));
  if(c.section){
   const el=page.locator(c.section).first();
   if(c.section==='#floorplans'&&await el.locator('summary').count())await el.locator('summary').click();
   await el.scrollIntoViewIfNeeded();
  }else await page.evaluate(()=>window.scrollTo(0,0));
  // Decode only visible images; no bulk R2 re-download. Exclude inactive horizontal slides.
  const broken=await page.evaluate(async()=>{
   const visible=[...document.images].filter(el=>{const b=el.getBoundingClientRect();return b.width>0&&b.height>0&&b.bottom>0&&b.top<innerHeight&&b.right>0&&b.left<innerWidth&&(!el.closest('.pg-slide')||el.closest('.pg-slide')===el.closest('.pg-track').querySelector('.pg-slide'))});
   for(const i of visible)i.loading='eager';
   return Promise.all(visible.map(async el=>{try{await Promise.race([el.decode(),new Promise((_,reject)=>setTimeout(()=>reject(Error('decode timeout')),15000))]);return el.naturalWidth>0?null:el.currentSrc||el.src}catch{return el.currentSrc||el.src}})).then(a=>a.filter(Boolean));
  });
  const fallback=await page.locator('main .project-media-unavailable, main .project-info-gallery-unavailable').count();
  if(broken.length||fallback)throw Error('Visible media failed or fallback used: '+broken.slice(0,4).join(', '));
  const options={path:path.join(out,kind,name),animations:'disabled',caret:'hide',scale:'css',timeout:20000};
  // Keep the viewport, including fixed header, in section captures.
  await page.screenshot(options);
 }finally{await page.close()}
}
async function runCase(c){
 const name=filename(c);const row={...c,name,status:'ERROR'};
 const context=await browser.newContext({viewport:c.viewport,deviceScaleFactor:1,locale:'en-US',timezoneId:'UTC',colorScheme:'light',reducedMotion:'reduce'});
 try{
  await capture(context,c,'reference',name);
  await capture(context,c,'candidate',name);
  const a=PNG.sync.read(await fs.readFile(path.join(out,'reference',name)));
  const b=PNG.sync.read(await fs.readFile(path.join(out,'candidate',name)));
  if(a.width!==b.width||a.height!==b.height){row.status='DIFF';row.reason='Dimensions changed';row.dimensions=[[a.width,a.height],[b.width,b.height]];return row}
  const diff=new PNG({width:a.width,height:a.height});
  const n=pixelmatch(a.data,b.data,diff.data,a.width,a.height,{threshold:report.threshold.pixelColor,includeAA:false});
  row.changedPixels=n;row.totalPixels=a.width*a.height;row.changedRatio=n/row.totalPixels;
  row.status=row.changedRatio>report.threshold.maxChangedRatio?'DIFF':'PASS';
  if(n>0)await fs.writeFile(path.join(out,'diff',name),PNG.sync.write(diff));
 }catch(e){row.error=String(e.message).slice(0,1000)}finally{await context.close()}
 return row;
}
try{
 let i=0;
 const workers=Array.from({length:3},async()=>{while(i<cases.length){const c=cases[i++];const row=await runCase(c);report.cases.push(row);console.log(row.status,row.name,row.changedRatio??row.error??'')}});
 await Promise.all(workers);
}finally{await browser.close()}
report.cases.sort((a,b)=>a.name.localeCompare(b.name));
report.totals={expected:cases.length,completed:report.cases.length,pass:report.cases.filter(r=>r.status==='PASS').length,diff:report.cases.filter(r=>r.status==='DIFF').length,error:report.cases.filter(r=>r.status==='ERROR').length};
report.status=report.totals.pass===cases.length?'COMPARISON_PASS':'COMPARISON_FAILED';
report.releaseApproved=false;
await fs.writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const html='<!doctype html><meta charset="utf-8"><title>ND-07 visual review</title><style>body{font:15px system-ui;margin:24px;color:#242424}article{border-top:1px solid #ccc;padding:16px 0}.images{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}img{max-width:100%;height:auto}figure{margin:0}summary{cursor:pointer}code{overflow-wrap:anywhere}</style><h1>ND-07 visual review</h1><p>Baseline: '+esc(baselineStatus)+'; reference '+esc(referenceSha)+'; candidate '+esc(candidateSha)+'</p><p>'+esc(JSON.stringify(report.totals))+'</p>'+report.cases.map(r=>'<article><details '+(r.status!=='PASS'?'open':'')+'><summary>'+esc(r.status)+' — '+esc(r.name)+' — '+(r.changedRatio==null?'':(100*r.changedRatio).toFixed(3)+'%')+'</summary><p>'+esc(r.error||r.reason||'')+'</p><div class="images">'+['reference','candidate',...(r.changedPixels?['diff']:[])].map(k=>'<figure><figcaption>'+k+'</figcaption><a href="'+k+'/'+r.name+'"><img loading="lazy" src="'+k+'/'+r.name+'"></a></figure>').join('')+'</div></details></article>').join('');
await fs.writeFile(path.join(out,'index.html'),html);
console.log(JSON.stringify({status:report.status,baselineStatus,...report.totals},null,2));
process.exitCode=report.status==='COMPARISON_PASS'?0:1;
