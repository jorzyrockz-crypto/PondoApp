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
 const results=[];fs.mkdirSync(path.join(root,'work-in-progress/populated-ui-audit'),{recursive:true});
 for(const width of [390,768,1200])for(const mode of ['light','dark','black']) {
  await page.setViewportSize({width,height:900});
  await page.evaluate(m=>setAppearance('mode',m),mode);
  for(const tab of ['dashboard','contributions','funds','projects','refunds','transactions','report']) {
   await page.evaluate(t=>switchTab(t),tab);await page.waitForTimeout(180);
   const check=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth+1,font:getComputedStyle(document.querySelector('.tab-section:not([style*="display: none"]) h2')||document.querySelector('.dashboard-page-head h1')).fontFamily,loaded:document.fonts.check('500 14px "Pondo Preview Inter"')}));
   const contrast=await page.evaluate(require('./helpers/preview-contrast.cjs'));assert.ok(contrast.length>0);assert.deepEqual(contrast.filter(c=>c.ratio<c.minimum),[],JSON.stringify({width,mode,tab}));
   results.push({width,mode,tab,...check,contrast});
   if(width===1200){const menu=await page.locator('#navMoreMenu').evaluate(e=>({background:getComputedStyle(e).backgroundColor,border:getComputedStyle(e).borderTopWidth,shadow:getComputedStyle(e).boxShadow}));assert.deepEqual(menu,{background:'rgba(0, 0, 0, 0)',border:'0px',shadow:'none'});if(['refunds','transactions','report'].includes(tab)){const active=page.locator('#navMoreMenu button.active');assert.equal(await active.count(),1);assert.match(await active.evaluate(e=>getComputedStyle(e).boxShadow),/inset/);}}

   await page.screenshot({fullPage:true,path:path.join(root,`work-in-progress/populated-ui-audit/${tab}-${width}-${mode}.png`)});
  }
  await page.evaluate(()=>{openSettings();switchSettingsTab('appearance')});await page.waitForTimeout(180);
  await page.screenshot({fullPage:true,path:path.join(root,`work-in-progress/populated-ui-audit/settings-${width}-${mode}.png`)});
  await page.evaluate(()=>closeSettings());
 }
 fs.writeFileSync(path.join(root,'work-in-progress/populated-ui-audit/results.json'),JSON.stringify(results,null,2));
 console.log(JSON.stringify(results.filter(r=>r.overflow||!r.loaded||!r.font.includes('Pondo Preview Inter')),null,2));
 assert.ok(results.every(r=>r.loaded),'Local Inter loads');
 assert.ok(results.every(r=>!r.overflow),'No page-level horizontal overflow');
 assert.ok(results.every(r=>r.font.includes('Pondo Preview Inter')),'Visible headings use preview font');
 assert.equal(await page.evaluate(()=>JSON.stringify(currentSnapshot())),await page.evaluate(()=>auditSnapshot));
 console.log('63 populated screen/theme/viewport combinations audited. Screenshots saved under ignored work-in-progress/populated-ui-audit.');
}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
