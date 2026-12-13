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


 await page.evaluate(()=>{otherPayments=[{id:'stress-other',paidBy:'Synthetic payer',receivedBy:'Synthetic collector',purpose:'Synthetic long-purpose assistance',date:'2026-10-01',amount:123456.78}];renderAll();auditSnapshot=JSON.stringify(currentSnapshot())});
 // Reflow-equivalent CSS viewports, not a claim of native browser zoom/device keyboard coverage.
 let checks=0;
 for(const width of [320,640,1280])for(const mode of ['light','dark','black'])for(const variant of [0,1]){
  await page.setViewportSize({width,height:900});await page.evaluate(({mode,variant})=>{setAppearance('mode',mode);setAppearance('dynamicAccent',false);setCustomAccent(variant?'#ca8a04':'#2563eb');if(variant)setAppearance('dynamicAccent',true);setAppearance('cardStyle',variant?'glass':'flat');setAppearance('density',variant?'extra-compact':'comfortable');setAppearance('background',variant?'pondoArtwork':'white');setFontScale(variant?115:100)},{mode,variant});
  for(const tab of ['funds','other','refunds','transactions','projects']){
   await page.evaluate(t=>{switchTab(t==='other'?'funds':t);if(t==='funds'||t==='other')selectFundView(t==='other'?'other':'donations')},tab);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),JSON.stringify({width,mode,variant,tab}));checks++;
  }
 }
 console.log('Appearance/reflow combinations complete');
 await page.emulateMedia({forcedColors:'active',reducedMotion:'reduce'});await page.evaluate(()=>{setFontScale(100);openSettings()});await page.locator('#settingsSearch').focus();assert.ok(await page.locator('#settingsSearch').evaluate(e=>document.activeElement===e&&getComputedStyle(e).outlineStyle!=='none'),'Focus visible in Chromium forced-colors emulation');await page.evaluate(()=>closeSettings());await page.emulateMedia({forcedColors:'none'});
 const cdp=await page.context().newCDPSession(page);await cdp.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-transparency',value:'reduce'}]});await page.evaluate(()=>setAppearance('cardStyle','glass'));
 assert.ok(await page.evaluate(()=>matchMedia('(prefers-reduced-transparency: reduce)').matches),'Reduced-transparency media active');assert.equal(await page.locator('#fundsList .source-card').first().evaluate(e=>getComputedStyle(e).backdropFilter),'none','Glass fallback removes blur');await cdp.send('Emulation.setEmulatedMedia',{features:[]});await cdp.detach();
 // Service failures/loading/reconnect are synthetic. No live credentials or cloud writes.
 await page.setViewportSize({width:320,height:800});
 await page.evaluate(async()=>{
  await trackerQueue;window.pondoGuestMode=false;window.pondoCurrentUser={uid:'member',displayName:'Synthetic member'};window.pondoTeamState={orgId:'team',uid:'member',role:'member',memberConfirmed:true,baselineReady:true,online:true,members:[{uid:'member',displayName:'Synthetic member',role:'member'}]};
  window.testState='slow';window.resolveLinks=null;window.pondoIdentitySources=(await import('./identity-links.mjs')).identitySources;
  window.pondoIdentityLinks={read:async()=>{if(testState==='slow')return new Promise(r=>resolveLinks=r);if(testState==='error')throw Error('Permission denied or connection interrupted. Refresh after confirming access.');return [{sourceType:'contributor',sourceId:'audit-person',targetUid:'member'}]}};
  window.memberPaymentClaims={list:async()=>({items:[],more:false})};window.memberRefundService={watchOwn:(org,uid,cb)=>{queueMicrotask(()=>cb({status:'ready',items:[],more:false}));return ()=>{}}};document.body.classList.add('role-member','role-reviewer');pondoMemberAccount.roleChanged();
 });
 console.log('Member state fixture initialized');
 await page.waitForFunction(()=>typeof resolveLinks==='function');assert.match(await page.locator('#memberAccountStatus').innerText(),/Loading/);
 for(const mode of ['light','dark','black']){await page.evaluate(m=>setAppearance('mode',m),mode);assert.ok(await page.locator('#tab-myaccount').evaluate(e=>e.scrollWidth<=e.clientWidth+1),'Loading reflow '+mode);}
 await page.context().setOffline(true);await page.evaluate(()=>{pondoTeamState.online=false;pondoMemberAccount.refresh();resolveLinks([])});assert.match(await page.locator('#memberDeathReason').innerText(),/Offline/);assert.match(await page.locator('#memberExpected').innerText(),/Unavailable/);
 await page.context().setOffline(false);await page.evaluate(()=>{pondoTeamState.online=true;testState='error';pondoMemberAccount.refresh()});await page.waitForFunction(()=>document.getElementById('memberAccountStatus').textContent.includes('Permission denied'));
 assert.match(await page.locator('#memberContributions').innerText(),/do not assume a zero/);
 await page.evaluate(()=>{testState='ready';pondoMemberAccount.refresh()});await page.waitForFunction(()=>document.getElementById('memberContributions').textContent.includes('Community education'));assert.match(await page.locator('#memberAccountStatus').innerText(),/confirmed online/i);
 // A failed claim history read must not masquerade as an empty confirmed history.
 await page.evaluate(()=>{memberPaymentClaims.list=async()=>{throw Error('History unavailable')};pondoMemberAccount.refresh()});await page.waitForFunction(()=>document.getElementById('memberClaimHistory').textContent.includes('could not be confirmed'));
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Error state reflow');

 await page.evaluate(async()=>{window.pondoRefundReceiptDigest=(await import('./member-refund-service.mjs')).refundReceiptDigest;memberPaymentClaims.list=async()=>({items:[],more:false});pondoMemberAccount.refresh()});await page.waitForFunction(()=>document.getElementById('memberClaimHistory').textContent.includes('No submitted'));
 await page.evaluate(()=>pondoMemberAccount.openClaim('audit-person'));assert.equal(await page.locator('#memberClaimSection').isVisible(),true);
 await page.locator('#claimReceipt').setInputFiles({name:'invalid.txt',mimeType:'text/plain',buffer:Buffer.from('Not a receipt')});await page.waitForFunction(()=>document.getElementById('claimReceiptStatus').textContent.includes('up to 10 MB'));assert.equal(await page.locator('#claimReceiptPreview').isHidden(),true);
 await page.locator('#claimReceipt').setInputFiles({name:'oversized.png',mimeType:'image/png',buffer:Buffer.alloc(10*1024*1024+1)});await page.waitForFunction(()=>document.getElementById('claimReceipt').value==='');assert.match(await page.locator('#claimReceiptStatus').innerText(),/10 MB/);
 await page.locator('#claimReceipt').setInputFiles({name:'corrupt.png',mimeType:'image/png',buffer:Buffer.from('corrupted image data')});await page.waitForFunction(()=>document.getElementById('claimReceipt').value==='');assert.equal(await page.locator('#claimReceiptPreview').isHidden(),true);
 // Known browser-decodable fixture used by the existing receipt workflow.
 const validPng=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+nmZkAAAAASUVORK5CYII=','base64');
 await page.locator('#claimReceipt').setInputFiles({name:'receipt.png',mimeType:'image/png',buffer:validPng});await page.waitForFunction(()=>!document.getElementById('claimReceiptPreview').hidden);assert.match(await page.locator('#claimReceiptStatus').innerText(),/readable/);
 await page.locator('#claimReceiptRemove').click();assert.equal(await page.locator('#claimReceiptPreview').isHidden(),true);await page.locator('#claimClose').click();
 await page.evaluate(()=>{memberPaymentClaims.list=async()=>({items:[{id:'receipt-claim',uid:'member',contributorId:'audit-person',activityId:'audit-c',amountCents:100,channel:'Cash',paymentDate:'2026-10-01',reference:'',status:'pending',receiptDigest:'a'.repeat(64)}],more:false});memberPaymentClaims.receipt=async()=>{throw Error('Attachment unavailable')};pondoMemberAccount.refresh()});await page.waitForFunction(()=>document.getElementById('memberClaimHistory').textContent.includes('Preview receipt'));await page.locator('#memberClaimHistory').getByRole('button',{name:'Preview receipt'}).click();await page.locator('#appDialogOverlay').waitFor({state:'visible'});assert.match(await page.locator('#appDialogMessage').innerText(),/Receipt unavailable/);await page.locator('#appDialogConfirm').click();
 assert.equal(await page.evaluate(()=>JSON.stringify(currentSnapshot())===auditSnapshot),true,'Stress states do not change financial records');
 console.log(`${checks} latest-surface appearance/reflow-equivalent combinations passed; forced-colors focus, delayed load, offline stale-result rejection, permission failure, reconnect, claim-history failure, invalid/oversized/corrupt/valid attachments and failed receipt download passed (mock services).`);
}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
