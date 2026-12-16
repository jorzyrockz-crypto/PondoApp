'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path'),{chromium}=require('playwright-core');
(async()=>{
 const root=path.resolve(__dirname,'..');
 const server=http.createServer((req,res)=>{const f=path.resolve(root,decodeURIComponent(new URL(req.url,'http://local').pathname).replace(/^\/+/, '')||'index.html');if(!f.startsWith(root+path.sep))return res.writeHead(403).end();fs.readFile(f,(e,d)=>{if(e)return res.writeHead(404).end();res.setHeader('Content-Type',({'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.jpg':'image/jpeg'})[path.extname(f)]||'application/octet-stream');res.end(d)})});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
 await page.route('https://www.gstatic.com/**',r=>r.abort());await page.goto('http://127.0.0.1:'+server.address().port+'/');await page.locator('#authOfflineBtn').click();await page.waitForFunction(()=>window.trackerReady);await page.addStyleTag({content:'*,*::before,*::after{transition:none!important;animation:none!important}'});
 await page.evaluate(()=>{if(typeof closePondoAbout==='function')closePondoAbout();openSettings();switchSettingsTab('appearance')});

 await page.evaluate(()=>{document.getElementById('experimentalUiToggle').click();setAppearance('background','pondoArtwork');setAppearance('heroSkin','classic');closeSettings()});
 const style=selector=>page.locator(selector).first().evaluate(e=>{const c=getComputedStyle(e);return {background:c.backgroundColor,image:c.backgroundImage,blur:c.backdropFilter}});
 for(const mode of ['light','dark','black'])for(const width of [390,1200]){
  await page.setViewportSize({width,height:900});await page.evaluate(m=>setAppearance('mode',m),mode);
  for(const selector of ['#tab-dashboard .dashboard-page-head','#tab-dashboard .hero']){const c=await style(selector);assert.equal(c.background,'rgba(0, 0, 0, 0)');assert.equal(c.blur,'none');}
  assert.doesNotMatch((await style('#tab-dashboard .hero .hero-stat')).background,/0\.88/);
 }

 // Layout/style coverage only: show each existing section directly so hidden
 // member-only pages can be measured without changing production access rules.
 // Role/workflow authorization is covered separately by the consolidated suites.
 const routes={dashboard:'.dashboard-page-head',funds:'.fund-page-head',projects:'.project-page-head',contributions:'.contribution-page-head',refunds:'.refunds-page-head',transactions:'.transactions-page-head',report:'.reports-page-head',myaccount:'.dashboard-page-head',membersrecord:'.dashboard-page-head',schoolfund:'.member-page-header'};
 let layouts=0;
 for(const mode of ['light','dark','black'])for(const width of [320,768,1200])for(const [route,header] of Object.entries(routes)){
  await page.setViewportSize({width,height:900});
  await page.evaluate(({route,mode})=>{setAppearance('mode',mode);document.querySelectorAll('.tab-section').forEach(e=>e.style.display='none');document.getElementById('tab-'+route).style.display='block'},{route,mode});
  const selector='#tab-'+route+' '+header,c=await style(selector);assert.equal(c.background,'rgba(0, 0, 0, 0)',route+' '+mode+' '+width);assert.equal(c.blur,'none',route+' unboxed header');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),route+' fits '+width);
  layouts++;
 }
 await page.evaluate(()=>{document.querySelectorAll('.tab-section').forEach(e=>e.style.display='none');document.getElementById('tab-dashboard').style.display='block'});
 console.log(layouts+' workspace header layouts passed (style fixture, not live authorization proof).');
 await page.evaluate(()=>setAppearance('heroSkin','vibrant'));assert.equal((await style('#tab-dashboard .hero')).image,'none');assert.equal((await style('#tab-dashboard .hero')).blur,'none');
 await page.evaluate(()=>setAppearance('heroSkin','classic'));
 const cdp=await page.context().newCDPSession(page);await cdp.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-transparency',value:'reduce'}]});assert.ok(await page.evaluate(()=>matchMedia('(prefers-reduced-transparency:reduce)').matches));assert.equal((await style('#tab-dashboard .hero')).blur,'none');await cdp.send('Emulation.setEmulatedMedia',{features:[]});await cdp.detach();
 await page.emulateMedia({contrast:'more'});assert.equal((await style('#tab-dashboard .hero')).blur,'none');await page.emulateMedia({contrast:'no-preference'});
 await page.emulateMedia({forcedColors:'active'});assert.equal((await style('#tab-dashboard .hero')).blur,'none');await page.emulateMedia({forcedColors:'none'});
 for(const art of ['none','contours']){await page.evaluate(v=>{const el=document.getElementById('experimentalArtwork');el.value=v;el.dispatchEvent(new Event('change'))},art);assert.equal((await style('#tab-dashboard .hero')).blur,'none');}
 // A fixed viewport layer works even where mobile fixed background attachment does not.
 for(const enabled of [false,true])for(const mode of ['light','dark','black'])for(const width of [390,1200]){
  await page.setViewportSize({width,height:700});await page.evaluate(({enabled,mode})=>{document.documentElement.dataset.pondoUi=enabled?'inventory':'';setAppearance('mode',mode);setAppearance('background','pondoArtwork');document.body.dataset.previewArtwork='pondo';window.scrollTo(0,0)},{enabled,mode});
  const canvas=page.locator('#pondoFixedBackground');const before=await canvas.boundingBox();
  assert.equal(await canvas.evaluate(e=>getComputedStyle(e).position),'fixed');assert.equal(await canvas.evaluate(e=>getComputedStyle(e).pointerEvents),'none');
  assert.equal(await canvas.evaluate(e=>getComputedStyle(e).backgroundImage===getComputedStyle(document.body).backgroundImage),true,'Canvas follows current theme/artwork');
  await page.evaluate(()=>window.scrollTo(0,400));assert.ok(await page.evaluate(()=>scrollY>0),'Fixture actually scrolls');assert.deepEqual(await canvas.boundingBox(),before,'Canvas stays pinned while content scrolls');
 }
 await page.evaluate(()=>{document.documentElement.dataset.pondoUi='inventory';window.scrollTo(0,0)});
 await page.evaluate(()=>{document.getElementById('experimentalUiToggle').click()});assert.equal((await style('#tab-dashboard .hero')).blur,'none');
 const standardHeader=await style('#tab-dashboard .dashboard-page-head');
 await page.evaluate(()=>document.querySelector('link[href*="app-canvas.css"]').disabled=true);
 assert.deepEqual(await style('#tab-dashboard .dashboard-page-head'),standardHeader,'Standard header cards are unchanged');
 await page.evaluate(()=>document.querySelector('link[href*="app-canvas.css"]').disabled=false);
 await page.emulateMedia({media:'print'});assert.equal(await page.locator('#pondoFixedBackground').isVisible(),false,'Canvas is excluded from print');await page.emulateMedia({media:'screen'});
 console.log('Unboxed headers and hero passed: 3 themes × 2 widths, solid financial tiles, skin-independent readable canvas, reduced transparency/contrast/forced colors, plain/contour and preview reversal.');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
