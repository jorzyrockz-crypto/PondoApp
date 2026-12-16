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


 await page.evaluate(()=>{if(typeof closePondoAbout==='function')closePondoAbout();window.pondoCurrentUser={uid:'landing-member'};});
 for(const width of [320,390,1200])for(const preview of [false,true]) {
  await page.setViewportSize({width,height:844});
  await page.evaluate(enabled=>document.documentElement.dataset.pondoUi=enabled?'inventory':'',preview);
  await page.evaluate(()=>{window.pondoTeamState={initialWorkspacePending:true};syncWorkspaceLanding()});
  assert.equal(await page.locator('#tab-dashboard').isVisible(),false,'No admin dashboard during sign-in resolution');
  await page.evaluate(()=>{window.pondoTeamState={orgId:'member-org',uid:'landing-member',role:null};syncWorkspaceLanding()});
  assert.equal(await page.locator('#tab-dashboard').isVisible(),false,'No admin dashboard while destination role loads');
  await page.evaluate(()=>{pondoTeamState.role='member';syncWorkspaceLanding()});
  assert.equal(await page.locator('#tab-myaccount').isVisible(),true,'Member first lands on own dashboard');
  assert.equal(await page.locator('#tab-dashboard').isVisible(),false);
  await page.evaluate(()=>switchTab('dashboard'));assert.equal(await page.locator('#tab-myaccount').isVisible(),true,'Admin route cannot replace member landing');
  await page.evaluate(()=>{switchTab('schoolfund');syncWorkspaceLanding()});assert.equal(await page.locator('#tab-schoolfund').isVisible(),true,'Explicit school overview remains available');
  await page.evaluate(()=>{window.pondoTeamState={orgId:'second-org',uid:'landing-member',role:null};syncWorkspaceLanding()});
  assert.equal(await page.locator('#tab-schoolfund').isVisible(),false,'Old workspace hidden while switching');
  await page.evaluate(()=>{pondoTeamState.role='member';syncWorkspaceLanding()});
  assert.equal(await page.locator('#tab-myaccount').isVisible(),true);
  await page.evaluate(()=>{window.pondoTeamState={orgId:'admin-org',uid:'landing-member',role:'owner'};syncWorkspaceLanding();switchTab('dashboard')});
  assert.equal(await page.locator('#tab-dashboard').isVisible(),true,'Owner dashboard remains available');
  await page.evaluate(()=>{window.pondoTeamState={orgId:null};syncWorkspaceLanding();switchTab('dashboard')});
  assert.equal(await page.locator('#tab-dashboard').isVisible(),true,'Personal/offline dashboard remains available');
 }
 assert.equal(await page.evaluate(()=>JSON.stringify(currentSnapshot())===auditSnapshot),true);
 console.log('Member landing: sign-in pending, unresolved workspace, member routing, admin route guard, explicit school overview, workspace switching, owner and personal controls passed at phone/desktop widths in both UI modes. Synthetic state, not live Firebase authorization.');
 }finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
