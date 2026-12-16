'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path'),{chromium}=require('playwright-core');
(async()=>{const root=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8'),source='' ;const server=http.createServer((req,res)=>{const f=path.resolve(root,decodeURIComponent(new URL(req.url,'http://local').pathname).replace(/^\/+/, '')||'index.html');if(!f.startsWith(root+path.sep))return res.writeHead(403).end();fs.readFile(f,(err,data)=>{if(err)return res.writeHead(404).end();res.setHeader('Content-Type',({'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css'})[path.extname(f)]||'application/octet-stream');res.end(data)})});await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage']});try {
 const page=await browser.newPage({reducedMotion:'reduce',hasTouch:true}),errors=[];page.on('pageerror',e=>errors.push(e.message));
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
 const modals=[
 ['quick-action','#quickActionDialog',()=>openQuickAction(),()=>document.getElementById('quickActionCancel').click()],
 ['about','.about-dialog',()=>openPondoAbout(),()=>document.getElementById('aboutClose').click()],
 ['presentation','#presentSheetPanel',()=>openPresent(),()=>closePresent()],
 ['team','.team-dialog',()=>openTeamModal(),()=>closeTeamModal()],
 ['fund','#fabSheetPanel',()=>openFundModal(),()=>closeFabSheet()],
 ['transaction','#fabSheetPanel',()=>openTxModal(),()=>closeFabSheet()],
 ['project','#fabSheetPanel',()=>openProjectModal(),()=>closeFabSheet()],
 ['settings','#settingsSheetPanel',()=>openSettings(),()=>closeSettings()],
 ['activity','#contributionFormPanel',()=>openContributionForm('activity'),()=>closeContributionForm()],
 ['contributor','#contributionFormPanel',()=>openContributionForm('person','audit-c'),()=>closeContributionForm()],
 ['payment','#contributionFormPanel',()=>openContributionForm('payment','audit-c','audit-person'),()=>closeContributionForm()],
 ['bulk-contributors','#contributionFormPanel',()=>openContributionBatch('bulk','audit-c'),()=>closeContributionForm()],
 ['death-create','#deathAidFormOverlay .death-aid-dialog',()=>showDeathAidCreate(),()=>closeDeathAidWorkflow(false)],
 ...[
 ['death-payment',()=>openDeathAidPayments('audit-death')],['death-detail',()=>openDeathAidDetail('audit-death')],['death-handover',()=>prepareDeathAidHandover('audit-death')],['death-draft',()=>openDeathAidRecordDraft('audit-death')]
 ].map(([name,open])=>[name,'#deathAidFormOverlay .death-aid-dialog',open,()=>closeDeathAidWorkflow(false)]),
 ['other-payment','.other-payment-dialog',()=>openOtherPayment(),()=>closeOtherPayment()],
 ['refund','#payableSheetPanel',()=>openInvoice('audit-p','advance'),()=>closePayableModal()],
 ['detail','#detailDialog',()=>openFundDetails('audit-f'),()=>closeDetails()],
 ['fund-settings','.fund-settings-dialog',()=>{openFundDetails('audit-f');openFundSettings('audit-f')},async()=>{await closeFundSettings(true);closeDetails()}],
 ['profile','#profilePhotoOverlay .team-action-dialog',()=>openProfilePhotoModal(),()=>closeProfilePhoto()],
 ...['create','find','join'].map(action=>['workspace-'+action,'#teamActionOverlay .team-action-dialog',null,()=>{closeTeamAction(false);closeTeamModal()}]),
 ['auth','#authGate',()=>document.getElementById('authGate').style.display='flex',()=>document.getElementById('authGate').style.display='none','layout-only'],
 ['wallet','#walletPayDialog',async()=>{window.walletAuditState=window.pondoTeamState;window.walletAuditUser=window.pondoCurrentUser;window.walletAuditService=window.paymentChannelsService;window.pondoTeamState={orgId:'audit',uid:'owner',role:'owner',memberConfirmed:true,baselineReady:true,online:true};window.pondoCurrentUser={uid:'owner'};const blob=await (await fetch('./icons/icon-96.png')).blob();window.paymentChannelsService={list:async()=>[{id:'audit-channel',provider:'GCash',accountName:'Synthetic destination',accountNumber:'09123456789',instructions:'Confirm the recipient',updatedBy:'owner',updatedAt:new Date().toISOString()}],image:async()=>blob};await pondoWallet.openPay({obligations:[{id:'audit-person',title:'Synthetic unpaid obligation',amountCents:10000}],onProof:()=>{}})},()=>{document.getElementById('walletPayDialog').close();pondoWallet.reset();window.pondoTeamState=walletAuditState;window.pondoCurrentUser=walletAuditUser;window.paymentChannelsService=walletAuditService}],
 ['reason','.app-dialog',()=>{appReasonPrompt('Select the reason for this action.',['Correction','Duplicate'])},()=>document.getElementById('appDialogCancel').click()],
 ['alert','.app-dialog',()=>{appAlert('Read this notice before continuing.')},()=>document.getElementById('appDialogConfirm').click()],
 ['confirmation','.app-dialog',()=>{appConfirm('Confirm this action with a longer explanation to exercise wrapping on a phone.')},()=>document.getElementById('appDialogCancel').click()],
 ['prompt','.app-dialog',()=>{appPrompt('Enter a reference for this record.')},()=>document.getElementById('appDialogCancel').click()],
 ['statement','.statement-dialog',()=>document.getElementById('accountStatementOverlay').hidden=false,()=>document.getElementById('accountStatementOverlay').hidden=true,'layout-only'],
 ['member-refund','#memberRefundModal .member-refund-dialog',()=>document.getElementById('memberRefundModal').hidden=false,()=>document.getElementById('memberRefundModal').hidden=true,'layout-only'],
 ['member-claim','.member-claim-dialog',()=>{document.getElementById('tab-myaccount').style.display='block';document.getElementById('memberClaimSection').hidden=false},()=>{document.getElementById('memberClaimSection').hidden=true;document.getElementById('tab-myaccount').style.display='none'},'layout-only'],
 ['absence-credit','#absenceCreditOverlay .contribution-form-dialog',()=>document.getElementById('absenceCreditOverlay').hidden=false,()=>document.getElementById('absenceCreditOverlay').hidden=true,'layout-only'],
 ['income-edit','#incomeEditOverlay .fund-settings-dialog',()=>document.getElementById('incomeEditOverlay').hidden=false,()=>document.getElementById('incomeEditOverlay').hidden=true,'layout-only'],
 ['handover','#otherHandoverOverlay .other-handover-dialog',()=>document.getElementById('otherHandoverOverlay').hidden=false,()=>document.getElementById('otherHandoverOverlay').hidden=true,'layout-only'],
 ['offline-practice','#offlineDemoDialog',()=>document.getElementById('offlineDemoOpen').click(),()=>document.getElementById('offlineDemoDone').click()],
 ['share','#quickShareDialog',()=>PondoQuickShare.open({allowed:()=>true,scope:()=>'audit',read:()=>PondoQuickShare.contributionModel(contributionActivities.find(a=>a.id==='audit-c'),{contributors,payments:contributionPayments},org.name)}),()=>document.getElementById('quickShareDialog').close()],
 ];
 const results=[];
 for(const experimental of [false,true]){
 await page.evaluate(value=>{openSettings();switchSettingsTab('appearance');const input=document.getElementById('experimentalUiToggle');if(input.checked!==value)input.click();closeSettings()},experimental);
 for(const [width,height] of [[320,640],[390,844],[430,932],[390,420],[740,360],[932,430]]){
 await page.setViewportSize({width,height});
 for(const [name,selector,open,close,coverage] of modals){
 if(name.startsWith('workspace-'))await page.evaluate(action=>{openTeamModal();openTeamAction(action)},name.slice(10));else await page.evaluate(open);
 const panel=page.locator(selector).filter({visible:true}).first();await panel.waitFor({state:'visible',timeout:4000});
 const check=await panel.evaluate(el=>{const role=el.matches('dialog')?el:el.closest('[role=dialog],[role=alertdialog]'),label=role?.getAttribute('aria-labelledby');const r=el.getBoundingClientRect(),visible=e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden',controls=[...el.querySelectorAll('button,input:not([type=hidden]):not([type=range]):not([type=color]),select,textarea,.receipt-picker-button')].filter(e=>visible(e)&&!e.matches('.receipt-picker-input'));return {named:!!(role?.getAttribute('aria-label')||label?.split(/\s+/).every(id=>document.getElementById(id)?.textContent.trim())),fits:r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1,overflow:el.scrollWidth>el.clientWidth+1,bounds:{left:r.left,right:r.right,top:r.top,bottom:r.bottom},focusInside:el.contains(document.activeElement),smallTargets:controls.filter(e=>{const target=e.matches('button.switch')&&e.closest('label')||e.matches('input[type=checkbox],input[type=radio]')&&e.labels?.[0]||e;const r=target.getBoundingClientRect();return r.width<43||r.height<43}).map(e=>e.id||e.className||e.tagName),smallInputs:controls.filter(e=>e.matches('input:not([type=file]):not([type=checkbox]):not([type=radio]),select,textarea')&&parseFloat(getComputedStyle(e).fontSize)<16).map(e=>e.id||e.tagName)};});
 const last=panel.locator('button:not(:disabled),input:not(:disabled):not([type=hidden]),select:not(:disabled),textarea:not(:disabled)').filter({visible:true}).last();let reachable=true;if(await last.count()){await last.scrollIntoViewIfNeeded();const r=await last.boundingBox();reachable=!!r&&r.x>=-1&&r.y>=-1&&r.x+r.width<=width+1&&r.y+r.height<=height+1;}
 let keyboardBoundary=null;
 if(!coverage&&width===390&&height===844){const nodes=panel.locator('button:not(:disabled),input:not(:disabled):not([type=hidden]):not(.receipt-picker-input),select:not(:disabled),textarea:not(:disabled),a[href],summary,[tabindex="0"]').filter({visible:true});if(await nodes.count()){await nodes.last().focus();await page.keyboard.press('Tab');const forward=await panel.evaluate(e=>e.contains(document.activeElement));await nodes.first().focus();await page.keyboard.press('Shift+Tab');const backward=await panel.evaluate(e=>e.contains(document.activeElement));keyboardBoundary={forward,backward}}}
 results.push({name,experimental,width,height,coverage:coverage||'opened',...check,reachable,keyboardBoundary});
 await page.evaluate(close);if(name==='quick-action')await page.locator('#quickActionOverlay').waitFor({state:'hidden'});
 }
 }
 }
 const output=path.join(root,'work-in-progress/phone-modal-audit');fs.mkdirSync(output,{recursive:true});fs.writeFileSync(path.join(output,'results.json'),JSON.stringify(results,null,2));console.log(JSON.stringify(results.filter(r=>!r.fits||r.overflow||!r.reachable||r.smallTargets.length||r.smallInputs.length||(r.keyboardBoundary&&(!r.keyboardBoundary.forward||!r.keyboardBoundary.backward))),null,2));
 assert.ok(results.every(r=>r.fits&&!r.overflow&&r.reachable),'Panels and end controls fit every phone viewport');
 assert.ok(results.every(r=>!r.smallTargets.length&&!r.smallInputs.length),'44px controls and 16px editable inputs');
 assert.equal(await page.evaluate(()=>JSON.stringify(currentSnapshot())===auditSnapshot),true);assert.equal(results.length,468);assert.ok(results.every(r=>r.named),'Every assessed modal has an accessible name');assert.deepEqual(errors,[]);assert.ok(results.filter(r=>r.coverage==='opened').every(r=>r.focusInside),'Opened workflows receive focus');assert.ok(results.every(r=>!r.keyboardBoundary||(r.keyboardBoundary.forward&&r.keyboardBoundary.backward)),'Tab remains inside opened workflows');console.log(results.length+' phone modal layout cases passed; layout-only cases identified explicitly.');
 }finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
