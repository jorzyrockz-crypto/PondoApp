/* Synthetic Chromium workflow; no real user data or Firebase project. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path'),{chromium}=require('playwright-core');
(async()=>{const root=path.resolve(__dirname,'..');const server=http.createServer((req,res)=>{const f=path.resolve(root,decodeURIComponent(new URL(req.url,'http://local').pathname).replace(/^\/+/, '')||'index.html');if(!f.startsWith(root+path.sep))return res.writeHead(403).end();fs.readFile(f,(err,data)=>{if(err)return res.writeHead(404).end();res.setHeader('Content-Type',({'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css'})[path.extname(f)]||'application/octet-stream');res.end(data)})});await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://www.gstatic.com/**',r=>r.abort());await page.goto('http://127.0.0.1:'+server.address().port+'/');await page.locator('#authOfflineBtn').click();await page.waitForFunction(()=>window.trackerReady);
  await page.evaluate(()=>{if(typeof closePondoAbout==='function')closePondoAbout();
   window.pondoCurrentUser={uid:'owner'};window.pondoTeamState={orgId:'team',uid:'owner',role:'owner',memberConfirmed:true,baselineReady:true,online:true,members:[{uid:'u1',displayName:'Alice Cruz',email:'alice@example.test',role:'member',photoURL:'data:image/gif;base64,R0lGODlhAQABAAAAACw='},{uid:'u2',displayName:'Ben Santos',email:'ben@example.test',role:'reviewer'}]};
   window.savedProfiles=[];window.__profiles=[{uid:'u1',directoryName:'Alicia Cruz-Reyes',position:'Treasurer'}];window.pondoMemberDirectoryProfile={read:async()=>window.__profiles.slice(),watch:cb=>{window.__profileWatch=cb;return ()=>{}},save:async x=>{savedProfiles.push(x);return x}};
   window.pondoIdentityLinks={read:async()=>[{sourceType:'contributor',sourceId:'cp1',targetUid:'u1'},{sourceType:'deathAidMember',sourceId:'dm1',targetUid:'u1'},{sourceType:'deathAidMember',sourceId:'dm2',targetUid:'u1'},{sourceType:'deathAidMember',sourceId:'dm2',targetUid:'u2'}],change:async()=>{},verify:async()=>true};
   contributionActivities=[{id:'ca1',title:'Dues',amount:10},{id:'death',title:'Death Aid: Subject',amount:0,deathAid:{version:1,subject:'Subject',details:'',date:'',suggested:0,payments:[{id:'dp1',memberId:'dm1',name:'Alice Cruz',position:'',amount:100,date:'2026-02-01',source:'personal'},{id:'dp2',memberId:'dm2',name:'Ben Santos',position:'',amount:0,date:'',source:'personal'}]}}];
   contributors=[{id:'cp1',activityId:'ca1',name:'Alice Cruz',expected:10},{id:'cp2',activityId:'ca1',name:'Ben Santos',expected:10}];
   contributionPayments=[{id:'pay1',contributorId:'cp1',amount:10,date:'2026-01-05',receivedBy:'Ben Santos',method:'personal'}];
   renderAll();window.promptAnswers=[];
  });
  // Linked profile photo/name/position decorate only rows with exactly one confirmed link.
  await page.evaluate(()=>pondoMemberProfileRefresh());
  await page.evaluate(()=>openDeathAidDetail('death'));
  await page.waitForFunction(()=>document.querySelectorAll('#deathDetailPayments .member-profile-chip').length===1);
  const chip=await page.locator('#deathDetailPayments td[data-profile-source="deathAidMember"][data-profile-id="dm1"] .member-profile-chip').first();
  assert.equal(await chip.locator('img').count(),1,'linked account photo is shown');
  assert.match(await chip.innerText(),/Alicia Cruz-Reyes/,'directory name overlays the account name');
  assert.match(await chip.innerText(),/Treasurer/,'position is shown');
  assert.match(await chip.innerText(),/Linked account/);
  assert.equal(await page.locator('#deathDetailPayments td[data-profile-id="dm2"] .member-profile-chip').count(),0,'records with two linked accounts are never decorated');
  // Paid action removal: settled contributors lose the live pay action, unpaid keep it.
  await page.evaluate(()=>{closeDeathAidWorkflow(false);openContributionDetails('ca1')});
  await page.waitForFunction(()=>document.querySelector('tr[data-profile-source="contributor"][data-profile-id="cp1"]'));
  await page.waitForFunction(()=>document.querySelectorAll('tr[data-profile-id="cp1"] .member-profile-chip').length===1);
  assert.equal(await page.locator('tr[data-profile-id="cp1"] .member-profile-chip').count(),1);
  assert.equal(await page.evaluate(()=>document.querySelectorAll('tr[data-profile-id="cp1"] .contrib-pay:not(:disabled)').length),0,'fully paid contributors have no live pay action');
  assert.equal(await page.evaluate(()=>document.querySelectorAll('tr[data-profile-id="cp2"] .contrib-pay:not(:disabled)').length),1,'unpaid contributors keep the pay action');
  // Correction payload: explicit prompts save directoryName and position only.
  await page.evaluate(()=>{window.promptAnswers=['Alicia R.','Secretary'];window.appPrompt=async()=>promptAnswers.shift()});
  assert.equal(await page.evaluate(()=>pondoCorrectMemberProfile('u1')),true);
  const saved=await page.evaluate(()=>savedProfiles[0]);
  assert.equal(saved.uid,'u1');assert.equal(saved.directoryName,'Alicia R.');assert.equal(saved.position,'Secretary');
  // Reviewer guard: reviewers cannot manage member profiles.
  await page.evaluate(()=>{pondoTeamState.role='reviewer';window.alerts=[];window.appAlert=m=>alerts.push(m)});
  assert.equal(await page.evaluate(()=>pondoCorrectMemberProfile('u2')),false);
  assert.match(await page.evaluate(()=>alerts[0]),/Only owners and Administrative Officers/);
  assert.equal(await page.evaluate(()=>savedProfiles.length),1);
  // Historical ledger and print names are unchanged by directory corrections.
  const ledger=await page.evaluate(()=>({contributor:currentSnapshot().contributors.find(x=>x.id==='cp1').name,receivedBy:currentSnapshot().contributionPayments[0].receivedBy,deathName:currentSnapshot().contributionActivities.find(x=>x.id==='death').deathAid.payments[0].name}));
  assert.deepEqual(ledger,{contributor:'Alice Cruz',receivedBy:'Ben Santos',deathName:'Alice Cruz'});
  // Live directory refresh: a corrected name reaches every label without a reload.
  await page.evaluate(()=>{pondoTeamState.role='owner';if(!window.__profileWatch)throw Error('directory watch not established');window.__renderAllCalls=0;const orig=window.renderAll;window.renderAll=function(){__renderAllCalls++;return orig.apply(this,arguments)}});
  await page.evaluate(()=>pondoMemberProfileRefresh());
  await page.evaluate(()=>{window.__profiles=[{uid:'u1',directoryName:'Dr. Alicia Reyes',position:'Treasurer'}];window.__profileWatch(window.__profiles.slice())});
  await page.waitForFunction(()=>window.pondoMemberDisplayName('u1')==='Dr. Alicia Reyes');
  assert.match(await page.evaluate(()=>[...document.querySelectorAll('.member-profile-chip')].map(n=>n.textContent).join('|')),/Dr\. Alicia Reyes/,'linked table chips update from the live stream');
  assert.equal(await page.evaluate(()=>__renderAllCalls>=1),true,'account labels re-render on live directory changes');
  assert.deepEqual(errors,[]);
  console.log('Linked profile photo/name/position, paid action removal, correction payload, reviewer guard and unchanged ledger passed.');
 }finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
