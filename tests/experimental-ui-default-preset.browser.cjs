'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path'),{chromium}=require('playwright-core');
(async()=>{
 const root=path.resolve(__dirname,'..');
 const server=http.createServer((req,res)=>{const f=path.resolve(root,decodeURIComponent(new URL(req.url,'http://local').pathname).replace(/^\/+/, '')||'index.html');if(!f.startsWith(root+path.sep))return res.writeHead(403).end();fs.readFile(f,(e,d)=>{if(e)return res.writeHead(404).end();res.setHeader('Content-Type',({'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.jpg':'image/jpeg'})[path.extname(f)]||'application/octet-stream');res.end(d)})});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});

 await page.route('https://www.gstatic.com/**',r=>r.abort());
 for(const existing of [false,true]){
  await page.goto('http://127.0.0.1:'+server.address().port+'/');
  await page.evaluate(existing=>{localStorage.clear();localStorage.setItem('ft_app_settings',JSON.stringify({version:4,appearance:{accent:'rose',background:'paper',dynamicAccent:true}}));localStorage.setItem('pondo_experimental_artwork_v1','none');if(existing)localStorage.setItem('pondo_experimental_ui_v1','inventory')},existing);
  await page.reload();await page.locator('#authOfflineBtn').click();await page.waitForFunction(()=>window.trackerReady);
  if(!existing){assert.equal(await page.evaluate(()=>appSettings.appearance.accent),'rose');assert.equal(await page.evaluate(()=>appSettings.appearance.background),'paper');await page.evaluate(()=>document.getElementById('experimentalUiToggle').click());}
  await page.waitForFunction(()=>appSettings.appearance.accent==='blue');
  assert.equal(await page.evaluate(()=>appSettings.appearance.background),'pondoArtwork');assert.equal(await page.evaluate(()=>appSettings.appearance.dynamicAccent),false);
  assert.equal(await page.locator('body').getAttribute('data-preview-artwork'),'existing');
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('ft_app_settings')).appearance.accent==='blue');
  const before=await page.evaluate(()=>JSON.stringify(currentSnapshot()));
  await page.evaluate(()=>{setAppearance('accent','teal');setAppearance('background','dotGrid');const art=document.getElementById('experimentalArtwork');art.value='contours';art.dispatchEvent(new Event('change'));document.getElementById('experimentalUiToggle').click();document.getElementById('experimentalUiToggle').click()});
  assert.equal(await page.evaluate(()=>appSettings.appearance.accent),'teal');assert.equal(await page.locator('body').getAttribute('data-preview-artwork'),'contours');
  await page.reload();await page.locator('#authOfflineBtn').click();await page.waitForFunction(()=>window.trackerReady);
  assert.equal(await page.evaluate(()=>appSettings.appearance.accent),'teal');assert.equal(await page.evaluate(()=>appSettings.appearance.background),'dotGrid');assert.equal(await page.locator('body').getAttribute('data-preview-artwork'),'contours');assert.equal(await page.evaluate(()=>JSON.stringify(currentSnapshot())),before);
 }
 console.log('Inspired preset passed: standard users unchanged until enable, existing users reset once, Blue + artwork + dynamic accent reset, later customization/toggle/reload and financial data preserved.');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
