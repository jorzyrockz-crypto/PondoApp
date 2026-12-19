/* Synthetic Chromium checks; no real user data or Firebase project. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path'),{chromium}=require('playwright-core');
(async()=>{
 const root=path.resolve(__dirname,'..');
 const server=http.createServer((req,res)=>{const file=path.resolve(root,decodeURIComponent(new URL(req.url,'http://local').pathname).replace(/^\/+/,'')||'index.html');if(!file.startsWith(root+path.sep))return res.writeHead(403).end();fs.readFile(file,(e,data)=>{if(e)return res.writeHead(404).end();res.setHeader('Content-Type',({'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css'})[path.extname(file)]||'application/octet-stream');res.end(data)})});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844}});
  await page.route('https://www.gstatic.com/firebasejs/**',r=>r.abort());
  await page.addInitScript(()=>localStorage.setItem('pondo_experimental_ui_v1','inventory'));
  await page.goto('http://127.0.0.1:'+server.address().port+'/');
  await page.locator('#authOfflineBtn').click();
  await page.waitForFunction(()=>window.trackerReady);
  await page.evaluate(async()=>{
   window.pondoGuestMode=false;window.pondoCurrentUser={uid:'m',displayName:'Maria'};
   window.pondoTeamState={orgId:'team',uid:'m',role:'owner',memberId:'m',memberConfirmed:true,baselineReady:true};
   const x=blankWorkspaceSnapshot();
   x.contributionActivities=[
    {id:'a',title:'Tanod Contribution',amount:100,monthly:true},
    {id:'death',title:'Death Aid',amount:0,deathAid:{version:1,subject:'A friend',payments:[{id:'dp',memberId:'dm',name:'Maria',amount:20,date:'2026-01-01',source:'personal',remittance:{date:'2026-01-02',receiver:'Office'}}]}}
   ];
   x.contributors=[{id:'cp',activityId:'a',name:'Maria',expected:100}];
   x.contributionPayments=[{id:'p',contributorId:'cp',amount:25,date:'2026-01-01',receivedBy:'Treasurer',method:'personal'}];
   applySnapshot(x);
  });
  const sample=()=>page.evaluate(()=>{
   const es=el=>({bg:getComputedStyle(el).backgroundColor,bc:getComputedStyle(el).borderColor});
   const q=s=>document.querySelector(s);
   return {
    section:es(q('.dashboard-contributions')).bg,
    card:es(q('#dashboardContributionCards article.dashboard-contribution-card:not(.dashboard-death-aid-card)')),
    open:es(q('#dashboardContributionCards .dashboard-contribution-open')),
    share:es(q('.contrib-share-update')),
    track:es(q('.dashboard-contribution-track')).bg,
    plainCard:es(q('#tab-dashboard .card')||q('.dashboard-contributions')).bg
   };
  });
  await page.evaluate(()=>{switchTab('dashboard');setAppearance('mode','black')});
  await page.waitForTimeout(300);
  const black=await sample();
  // True black keeps the experimental theme's navy surfaces: no black slabs,
  // no near-black button boxes and no gray progress bars on the contribution cards.
  assert.equal(black.section,'rgba(0, 0, 0, 0)','the contributions rail has no dark padding slab in True black');
  assert.equal(black.card.bg,'rgb(9, 14, 24)','contribution cards stay on the theme surface');
  assert.equal(black.card.bc,'rgb(44, 59, 83)','card borders use the theme line');
  assert.equal(black.open.bg,'rgb(17, 24, 39)','View details keeps the themed button fill');
  assert.deepEqual(black.share,black.open,'Share update matches the View details button, not a black box');
  assert.ok(!black.share.bg.includes('27, 27, 27'),'share button is not the classic oled near-black');
  assert.equal(black.track,'rgb(44, 70, 106)','progress tracks keep the dark-mode navy');
  assert.ok(!black.track.includes('21, 21, 21')&&!black.track.includes('12, 12, 12'));
  if(black.plainCard!=='rgba(0, 0, 0, 0)')assert.equal(black.plainCard,'rgb(9, 14, 24)','plain dashboard cards match the theme surface');
  await page.evaluate(()=>setAppearance('mode','dark'));
  await page.waitForTimeout(300);
  const dark=await sample();
  // Dark mode is unchanged by the True black corrections.
  assert.equal(dark.card.bg,'rgb(18, 26, 43)','dark cards keep the navy surface');
  assert.equal(dark.section,'rgba(0, 0, 0, 0)','dark rail stays transparent');
  assert.equal(dark.track,'rgb(44, 70, 106)','dark tracks unchanged');
  console.log('True black contribution card surfaces passed.');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
