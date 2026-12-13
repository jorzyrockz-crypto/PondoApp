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
 const modals=[
  ['quick-action','#quickActionDialog',()=>openQuickAction(),()=>document.getElementById('quickActionCancel').click()],
  ['about','#aboutOverlay .about-dialog',()=>openPondoAbout(),()=>document.getElementById('aboutClose').click()],
  ['presentation','#presentSheetPanel',()=>openPresent(),()=>closePresent()],
  ['team','#teamModal .team-dialog',()=>openTeamModal(),()=>closeTeamModal()],
  ['fund','#fabSheetPanel',()=>openFundModal(),()=>closeFabSheet()],
  ['project','#fabSheetPanel',()=>openProjectModal(),()=>closeFabSheet()],
  ['settings','#settingsSheetPanel',()=>openSettings(),()=>closeSettings()],
  ['contribution','#contributionFormPanel',()=>openContributionForm('activity'),()=>closeContributionForm()],
  ['death','#deathAidFormOverlay .death-aid-dialog',()=>showDeathAidCreate(),()=>closeDeathAidWorkflow(false)],
  ['other-payment','#otherPaymentOverlay .other-payment-dialog',()=>openOtherPayment(),()=>closeOtherPayment()],
  ['refund','#payableModal .payable-sheet',()=>openInvoice('audit-p','advance'),()=>closePayableModal()],
  ['detail','#detailDialog',()=>openFundDetails('audit-f'),()=>closeDetails()],
  ['fund-settings','#fundSettingsOverlay .fund-settings-dialog',()=>{openFundDetails('audit-f');openFundSettings('audit-f')},async()=>{await closeFundSettings(true);closeDetails()}]
 ];
 const results=[];
 for(const [width,height] of [[320,800],[390,800],[768,800],[1200,800],[390,480],[1200,480]])for(const mode of ['light','dark','black']) {
  await page.setViewportSize({width,height});await page.evaluate(m=>setAppearance('mode',m),mode);
  for(const [name,selector,open,close] of modals) {
   await page.evaluate(open);await page.waitForTimeout(100);
   const panel=page.locator(selector);assert.equal(await panel.isVisible(),true,name);
   const check=await panel.evaluate(el=>{const r=el.getBoundingClientRect(),dialog=el.matches('[role="dialog"]')?el:el.closest('[role="dialog"]'),label=dialog?.getAttribute('aria-labelledby');return {bounds:{left:r.left,right:r.right,top:r.top,bottom:r.bottom},fits:r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1,focusInside:el.contains(document.activeElement),focused:document.activeElement?.outerHTML.slice(0,250),dialog:!!dialog,named:!!(dialog?.getAttribute('aria-label')||label?.split(/\s+/).every(id=>document.getElementById(id)?.textContent.trim())),horizontalOverflow:el.scrollWidth>el.clientWidth+1};});
   let violations=[];if(process.env.AXE_PATH&&width===390&&height===800)violations=await panel.evaluate(async el=>(await axe.run(el,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)})));
   const lastAction=panel.locator('button:not(:disabled)').filter({visible:true}).last();
   if(await lastAction.count()){await lastAction.scrollIntoViewIfNeeded();const action=await lastAction.boundingBox();assert.ok(action&&action.y>=-1&&action.y+action.height<=height+1,name+' last action reachable at '+width+'x'+height);}
   let keyboardBoundary=null;
   if(width===390&&height===800){
    const focusables=panel.locator('button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),a[href],[tabindex="0"]').filter({visible:true});
    const count=await focusables.count();
    if(count){await focusables.last().focus();await page.keyboard.press('Tab');const forward=await panel.evaluate(el=>el.contains(document.activeElement));await focusables.first().focus();await page.keyboard.press('Shift+Tab');const backward=await panel.evaluate(el=>el.contains(document.activeElement));keyboardBoundary={forward,backward};}
   }
   results.push({name,width,height,mode,...check,violations,keyboardBoundary});
   if([390,1200].includes(width)&&mode==='light')await page.screenshot({path:path.join(output,`${name}-${width}-${height}.png`)});
   await page.evaluate(close);
   if(name==='quick-action')await page.locator('#quickActionOverlay').waitFor({state:'hidden'});
  }
 }
 fs.writeFileSync(path.join(output,'results.json'),JSON.stringify(results,null,2));
 console.log(JSON.stringify(results.filter(r=>!r.fits||r.horizontalOverflow||!r.named||!r.focusInside||r.violations.length),null,2));
 assert.ok(results.every(r=>r.fits),'Modal panels fit viewport');
 assert.ok(results.every(r=>r.named&&r.focusInside),'Dialogs have names and receive focus');
 assert.ok(results.every(r=>r.violations.length===0),'No axe violations within scanned modal panels');
 assert.ok(results.every(r=>!r.horizontalOverflow),'Modal panels do not overflow horizontally');
 assert.ok(results.every(r=>!r.keyboardBoundary||(r.keyboardBoundary.forward&&r.keyboardBoundary.backward)),'Tab and Shift+Tab remain inside assessed modals');
 console.log('234 modal layout combinations assessed; focus, naming and optional axe findings recorded separately.');
}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
