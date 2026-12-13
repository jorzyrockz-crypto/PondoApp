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


 await page.addStyleTag({content:'*,*::before,*::after{transition:none!important;animation:none!important}'});
 for(const width of [320,390,768,1200])for(const mode of ['light','dark','black']){
  await page.setViewportSize({width,height:800});await page.evaluate(m=>setAppearance('mode',m),mode);
  await page.evaluate(()=>{openSettings();switchSettingsTab('appearance')});
  for(const tab of ['appearance','sound','motion','present','data','about']){
   await page.evaluate(t=>switchSettingsTab(t),tab);
   const bounds=await page.locator('#settingsSheetPanel').evaluate(e=>({client:e.clientWidth,scroll:e.scrollWidth}));
   assert.ok(bounds.scroll<=bounds.client+1,JSON.stringify({width,mode,tab,bounds}));
  }
  await page.evaluate(()=>{switchSettingsTab('appearance');setAppearance('background','dotGrid')});
  await page.locator('#experimentalArtwork').selectOption('pondo');
  assert.match(await page.locator('body').evaluate(e=>getComputedStyle(e).backgroundImage),/url\(/);
  assert.equal(await page.locator('body').getAttribute('data-background'),'dotGrid');
  await page.evaluate(()=>{closeSettings();switchTab('transactions')});
  const rows=await page.locator('#txList .tx-row').evaluateAll(rows=>rows.map(row=>{
   const r=row.getBoundingClientRect(),a=row.querySelector('.tx-amount'),b=a.getBoundingClientRect(),style=getComputedStyle(a);
   return {left:r.left,right:r.right,amountLeft:b.left,amountRight:b.right,nowrap:style.whiteSpace,font:style.fontVariantNumeric};
  }));assert.ok(rows.length>0);
  for(const r of rows){assert.ok(r.amountLeft>=r.left-1&&r.amountRight<=r.right+1,JSON.stringify({width,mode,r}));assert.equal(r.nowrap,'nowrap');assert.match(r.font,/tabular-nums/)}
  if(width===1200){assert.ok(await page.locator('.desktop-transactions-main').evaluate(e=>e.getBoundingClientRect().width>800),'ledger gets full desktop width');const right=await page.locator('.transactions-column-head').evaluate(e=>e.lastElementChild.getBoundingClientRect().right);for(const r of rows)assert.ok(Math.abs(r.amountRight-right)<2,'amounts align with header')}
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'no page overflow');
 }
 fs.mkdirSync(path.join(root,'work-in-progress/settings-ledger-audit'),{recursive:true});
 await page.setViewportSize({width:1200,height:900});await page.evaluate(()=>setAppearance('mode','light'));await page.screenshot({path:path.join(root,'work-in-progress/settings-ledger-audit/transactions.png')});
 await page.setViewportSize({width:390,height:800});await page.evaluate(()=>{setAppearance('mode','dark');openSettings();switchSettingsTab('appearance')});await page.screenshot({path:path.join(root,'work-in-progress/settings-ledger-audit/settings.png')});
 assert.equal(await page.evaluate(()=>JSON.stringify(currentSnapshot())),await page.evaluate(()=>auditSnapshot));
 await page.reload();await page.locator('#authOfflineBtn').click();await page.waitForFunction(()=>window.trackerReady);assert.equal(await page.locator('body').getAttribute('data-preview-artwork'),'pondo');assert.equal(await page.locator('body').getAttribute('data-background'),'dotGrid');
 console.log('Settings: 72 panel/theme/width checks; Transactions: 12 layout combinations; direct Pondo artwork without changing Background; financial snapshot unchanged.');
}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
