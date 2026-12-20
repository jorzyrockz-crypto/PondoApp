/* Preview-only demo account. Loads only with ?demo=1.
   Seeds a synthetic member session entirely on this device; never sends data.
   ?demo=reset clears the demo state and reloads without the parameter. */
(function(){
 'use strict';
 const params=new URLSearchParams(location.search);
 let mode=(params.get('demo')||'').toLowerCase();
 if(!mode){const h=location.hash.replace(/^#/,'').toLowerCase();if(h==='demo')mode='1';else if(h==='demo-reset')mode='reset';}
 const MARKER='pondo_demo_preview_v1';
 if(mode==='reset'){
  try{
   localStorage.removeItem(MARKER);
   localStorage.removeItem('ft_ws_cache:personal');localStorage.removeItem('ft_org');
  }catch{}
  location.replace(location.pathname);
  return;
 }
 function chipAndBanner(){
  const style=document.createElement('style');style.id='demoPreviewStyle';
  style.textContent='#guestBanner{display:none!important}';
  document.head.append(style);
  const chip=document.createElement('div');chip.id='demoPreviewChip';chip.className='no-print';chip.textContent='Demo preview · reset with ?demo=reset';
  chip.style.cssText='position:fixed;top:8px;right:10px;z-index:9600;background:#153c2c;color:#eaf7f0;font-size:11px;font-weight:600;padding:6px 10px;border-radius:999px;box-shadow:0 6px 18px rgb(15 23 42/.25)';
  document.body.append(chip);
  const hide=()=>{const gb=document.getElementById('guestBanner');if(gb&&!gb.hidden)gb.hidden=true;};hide();for(const ms of [0,100,400,1200])setTimeout(hide,ms);setInterval(hide,2000);
 }
 async function seed(){
  try{window.pondoIdentitySources=(await import('./identity-links.mjs')).identitySources}catch{}
  window.pondoGuestMode=false;
  window.pondoCurrentUser={uid:'m',displayName:'Maria Reyes'};
  window.pondoTeamState={orgId:'demo-workspace',uid:'m',role:'member',memberConfirmed:true,baselineReady:true,online:true,members:[{uid:'m',displayName:'Maria Reyes',role:'member'},{uid:'owner1',displayName:'Ana Owner',role:'owner'},{uid:'ao1',displayName:'Lito AO',role:'disbursing'}]};
  const x=blankWorkspaceSnapshot();
  x.org={name:'Oquendo Elementary School',location:'Oquendo, Balete, Aklan',periodFrom:'2026-01-01',periodTo:'2026-12-31',initials:'OES'};
  x.contributionActivities=[
   {id:'demo-dues',title:'PTA Dues 2026',amount:100,description:'Annual dues'},
   {id:'demo-uniform',title:'Uniform Fund',amount:250,description:'Uniform share'},
   {id:'demo-death',title:'Death Aid',amount:0,description:'',deathAid:{version:1,subject:'Juan Dela Cruz',details:'father of Ana Dela Cruz, teacher of OES',date:'2026-11-25',suggested:100,payments:[
    {id:'demo-dp1',memberId:'dm1',name:'Maria Reyes',position:'Teacher I',amount:100,date:'2026-12-01',source:'personal',method:'Cash',collectedBy:'SELF'},
    {id:'demo-dp2',memberId:'dm2',name:'Maria Reyes',position:'Teacher I',amount:0,expectedAmount:100,date:'',source:'personal',method:'',collectedBy:''}]}},
   {id:'demo-medical',title:'Medical Aid',amount:0,description:'',deathAid:{version:1,kind:'medical',subject:'Maria Santos',details:'assistance for hospital bills',suggested:50,payments:[
    {id:'demo-mp1',memberId:'mm1',name:'Maria Reyes',position:'Teacher I',amount:50,expectedAmount:50,date:'2026-12-04',source:'personal',method:'Cash',collectedBy:'SELF',remittance:{id:'demo-r1',date:'2026-12-05',receiver:'Beneficiary',role:'Family'}}]}}
  ];
  x.contributors=[];
  x.contributionPayments=[];
  for(let i=1;i<=60;i++){
   x.contributors.push({id:'demo-c'+i,activityId:'demo-dues',name:'Maria Reyes',expected:100});
   if(i<=20)x.contributionPayments.push({id:'demo-p'+i,contributorId:'demo-c'+i,amount:100,date:'2026-12-0'+(1+i%8),method:'Cash',receivedBy:'Treasurer'});
   else if(i<=35)x.contributionPayments.push({id:'demo-p'+i,contributorId:'demo-c'+i,amount:50,date:'2026-12-0'+(1+i%8),method:'Cash',receivedBy:'Treasurer'});
   else if(i===59)x.contributionPayments.push({id:'demo-p'+i,contributorId:'demo-c'+i,amount:150,date:'2026-12-05',method:'Cash',receivedBy:'Treasurer'});
  }
  x.contributors.push({id:'demo-u1',activityId:'demo-uniform',name:'Maria Reyes',expected:250});
  x.contributionPayments.push({id:'demo-pu1',contributorId:'demo-u1',amount:250,date:'2026-11-20',method:'Cash',receivedBy:'Treasurer'});
  applySnapshot(x);
  window.pondoDemoLinks=Array.from({length:60},(_,i)=>({id:'contributor~demo-c'+(i+1),sourceType:'contributor',sourceId:'demo-c'+(i+1),targetUid:'m',revision:1})).concat([
   {id:'contributor~demo-u1',sourceType:'contributor',sourceId:'demo-u1',targetUid:'m',revision:1},
   {id:'deathAidMember~dm1',sourceType:'deathAidMember',sourceId:'dm1',targetUid:'m',revision:1},
   {id:'deathAidMember~dm2',sourceType:'deathAidMember',sourceId:'dm2',targetUid:'m',revision:1},
   {id:'deathAidMember~mm1',sourceType:'deathAidMember',sourceId:'mm1',targetUid:'m',revision:1}
  ]);
  window.pondoIdentityLinks={read:async uid=>uid?window.pondoDemoLinks.filter(l=>l.targetUid===uid):window.pondoDemoLinks,watchOwn:()=>()=>{}};
  window.pondoDemoClaims=[
   {id:'demo-claim1',uid:'m',contributorId:'demo-c60',activityId:'demo-dues',amountCents:10000,channel:'Cash',paymentDate:'2026-12-08',reference:'OR-1001',status:'pending'},
   {id:'demo-claim2',uid:'m',contributorId:'demo-c21',activityId:'demo-dues',amountCents:5000,channel:'Cash',paymentDate:'2026-12-03',reference:'OR-0954',status:'confirmed'},
   {id:'demo-claim3',uid:'m',contributorId:'demo-c30',activityId:'demo-dues',amountCents:5000,channel:'Cash',paymentDate:'2026-12-06',reference:'OR-0980',status:'confirmed'},
   {id:'demo-claim4',uid:'m',contributorId:'demo-c33',activityId:'demo-dues',amountCents:5000,channel:'GCash',paymentDate:'2026-12-07',reference:'OR-0990',status:'rejected',decisionReason:'Receipt did not match the recorded date'}
  ];
  window.memberPaymentClaims={list:async()=>({items:window.pondoDemoClaims,more:false}),submit:async()=> 'pending',check:async()=> 'absent',receipt:async()=> 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q==',decide:async()=>true};
  window.memberRefundService={watchOwn:(org,uid,cb)=>{queueMicrotask(()=>cb({status:'ready',items:[{id:'demo-refund1',title:'Field trip refund',amount:120,date:'2026-12-02',status:'approved',reason:'Trip cancelled'}],more:false}));return ()=>{};},submit:async()=> 'pending',check:async()=> 'absent'};
  window.paymentChannelsService={list:async()=>[]};
  try{
   localStorage.setItem(MARKER,'1');
  }catch{}
  document.body.classList.add('role-member','role-reviewer');
  chipAndBanner();
  if(window.pondoMemberAccount){try{window.pondoMemberAccount.roleChanged();window.pondoMemberAccount.refresh()}catch{}}
  try{switchTab('myaccount')}catch{}
  window.pondoDemoReady=true;
 }
 function waitReady(){
  let clicked=false;
  const enter=()=>{if(clicked||window.trackerReady)return;const btn=document.getElementById('authOfflineBtn');if(btn&&!btn.disabled){clicked=true;try{btn.click()}catch{clicked=false}}};
  enter();
  if(window.trackerReady){seed();return}
  const t=setInterval(()=>{enter();if(window.trackerReady){clearInterval(t);seed()}},150);
  setTimeout(()=>clearInterval(t),120000);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',waitReady,{once:true});
 else waitReady();
})();
