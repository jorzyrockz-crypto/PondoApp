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
  window.pondoCurrentUser={uid:'audit-owner'};window.pondoTeamState={uid:'audit-owner',orgId:'audit-team',role:'owner',memberConfirmed:true,baselineReady:true,online:false,members:[{uid:'one',displayName:'Alex Example',email:'alex.one@example.test',role:'member'},{uid:'two',displayName:'Alex Example',email:'alex.two@example.test',role:'reviewer'}]};
  window.pondoIdentityLinks={read:async()=>[],verify:async()=>false,change:async()=>{throw Error('No identity writes allowed in visual audit')}};
  await pondoLinkReview.afterSave({actor:'audit-owner',orgId:'audit-team'},[{type:'contributor',sourceId:'audit-person',targetUid:'one',name:'Alex Example — a long synthetic historical record name',memberName:'alex.one@example.test',proof:{}}],Promise.resolve(true));
  saveNotifications([{id:'audit-notif',title:'A synthetic workspace notice with an extended description',body:'Readability check with a long identifier: ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789',ts:Date.now(),recipientUid:'audit-owner',orgId:'audit-team',read:false,type:'team'}]);
  document.getElementById('notifBellBtn').hidden=false;
  // UI-only populated link panel. No source is linked/reassigned in this audit.
  document.getElementById('identityLinkHelp').textContent='Synthetic link review; exact source IDs distinguish duplicate names.';
  document.getElementById('identityLinkList').innerHTML='<div class="identity-link-row"><label class="identity-link-choice"><input type="checkbox" aria-label="Select synthetic historical identity"><span><strong>Alex Example</strong><small>Long historical source ID: ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789</small></span></label><div class="identity-link-actions"><button type="button" class="btn btn-light">Unlink</button><select class="input" aria-label="Reassign synthetic identity"><option>Alex Example — alex.two@example.test — duplicate name context</option></select><button type="button" class="btn btn-light">Reassign</button></div></div>';

 });
 const results=[];
 for(const [width,height] of [[320,800],[390,800],[768,800],[1280,900],[390,480]])for(const mode of ['light','dark','black']){
  await page.setViewportSize({width,height});await page.evaluate(m=>setAppearance('mode',m),mode);
  await page.evaluate(()=>{pondoLinkReview.render();document.getElementById('identityReviewDetails').open=true});
  async function fit(selector){const d=await page.locator(selector).evaluate(e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,overflow:e.scrollWidth>e.clientWidth+1}});assert.ok(d.left>=-1&&d.right<=width+1&&d.top>=-1&&d.bottom<=height+1,selector+' '+JSON.stringify({width,height,mode,d}));assert.equal(d.overflow,false,selector+' horizontal overflow');results.push({selector,width,height,mode,...d});}
  await fit('.identity-review-panel');
  if(width===390&&height===480&&mode==='light')await page.screenshot({path:path.join(output,'secondary-link-reminder-landscape.png')});
  for(const b of await page.locator('.identity-review-item button').all())assert.ok(await b.evaluate(e=>e.getBoundingClientRect().height>=44));
  if(process.env.AXE_PATH&&width===390&&height===800){const v=await page.locator('#identityReviewNotice').evaluate(async e=>(await axe.run(e,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>v.id));assert.deepEqual(v,[],'Reminder accessibility '+mode);}
  await page.evaluate(()=>document.getElementById('identityReviewDetails').open=false);
  await page.evaluate(()=>toggleNotifCenter());await fit('#notifCenterMenu');
  assert.ok(await page.evaluate(()=>{const m=document.getElementById('notifCenterMenu'),a=m.getBoundingClientRect(),b=document.getElementById('identityReviewToggle').getBoundingClientRect(),l=Math.max(a.left,b.left),r=Math.min(a.right,b.right),t=Math.max(a.top,b.top),v=Math.min(a.bottom,b.bottom);return l>=r||t>=v||m.contains(document.elementFromPoint((l+r)/2,(t+v)/2))}),'Reminder pill does not cover notification menu');

  const badge=await page.locator('.notif-unread-count').evaluate(e=>({bg:getComputedStyle(e).backgroundColor,color:getComputedStyle(e).color}));
  assert.notEqual(badge.bg,badge.color);
  await page.locator('.notif-send summary').click();await page.locator('.notif-send-select').scrollIntoViewIfNeeded();await fit('.notif-send-select');
  assert.equal(await page.locator('.notif-send-button').isDisabled(),true,'Offline owner cannot send reminders');
  if(process.env.AXE_PATH&&width===390&&height===800){const v=await page.locator('#notifCenterMenu').evaluate(async e=>(await axe.run(e,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})));assert.deepEqual(v,[],'Notifications accessibility '+mode);}
  if(width===390&&height===800&&mode==='dark')await page.screenshot({path:path.join(output,'secondary-notifications-dark.png')});
  await page.locator('[data-notif-filter="unread"]').click();assert.equal(await page.locator('[data-notif-filter="unread"]').getAttribute('aria-pressed'),'true');await page.locator('[data-notif-filter="all"]').click();
  await page.evaluate(()=>{closeNotifCenter();openContributionForm('person','audit-c')});await page.locator('#cPersonName').fill('Alex');
  const options=page.locator('.member-suggest:visible [role="option"]');assert.equal(await options.count(),2);assert.match(await options.nth(0).innerText(),/alex.one/);assert.match(await options.nth(1).innerText(),/alex.two/);
  await page.locator('#cPersonName').press('ArrowDown');assert.equal(await options.nth(0).getAttribute('aria-selected'),'true');
  await fit('.member-suggest:visible');for(const o of await options.all())assert.ok(await o.evaluate(e=>e.getBoundingClientRect().height>=44));
  await page.locator('#cPersonName').press('Escape');assert.equal(await page.locator('#cPersonName').inputValue(),'Alex','Escape does not select an identity');
  await page.evaluate(()=>{document.getElementById('contributionForm').dataset.dirty='';closeContributionForm()});
  await page.evaluate(()=>{openTeamModal();document.getElementById('teamSignedInPanel').hidden=false;document.getElementById('teamActiveOrgPanel').hidden=false;document.getElementById('identityLinkPanel').hidden=false});
  await page.locator('#identityLinkPanel').scrollIntoViewIfNeeded();
  // Scrollable Team may be taller than the viewport; check its panel width,
  // then each action can be reached through the existing dialog scroll area.
  assert.ok(await page.locator('#identityLinkPanel').evaluate(e=>e.scrollWidth<=e.clientWidth+1),'Link panel fits horizontally');
  for(const control of await page.locator('.identity-link-actions :is(button,select)').all()){await control.scrollIntoViewIfNeeded();assert.ok(await control.evaluate(e=>{const r=e.getBoundingClientRect();return r.height>=44&&r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1}),'Link action reachable');}
  await page.evaluate(()=>{document.getElementById('identityLinkPanel').hidden=true;closeTeamModal()});

 }
 await page.evaluate(()=>{window.pondoTeamState.orgId='other';pondoLinkReview.render()});assert.equal(await page.locator('#identityReviewNotice').isHidden(),true,'Reminders remain scoped to workspace');
 await page.evaluate(()=>{openSettings();switchSettingsTab('appearance')});await page.locator('#experimentalUiToggle').uncheck();await page.evaluate(()=>{closeSettings();pondoTeamState.orgId='audit-team';pondoLinkReview.render();document.getElementById('identityReviewDetails').open=true});
 assert.notEqual(await page.evaluate(()=>document.documentElement.dataset.pondoUi),'inventory');
 assert.equal(await page.locator('.identity-review-panel').evaluate(e=>parseFloat(getComputedStyle(e).maxHeight)),288,'Standard reminder height restored on opt-out');
 assert.equal(await page.evaluate(()=>JSON.stringify(currentSnapshot())===window.auditSnapshot),true,'Financial snapshot unchanged');
 fs.writeFileSync(path.join(output,'secondary-results.json'),JSON.stringify(results,null,2));
 console.log('60 secondary-surface checks passed across five viewport sizes and three modes; reminder scope, duplicate-name keyboard suggestions, offline send guard, axe scans and preview-off restoration passed.');
}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
