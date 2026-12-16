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
 await page.setViewportSize({width:1200,height:900});
 const card=page.locator('#fundsList .source-card').first();
 await page.evaluate(()=>{switchTab('funds');setAppearance('mode','light')});
 for(const accent of ['emerald','teal','amber','violet','blue','rose','forest','lavender']) {
  const expected=await page.evaluate(a=>{setAppearance('accent',a);return getComputedStyle(document.documentElement).getPropertyValue('--accent-strong').trim()},accent);
  assert.equal(await page.locator('body').evaluate(e=>e.style.getPropertyValue('--preview-primary')),expected,accent+' primary follows selected palette');
 }
 // Assert rendered colors, not just the stored palette: dark-mode specificity
 // previously left the actual navigation and icon colors fixed to indigo.
 for(const mode of ['light','dark','black'])for(const accent of ['emerald','teal','amber','violet','blue','rose','forest','lavender']){
  await page.evaluate(({mode,accent})=>{setAppearance('mode',mode);setAppearance('accent',accent);applyAppearance()},{mode,accent});
  const colors=await page.evaluate(()=>{
   const palette=accentPalette(({emerald:'#059669',teal:'#0d9488',amber:'#f59e0b',violet:'#7c3aed',blue:'#2563eb',rose:'#e11d48',forest:'#033b0c',lavender:'#b089fd'})[appSettings.appearance.accent]);
   const rgb=hex=>'rgb('+accentRGB(hex).join(', ')+')';
   const nav=document.querySelector('.bottomnav .nav-btn.active');
   return {topbar:getComputedStyle(document.querySelector('.topbar')).backgroundColor,nav:getComputedStyle(nav).color,heading:getComputedStyle(document.querySelector('#tab-funds .fund-page-head h2')).color,primary:rgb(palette.strong),ink:rgb(appSettings.appearance.mode==='light'?palette.strong:palette.onDark)};
  });
  assert.equal(colors.topbar,colors.primary,mode+'/'+accent+' topbar');assert.equal(colors.nav,colors.ink,mode+'/'+accent+' active nav');assert.equal(colors.heading,colors.ink,mode+'/'+accent+' heading');
 }
 await page.evaluate(()=>setAppearance('mode','light'));
 await page.evaluate(()=>setCustomAccent('#ca8a04'));assert.equal(await page.locator('body').evaluate(e=>e.style.getPropertyValue('--preview-primary')),await page.evaluate(()=>readableAccent('#ca8a04')));
 await page.evaluate(()=>setAppearance('dynamicAccent',true));assert.equal(await page.locator('body').evaluate(e=>e.style.getPropertyValue('--preview-primary')),await page.evaluate(()=>readableAccent(fundCardColor(funds[0]).hex)));
 for(const mode of ['light','dark','black'])for(const background of ['white','softWave','emeraldGlow','dotGrid','gradientMesh','paper','midnight','lime','logoGlow','pondoArtwork']) {
  await page.evaluate(({mode,background})=>{setAppearance('mode',mode);setAppearance('background',background)},{mode,background});
  const current=await page.locator('body').evaluate(e=>({background:getComputedStyle(e).background,saved:e.dataset.background}));assert.equal(current.saved,background);assert.ok(current.background.length>0);
  if(background==='dotGrid')assert.match(current.background,/radial-gradient/);
  if(background==='pondoArtwork')assert.match(current.background,/url\(/);
  if(mode==='black'&&background==='white')assert.equal(await page.locator('body').evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(0, 0, 0)');
 }
 await page.evaluate(()=>{setAppearance('mode','light');setAppearance('background','white');setAppearance('dynamicAccent',false)});
 for(const style of ['softShadow','flat','bordered','glass']) {
  await page.evaluate(s=>setAppearance('cardStyle',s),style);
  const actual=await card.evaluate(e=>({shadow:getComputedStyle(e).boxShadow,blur:getComputedStyle(e).backdropFilter,border:getComputedStyle(e).borderTopColor}));
  if(style==='flat'||style==='bordered')assert.equal(actual.shadow,'none');if(style==='glass')assert.match(actual.blur,/blur/);if(style==='softShadow')assert.notEqual(actual.shadow,'none');
 }
 for(const [density,padding] of [['comfortable','20px'],['compact','14px'],['extra-compact','12px']]){await page.evaluate(d=>setAppearance('density',d),density);assert.equal(await card.evaluate(e=>getComputedStyle(e).paddingTop),padding)}
 await page.evaluate(()=>{setAppearance('density','comfortable');setAppearance('heroSkin','vibrant');switchTab('dashboard')});assert.equal(await page.locator('#tab-dashboard .hero').evaluate(e=>getComputedStyle(e).backgroundImage),'none','Experimental hero remains unboxed regardless of saved standard skin');
 await page.evaluate(()=>setAppearance('heroSkin','classic'));assert.equal(await page.locator('#tab-dashboard .hero').evaluate(e=>getComputedStyle(e).backgroundImage),'none');
 for(const scale of [90,115,100]){await page.evaluate(s=>setFontScale(s),scale);assert.equal(await page.locator('body').evaluate(e=>e.style.zoom),scale+'%')}
 await page.evaluate(()=>{setAppearance('matchChart',false)});assert.equal(await page.locator('body').evaluate(e=>e.classList.contains('match-chart')),false);
 await page.evaluate(()=>setAppearance('matchChart',true));assert.equal(await page.locator('body').evaluate(e=>e.classList.contains('match-chart')),true);
 await page.evaluate(()=>{setAppearance('cardStyle','flat');setAppearance('accent','rose');setAppearance('background','dotGrid');openSettings();switchSettingsTab('appearance')});
 await page.locator('#experimentalUiToggle').uncheck();assert.equal(await page.locator('body').evaluate(e=>e.style.getPropertyValue('--preview-primary')),'');assert.equal(await page.locator('html').getAttribute('data-pondo-ui'),null);
 await page.locator('#experimentalUiToggle').check();assert.equal(await page.locator('body').evaluate(e=>e.style.getPropertyValue('--preview-primary')),await page.evaluate(()=>readableAccent('#e11d48')));
 await page.reload();await page.locator('#authOfflineBtn').click();await page.waitForFunction(()=>window.trackerReady);assert.equal(await page.locator('html').getAttribute('data-pondo-ui'),'inventory');assert.equal(await page.locator('body').getAttribute('data-card-style'),'flat');assert.equal(await page.locator('body').getAttribute('data-background'),'dotGrid');
 // Artwork is device-local and does not overwrite the saved Background preference.
 await page.evaluate(()=>{openSettings();switchSettingsTab('appearance');setAppearance('background','pondoArtwork')});
 for(const width of [390,1200])for(const mode of ['light','dark','black'])for(const art of ['existing','contours','none']){
  await page.setViewportSize({width,height:800});await page.evaluate(m=>setAppearance('mode',m),mode);
  await page.locator('#experimentalArtwork').selectOption(art);
  const bg=await page.locator('body').evaluate(e=>({image:getComputedStyle(e).backgroundImage,color:getComputedStyle(e).backgroundColor,attachment:getComputedStyle(e).backgroundAttachment,overflow:document.documentElement.scrollWidth>innerWidth}));
  assert.equal(await page.locator('body').getAttribute('data-background'),'pondoArtwork');assert.equal(bg.overflow,false);
  if(art==='existing'){assert.match(bg.image,/url\(/);assert.ok(!bg.attachment.includes('fixed'))}
  if(art==='contours'){assert.match(bg.image,/radial-gradient/);assert.ok(!bg.image.includes('url('))}
  if(art==='none')assert.equal(bg.image,'none');
  if(mode==='black')assert.equal(bg.color,'rgb(0, 0, 0)');
 }
 await page.locator('#experimentalArtwork').selectOption('contours');
 await page.evaluate(()=>{setCustomAccent('#e11d48');applyAppearance()});const rose=await page.locator('body').evaluate(e=>getComputedStyle(e).backgroundImage);
 await page.evaluate(()=>{setCustomAccent('#0284c7');applyAppearance()});assert.notEqual(await page.locator('body').evaluate(e=>getComputedStyle(e).backgroundImage),rose);
 await page.locator('#experimentalUiToggle').uncheck();assert.equal(await page.locator('#experimentalArtwork').isDisabled(),true);assert.equal(await page.locator('body').getAttribute('data-preview-artwork'),null);
 await page.locator('#experimentalUiToggle').check();assert.equal(await page.locator('body').getAttribute('data-preview-artwork'),'contours');
 await page.reload();await page.locator('#authOfflineBtn').click();await page.waitForFunction(()=>window.trackerReady);assert.equal(await page.locator('body').getAttribute('data-preview-artwork'),'contours');assert.equal(await page.locator('body').getAttribute('data-background'),'pondoArtwork');
 console.log('Artwork passed: 18 size/theme/style combinations, accent response, plain OLED black, no horizontal overflow, preview reversal and reload persistence.');
 console.log('Experimental Appearance controls passed: eight accents/custom/dynamic, 30 theme-background combinations, four card styles, three densities, hero skins, scale, chart toggle, reversal and persistence.');
}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
