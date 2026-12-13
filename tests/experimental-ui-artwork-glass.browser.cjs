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
  for(const selector of ['#tab-dashboard .dashboard-page-head','#tab-dashboard .hero']){const c=await style(selector);assert.match(c.background,/0\.88\)/);assert.equal(c.blur,'blur(10px)');}
  assert.doesNotMatch((await style('#tab-dashboard .hero .hero-stat')).background,/0\.88/);
 }
 await page.evaluate(()=>setAppearance('heroSkin','vibrant'));assert.match((await style('#tab-dashboard .hero')).image,/linear-gradient/);assert.equal((await style('#tab-dashboard .hero')).blur,'none');
 await page.evaluate(()=>setAppearance('heroSkin','classic'));
 const cdp=await page.context().newCDPSession(page);await cdp.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-transparency',value:'reduce'}]});assert.ok(await page.evaluate(()=>matchMedia('(prefers-reduced-transparency:reduce)').matches));assert.equal((await style('#tab-dashboard .hero')).blur,'none');await cdp.send('Emulation.setEmulatedMedia',{features:[]});await cdp.detach();
 await page.emulateMedia({contrast:'more'});assert.equal((await style('#tab-dashboard .hero')).blur,'none');await page.emulateMedia({contrast:'no-preference'});
 await page.emulateMedia({forcedColors:'active'});assert.equal((await style('#tab-dashboard .hero')).blur,'none');await page.emulateMedia({forcedColors:'none'});
 for(const art of ['none','contours']){await page.evaluate(v=>{const el=document.getElementById('experimentalArtwork');el.value=v;el.dispatchEvent(new Event('change'))},art);assert.equal((await style('#tab-dashboard .hero')).blur,'none');}
 await page.evaluate(()=>{document.getElementById('experimentalUiToggle').click()});assert.equal((await style('#tab-dashboard .hero')).blur,'none');
 console.log('Artwork top-card frosted surfaces passed: 3 themes × 2 widths, solid financial tiles, vibrant preservation, reduced transparency/contrast/forced colors, plain/contour and baseline isolation.');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
