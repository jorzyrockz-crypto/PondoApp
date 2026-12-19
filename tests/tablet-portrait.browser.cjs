/* Synthetic Chromium checks; no real user data or Firebase project. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path'),{chromium}=require('playwright-core');
(async()=>{
 const root=path.resolve(__dirname,'..');
 const server=http.createServer((req,res)=>{const file=path.resolve(root,decodeURIComponent(new URL(req.url,'http://local').pathname).replace(/^\/+/,'')||'index.html');if(!file.startsWith(root+path.sep))return res.writeHead(403).end();fs.readFile(file,(e,data)=>{if(e)return res.writeHead(404).end();res.setHeader('Content-Type',({'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css'})[path.extname(file)]||'application/octet-stream');res.end(data)})});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  const ctx=await browser.newContext({viewport:{width:768,height:1024},hasTouch:true,isMobile:true,deviceScaleFactor:1});
  const page=await ctx.newPage();
  await page.route('https://www.gstatic.com/firebasejs/**',r=>r.abort());
  await page.addInitScript(()=>localStorage.setItem('pondo_experimental_ui_v1','inventory'));
  await page.goto('http://127.0.0.1:'+server.address().port+'/');
  await page.locator('#authOfflineBtn').click();
  await page.waitForFunction(()=>window.trackerReady);
  await page.evaluate(()=>setAppearance('mode','black'));
  // The offline banner is themed for True black and the save toast never covers it.
  await page.evaluate(async()=>{await saveAll();});
  await page.waitForTimeout(150);
  const toast=await page.evaluate(()=>{
   const gb=document.getElementById('guestBanner'),bs=document.getElementById('saveStatus');
   const gbr=gb.getBoundingClientRect(),bsr=bs.getBoundingClientRect();
   return {bannerBg:getComputedStyle(gb).backgroundColor,overlap:bsr.top<gbr.bottom-1};
  });
  assert.notEqual(toast.bannerBg,'rgb(255, 244, 212)','True black themes the offline banner');
  assert.notEqual(toast.bannerBg,'rgb(255, 255, 255)');
  assert.equal(toast.overlap,false,'the save toast sits below the offline banner, not on top of its text');
  // Setup checklist: two readable columns on tablet portrait, one on tall phones, three on desktop.
  const cols=()=>page.evaluate(()=>getComputedStyle(document.querySelector('.setup-steps')).gridTemplateColumns.trim().split(/\s+/).length);
  assert.equal(await cols(),2,'tablet portrait shows two setup steps per row');
  await page.setViewportSize({width:390,height:844});
  assert.equal(await cols(),1,'phones stack the setup steps');
  await page.setViewportSize({width:1200,height:900});
  assert.equal(await cols(),3,'desktop keeps three setup steps');
  await page.setViewportSize({width:768,height:1024});
  // Report tables fit the tablet portrait paper (no clipped columns).
  await page.evaluate(()=>switchTab('report'));
  await page.waitForTimeout(300);
  const tables=await page.evaluate(()=>[...document.querySelectorAll('.report-table-wrap')].map(w=>({cols:w.querySelectorAll('thead th').length,scrollW:w.scrollWidth,clientW:w.clientWidth})));
  assert.ok(tables.length>=4,'report tables render');
  for(const t of tables)assert.ok(t.scrollW<=t.clientW+1,`report table with ${t.cols} columns fits the tablet portrait width (${t.scrollW}>${t.clientW})`);
  // Dark mode keeps the same fitting (the tightening is mode-independent).
  await page.evaluate(()=>setAppearance('mode','dark'));
  await page.waitForTimeout(250);
  const dark=await page.evaluate(()=>[...document.querySelectorAll('.report-table-wrap')].every(w=>w.scrollWidth<=w.clientWidth+1));
  assert.equal(dark,true,'report tables fit in dark mode too');
  console.log('Tablet portrait layout passed.');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
