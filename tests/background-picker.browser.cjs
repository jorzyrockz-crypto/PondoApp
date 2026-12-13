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
 const before=await page.evaluate(()=>JSON.stringify(currentSnapshot()));let count=0;
 for(const preview of [false,true]){
 await page.evaluate(on=>{const t=document.getElementById('experimentalUiToggle');if(t.checked!==on)t.click()},preview);
 for(const mode of ['light','dark','black']){
 await page.evaluate(m=>setAppearance('mode',m),mode);
 const options=page.locator('#settingsModal .bg-option');assert.equal(await options.count(),10);
 for(let i=0;i<10;i++){
 const option=options.nth(i),key=await option.getAttribute('data-bg');await option.scrollIntoViewIfNeeded();await option.focus();await page.keyboard.press(i%2?'Enter':'Space');
 assert.equal(await option.getAttribute('aria-pressed'),'true');assert.equal(await page.locator('.bg-option[aria-pressed="true"]').count(),1);
 assert.equal(await page.evaluate(()=>appSettings.appearance.background),key);
 const sample=await option.locator('.background-option-swatch').evaluate(e=>{const c=getComputedStyle(e);return {image:c.backgroundImage,color:c.backgroundColor,width:e.clientWidth,height:e.clientHeight,attachment:c.backgroundAttachment}});
 assert.ok(sample.width>30&&sample.height>=54,key+' has a visible thumbnail');assert.ok(!sample.attachment.includes('fixed'));
 if(['softWave','dotGrid','emeraldGlow','gradientMesh','lime','logoGlow','pondoArtwork'].includes(key))assert.notEqual(sample.image,'none',key+' shows artwork or pattern');
 if(['softWave','pondoArtwork'].includes(key))assert.match(sample.image,/url\(/);
 if(key==='white')assert.equal(sample.image,'none');count++;
 }
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'fits phone');
 }
 }

 for(const preview of [false,true])for(const mode of ['light','dark','black'])for(const [width,height,orientation] of [[1200,800,'landscape'],[390,844,'portrait']]){
  await page.setViewportSize({width,height});
  await page.evaluate(({preview,mode})=>{const t=document.getElementById('experimentalUiToggle');if(t.checked!==preview)t.click();setAppearance('mode',mode);setAppearance('background','pondoArtwork')},{preview,mode});
  const expected='pondo-clay-'+(mode==='light'?'light':'dark')+'-'+orientation+'.jpg';
  const strip=await page.locator('body').evaluate(e=>{const c=getComputedStyle(e);return {size:c.backgroundSize,position:c.backgroundPosition,veil:c.getPropertyValue('--pondo-art-top').trim(),attachment:c.backgroundAttachment}});
  assert.ok(!strip.size.includes('cover'),'art is sized separately from page length');
  assert.equal(strip.veil,mode==='light'?'12%':mode==='dark'?'22%':'45%');
  assert.ok(!strip.attachment.includes('fixed'));
  const images=await page.evaluate(()=>({body:getComputedStyle(document.body).backgroundImage,auth:getComputedStyle(document.getElementById('authGate')).backgroundImage,swatch:getComputedStyle(document.querySelector('[data-bg="pondoArtwork"] .background-option-swatch')).backgroundImage}));
  for(const [surface,image] of Object.entries(images))assert.ok(image.includes(expected),surface+' uses '+expected+' in '+mode+': '+image);
  assert.equal(await page.evaluate(async name=>{const img=new Image();img.src='assets/branding/'+name;await img.decode();return img.naturalWidth>0},expected),true);
 }
 assert.equal(await page.evaluate(()=>JSON.stringify(currentSnapshot())),before,'appearance leaves financial snapshot unchanged');
 await page.evaluate(()=>{setAppearance('mode','light');setAppearance('background','dotGrid')});
 fs.mkdirSync(path.join(root,'work-in-progress/background-picker'),{recursive:true});await page.locator('.bg-option').first().locator('..').screenshot({path:path.join(root,'work-in-progress/background-picker/options.png')});
 console.log(count+' background picker selections passed across standard/preview and light/dark/black, with keyboard/state/reflow/data checks.');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
