'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path'),{chromium}=require('playwright-core');
(async()=>{const root=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8'),source='' ;const server=http.createServer((req,res)=>{const f=path.resolve(root,decodeURIComponent(new URL(req.url,'http://local').pathname).replace(/^\/+/, '')||'index.html');if(!f.startsWith(root+path.sep))return res.writeHead(403).end();fs.readFile(f,(err,data)=>{if(err)return res.writeHead(404).end();res.setHeader('Content-Type',({'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css'})[path.extname(f)]||'application/octet-stream');res.end(data)})});await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage']});try {
 const page=await browser.newPage({reducedMotion:'reduce'});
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

 await page.evaluate(()=>{if(typeof closePondoAbout==='function')closePondoAbout();setCustomAccent('#4f46e5');setAppearance('background','white');openSettings();switchSettingsTab('appearance')});
 await page.locator('#experimentalUiToggle').check();
 await page.evaluate(()=>closeSettings());
 await page.evaluate(()=>document.fonts.load('500 14px "Pondo Preview Inter"'));

 await page.addStyleTag({content:'*,*::before,*::after{animation:none!important;transition:none!important}'});
 for(const [width,height] of [[390,480],[1200,800]])for(const mode of ['light','dark','black'])for(const preview of [false,true]) {
  await page.setViewportSize({width,height});await page.evaluate(m=>setAppearance('mode',m),mode);
  await page.evaluate(on=>{const toggle=document.getElementById('experimentalUiToggle');toggle.checked=on;toggle.dispatchEvent(new Event('change',{bubbles:true}))},preview);
  for(const kind of ['fund-settings','donation']) {
   await page.evaluate(k=>{if(k==='fund-settings'){openFundDetails('audit-f');openFundSettings('audit-f')}else openCashDonation(null,'audit-d')},kind);
   const input=page.locator(kind==='fund-settings'?'#fundSettingsName':'#donationDonor');await input.fill('Synthetic unsaved edit');await input.focus();
   await page.evaluate(k=>{if(k==='fund-settings')void closeFundSettings();else void requestCloseFabSheet()},kind);
   await page.locator('#appDialogOverlay').waitFor({state:'visible'});
   assert.ok(await page.locator('#appDialogOverlay').evaluate(el=>el.contains(document.activeElement)),'confirmation receives focus');
   const panel=page.locator('#appDialogOverlay .app-dialog');const box=await panel.boundingBox();assert.ok(box.x>=-1&&box.y>=-1&&box.x+box.width<=width+1&&box.y+box.height<=height+1,'confirmation fits');
   await page.keyboard.press('Escape');await page.locator('#appDialogOverlay').waitFor({state:'hidden'});assert.equal(await input.inputValue(),'Synthetic unsaved edit','cancel preserves form draft');assert.equal(await input.evaluate(el=>el===document.activeElement),true,'cancel restores editing focus');
   await page.evaluate(k=>{if(k==='fund-settings')void closeFundSettings();else void requestCloseFabSheet()},kind);
   await page.locator('#appDialogConfirm').click();await page.locator('#appDialogOverlay').waitFor({state:'hidden'});
   if(kind==='fund-settings'){assert.equal(await page.locator('#fundSettingsOverlay').isHidden(),true);assert.equal(await page.locator('#detailDialog').evaluate(el=>el.inert),false);await page.evaluate(()=>closeDetails())}
   else assert.equal(await page.locator('#fabSheet').isHidden(),true);
  }
 }
 assert.equal(await page.evaluate(()=>JSON.stringify(currentSnapshot())),await page.evaluate(()=>auditSnapshot));
 console.log('24 nested discard scenarios passed across preview on/off, three themes and short/desktop viewports: Escape preserves drafts, focus returns, discard leaves records unchanged.');
}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
