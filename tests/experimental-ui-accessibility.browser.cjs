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

 const axePath=process.env.AXE_PATH;
 if(!axePath){console.log('skipped — set AXE_PATH to a local axe-core axe.min.js file to run this accessibility check.');process.exit(0);}
 await page.addScriptTag({path:axePath});
 await page.addStyleTag({content:'*,*::before,*::after{transition:none!important;animation:none!important}'});
 await page.evaluate(()=>document.fonts.ready);
 const results=[];
 for(const mode of ['light','dark','black'])for(const width of [390,1200]) {
  await page.setViewportSize({width,height:900});await page.evaluate(m=>setAppearance('mode',m),mode);
  for(const tab of ['dashboard','contributions','funds','projects','refunds','transactions','report']) {
   await page.evaluate(t=>switchTab(t),tab);
   for(const preview of [false,true]) {
    await page.evaluate(enabled=>{const toggle=document.getElementById('experimentalUiToggle');toggle.checked=enabled;toggle.dispatchEvent(new Event('change',{bubbles:true}))},preview);
    await page.waitForTimeout(400);
    const violations=await page.evaluate(async()=>{
     const result=await axe.run(document.getElementById('pondoApp'),{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});
     return result.violations.map(v=>({id:v.id,impact:v.impact,help:v.help,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}));
    });
    results.push({mode,width,tab,preview,violations});
   }
  }
 }
 fs.mkdirSync(path.join(root,'work-in-progress/accessibility-audit'),{recursive:true});
 fs.writeFileSync(path.join(root,'work-in-progress/accessibility-audit/results.json'),JSON.stringify(results,null,2));
 const regressions=[];
 for(let i=0;i<results.length;i+=2){const baseline=results[i],preview=results[i+1],known=new Set(baseline.violations.flatMap(v=>v.nodes.map(n=>v.id+JSON.stringify(n.target))));for(const v of preview.violations)for(const n of v.nodes)if(!known.has(v.id+JSON.stringify(n.target)))regressions.push({mode:preview.mode,width:preview.width,tab:preview.tab,id:v.id,impact:v.impact,...n});}
 console.log(JSON.stringify(regressions,null,2));
 fs.writeFileSync(path.join(root,'work-in-progress/accessibility-audit/regressions.json'),JSON.stringify(regressions,null,2));
 assert.deepEqual(regressions,[],'Experimental preview introduces no new automated WCAG findings in audited screens');
 console.log('Automated accessibility comparison passed; baseline findings remain in ignored audit results.');
}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
