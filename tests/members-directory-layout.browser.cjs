'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path'),{chromium}=require('playwright-core');
(async()=>{const root=path.resolve(__dirname,'..'),server=http.createServer((req,res)=>{const file=path.resolve(root,decodeURIComponent(new URL(req.url,'http://local').pathname).replace(/^\/+/,'')||'index.html');if(!file.startsWith(root+path.sep))return res.writeHead(403).end();fs.readFile(file,(e,data)=>{if(e)return res.writeHead(404).end();res.setHeader('Content-Type',({'.html':'text/html','.css':'text/css','.js':'application/javascript','.mjs':'application/javascript'})[path.extname(file)]||'application/octet-stream');res.end(data)})});await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage']});try{const page=await browser.newPage({viewport:{width:768,height:1024}}),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('https://www.gstatic.com/firebasejs/**',r=>r.abort());await page.goto('http://127.0.0.1:'+server.address().port+'/');await page.locator('#authOfflineBtn').click();await page.waitForFunction(()=>window.trackerReady);await page.addStyleTag({content:'*,*::before,*::after{animation:none!important;transition:none!important}'});await page.evaluate(async()=>{
 if(typeof closePondoAbout==='function')closePondoAbout();
 window.pondoGuestMode=false;window.pondoCurrentUser={uid:'boss',displayName:'Boss'};
 window.pondoTeamState={orgId:'team',uid:'boss',role:'owner',memberConfirmed:true,baselineReady:true,online:true,memberships:[],members:[{uid:'boss',displayName:'Boss Admin',role:'owner'},{uid:'m',displayName:'Maria Santos',role:'member'},{uid:'o',displayName:'Omar Reyes',role:'disbursing'},{uid:'v',displayName:'Vera Cruz',role:'reviewer'},{uid:'p',displayName:'Paolo Lim',role:'member'}]};
 const x=blankWorkspaceSnapshot();x.contributionActivities=[{id:'a',title:'Dues',amount:100}];x.contributors=[{id:'cp',activityId:'a',name:'Maria',expected:100}];x.contributionPayments=[{id:'p',contributorId:'cp',amount:25,date:'2026-01-01',receivedBy:'Treasurer',method:'personal'}];applySnapshot(x);
 window.testLinks=[{id:'contributor~cp',sourceType:'contributor',sourceId:'cp',targetUid:'m',revision:1}];
 window.pondoIdentitySources=(await import('./identity-links.mjs')).identitySources;
 window.pondoIdentityLinks={read:async uid=>uid?testLinks.filter(l=>l.targetUid===uid):testLinks};
 window.memberPaymentClaims={list:async()=>({items:[],more:false}),submit:async()=>'pending',check:async()=>'absent',receipt:async()=>'data:image/jpeg;base64,/9j/AA==',decide:async()=>{}};
 window.memberRefundService={watchOwn:()=>()=>{},submit:async()=>'pending',check:async()=>'absent'};
 window.messages=[];window.appAlert=x=>messages.push(x);window.appConfirm=async()=>true;
 document.body.classList.remove('role-member','role-reviewer');document.body.classList.add('role-manager');
 pondoMemberAccount.roleChanged();switchTab('membersrecord');
});
await page.waitForFunction(()=>document.querySelectorAll('#memberDirectory .member-row').length>=4);
// Portrait tablet: two-column card grid with card-style rows.
const columns=()=>page.locator('#memberDirectory').evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length);
assert.equal(await columns(),2);
const card=await page.locator('#memberDirectory .member-row').first().evaluate(e=>{const actions=e.querySelector('.member-page-actions');return{display:getComputedStyle(e).display,span:actions?getComputedStyle(actions).gridColumn:'',radius:getComputedStyle(e).borderTopLeftRadius}});
assert.equal(card.display,'grid');assert.equal(card.span,'1 / -1');assert.ok(parseFloat(card.radius)>=14,JSON.stringify(card));
assert.equal(await page.locator('#memberDirectory .member-row').first().evaluate(e=>e.querySelectorAll('.member-row-icon,.member-row-main,.dashboard-contribution-badge').length),3);
// No horizontal overflow at phone, portrait tablet or desktop widths.
for(const width of [320,390,768,1024,1200]){await page.setViewportSize({width,height:1024});const box=await page.locator('#tab-membersrecord').evaluate(e=>({w:e.clientWidth,scroll:e.scrollWidth,left:e.getBoundingClientRect().left,right:e.getBoundingClientRect().right}));assert.ok(box.scroll<=box.w+1&&box.left>=-1&&box.right<=width+1,JSON.stringify({width,box}));assert.equal(await columns(),width>=768?2:1);}
assert.deepEqual(errors,[]);
console.log('Members directory card grid, actions footer and portrait-tablet layout passed.');}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
