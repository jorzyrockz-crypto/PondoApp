'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path'),{chromium}=require('playwright-core');
async function main(){
 const root=path.resolve(__dirname,'..'),server=http.createServer((req,res)=>{const file=path.resolve(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/+/,'')||'index.html');if(!file.startsWith(root+path.sep))return res.writeHead(403).end();fs.readFile(file,(error,data)=>{if(error)return res.writeHead(404).end();res.writeHead(200,{'content-type':{'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.json':'application/json'}[path.extname(file)]||'application/octet-stream'}).end(data)})});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:900}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://www.gstatic.com/firebasejs/**',r=>r.abort());
  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  await page.locator('#authOfflineBtn').click();await page.waitForFunction(()=>window.trackerReady);
  await page.evaluate(()=>{if(typeof closePondoAbout==='function')closePondoAbout();switchTab('dashboard')});
  assert.match(await page.locator('#tab-dashboard').innerText(),/What are you recording\?/);
  assert.ok(await page.locator('#homeQuickSearch').count());
  const tiles=await page.evaluate(()=>[...document.querySelectorAll('#tab-dashboard .dashboard-hero-actions .quick-tile')].map(b=>({name:b.querySelector('strong').textContent,desc:b.querySelector('small').textContent,iconBg:b.querySelector('.quick-tile-icon').getAttribute('style')||'',stroke:b.querySelector('.quick-tile-icon svg')?.getAttribute('stroke')||'',icon:!!b.querySelector('.quick-tile-icon svg'),onclick:b.getAttribute('onclick')})));
  assert.equal(tiles.length,5);
  assert.deepEqual(tiles.map(t=>t.name),['Refund','Transaction','Donation','Death Aid','Other Funds']);
  assert.deepEqual(tiles.map(t=>t.desc),['Request money back','Record money in or out','Record a cash donation','Record Death Aid contributions','Record an Other Funds payment']);
  assert.deepEqual(tiles.map(t=>t.icon),[true,true,true,true,true]);
  assert.deepEqual(tiles.map(t=>t.iconBg),['background:#fde8c8','background:#e6e2ff','background:#d9f2e4','background:#d7f1ef','background:#e6e8f5']);
  assert.deepEqual(tiles.map(t=>t.stroke),['#c2410c','#5b4ae8','#15803d','#0f766e','#4b5279']);
  const visibleNames=()=>page.evaluate(()=>[...document.querySelectorAll('#tab-dashboard .dashboard-hero-actions .quick-tile')].filter(b=>b.offsetParent!==null).map(b=>b.querySelector('strong').textContent));
  await page.locator('#homeQuickSearch').fill('refund');assert.deepEqual(await visibleNames(),['Refund']);
  await page.locator('#homeQuickSearch').fill('cash donation');assert.deepEqual(await visibleNames(),['Donation']);
  await page.locator('#homeQuickSearch').fill('');assert.equal((await visibleNames()).length,5);
  const managerLabels=await page.evaluate(()=>[...document.querySelectorAll('.nav-group-label.nav-group-manager')].map(e=>e.textContent.trim()));
  const memberLabels=await page.evaluate(()=>[...document.querySelectorAll('.nav-group-label.nav-group-member')].map(e=>e.textContent.trim()));
  assert.deepEqual(managerLabels,['Workspace','Records','Admin']);
  assert.deepEqual(memberLabels,['Account','Requests','Workspace']);
  assert.deepEqual(await page.evaluate(()=>[...document.querySelectorAll('#sideNav .nav-label,.bottomnav .nav-label')].map(e=>e.textContent.trim()).filter(x=>['My Account','My Statement','Contributions','Death Aid','Refund Requests','Payment Claims','School Fund Overview','Workspace Info'].includes(x)).filter((x,i,a)=>a.indexOf(x)===i).sort()),['Contributions','Death Aid','My Account','My Statement','Payment Claims','Refund Requests','School Fund Overview','Workspace Info']);
  const groupVisibility=()=>page.evaluate(()=>({manager:getComputedStyle(document.querySelector('.nav-group-label.nav-group-manager')).display,member:getComputedStyle(document.querySelector('.nav-group-label.nav-group-member')).display}));
  const base=await groupVisibility();assert.notEqual(base.manager,'none');assert.equal(base.member,'none');
  await page.evaluate(()=>document.body.classList.add('role-member'));
  const asMember=await groupVisibility();assert.equal(asMember.manager,'none');assert.notEqual(asMember.member,'none');
  await page.evaluate(()=>document.body.classList.remove('role-member'));
  const chips=await page.evaluate(()=>{const out={};for(const kind of ['activity','claim','death','print','default']){const el=document.createElement('span');el.className='member-row-icon member-icon-'+kind;document.body.appendChild(el);out[kind]={bg:getComputedStyle(el).backgroundColor,color:getComputedStyle(el).color};el.remove()}return out});
  assert.deepEqual(chips.activity,{bg:'rgb(230, 226, 255)',color:'rgb(91, 74, 232)'});
  assert.deepEqual(chips.claim,{bg:'rgb(215, 241, 239)',color:'rgb(15, 118, 110)'});
  assert.deepEqual(chips.death,{bg:'rgb(253, 232, 200)',color:'rgb(194, 65, 12)'});
  assert.deepEqual(chips.print,{bg:'rgb(230, 232, 245)',color:'rgb(75, 82, 121)'});
  assert.deepEqual(chips.default,{bg:'rgb(230, 232, 245)',color:'rgb(75, 82, 121)'});
  assert.deepEqual(errors,[]);
  console.log('CustodianPro alignment contracts verified.');
 }finally{await browser.close();server.close()}
}
main().catch(error=>{console.error(error);process.exit(1)});
