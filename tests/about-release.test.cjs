const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8'),worker=fs.readFileSync('sw.js','utf8');
async function activation(keys,{failPut=false}={}){
 const handlers={},puts=[],deleted=[];let claimed=0;
 const caches={keys:async()=>keys,open:async name=>({put:async(key,value)=>{if(failPut)throw Error('blocked');puts.push([name,key,value.body])}}),delete:async key=>deleted.push(key)};
 const self={addEventListener:(name,fn)=>handlers[name]=fn,clients:{claim:async()=>claimed++}};
 vm.runInNewContext(worker,{self,caches,URL,Response:class{constructor(body){this.body=body}},Promise,console:{warn(){}}});let pending;handlers.activate({waitUntil:p=>pending=p});await pending;return {puts,deleted,claimed};
}
test('worker records the release marker only on an update and keeps other apps caches',async()=>{
 let fresh=await activation(['pondo-v321','other-app']);assert.equal(fresh.puts.length,0);assert.deepEqual(fresh.deleted,[]);assert.equal(fresh.claimed,1);
 let update=await activation(['pondo-v185','pondo-v321','other-app']);assert.deepEqual(update.puts,[['pondo-v321','./.pondo-update-ready-v227','updated']]);assert.deepEqual(update.deleted,['pondo-v185']);assert.equal(update.claimed,1);
});
test('marker storage failure never prevents update activation',async()=>{let result=await activation(['pondo-v185','pondo-v321'],{failPut:true});assert.deepEqual(result.deleted,['pondo-v185']);assert.equal(result.claimed,1)});
test('About dialog, release version, update marker and readiness hooks stay in sync',()=>{
 assert.match(html,/id="aboutMenuItem"[^>]*onclick="closeHeaderMore\(\);openPondoAbout\(\)"/);
 assert.match(html,/id="aboutOverlay"[^>]*hidden/);assert.match(html,/role="dialog" aria-modal="true" aria-labelledby="aboutTitle"/);
 assert.match(html,/App version 220/);assert.match(worker,/CACHE_VERSION = 'pondo-v321'/);assert.match(html,/const release='227'/);assert.match(worker,/\.pondo-update-ready-v227/);
 assert.match(html,/<div class="about-release"><h3>What’s new<\/h3><h4>[A-Z][a-z]+ \d{4}<\/h4><ul>/);
 assert.match(html,/<details class="about-release-archive"><summary>Earlier updates<\/summary><h4>[A-Z][a-z]+ \d{4}<\/h4><ul>/);
 assert.match(html,/await navigator\.serviceWorker\.ready/);assert.match(html,/worker\.state==='activated'/);assert.match(html,/worker\.addEventListener\('statechange',changed\)/);assert.match(html,/cache\.match\(marker\)/);assert.match(html,/window\.pondoCheckWhatsNew\?\.\(\)/);
 assert.match(html,/if\(automatic\)acknowledge\(\)/);assert.match(html,/document\.body\.classList\.contains\('modal-open'\)/);
 assert.match(html,/window\.pondoAppUpdates\.checkNow\(\)/);assert.match(html,/window\.pondoAppUpdates\?\.apply\(\)/);
});
test('What\u2019s New marker reads the worker-reported cache version and latches on it',()=>{
 const from=html.indexOf('(function setupAboutPondo()'),to=html.indexOf('window.pondoCheckWhatsNew=checkReleaseMarker');
 assert.ok(from>=0&&to>from,'about release-notes script bounds');
 const about=html.slice(from,to);
 assert.ok(about.includes("type:'PONDO_GET_CACHE_VERSION'"),'page asks the worker for its cache version');
 assert.ok(about.includes("caches.open(cacheVersion||'pondo-v'+release)"),'marker cache comes from the worker report');
 assert.ok(!about.includes("caches.open('pondo-v'+release)"),'no frozen-release cache lookup');
 assert.ok(about.includes("localStorage.getItem(seenKey)===(cacheVersion||'pondo-v'+release)"),'seen() compares against the cache version');
 assert.ok(about.includes("localStorage.setItem(seenKey,cacheVersion||'pondo-v'+release)"),'acknowledge() latches the cache version');
 // Cross-assertion: the worker answers the exact message the page sends, with its live cache name.
 assert.ok(worker.includes("type === 'PONDO_GET_CACHE_VERSION'"),'worker handles the page message');
 assert.ok(worker.includes('postMessage({version:CACHE_VERSION})'),'worker replies with CACHE_VERSION');
});
test('HTML and local module scripts are release-versioned and precached together',()=>{
 const release=html.match(/const release='(\d+)'/)[1],urls=[...html.matchAll(/(?:src|from)\s*=*\s*["'](\.\/[^"']+\.(?:m?js)(?:\?[^"']*)?)["']/g)].map(m=>m[1]).filter(u=>u!=='./demo-preview.js'); // preview-only demo seeder: opt-in via ?demo=1, deliberately outside the offline shell
 assert.ok(urls.length>=14);for(const url of urls){assert.ok(url.endsWith('?v='+release)||url.endsWith('&v='+release),url);assert.ok(worker.includes("'"+url+"'"),url+' missing from offline shell')}
 const nested=fs.readFileSync('refund-receipt-sync.mjs','utf8').match(/from '(\.\/[^']+)'/)[1];assert.ok(nested.endsWith('?v='+release));assert.ok(worker.includes("'"+nested+"'"));
});

test('artwork assets have distinct shell URLs shared by HTML and offline precache',()=>{
 for(const asset of ['experimental-ui.js','experimental-ui.css']){
  const url='./'+asset+'?shell=321&v=227';
  assert.ok(html.includes(url));assert.ok(worker.includes("'"+url+"'"));
  assert.ok(!html.includes(asset+'?v=227"'));
 }
});

test('Death Aid summary and diagnostic scripts use shell-matched cache-busted URLs',()=>{
 for(const asset of ['account-statement.js','account-statement-ui.js','member-account-ui.js']){
  const url='./'+asset+'?shell=321&v=227';assert.ok(html.includes('src="'+url+'"'));assert.ok(worker.includes("'"+url+"'"));assert.ok(!html.includes("'./"+asset+'?v=227'));
 }
});
