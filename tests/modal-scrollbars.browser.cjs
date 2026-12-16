'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path'),{chromium}=require('playwright-core');
(async()=>{
 const root=path.resolve(__dirname,'..'),server=http.createServer((req,res)=>{const file=path.resolve(root,decodeURIComponent(new URL(req.url,'http://local').pathname).replace(/^\/+/, '')||'index.html');if(!file.startsWith(root+path.sep))return res.writeHead(403).end();fs.readFile(file,(error,data)=>{if(error)return res.writeHead(404).end();res.setHeader('Content-Type',({'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css'})[path.extname(file)]||'application/octet-stream');res.end(data)})});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'}),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('https://www.gstatic.com/firebasejs/**',r=>r.abort());await page.goto('http://127.0.0.1:'+server.address().port+'/');await page.locator('#authOfflineBtn').click();await page.waitForFunction(()=>window.trackerReady);await page.evaluate(()=>document.body.classList.add('reduce-motion'));
  await page.evaluate(()=>{if(typeof closePondoAbout==='function')closePondoAbout()});
  for(const preview of [false,true])for(const mode of ['light','dark','black'])for(const width of [320,1280]){
   await page.setViewportSize({width,height:800});await page.evaluate(({preview,mode})=>{document.documentElement.dataset.pondoUi=preview?'inventory':'';setAppearance('mode',mode);openSettings();switchSettingsTab('appearance')},{preview,mode});
   const styles=await page.locator('[role="dialog"], [role="alertdialog"]').evaluateAll(els=>els.map(e=>({id:e.id||e.className,width:getComputedStyle(e).scrollbarWidth,color:getComputedStyle(e).scrollbarColor})));
   assert.ok(styles.length>15);assert.ok(styles.every(s=>s.width==='thin'&&s.color.includes('rgba(0, 0, 0, 0)')),JSON.stringify(styles));
   const scroll=await page.locator('#settingsSheetPanel').evaluate(el=>{const candidates=[el,...el.querySelectorAll('*')].filter(e=>e.scrollHeight>e.clientHeight+10&&/auto|scroll/.test(getComputedStyle(e).overflowY));return candidates.map(e=>{e.scrollTop=50;return {scrolled:e.scrollTop>0,width:getComputedStyle(e).scrollbarWidth}})});
   assert.ok(scroll.some(s=>s.scrolled),'Settings keeps working vertical scrolling');assert.ok(scroll.every(s=>s.width==='thin'));
   await page.evaluate(()=>closeSettings());
  }
  await page.evaluate(()=>{const d=document.createElement('dialog');d.id='scrollbarNativeFixture';d.style.cssText='width:260px;height:180px;overflow:auto';d.innerHTML='<div style="height:500px;width:500px">Scrollable fixture</div><button>Last action</button>';document.body.append(d);d.showModal()});
  const native=page.locator('#scrollbarNativeFixture');assert.equal(await native.evaluate(e=>getComputedStyle(e).scrollbarWidth),'thin');assert.equal(await native.evaluate(e=>{e.scrollTop=300;e.scrollLeft=100;return e.scrollTop>0&&e.scrollLeft>0}),true,'Both native-dialog scroll axes remain available');
  await page.emulateMedia({forcedColors:'active'});assert.equal(await native.evaluate(e=>getComputedStyle(e).scrollbarColor),'auto');assert.equal(await native.evaluate(e=>getComputedStyle(e).scrollbarWidth),'auto');await page.emulateMedia({forcedColors:'none'});
  await page.evaluate(()=>document.getElementById('scrollbarNativeFixture').close());await page.keyboard.press('Escape');assert.deepEqual(errors,[]);
  console.log('Modal scrollbar themes, standard/experimental modes, phone/desktop, native dialogs, nested Settings scrolling, both scroll axes and forced-colors fallback passed.');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
