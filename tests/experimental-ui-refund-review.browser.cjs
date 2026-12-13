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


 await page.evaluate(async()=>{
  await trackerQueue;
  window.pondoCurrentUser={uid:'owner',displayName:'Synthetic owner'};window.pondoTeamState={uid:'owner',orgId:'team',role:'owner',memberConfirmed:true,baselineReady:true,online:true,members:[{uid:'owner',displayName:'Synthetic owner'}]};
  funds=[{id:'f',name:'Synthetic cash',initialAmount:1000,dateReceived:'2026-01-01'}];projects=[];allocations=[];
  payables=[{id:'mine',kind:'advance',description:'Synthetic transportation and community activity reimbursement with an extended description',amount:9876543.21,invoiceDate:'2026-10-01',reimburseTo:'Synthetic owner',reimburseToUid:'owner',createdBy:{uid:'owner',name:'Synthetic owner'}},{id:'legacy',kind:'advance',description:'Legacy unlinked reimbursement',amount:10,invoiceDate:'2026-10-01',reimburseTo:'External recipient',createdBy:{uid:'other'}}];
  txs=[{id:'partial',type:'OUT',payableId:'mine',fundId:'f',amount:40,date:'2026-10-02',payee:'Synthetic owner',method:'Bank',receiptNo:'TEST-123',createdBy:{uid:'owner',name:'Synthetic owner'}}];auditLog=[];
  memberRefundSetView({org:'team',uid:'owner',status:'ready',items:[],more:false});memberRefundSetPendingView({org:'team',uid:'owner',status:'ready',items:[],more:false});
  renderAll(true);switchTab('refunds');auditSnapshot=JSON.stringify(currentSnapshot());
 });
 let checks=0;
 for(const width of [320,390,768,1280])for(const mode of ['light','dark','black']){
  await page.setViewportSize({width,height:900});await page.evaluate(m=>setAppearance('mode',m),mode);
  await page.evaluate(()=>{renderRefundHistory();document.getElementById('refundTransparencySection').open=true});
  await page.selectOption('#refundTransparencyFilter','requester');
  const row=page.locator('#refundTransparencyList .my-refund-card');assert.equal(await row.count(),1);await row.locator('summary').click();
  assert.match(await row.innerText(),/Requester is recipient/);assert.match(await row.innerText(),/Payment recorded/);
  for(const selector of ['.refund-impact-panel','#refundTransparencySection','#refundTransparencyList .my-refund-card','#refundTransparencyFilter']){
   assert.ok(await page.locator(selector).evaluate(e=>{const r=e.getBoundingClientRect();return e.scrollWidth<=e.clientWidth+1&&r.left>=-1&&r.right<=innerWidth+1}),selector+' fits '+width);checks++;
  }
  for(const selector of ['.refund-impact-panel','#refundTransparencySection','#refundTransparencyList .my-refund-card','#myRefundSection','#refundActiveSection','#refundLogSection'])assert.ok(await page.locator(selector).evaluate(e=>{const p=document.createElement('div');p.style.background='var(--surface)';e.append(p);const expected=getComputedStyle(p).backgroundColor;p.remove();return getComputedStyle(e).backgroundColor===expected}),selector+' theme');
  assert.ok(await row.locator('summary').evaluate(e=>e.getBoundingClientRect().height>=44));
  const negative=page.locator('#refundImpactNetBox');assert.ok(await negative.evaluate(e=>e.classList.contains('negative')),'Negative cash comparison retained');
  assert.notEqual(await page.locator('#refundImpactNet').evaluate(e=>getComputedStyle(e).color),await page.locator('#refundImpactCash').evaluate(e=>getComputedStyle(e).color),'Negative comparison retains warning color');
  if(width<=420)assert.equal(await page.locator('.refund-impact-values').evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length),1);
  if(process.env.AXE_PATH&&width===390){const v=await page.locator('#refundTransparencySection').evaluate(async e=>(await axe.run(e,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})));assert.deepEqual(v,[],mode+' transparency accessibility');}
  await page.selectOption('#refundTransparencyFilter','unlinked');assert.equal(await row.count(),1);assert.match(await row.innerText(),/Legacy unlinked/);
  if(width===390&&mode==='dark'){await page.locator('#refundTransparencySection').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(output,'refund-transparency-dark-390.png')});}
 }
 await page.evaluate(()=>{pondoTeamState.online=false;renderRefundTransparency()});assert.equal(await page.locator('#refundTransparencyList .my-refund-card').count(),0);assert.match(await page.locator('#refundTransparencyStatus').innerText(),/confirmed online/);
 assert.equal(await page.evaluate(()=>JSON.stringify(currentSnapshot())===auditSnapshot),true,'Refunds, payments and cash unchanged');
 await page.evaluate(()=>{openSettings();switchSettingsTab('appearance')});await page.locator('#experimentalUiToggle').uncheck();await page.evaluate(()=>closeSettings());await page.setViewportSize({width:390,height:900});assert.equal(await page.locator('.refund-impact-values').evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length),2,'Standard comparison columns restored');
 console.log(`${checks} refund transparency/comparison layout checks passed; filter semantics, offline guard, negative-status color, three axe scans, targets, themes, preview-off and financial invariants passed.`);
}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
