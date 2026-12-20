'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path'),{chromium}=require('playwright-core');
(async()=>{
 const root=path.resolve(__dirname,'..');
 const server=http.createServer((req,res)=>{const file=path.resolve(root,decodeURIComponent(new URL(req.url,'http://local').pathname).replace(/^\/+/, '')||'index.html');if(!file.startsWith(root+path.sep))return res.writeHead(403).end();fs.readFile(file,(e,data)=>{if(e)return res.writeHead(404).end();res.setHeader('Content-Type',({'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css'})[path.extname(file)]||'application/octet-stream');res.end(data)})});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage']});
 const boot=async(ctx,url,manual=true)=>{
  const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://www.gstatic.com/firebasejs/**',r=>r.abort());
  await page.goto(url);
  if(manual)await page.locator('#authOfflineBtn').click();
  await page.waitForFunction(()=>window.trackerReady);
  return {page,errors};
 };
 try{
  // ?demo=1 seeds a populated member account with the For You feed on.
  const ctxA=await browser.newContext({viewport:{width:1200,height:900}});
  const {page,errors}=await boot(ctxA,'http://127.0.0.1:'+server.address().port+'/?demo=1',false);
  await page.waitForFunction(()=>window.pondoDemoReady===true);
  await page.waitForFunction(()=>document.querySelectorAll('#memberContributions .member-contribution-record').length>0);
  assert.equal(await page.locator('#demoPreviewChip').isVisible(),true,'demo chip replaces the banner');
  await page.waitForFunction(()=>document.getElementById('guestBanner').hidden);
  assert.equal(await page.evaluate(()=>document.getElementById('tab-myaccount').style.display!=='none'),true,'My Account opens');
  assert.match(await page.locator('#memberContributions .member-table-range').innerText(),/Showing 1–25 of 61 entries/,'61 seeded obligations page at 25');
  assert.equal(await page.locator('#memberContributions .member-contribution-record').count(),25);
  assert.doesNotMatch(await page.locator('#memberOutstanding').innerText(),/Unavailable/,'amounts are populated');
  assert.deepEqual(errors,[],'no page errors');
  await ctxA.close();
  // A bare visit seeds nothing.
  const ctxB=await browser.newContext({viewport:{width:1200,height:900}});
  const bare=await boot(ctxB,'http://127.0.0.1:'+server.address().port+'/');
  await bare.page.waitForTimeout(600);
  assert.equal(await bare.page.locator('#demoPreviewChip').count(),0,'no demo chip without the flag');
  assert.equal(await bare.page.evaluate(()=>document.getElementById('guestBanner').hidden),false,'guest banner untouched');
  assert.equal(await bare.page.evaluate(()=>window.pondoDemoReady===undefined),true,'no demo state');
  assert.deepEqual(bare.errors,[],'no page errors');
  // #demo hash works too (preview UIs that strip query strings).
  await bare.page.goto('http://127.0.0.1:'+server.address().port+'/?boot=1#demo');
  await bare.page.waitForFunction(()=>window.trackerReady);
  await bare.page.waitForFunction(()=>window.pondoDemoReady===true);
  assert.equal(await bare.page.locator('#demoPreviewChip').isVisible(),true,'hash fallback seeds the demo');
  // ?demo=reset clears the demo state.
  await bare.page.goto('http://127.0.0.1:'+server.address().port+'/?demo=reset');
  await bare.page.waitForFunction(()=>!location.search.includes('demo'));
  const cleared=await bare.page.evaluate(()=>({marker:localStorage.getItem('pondo_demo_preview_v1'),flag:localStorage.getItem('pondo_for_you_feed_v1'),cache:localStorage.getItem('ft_ws_cache:personal')}));
  assert.deepEqual({marker:cleared.marker,flag:cleared.flag},{marker:null,flag:null},'reset clears the demo markers');
  assert.ok(!cleared.cache||!cleared.cache.includes('demo-'),'no demo records remain after reset');
  await ctxB.close();
  console.log('Demo preview passed.');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
