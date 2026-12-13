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

 await page.evaluate(()=>{window.print=()=>{};switchTab('report')});
 await page.emulateMedia({media:'print'});
 const output=path.join(root,'work-in-progress/print-ui-audit');fs.mkdirSync(output,{recursive:true});
 const checks=[];
 for(const kind of ['cash-report','donation-receipt','contribution-receipt','death-aid-receipt']) {
  const variants=[];
  for(const preview of [false,true]) {
   await page.evaluate(({kind,preview})=>{
    window.dispatchEvent(new Event('afterprint'));
    const toggle=document.getElementById('experimentalUiToggle');toggle.checked=preview;toggle.dispatchEvent(new Event('change',{bubbles:true}));
    if(kind==='cash-report'){switchTab('report');renderFilteredReport()}
    else if(kind==='donation-receipt')printCashDonationReceipt('audit-g');
    else if(kind==='contribution-receipt')printContributionAcknowledgment('audit-cp');
    else printDeathAidPaymentReceipt('audit-death','audit-dp');
   },{kind,preview});
   await page.waitForTimeout(500);
   const selector=kind==='cash-report'?'.report-paper':'#contributionPrint';
   const styles=await page.locator(selector).evaluate(root=>[root,...root.querySelectorAll('*')].map(el=>{
    const s=getComputedStyle(el);return [el.tagName,el.textContent.trim(),...['fontFamily','fontSize','fontWeight','color','backgroundColor','lineHeight','padding','margin','border','display','width','breakInside'].map(k=>s[k])];
   }));
   assert.ok(styles.length>5,kind+' has document content');
   const pdf=await page.pdf({format:'A4',printBackground:true,path:path.join(output,kind+(preview?'-preview':'-original')+'.pdf')});
   const pages=(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length;
   assert.ok(pages>0,kind+' has PDF pages');variants.push({styles,pages});
  }
  assert.deepEqual(variants[1],variants[0],kind+' print styles and PDF page count unchanged');checks.push({kind,pages:variants[0].pages});
 }
 await page.emulateMedia({media:'screen'});
 let csv=null;
 for(const preview of [false,true]) {
  await page.evaluate(enabled=>{const toggle=document.getElementById('experimentalUiToggle');toggle.checked=enabled;toggle.dispatchEvent(new Event('change',{bubbles:true}))},preview);
  const pending=page.waitForEvent('download');await page.evaluate(()=>downloadReportCSV());const download=await pending,stream=await download.createReadStream(),chunks=[];for await(const chunk of stream)chunks.push(chunk);const content=Buffer.concat(chunks).toString('utf8');
  assert.ok(content.includes('9876543.21')||content.includes('12345.67'),'CSV includes synthetic monetary values');if(csv===null)csv=content;else assert.equal(content,csv,'CSV unaffected by preview');
 }
 assert.equal(await page.evaluate(()=>JSON.stringify(currentSnapshot())),await page.evaluate(()=>auditSnapshot));
 fs.writeFileSync(path.join(output,'results.json'),JSON.stringify(checks,null,2));console.log('Print isolation passed for four document types (computed styles and PDF page counts); CSV and financial snapshot unchanged.');
}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
