'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path'),{chromium}=require('playwright-core');
(async()=>{const root=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8'),source='' ;const server=http.createServer((req,res)=>{const f=path.resolve(root,decodeURIComponent(new URL(req.url,'http://local').pathname).replace(/^\/+/, '')||'index.html');if(!f.startsWith(root+path.sep))return res.writeHead(403).end();fs.readFile(f,(err,data)=>{if(err)return res.writeHead(404).end();res.setHeader('Content-Type',({'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css'})[path.extname(f)]||'application/octet-stream');res.end(data)})});await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage']});try {
 const page=await browser.newPage({reducedMotion:'reduce',hasTouch:true});
 await page.route('https://www.gstatic.com/**',r=>r.abort());
 await page.goto('http://127.0.0.1:'+server.address().port+'/');
 await page.locator('#authOfflineBtn').click();await page.waitForFunction(()=>window.trackerReady);
 await page.evaluate(async()=>{
  await trackerQueue;
  const data=blankWorkspaceSnapshot();
  const long='Community education and emergency assistance — extended reference for responsive review';
  data.funds=[{id:'audit-f',name:long,purpose:long,initialAmount:9876543.21,dateReceived:'2026-01-01'},{id:'audit-d',name:'Community donation pool',initialAmount:0,dateReceived:'2026-01-01',donationFund:true}];
  data.projects=[{id:'audit-p',name:long,status:'Active'},{id:'audit-p2',name:'Completed learning materials distribution',status:'Completed'}];
  data.allocations=[{id:'audit-a',fundId:'audit-f',projectId:'audit-p',amount:125000}];
  data.txs=[{id:'audit-t',fundId:'audit-f',projectId:'audit-p',type:'OUT',amount:12345.67,date:'2026-10-01',description:long,category:'Education'},{id:'audit-g',fundId:'audit-d',type:'IN',amount:25000,date:'2026-10-02',description:long,cashDonation:{donor:'Synthetic community donor with an extended organization name',project:'',dpdsRef:'AUDIT-2026-0001',dpdsStatus:'not-checked',notes:long}}];
  data.payables=[{id:'audit-refund',kind:'advance',projectId:'audit-p',description:long,reimburseTo:'Synthetic requester with an extended family name',amount:112654.33,invoiceDate:'2026-10-01'}];
  data.contributionActivities=[{id:'audit-c',title:long,amount:1500},{id:'audit-death',title:'Death Aid',amount:0,deathAid:{version:1,subject:'Synthetic assistance recipient with an extended family name',payments:[{id:'audit-dp',memberId:'audit-dm',name:'Synthetic member with an extended family name',amount:500,date:'2026-10-02',source:'personal'}]}}];
  data.contributors=[{id:'audit-person',activityId:'audit-c',name:'Synthetic member with an extended family name',expected:1500},{id:'audit-person2',activityId:'audit-c',name:'Second synthetic member',expected:1500}];
  data.contributionPayments=[{id:'audit-cp',contributorId:'audit-person',amount:500,date:'2026-10-01',receivedBy:'Synthetic Treasurer',method:'personal'}];
  applySnapshot(data);renderAll();window.auditSnapshot=JSON.stringify(currentSnapshot());
 });

 await page.addStyleTag({content:'*,*::before,*::after{transition:none!important;animation:none!important}'});
 const toggle=async value=>{await page.evaluate(value=>{if(typeof closePondoAbout==='function')closePondoAbout();openSettings();switchSettingsTab('appearance');const input=document.getElementById('experimentalUiToggle');if(input.checked!==value)input.click();closeSettings();switchTab('funds');selectFundView('regular')},value);await page.evaluate(()=>Promise.all(document.getAnimations().map(a=>a.finished.catch(()=>{}))))};
 const metrics=()=>page.locator('#tab-funds').evaluate(el=>({title:getComputedStyle(el.querySelector('h2')).fontSize,tabs:getComputedStyle(el.querySelector('.fund-view-tabs')).display,columns:getComputedStyle(el.querySelector('.fund-view-tabs')).gridTemplateColumns,clay:getComputedStyle(el.querySelector('.workspace-clay')).width,card:getComputedStyle(el.querySelector('.source-card')).padding,actions:getComputedStyle(el.querySelector('.workspace-actions')).borderTopLeftRadius,overflow:document.documentElement.scrollWidth>innerWidth+1}));
 await page.setViewportSize({width:390,height:844});await toggle(false);const standard=await metrics();await toggle(true);
 for(const width of [320,390,430])for(const mode of ['light','dark','black']){await page.setViewportSize({width,height:844});await page.evaluate(mode=>setAppearance('mode',mode),mode);const m=await metrics();assert.equal(m.title,'25px');assert.equal(m.tabs,'grid');assert.equal(m.columns.split(' ').length,3);assert.equal(m.clay,'52px');assert.equal(m.card,'12px');assert.equal(m.actions,'14px');assert.equal(m.overflow,false);
 const search=await page.locator('#fundSearch').evaluate(e=>({height:e.parentElement.getBoundingClientRect().height,inputHeight:e.getBoundingClientRect().height}));
 assert.equal(search.height,44,'Search wrapper stays compact rather than inheriting a 180px flex basis');
 assert.ok(search.inputHeight>=44,'Search field remains touch sized');
 const amounts=await page.locator('#tab-funds .source-card-stats strong').evaluateAll(els=>els.filter(e=>e.getBoundingClientRect().width).map(e=>({fits:e.scrollWidth<=e.clientWidth+1,text:e.textContent})));
 assert.ok(amounts.length>=3);assert.ok(amounts.every(a=>a.fits),'Long fund balances fit their stacked cells');
 for(const tab of await page.locator('.fund-view-tabs [role=tab]').all()){const b=await tab.boundingBox();assert.ok(b.width>=44&&b.height>=64);assert.equal(await tab.evaluate(e=>e.scrollWidth<=e.clientWidth+1),true)}await page.locator('#fundTab-regular').focus();await page.keyboard.press('ArrowRight');assert.equal(await page.locator('#fundTab-donations').getAttribute('aria-selected'),'true');await page.keyboard.press('End');assert.equal(await page.locator('#fundTab-other').getAttribute('aria-selected'),'true');await page.keyboard.press('Home');assert.equal(await page.locator('#fundTab-regular').getAttribute('aria-selected'),'true');}
 // Activity titles must not be squeezed between delete and share buttons.
 for(const width of [320,390,430])for(const mode of ['light','dark','black']) {
  await page.setViewportSize({width,height:844});await page.evaluate(m=>{setAppearance('mode',m);switchTab('contributions')},mode);
  const layout=await page.locator('#tab-contributions').evaluate(el=>{const head=el.querySelector('.contribution-card-head'),identity=head.querySelector('.contribution-identity').getBoundingClientRect(),title=head.querySelector('h3').getBoundingClientRect(),share=head.querySelector('.contrib-share-update').getBoundingClientRect(),search=el.querySelector('.contribution-search-wrap').getBoundingClientRect();return {titleWidth:title.width,identityBottom:identity.bottom,shareTop:share.top,searchHeight:search.height,overflow:document.documentElement.scrollWidth>innerWidth+1}});
  assert.ok(layout.titleWidth>=150,'Activity title has readable line length');assert.ok(layout.shareTop>=layout.identityBottom,'Share action sits below the full-width activity identity');assert.equal(layout.searchHeight,44);assert.equal(layout.overflow,false);
 }
 await page.evaluate(()=>switchTab('funds'));
 await page.setViewportSize({width:390,height:844});await page.evaluate(()=>setAppearance('mode','light'));const output=path.join(root,'work-in-progress/experimental-phone-port');fs.mkdirSync(output,{recursive:true});await page.screenshot({path:path.join(output,'funds-390.png'),fullPage:true});
 await toggle(false);assert.deepEqual(await metrics(),standard,'Preview off restores standard mobile styles');
 await page.setViewportSize({width:1200,height:900});await toggle(true);const desktop=await metrics();await page.evaluate(()=>{const link=document.querySelector('link[href*="experimental-mobile.css"]');link.disabled=true});assert.deepEqual(await metrics(),desktop,'Mobile port does not change desktop');await page.evaluate(()=>document.querySelector('link[href*="experimental-mobile.css"]').disabled=false);
 await page.setViewportSize({width:390,height:844});await page.emulateMedia({media:'print'});await page.evaluate(()=>Promise.all(document.getAnimations().map(a=>a.finished.catch(()=>{}))));const print=await metrics();await page.evaluate(()=>document.querySelector('link[href*="experimental-mobile.css"]').disabled=true);assert.deepEqual(await metrics(),print,'Mobile port does not change print');assert.equal(await page.evaluate(()=>JSON.stringify(currentSnapshot())===auditSnapshot),true);console.log('Custodian-inspired phone components, 3-tab keyboard navigation, three themes, opt-out, desktop and print isolation passed.');
 }finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
