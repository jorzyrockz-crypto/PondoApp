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


 await page.evaluate(()=>{if(typeof closePondoAbout==='function')closePondoAbout();window.appReasonPrompt=async()=> 'Reversed';window.appConfirm=async()=>true;window.alerts=[];window.appAlert=m=>alerts.push(m);const d=blankWorkspaceSnapshot();d.contributionActivities=[{id:'a',title:'Tanod',amount:4800}];d.contributors=[{id:'p',activityId:'a',name:'Member',expected:4800}];d.contributionPayments=[{id:'paid',contributorId:'p',amount:4800,method:'personal',date:'2026-01-01'}];applySnapshot(d);renderAll();openContributionDetails('a');window.originalPayments=JSON.stringify(contributionPayments)});
 const section=page.locator('.collection-use-section');assert.match(await section.innerText(),/Use of collections/);
 await section.locator('summary').click();const form=section.locator('form');await form.locator('[name=description]').fill('Payment for Tanod');await form.locator('[name=recipient]').fill('Tanod receiver');await form.locator('[name=date]').fill('2026-01-02');await form.locator('[name=amount]').fill('4800.01');await form.getByRole('button',{name:'Save use of collections'}).click();assert.match(await form.locator('[role=status]').innerText(),/negative/);
 await form.locator('[name=amount]').fill('4800');await form.getByRole('button',{name:'Save use of collections'}).click();await page.waitForFunction(()=>document.querySelector('.collection-use-section').textContent.includes('Fully used for purpose'));
 assert.match(await page.locator('#contributionCards .collection-use-card-note').innerText(),/Fully used for purpose/);
 const download=page.waitForEvent('download');await section.getByRole('button',{name:'Download collection-use CSV'}).click();const file=await download;assert.match(fs.readFileSync(await file.path(),'utf8'),/Payment for Tanod/);
 await page.evaluate(()=>window.print=()=>{});await section.getByRole('button',{name:'Print use of collections',exact:true}).click();assert.match(await page.locator('#contributionPrint').innerText(),/Use of collections/);assert.match(await page.locator('#contributionPrint').innerText(),/Tanod receiver/);await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
 await page.evaluate(async()=>{await trackerQueue;window.savedUseSnapshot=JSON.stringify(currentSnapshot());applySnapshot(JSON.parse(savedUseSnapshot));renderAll();openContributionDetails('a')});assert.equal(await page.evaluate(()=>contributionActivities[0].collectionUses[0].amount),4800,'Snapshot roundtrip retains use history');
 assert.equal(await page.evaluate(()=>contributionAvailableForFund('a')),0);assert.equal(await page.evaluate(()=>JSON.stringify(contributionPayments)===originalPayments),true);assert.equal(await page.evaluate(()=>txs.length),0);assert.equal(await page.evaluate(()=>funds.length),0);
 for(const width of [320,390,1200]){await page.setViewportSize({width,height:844});assert.ok(await section.evaluate(e=>e.scrollWidth<=e.clientWidth+1));}
 await page.evaluate(async()=>{await deleteContributionActivity('a');await voidContributionPayment('paid');forceRemoveContributionPerson('p')});assert.equal(await page.evaluate(()=>contributionActivities.length),1);assert.equal(await page.evaluate(()=>contributors.length),1);assert.equal(await page.evaluate(()=>contributionPayments.length),1);
 await section.getByRole('button',{name:'Void use',exact:true}).click();await page.waitForFunction(()=>document.querySelector('.collection-use-section').textContent.includes('Voided: Reversed'));assert.equal(await page.evaluate(()=>contributionAvailableForFund('a')),480000);
 await page.evaluate(()=>{window.pondoTeamState={orgId:'org',role:'reviewer'};openContributionDetails('a')});assert.equal(await section.locator('form').count(),0);assert.equal(await section.getByRole('button',{name:'Void use'}).count(),0);
 console.log('Contribution-use save, overspending, member/fund isolation, deletion and payment-void protection, use reversal, responsive layout and reviewer read-only workflow passed.');
 }finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
