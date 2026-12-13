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
  otherPayments=[{id:'other-a',paidBy:'Synthetic payer with an extended family name',receivedBy:'Synthetic collector',purpose:'School supplies and community learning assistance with an extended descriptive purpose',date:'2026-10-01',amount:9876543.21},{id:'other-b',paidBy:'Second synthetic payer',receivedBy:'Synthetic collector',purpose:'Leave assistance',date:'2026-10-02',amount:123.45}];renderAll();auditSnapshot=JSON.stringify(currentSnapshot());
 });
 let checks=0;
 for(const width of [320,390,768,1280])for(const mode of ['light','dark','black']){
  await page.setViewportSize({width,height:900});await page.evaluate(m=>setAppearance('mode',m),mode);await page.evaluate(()=>{switchTab('funds');selectFundView('other');filterOtherPayments('')});
  for(const selector of ['.other-purpose-section','.other-register','.other-register-filters','#otherPurposeCards']){
   const d=await page.locator(selector).evaluate(e=>{const r=e.getBoundingClientRect();return {fits:r.left>=-1&&r.right<=innerWidth+1,overflow:e.scrollWidth>e.clientWidth+1}});assert.equal(d.fits,true,selector+' '+width);assert.equal(d.overflow,false,selector+' '+width);checks++;
  }
  for(const selector of ['.other-purpose-section','.other-register','#otherPurposeCards .other-purpose-card'])assert.ok(await page.locator(selector).first().evaluate(e=>{const p=document.createElement('div');p.style.background='var(--surface)';e.append(p);const expected=getComputedStyle(p).backgroundColor;p.remove();return getComputedStyle(e).backgroundColor===expected}),selector+' theme');
  if(width<=700){await page.locator('.other-register tbody tr').first().hover();assert.equal(await page.locator('.other-register tbody tr td').first().evaluate(e=>getComputedStyle(e).backgroundColor),'rgba(0, 0, 0, 0)','Mobile cards retain a continuous background on hover');}
  if(width<=420){assert.equal(await page.locator('#otherPurposeCards').evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length),1);assert.equal(await page.locator('.other-register tbody tr').first().evaluate(e=>getComputedStyle(e).display),'grid');}
  for(const amount of await page.locator('#otherPurposeCards .source-card-stats strong,.other-register tbody tr:not(.other-register-empty) td:nth-child(4)').all())assert.ok(await amount.evaluate(e=>e.scrollWidth<=e.clientWidth+1),'Large amount fits '+width);
  for(const b of await page.locator('.other-payment-actions button').all())assert.ok(await b.evaluate(e=>e.getBoundingClientRect().height>=44),'Action target');
  await page.locator('#otherPaymentSearch').fill('No matching payer');assert.equal(await page.locator('.other-register-empty').count(),1);await page.locator('#otherPaymentSearch').fill('');
  await page.locator('#otherPurposeCards button').last().click();assert.equal(await page.locator('#otherPaymentList tr').count(),1);assert.notEqual(await page.locator('#otherPurposeFilter').inputValue(),'');await page.selectOption('#otherPurposeFilter','');assert.equal(await page.locator('#otherPaymentList tr').count(),2);
  if(process.env.AXE_PATH&&width===390){const v=await page.locator('#fundView-other').evaluate(async e=>(await axe.run(e,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})));assert.deepEqual(v,[],mode+' Other Funds accessibility');}
  // Inbox UI-only fixture: no request is sent/confirmed and no custody changes.
  await page.evaluate(()=>{const box=document.getElementById('otherHandoverInbox');box.hidden=false;document.getElementById('otherHandoverInboxList').innerHTML='<div class="other-handover-inbox-row"><div><strong>Your confirmation is needed · synthetic long payer name</strong><small>Long descriptive payment purpose · 2026-10-03</small></div><button type="button" class="btn btn-light">Review</button></div>'});
  assert.ok(await page.locator('#otherHandoverInbox').evaluate(e=>e.scrollWidth<=e.clientWidth+1));assert.ok(await page.locator('.other-handover-inbox-row button').evaluate(e=>e.getBoundingClientRect().height>=44));await page.evaluate(()=>document.getElementById('otherHandoverInbox').hidden=true);
  if(width===390&&mode==='dark'){await page.locator('.other-register .donation-receipts-header').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(output,'other-register-dark-390.png')});}
 }
 assert.equal(await page.evaluate(()=>JSON.stringify(currentSnapshot())===auditSnapshot),true,'Receipt totals, cash and custody data unchanged');
 await page.evaluate(()=>{openSettings();switchSettingsTab('appearance')});await page.locator('#experimentalUiToggle').uncheck();await page.evaluate(()=>{closeSettings();switchTab('funds');selectFundView('other')});await page.setViewportSize({width:390,height:900});assert.equal(await page.locator('#otherPurposeCards').evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length),2,'Standard purpose layout restored');
 console.log(`${checks} Other Funds layout checks passed, plus theme surfaces, large amounts, mobile cards, purpose/search filtering, 44px actions, three axe scans, inbox fixture, preview-off and financial invariants.`);
}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
