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
 const tabs=['dashboard','funds','projects','contributions','refunds','transactions','report','myaccount','membersrecord'];
 const show=tab=>{document.querySelectorAll('main.wrap>.tab-section').forEach(e=>e.style.display='none');document.getElementById('tab-'+tab).style.display='block'};
 await page.evaluate(()=>{openSettings();switchSettingsTab('appearance')});await page.locator('#experimentalUiToggle').uncheck();await page.evaluate(()=>closeSettings());
 const original=await page.locator('main.wrap').evaluate(e=>getComputedStyle(e).padding);
 await page.evaluate(()=>{openSettings();switchSettingsTab('appearance')});await page.locator('#experimentalUiToggle').check();await page.evaluate(()=>closeSettings());
 fs.mkdirSync(path.join(root,'work-in-progress/spacing-ui-audit'),{recursive:true});
 for(const width of [320,390,768,1024,1200,1440])for(const mode of ['light','dark','black']){
  await page.setViewportSize({width,height:900});await page.evaluate(m=>setAppearance('mode',m),mode);
  let first=null;
  for(const tab of tabs){
   // Reference pages are exposed only for layout inspection, not authorization.
   await page.evaluate(show,tab);
   const layout=await page.locator('#tab-'+tab).evaluate(e=>{const c=getComputedStyle(e),r=e.getBoundingClientRect(),h=e.querySelector('.dashboard-page-head,.fund-page-head,.project-page-head,.contribution-page-head,.reports-page-head'),hr=h.getBoundingClientRect();return {left:r.left,contentLeft:r.left+parseFloat(c.paddingLeft),right:r.right,contentRight:r.right-parseFloat(c.paddingRight),padding:parseFloat(c.paddingLeft),top:parseFloat(c.paddingTop),headLeft:hr.left,headRight:hr.right,headPadding:parseFloat(getComputedStyle(h).paddingLeft),mainLeft:e.parentElement.getBoundingClientRect().left,mainPadding:parseFloat(getComputedStyle(e.parentElement).paddingLeft)}});
   assert.equal(layout.padding,width<=600?0:width<=1199?8:12,JSON.stringify({width,mode,tab,layout}));assert.equal(layout.headPadding,width<=600?12:width<=1199?18:22);
   assert.ok(Math.abs(layout.contentLeft-layout.headLeft)<2);assert.ok(Math.abs(layout.contentRight-layout.headRight)<2);
   if(first)assert.equal(layout.headLeft,first.headLeft,'shared workspace edge '+tab);else first=layout;
   if(width<=600){assert.equal(layout.mainLeft,0);assert.equal(layout.mainPadding,12);assert.equal(layout.headLeft,12,'no double mobile gutter')}
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),JSON.stringify({width,mode,tab,layout}));
   if(width<=600){const overflow=await page.locator('#tab-'+tab+' :is(.fund-page-summary,.projects-page-summary,.contribution-page-summary,.refunds-page-summary)>div').evaluateAll(es=>es.filter(e=>e.getClientRects().length).some(e=>e.scrollWidth>e.clientWidth+1));assert.equal(overflow,false,'mobile summary fits '+tab)}
   if(mode==='light'&&['dashboard','funds'].includes(tab)&&[390,1440].includes(width))await page.screenshot({path:path.join(root,`work-in-progress/spacing-ui-audit/${tab}-${width}.png`)});
  }
  await page.evaluate(show,'funds');
  for(const [density,expected] of [['comfortable',width<=600?12:width<=1199?16:20],['compact',width<=600?10:14],['extra-compact',width<=600?8:12]]){
   await page.evaluate(d=>setAppearance('density',d),density);assert.equal(await page.locator('#fundsList .source-card').first().evaluate(e=>parseFloat(getComputedStyle(e).paddingLeft)),expected);
  }
  await page.evaluate(()=>setAppearance('density','comfortable'));
 }
 assert.equal(await page.evaluate(()=>JSON.stringify(currentSnapshot())),await page.evaluate(()=>auditSnapshot));
 await page.setViewportSize({width:1280,height:720});
 await page.evaluate(()=>{openSettings();switchSettingsTab('appearance')});await page.locator('#experimentalUiToggle').uncheck();await page.evaluate(()=>closeSettings());
 assert.equal(await page.locator('main.wrap').evaluate(e=>getComputedStyle(e).padding),original);
 console.log('Workspace spacing: 162 page/theme/width checks, 54 density checks, shared header edges, compact mobile gutters, unchanged snapshot and preview-off restoration passed.');
}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
