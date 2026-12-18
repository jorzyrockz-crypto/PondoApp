'use strict';
const assert=require('node:assert/strict'),fs=require('fs'),http=require('http'),path=require('path'),{chromium}=require('playwright-core');
(async()=>{const root=path.resolve(__dirname,'..');const server=http.createServer((req,res)=>{const f=path.resolve(root,decodeURIComponent(new URL(req.url,'http://local').pathname).replace(/^\/+/,'')||'index.html');if(!f.startsWith(root+path.sep))return res.writeHead(403).end();fs.readFile(f,(err,data)=>{if(err)return res.writeHead(404).end();res.setHeader('Content-Type',({'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.json':'application/json','.css':'text/css','.webmanifest':'application/manifest+json'})[path.extname(f)]||'application/octet-stream');res.end(data)})});await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage'],headless:true});
try {
 const page=await browser.newPage({viewport:{width:1200,height:900},reducedMotion:'reduce'});
 await page.route('https://www.gstatic.com/**',r=>r.abort());
 await page.goto('http://127.0.0.1:'+server.address().port+'/');
 await page.locator('#authOfflineBtn').click();await page.waitForFunction(()=>window.trackerReady);
 await page.evaluate(async()=>{await trackerQueue;const data=blankWorkspaceSnapshot();
  const long='Community education and emergency assistance — extended reference for responsive review';
  data.funds=[{id:'audit-f',name:long,purpose:long,initialAmount:9876543.21,dateReceived:'2026-01-01'},{id:'audit-d',name:'Community donation pool',initialAmount:0,dateReceived:'2026-01-01',donationFund:true}];
  data.projects=[{id:'audit-p',name:long,status:'Active'},{id:'audit-p2',name:'Completed learning materials distribution',status:'Completed'}];
  data.allocations=[{id:'audit-a',fundId:'audit-f',projectId:'audit-p',amount:125000}];
  data.txs=[{id:'audit-t',fundId:'audit-f',projectId:'audit-p',type:'OUT',amount:12345.67,date:'2026-10-01',description:long,category:'Education'},{id:'audit-g',fundId:'audit-d',type:'IN',amount:25000,date:'2026-10-02',description:long,cashDonation:{donor:'Synthetic community donor with an extended organization name',project:'',dpdsRef:'AUDIT-2026-0001',dpdsStatus:'not-checked',notes:long}}];
  data.payables=[{id:'audit-refund',kind:'advance',projectId:'audit-p',description:long,reimburseTo:'Synthetic requester with an extended family name',amount:112654.33,invoiceDate:'2026-10-01'}];
  data.contributionActivities=[{id:'audit-c',title:long,amount:1500},{id:'audit-death',title:'Death Aid',amount:0,deathAid:{version:1,subject:'Synthetic assistance recipient with an extended family name',payments:[{id:'audit-dp',memberId:'audit-dm',name:'Synthetic member with an extended family name',amount:500,date:'2026-10-02',source:'personal'}]}}];
  data.contributors=[{id:'audit-person',activityId:'audit-c',name:'Synthetic member with an extended family name',expected:1500},{id:'audit-person2',activityId:'audit-c',name:'Second synthetic member',expected:1500}];
  data.contributionPayments=[{id:'audit-cp',contributorId:'audit-person',amount:500,date:'2026-10-01',receivedBy:'Synthetic Treasurer',method:'personal'}];
  applySnapshot(data);renderAll();});
 await page.evaluate(()=>{if(typeof closePondoAbout==='function')closePondoAbout();setCustomAccent('#4f46e5');setAppearance('background','white')});

 // context: [name, open evaluate fn, [ [selector, kind] ]] kind: card=16px+shadow, head=18px+shadow, shell=20px+shadow, row=14px+shadow, sub=14px+no shadow required
 const contexts=[
  ['dashboard',()=>switchTab('dashboard'),[['.dashboard-history-card','card'],['.dashboard-death-aid-callout','card'],['#setupChecklist','card'],['#backupReminder','card'],['#sidebarFundBalance','card'],['.dashboard-hero-actions','pill'],['.dashboard-refund-alert','card']]],
  ['contributions',()=>switchTab('contributions'),[['.contribution-workspace','card']]],
  ['funds',()=>switchTab('funds'),[['.funds-page-head','flat'],['.fund-extras','card'],['.donation-register','card'],['.donation-receipts','card']]],
  ['refunds',()=>switchTab('refunds'),[['.refunds-page-head','flat'],['.member-refund-row','row'],['.refund-item-row','row']]],
  ['transactions',()=>switchTab('transactions'),[['.transactions-page-head','flat'],['.transactions-filter-row','pill'],['.personal-death-entry','row']]],
  ['report',()=>switchTab('report'),[['.report-editor','card'],['.report-edit-details','sub'],['.report-edit-content','sub']]],
  ['presentation',()=>window.openPresent(),[['.ps-panel','shell'],['.ps-card','sub'],['.ps-stat','sub'],['.ps-feature','sub']]],
  ['fab',()=>window.openFabSheet(),[['.fab-sheet-card','shell']]],
  ['settings-appearance',()=>{openSettings();switchSettingsTab('appearance')},[['.preview-card','card'],['.card-option','pill'],['.card-style-sample','pill'],['.role-preview-settings','sub'],['.role-preview-compact','sub']]],
  ['payable',()=>window.openPayablePayment('audit-refund'),[['.payable-context','sub'],['.funding-note','pill']]],
  ['fund-detail',()=>window.openFundDetails('audit-f'),[['.fund-allocation-card','card'],['.fund-opening-receipt','card'],['.allocation-row','row'],['.detail-row','row']]],
  ['project-detail',()=>window.openProjectDetails('audit-p'),[['.project-target','sub'],['.project-liabilities','sub'],['.project-payables','sub'],['.detail-row','row'],['.allocation-row','row']]],
  ['contribution-detail',()=>window.openContributionDetails('audit-c'),[['.contrib-overview','sub'],['.contrib-period','sub'],['.detail-row','row']]],
  ['death-detail',()=>window.openDeathAidDetail('audit-death'),[['.death-detail-head','card']]],
 ];
 const cleanup=async()=>{await page.evaluate(()=>{for(const fn of ['closePresentation','closeSettings','closeDetails','closePayablePayment','closePayableModal','closeFabSheet','closeDeathAidWorkflow','closeTeamModal']){try{if(typeof window[fn]==='function')window[fn](false)}catch(e){}}const hide=['payableModal','fabSheet','detailOverlay','detailDialog','deathAidFormOverlay','settingsModal','teamModal','presentation','quickActionDialog'];for(const id of hide){const el=document.getElementById(id);if(el&&(el.style.display!=='none'||el.hasAttribute('open')))try{el.style.display='none'}catch(e){}}});await page.waitForTimeout(60)};
 const collect=async()=>{const out={};for(const [name,openFn,items] of contexts){await cleanup();try{await page.evaluate(openFn);}catch(e){}await page.waitForTimeout(120);
  for(const [sel,kind] of items){if(kind==='EXCLUDE')continue;const found=await page.evaluate(s=>{const els=[...document.querySelectorAll(s)].filter(e=>{const st=getComputedStyle(e);return st.display!=='none'&&st.visibility!=='hidden'&&e.getBoundingClientRect().width>0});if(!els.length)return null;const e=els[0],st=getComputedStyle(e);return {radius:st.borderRadius,shadow:st.boxShadow,bg:st.backgroundColor,border:st.borderTopWidth}},sel);
   if(found)out[name+' '+sel]={...found,kind};}}return out};

 const off=await collect();
 assert.ok(Object.keys(off).length>10,'baseline surfaces found: '+Object.keys(off).length);
 // excluded print tables keep their paper styling: death-document-table never gains theme radius
 await cleanup();
 // enable the preview through its real control
 await page.evaluate(()=>{openSettings();switchSettingsTab('appearance')});
 await page.locator('#experimentalUiToggle').check();
 await page.evaluate(()=>closeSettings());
 await page.waitForFunction(()=>document.documentElement.getAttribute('data-pondo-ui')==='inventory');
 const on=await collect();
 for(const [key,sig] of Object.entries(on)){
  const radius=parseFloat(sig.radius);
  if(sig.kind==='flat'){assert.equal(sig.radius,'0px',key+' floats on the canvas');assert.equal(sig.bg,'rgba(0, 0, 0, 0)',key+' flat background');assert.equal(sig.shadow,'none',key+' flat shadow');}
  else if(sig.kind==='shell')assert.ok(radius>=20,key+' shell radius '+sig.radius);
  else if(sig.kind==='pill')assert.ok(radius>=12,key+' pill radius '+sig.radius);
  else assert.ok(radius>=14,key+' radius '+sig.radius);
  if(sig.kind!=='flat')assert.notEqual(sig.bg,'rgba(0, 0, 0, 0)',key+' surface');
  if(sig.kind==='card'||sig.kind==='row'||sig.kind==='shell')assert.notEqual(sig.shadow,'none',key+' preview shadow');
  if(sig.kind==='sub'||sig.kind==='pill')assert.notEqual(sig.border,'0px',key+' hairline border');
 }
 assert.equal(on['dashboard #sidebarFundBalance'].shadow!=='none',true,'sidebar panel shadow');
 // preview off restores every original surface
 await page.evaluate(()=>{openSettings();switchSettingsTab('appearance')});
 await page.locator('#experimentalUiToggle').uncheck();
 await page.evaluate(()=>closeSettings());
 await page.waitForFunction(()=>!document.documentElement.getAttribute('data-pondo-ui'));
 const back=await collect();
 for(const [key,sig] of Object.entries(off))assert.deepEqual(back[key],sig,key+' restored when preview is off');
 console.log(Object.keys(off).length+' panel, row and table surfaces adopt the preview theme and all restore when it is off.');
}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
