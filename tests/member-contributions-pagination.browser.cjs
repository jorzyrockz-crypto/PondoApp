'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path'),{chromium}=require('playwright-core');
(async()=>{
 const root=path.resolve(__dirname,'..');
 const server=http.createServer((req,res)=>{const file=path.resolve(root,decodeURIComponent(new URL(req.url,'http://local').pathname).replace(/^\/+/, '')||'index.html');if(!file.startsWith(root+path.sep))return res.writeHead(403).end();fs.readFile(file,(e,data)=>{if(e)return res.writeHead(404).end();res.setHeader('Content-Type',({'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css'})[path.extname(file)]||'application/octet-stream');res.end(data)})});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://www.gstatic.com/firebasejs/**',r=>r.abort());
  await page.goto('http://127.0.0.1:'+server.address().port+'/');
  await page.locator('#authOfflineBtn').click();
  await page.waitForFunction(()=>window.trackerReady);
  await page.addStyleTag({content:'*,*::before,*::after{animation:none!important;transition:none!important}'});
  await page.evaluate(async()=>{
   if(typeof closePondoAbout==='function')closePondoAbout();
   window.pondoGuestMode=false;window.pondoCurrentUser={uid:'m',displayName:'Maria'};
   window.pondoTeamState={orgId:'team',uid:'m',role:'member',memberConfirmed:true,baselineReady:true,online:true,members:[{uid:'m',displayName:'Maria',role:'member'}]};
   const x=blankWorkspaceSnapshot();
   x.contributionActivities=[{id:'a',title:'Dues',amount:100}];
   x.contributors=Array.from({length:60},(_,i)=>({id:'c'+(i+1),activityId:'a',name:'Maria',expected:100}));
   x.contributionPayments=[{id:'p1',contributorId:'c1',amount:100,date:'2026-01-01',receivedBy:'Treasurer',method:'personal'}];
   applySnapshot(x);
   window.testLinks=Array.from({length:60},(_,i)=>({id:'contributor~c'+(i+1),sourceType:'contributor',sourceId:'c'+(i+1),targetUid:'m',revision:1}));
   window.pondoIdentitySources=(await import('./identity-links.mjs')).identitySources;
   window.pondoIdentityLinks={watchOwn:()=>()=>{},read:async uid=>uid?testLinks.filter(l=>l.targetUid===uid):testLinks};
   window.paymentChannelsService={list:async()=>[]};
   window.claimItems=[];window.memberPaymentClaims={list:async()=>({items:claimItems,more:false}),submit:async()=> 'pending',check:async()=> 'absent',receipt:async()=> 'data:image/jpeg;base64,/9j/AA==',decide:async()=>true};
   window.memberRefundService={watchOwn:()=>()=>{},submit:async()=> 'pending',check:async()=> 'absent'};
   window.appAlert=()=>{};window.appConfirm=async()=>true;window.print=()=>{};
   document.body.classList.add('role-member','role-reviewer');
   pondoMemberAccount.roleChanged();pondoMemberAccount.refresh();
  });
  await page.waitForFunction(()=>document.querySelectorAll('#memberContributions .member-contribution-record').length>0);
  const rows=()=>page.locator('#memberContributions .member-contribution-record').count();
  const range=()=>page.locator('#memberContributions .member-table-range').innerText();
  // Mobile (<768px): 15 rows by default, full-width Load More, no numbered pages.
  assert.equal(await rows(),15,'mobile defaults to 15 rows');
  assert.equal(await range(),'Showing 1–15 of 60 entries');
  assert.equal(await page.locator('#memberContributions .member-table-pages').count(),0,'no numbered pages on mobile');
  assert.equal(await page.locator('#memberContributions .member-table-size-select').count(),0,'no rows dropdown on mobile');
  const more=page.locator('#memberContributions .member-table-more');
  assert.equal(await more.isVisible(),true);
  const box=await more.boundingBox(),footer=await page.locator('#memberContributions .member-table-footer').boundingBox();
  assert.ok(box.width>footer.width*0.75,'Load More is near full width');assert.ok(box.height>=44,'Load More is thumb-friendly');
  await more.click();
  assert.equal(await rows(),30,'Load More appends the next 15');
  assert.equal(await range(),'Showing 1–30 of 60 entries');
  await page.locator('#memberContributions .member-table-more').click();
  await page.locator('#memberContributions .member-table-more').click();
  assert.equal(await rows(),60,'all rows loaded');
  assert.equal(await page.locator('#memberContributions .member-table-footer').count(),0,'footer hides once every row is shown');
  // Desktop: 25 rows default with rows-per-page dropdown and page numbers.
  await page.setViewportSize({width:1200,height:900});
  await page.waitForFunction(()=>document.querySelectorAll('#memberContributions .member-contribution-record').length===25);
  assert.equal(await range(),'Showing 1–25 of 60 entries');
  assert.equal(await page.locator('#memberContributions .member-table-size-select').inputValue(),'25');
  assert.deepEqual(await page.locator('#memberContributions .member-table-size-select option').allTextContents(),['10','25','50','100']);
  assert.deepEqual(await page.locator('#memberContributions .member-table-pages .member-table-page-btn').allTextContents(),['1','2','3']);
  assert.equal(await page.locator('#memberContributions .member-table-page-btn').first().isDisabled(),true,'Previous starts disabled');
  assert.equal(await page.locator('#memberContributions .member-table-page-btn').first().getAttribute('aria-current'),null);
  assert.equal(await page.locator('#memberContributions .member-table-pages .member-table-page-btn').first().getAttribute('aria-current'),'page');
  // Paid status badge styling and row content are preserved.
  const paid=page.locator('#memberContributions tr[data-contributor-id="c1"]');
  assert.equal(await paid.locator('.dashboard-contribution-badge').innerText(),'Paid');
  assert.ok((await paid.locator('.dashboard-contribution-badge').getAttribute('class')).includes('complete'));
  assert.deepEqual(await paid.locator('.member-table-money').allTextContents(),['₱100','₱100','₱0']);
  assert.equal(await page.locator('#memberContributions .member-add-claim').count(),25,'every row keeps a Report a payment slot');
  assert.equal(await page.locator('#memberContributions .member-add-claim:disabled').count(),1,'inapplicable Report buttons are greyed, not removed');
  assert.equal(await page.locator('#memberContributions .member-row-print').count(),25,'every row offers a print action');
  assert.equal(await page.locator('#memberContributions thead th').first().evaluate(e=>getComputedStyle(e).position),'sticky','table header sticks while the rows scroll');
  assert.equal(await page.locator('#memberContributions td.member-row-actions').first().evaluate(e=>getComputedStyle(e).position),'sticky','action column sticks while the table scrolls sideways');
  await page.evaluate(()=>{window.prints=0;window.print=()=>{window.prints++}});
  await page.locator('#memberContributions tr[data-contributor-id="c1"] .member-row-print').click();
  assert.equal(await page.evaluate(()=>window.prints),1,'row print opens the print dialog');
  const printDoc=await page.locator('#contributionPrint').innerText();
  assert.match(printDoc,/Contribution record/);assert.match(printDoc,/Payments recorded/);assert.match(printDoc,/not an official tax receipt/);
  await page.evaluate(()=>document.body.classList.remove('contribution-printing'));
  // Paging: range text, row window and smooth scroll back to the table top.
  await page.locator('#memberContributions .member-table-pages .member-table-page-btn').nth(1).click();
  await page.waitForFunction(()=>document.querySelectorAll('#memberContributions .member-contribution-record').length===25);
  assert.equal(await range(),'Showing 26–50 of 60 entries');
  assert.equal(await page.locator('#memberContributions .member-contribution-record').first().getAttribute('data-contributor-id'),'c26');
  await page.waitForTimeout(500);
  assert.ok((await page.locator('#memberContributions .member-table-wrap').boundingBox()).y<260,'page switch scrolls the table into view');
  await page.locator('#memberContributions .member-table-pages .member-table-page-btn').last().click();
  await page.waitForFunction(()=>document.querySelectorAll('#memberContributions .member-contribution-record').length===10);
  assert.equal(await range(),'Showing 51–60 of 60 entries');
  assert.equal(await page.getByRole('button',{name:'Next',exact:true}).isDisabled(),true);
  // Rows-per-page dropdown resets to the first page.
  await page.locator('#memberContributions .member-table-size-select').selectOption('10');
  await page.waitForFunction(()=>document.querySelectorAll('#memberContributions .member-contribution-record').length===10);
  assert.equal(await range(),'Showing 1–10 of 60 entries');
  assert.deepEqual(await page.locator('#memberContributions .member-table-pages .member-table-page-btn').allTextContents(),['1','2','3','4','5','6']);
  await page.getByRole('button',{name:'Next',exact:true}).click();
  assert.equal(await range(),'Showing 11–20 of 60 entries');
  // The footer disappears when every row fits the page size.
  await page.evaluate(async()=>{
   const x=currentSnapshot();
   x.contributors=x.contributors.slice(0,10);x.contributionPayments=[];
   window.testLinks=testLinks.slice(0,10);
   pondoTeamState.lastSyncedJSON=JSON.stringify(x);applySnapshot(x);pondoMemberAccount.refresh();
  });
  await page.waitForFunction(()=>!document.querySelector('#memberContributions .member-table-footer'));
  assert.equal(await page.locator('#memberContributions .member-contribution-record').count(),10);
  assert.deepEqual(errors,[],'no page errors');
  console.log('My Contributions pagination passed.');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
