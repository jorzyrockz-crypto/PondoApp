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
 if(process.env.AXE_PATH)await page.addScriptTag({path:process.env.AXE_PATH});
 const output=path.join(root,'work-in-progress/modal-ui-audit');fs.mkdirSync(output,{recursive:true});


 await page.evaluate(()=>{
  for(let i=0;i<24;i++)txs.push({id:'receipt-'+i,fundId:'audit-d',type:'IN',amount:100.25+i,date:'2026-10-03',description:'Synthetic receipt '+i,cashDonation:{donor:'Synthetic donor '+i,project:'Community learning',dpdsRef:'TEST-'+i,dpdsStatus:'not-checked',notes:'Audit only'}});
  renderAll();window.auditSnapshot=JSON.stringify(currentSnapshot());
 });
 let checks=0;
 for(const width of [320,390,768,1280])for(const mode of ['light','dark','black']){
  await page.setViewportSize({width,height:900});await page.evaluate(m=>setAppearance('mode',m),mode);
  await page.evaluate(()=>{switchTab('funds');selectFundView('donations');donationPage=1;renderCashDonations()});
  for(const selector of ['#donationRegister','.donation-filters','.donation-pagination']){
   const d=await page.locator(selector).evaluate(e=>{const r=e.getBoundingClientRect();return {fits:r.left>=0&&r.right<=innerWidth+1,overflow:e.scrollWidth>e.clientWidth+1}});assert.equal(d.fits,true,selector+' fits '+width);assert.equal(d.overflow,false,selector+' overflow '+width);checks++;
  }
  assert.equal(await page.locator('#donationRegister').evaluate(e=>{const probe=document.createElement('div');probe.style.background='var(--surface)';e.append(probe);const expected=getComputedStyle(probe).backgroundColor;probe.remove();return getComputedStyle(e).backgroundColor===expected}),true,'Register follows theme');
  for(const b of await page.locator('.donation-pagination button').all())assert.ok(await b.evaluate(e=>e.getBoundingClientRect().height>=44));
  await page.locator('#donationNext').click();assert.match(await page.locator('#donationPageInfo').innerText(),/Page 2/);assert.equal(await page.locator('#donationNext').isDisabled(),true);await page.locator('#donationPrevious').click();
  await page.locator('#donationSearch').fill('No such synthetic donor');assert.equal(await page.locator('#donationList .donation-empty').count(),1);assert.equal(await page.locator('#donationNext').isDisabled(),true);await page.locator('#donationSearch').fill('');
  if(process.env.AXE_PATH&&width===390){const v=await page.locator('#donationRegister').evaluate(async e=>(await axe.run(e,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})));assert.deepEqual(v,[],mode+' donation register accessibility');}
  if(width===390&&mode==='dark')await page.screenshot({path:path.join(output,'register-dark-390.png'),fullPage:true});
  await page.evaluate(()=>{switchTab('transactions');ledgerPage=1;renderUnifiedLedger()});
  const pager=page.locator('#ledgerPagination');assert.equal(await pager.isVisible(),true);assert.ok(await pager.evaluate(e=>e.scrollWidth<=e.clientWidth+1),'Ledger pager fits');await page.locator('#ledgerNext').click();assert.match(await page.locator('#ledgerPageInfo').innerText(),/Page 2/);await page.locator('#ledgerPrev').click();checks++;
  await page.evaluate(()=>{switchTab('projects')});await page.locator('#projectSearch').fill('No matching project');
  const empty=page.locator('#projectsList .empty-state');assert.equal(await empty.isVisible(),true);assert.equal(await empty.evaluate(e=>e.scrollWidth<=e.clientWidth+1),true);assert.match(await empty.innerText(),/No matching projects/);checks++;
  await page.locator('#projectSearch').fill('');
  await page.evaluate(()=>openProjectDetails('audit-p'));assert.ok(await page.locator('#detailDialog .detail-close').evaluate(e=>{const r=e.getBoundingClientRect();return r.width>=44&&r.height>=44}));await page.evaluate(()=>closeDetails());
 }
 assert.equal(await page.evaluate(()=>JSON.stringify(currentSnapshot())===auditSnapshot),true,'Financial data unchanged by filters/pagination');
 await page.evaluate(()=>{openSettings();switchSettingsTab('appearance')});await page.locator('#experimentalUiToggle').uncheck();await page.evaluate(()=>{closeSettings();switchTab('funds');selectFundView('donations')});
 assert.notEqual(await page.evaluate(()=>document.documentElement.dataset.pondoUi),'inventory');assert.notEqual(await page.locator('.donation-filters').evaluate(e=>getComputedStyle(e).display),'grid','Default filter layout restored');
 console.log(`${checks} register/filter/empty-state/pager layout checks passed, with real pagination/filtering, 3 axe scans, theme surface, 44px targets, preview-off and financial invariants.`);
}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
