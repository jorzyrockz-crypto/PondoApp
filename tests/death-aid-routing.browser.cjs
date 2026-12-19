/* Synthetic Chromium workflow; no real user data or Firebase project. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require('playwright-core');
async function main(){
 const html=fs.readFileSync('index.html','utf8');
 const source=html.slice(html.indexOf('// Death Aid lives on specially tagged contribution records.'),html.indexOf('let contributionFormContext=null,'));
 const bindings=html.slice(html.indexOf("document.getElementById('deathCreateForm').addEventListener('input'"),html.indexOf("document.getElementById('contributionFormOverlay').addEventListener('click'"));
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage'],headless:true});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844}});await page.route('**/*',r=>r.abort());await page.setContent(html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,''));
  await page.addScriptTag({path:'account-statement.js'});await page.addScriptTag({path:'quick-share-card.js'});await page.addScriptTag({path:'death-aid-share.js'});
  await page.evaluate(()=>{document.getElementById('authGate').style.display='none';document.getElementById('pondoApp').inert=false;document.getElementById('tab-contributions').style.display='block';Object.assign(window,{pondoTeamState:{orgId:null},pondoGuestMode:true,contributionActivities:[],contributors:[],contributionPayments:[],txs:[],funds:[],auditLog:[],org:{name:'Test school',location:''},localDate:()=> '2026-12-18',cents:n=>Math.round(n*100),parseMoney:s=>/^\d+(\.\d{1,2})?$/.test(s)?Math.round(Number(s)*100):null,fmt:n=>'₱'+Number(n).toLocaleString('en-US'),escapeText:s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),makeId:(()=>{let i=0;return p=>p+(++i)})(),currentActorStamp:()=>null,appAlert:m=>{window.testAlert=m},appConfirm:async()=>true,appReasonPrompt:async()=> 'Correction',openContributionPrint:m=>{window.testPrinted=m},renderAll:()=>window.renderDeathAid(),switchTab:()=>{},fundAvailable:()=>10000,wouldOverdrawAtDate:()=>false});});
  await page.addScriptTag({content:source+'\n'+bindings});await page.evaluate(()=>renderDeathAid());
  // Record-side routing visibility: unlinked rows say so on the row and in the summary.
  await page.evaluate(()=>{
   contributionActivities.push({id:'drive',title:'Death Aid: Mr. Teodosio',amount:0,deathAid:{version:1,subject:'Mr. Teodosio',details:'',date:'',suggested:50,payments:[
    {id:'listed',memberId:'bare-m',name:'BARE ROW',position:'',expectedAmount:50,amount:0,date:'2026-12-18',method:'',collectedBy:'',source:'personal'},
    {id:'linked-row',memberId:'linked-m',name:'Linked Row',position:'',expectedAmount:50,amount:0,date:'2026-12-18',method:'',collectedBy:'',source:'personal'}
   ]}});
   window.pondoLinkTargetBySource=new Map([['deathAidMember~linked-m','u1']]);
   openDeathAidDetail('drive');
  });
  assert.match(await page.locator('#deathDetailSummary').innerText(),/2 listed members.*₱0 collected.*1 not linked to a member account/);
  assert.equal(await page.locator('.death-detail-row').filter({hasText:'Not linked to a member account'}).count(),1);
  assert.match(await page.locator('.death-detail-row').filter({hasText:'BARE ROW'}).innerText(),/Not linked to a member account/);
  assert.doesNotMatch(await page.locator('.death-detail-row').filter({hasText:'Linked Row'}).innerText(),/Not linked to a member account/);
  await page.evaluate(()=>{window.pondoLinkTargetBySource=new Map([['deathAidMember~linked-m','u1'],['deathAidMember~bare-m','u2']]);renderDeathAidDetail()});
  assert.doesNotMatch(await page.locator('#deathDetailSummary').innerText(),/not linked to a member account/);
  assert.equal(await page.locator('.death-detail-row').filter({hasText:'Not linked to a member account'}).count(),0);
  // Insert-time routing notice: added rows explain how they reach member dashboards.
  await page.evaluate(()=>{
   window.pondoTeamState={orgId:'team',uid:'owner',role:'owner',memberConfirmed:true,baselineReady:true,members:[{uid:'u3',displayName:'Fresh Member'}]};
   window.pondoCurrentUser={uid:'owner'};
   window.pondoIdentityLinks={read:async()=>[]};
   window.pondoLinkReview={afterSave:()=>{}};
   window.pondoMemberDisplayName=(uid,f)=>f;
   window.testAlert='';
  });
  await page.evaluate(async()=>{await prepopulateDeathAidOnlineMembers('drive')});
  const alert=await page.evaluate(()=>testAlert);
  assert.match(alert,/1 member\(s\) added to the list/);
  assert.match(alert,/queued for automatic linking/);
  assert.match(alert,/only after the link is confirmed/);
  assert.match(alert,/open Team and review/);
  assert.match(await page.locator('#deathDetailSummary').innerText(),/3 listed members/);
  // Opening the record completes detected links on the manager's device,
  // decided by records: the row's name already has a linked account.
  await page.evaluate(()=>{
   window.pondoTeamState={orgId:'team',uid:'owner',role:'owner',memberConfirmed:true,baselineReady:true,members:[{uid:'u1',displayName:'Linked Person'}],dirty:false,pushesInFlight:0,pushTimer:null,pendingSnapshot:null,syncError:false,listenerError:false,recoveryLocked:false};
   window.pondoCurrentUser={uid:'owner'};
   window.pondoIdentityLinks={read:async()=>[{sourceType:'contributor',sourceId:'c-linked',targetUid:'u1'}]};
   window.pondoLinkReview={afterSave:(c,items)=>{window.autoLinked.push(...items)},read:()=>[]};
   window.currentSnapshot=()=>({contributors:[{id:'c-linked',name:'Linked Person'}]});
   window.pondoIdentitySources=()=>[{type:'contributor',id:'c-linked',name:'Linked Person'}];
   window.pondoMemberDisplayName=(uid,f)=>f;
   window.autoLinked=[];
   contributionActivities[0].deathAid.payments.push({id:'late-row',memberId:'late-m',name:'Linked Person',position:'',expectedAmount:50,amount:0,date:'2026-12-18',method:'',collectedBy:'',source:'personal'});
   openDeathAidDetail('drive');
  });
  await page.waitForFunction(()=>window.autoLinked.length>0);
  assert.equal(await page.evaluate(()=>window.autoLinked[0].targetUid),'u1','the already-linked account decides');
  assert.equal(await page.evaluate(()=>window.autoLinked[0].sourceId),'late-m');
  // Name suggestions show the corrected record name, decided by the directory.
  await page.evaluate(()=>{
   document.body.classList.remove('role-reviewer');
   window.pondoTeamState={orgId:'team',uid:'owner',role:'owner',memberConfirmed:true,baselineReady:true,members:[{uid:'u1',displayName:'John Russell'}]};
   window.pondoCurrentUser={uid:'owner'};
   window.pondoLinkTargetBySource=new Map([['deathAidMember~m-old','u1']]);
   window.pondoMemberDisplayName=(uid,f)=>uid==='u1'?'John Russell L. Guadalupe':(f||'');
   contributionActivities[0].deathAid.payments=[{id:'p1',memberId:'m-old',name:'JONH RUSSEL',position:'Member',expectedAmount:50,amount:0,date:'2026-12-18',method:'',collectedBy:'',source:'personal'}];
   const form=document.getElementById('deathPaymentForm');form.dataset.workspace=deathAidContext();form.dataset.activity=contributionActivities[0].id;
   form.querySelector('.death-name').value='russel';
   deathAidMemberSuggestions();
  });
  assert.equal(await page.evaluate(()=>document.querySelector('#deathMemberMatches .death-suggestion strong').textContent),'John Russell L. Guadalupe','suggestions show the corrected record name');
  assert.match(await page.evaluate(()=>document.querySelector('#deathMemberMatches .death-suggestion small').textContent),/Recorded as JONH RUSSEL/,'the recorded spelling is still shown');
  await page.evaluate(()=>{document.getElementById('deathPaymentForm').querySelector('.death-name').value='guadalupe';deathAidMemberSuggestions()});
  assert.equal(await page.evaluate(()=>document.querySelectorAll('#deathMemberMatches .death-suggestion').length),1,'typing the corrected name finds the person too');
  await page.evaluate(()=>{document.querySelector('#deathMemberMatches .death-suggestion').click()});
  assert.equal(await page.evaluate(()=>document.querySelector('#deathPaymentForm .death-name').value),'John Russell L. Guadalupe','picking the suggestion records the corrected name');
  console.log('Death Aid routing visibility passed.');
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exit(1)});
