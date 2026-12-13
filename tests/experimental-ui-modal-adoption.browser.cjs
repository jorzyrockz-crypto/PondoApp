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
  ['presentation','#presentSheetPanel',()=>openPresent(),()=>closePresent()],
  ['offline-practice','#offlineDemoDialog',()=>document.getElementById('offlineDemoOpen').click(),()=>document.getElementById('offlineDemoDone').click()],
  ['profile','#profilePhotoOverlay .team-action-dialog',()=>openProfilePhotoModal(),()=>closeProfilePhoto()],
  ...['create','find','join'].map(action=>['workspace-'+action,'#teamActionOverlay .team-action-dialog',()=>{},()=>{}]),
  ['statement','#accountStatementOverlay .statement-dialog',()=>document.getElementById('accountStatementOverlay').hidden=false,()=>document.getElementById('accountStatementOverlay').hidden=true],
  ['quick-action','#quickActionDialog',()=>openQuickAction(),()=>document.getElementById('quickActionCancel').click()]
 ];
 const results=[];
 for(const width of [320,390,768,1280])for(const mode of ['light','dark','black']){
  await page.setViewportSize({width,height:800});await page.evaluate(m=>setAppearance('mode',m),mode);
  for(const [name,selector,open,close] of modals){
   if(name.startsWith('workspace-'))await page.evaluate(action=>{openTeamModal();openTeamAction(action)},name.slice(10));else await page.evaluate(open);
   const panel=page.locator(selector);await panel.waitFor({state:'visible'});
   const result=await panel.evaluate(el=>{
    const cs=getComputedStyle(el),body=getComputedStyle(document.body),r=el.getBoundingClientRect(),probe=document.createElement('div');probe.style.background='var(--surface)';el.append(probe);const expected=getComputedStyle(probe).backgroundColor;probe.remove();
    return {background:cs.backgroundColor,expected,radius:cs.borderTopLeftRadius,overflow:el.scrollWidth>el.clientWidth+1,fits:r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1};
   });
   assert.equal(result.background,result.expected,`${name} ${width} ${mode}: theme surface`);assert.equal(result.radius,'24px',name+' radius');assert.equal(result.overflow,false,name+' overflow');assert.ok(result.fits,name+' fits');
   const closeButton=panel.locator('.team-close,.statement-close,#offlineDemoClose,#quickActionClose,.close-btn').first();
   if(await closeButton.count()){const b=await closeButton.boundingBox();assert.ok(b.width>=44&&b.height>=44,name+' close touch target');}
   if(name==='presentation'){
    for(const button of await panel.locator('.sheet-footer .btn').all())assert.ok(await button.evaluate(e=>e.scrollHeight<=e.clientHeight+1),'Presentation footer text fits');
    await page.evaluate(()=>setPresentScope('fund','audit-f'));
    assert.equal(await panel.locator('.scope-selected').getAttribute('aria-pressed'),'true');
    const selected=await panel.locator('.scope-selected').evaluate(e=>getComputedStyle(e).backgroundColor);
    assert.notEqual(selected,result.background);
    await page.evaluate(()=>{switchMainTab('customize');switchCustomTab('motion')});
    const control=panel.locator('#autoAdv');assert.equal(await control.evaluate(e=>getComputedStyle(e).borderRadius),'12px');
    await page.evaluate(()=>{switchMainTab('what')});
   }
   if(process.env.AXE_PATH&&width===390){const violations=await panel.evaluate(async el=>(await axe.run(el,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})));assert.deepEqual(violations,[],name+' '+mode+' accessibility');}
   if(width===390&&mode==='light')await page.screenshot({path:path.join(output,'adoption-'+name+'.png')});
   results.push({name,width,mode,...result});
   if(name.startsWith('workspace-'))await page.evaluate(()=>{closeTeamAction(false);closeTeamModal()});else await page.evaluate(close);
   if(name==='quick-action')await page.locator('#quickActionOverlay').waitFor({state:'hidden'});
  }
 }
 // Preview-off restores legacy styling rather than rewriting modal markup.
 await page.evaluate(()=>{openSettings();switchSettingsTab('appearance')});await page.locator('#experimentalUiToggle').uncheck();await page.evaluate(()=>{closeSettings();openPresent()});
 assert.notEqual(await page.evaluate(()=>document.documentElement.dataset.pondoUi),'inventory');
 await page.evaluate(()=>closePresent());
 assert.equal(await page.evaluate(()=>JSON.stringify(currentSnapshot())===window.auditSnapshot),true,'Modal audit does not mutate finances');
 fs.writeFileSync(path.join(output,'adoption-results.json'),JSON.stringify(results,null,2));
 console.log(`${results.length} modal adoption combinations passed: themed surfaces, radii, 44px close targets, bounds, presentation selection, preview-off and unchanged finances.`);
}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
