'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path'),{chromium}=require('playwright-core');
(async()=>{const root=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8'),source='' ;const server=http.createServer((req,res)=>{const f=path.resolve(root,decodeURIComponent(new URL(req.url,'http://local').pathname).replace(/^\/+/, '')||'index.html');if(!f.startsWith(root+path.sep))return res.writeHead(403).end();fs.readFile(f,(err,data)=>{if(err)return res.writeHead(404).end();res.setHeader('Content-Type',({'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css'})[path.extname(f)]||'application/octet-stream');res.end(data)})});await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage']});try {
 const page=await browser.newPage({reducedMotion:'reduce'});
 await page.route('https://www.gstatic.com/**',r=>r.abort());
 await page.goto('http://127.0.0.1:'+server.address().port+'/');
 await page.locator('#authOfflineBtn').click();await page.waitForFunction(()=>window.trackerReady);
 await page.evaluate(()=>{if(typeof closePondoAbout==='function')closePondoAbout();setCustomAccent('#4f46e5');setAppearance('background','white');openSettings();switchSettingsTab('appearance')});
 await page.locator('#experimentalUiToggle').check();
 await page.evaluate(()=>closeSettings());
 await page.evaluate(()=>document.fonts.load('500 14px "Pondo Preview Inter"'));
 const results=[];fs.mkdirSync(path.join(root,'work-in-progress/ui-audit'),{recursive:true});
 for(const width of [390,768,1200])for(const mode of ['light','dark','black']) {
  await page.setViewportSize({width,height:900});
  await page.evaluate(m=>setAppearance('mode',m),mode);
  for(const tab of ['dashboard','contributions','funds','projects','refunds','transactions','report']) {
   await page.evaluate(t=>switchTab(t),tab);await page.waitForTimeout(180);
   const check=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth+1,font:getComputedStyle(document.querySelector('.tab-section:not([style*="display: none"]) h2')||document.querySelector('.dashboard-page-head h1')).fontFamily,loaded:document.fonts.check('500 14px "Pondo Preview Inter"')}));
   const contrast=await page.evaluate(require('./helpers/preview-contrast.cjs'));assert.ok(contrast.length>0);assert.deepEqual(contrast.filter(c=>c.ratio<c.minimum),[],JSON.stringify({width,mode,tab}));
   results.push({width,mode,tab,...check,contrast});
   if(width===1200){const menu=await page.locator('#navMoreMenu').evaluate(e=>({background:getComputedStyle(e).backgroundColor,border:getComputedStyle(e).borderTopWidth,shadow:getComputedStyle(e).boxShadow}));assert.deepEqual(menu,{background:'rgba(0, 0, 0, 0)',border:'0px',shadow:'none'});if(['refunds','transactions','report'].includes(tab)){const active=page.locator('#navMoreMenu button.active');assert.equal(await active.count(),1);assert.match(await active.evaluate(e=>getComputedStyle(e).boxShadow),/inset/);}}

   await page.screenshot({path:path.join(root,`work-in-progress/ui-audit/${tab}-${width}-${mode}.png`)});
  }
  await page.evaluate(()=>{openSettings();switchSettingsTab('appearance')});await page.waitForTimeout(180);
  await page.screenshot({path:path.join(root,`work-in-progress/ui-audit/settings-${width}-${mode}.png`)});
  await page.evaluate(()=>closeSettings());
 }
 fs.writeFileSync(path.join(root,'work-in-progress/ui-audit/results.json'),JSON.stringify(results,null,2));
 console.log(JSON.stringify(results.filter(r=>r.overflow||!r.loaded||!r.font.includes('Pondo Preview Inter')),null,2));
 assert.ok(results.every(r=>r.loaded),'Local Inter loads');
 assert.ok(results.every(r=>!r.overflow),'No page-level horizontal overflow');
 assert.ok(results.every(r=>r.font.includes('Pondo Preview Inter')),'Visible headings use preview font');
 console.log('63 screen/theme/viewport combinations audited. Screenshots saved under ignored work-in-progress/ui-audit.');
}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
