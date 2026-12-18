'use strict';
// Guards the app-shell release ritual (docs/app-release-notes.md).
//
// Installed PWAs cache each versioned asset URL once and serve it cache-first
// until the cache name changes. If an asset's content changes at a frozen URL
// without a shell release bump, installed apps silently run mixed versions and
// only a cache clear can fix them. This test pins the content hash of every
// versioned asset recorded at release time and fails when one changes, naming
// the ritual steps. Regenerate the fixture deliberately:
//   SHELL_FIXTURE_UPDATE=1 node --test tests/shell-immutability.test.cjs
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.resolve(__dirname,'..');
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const fixturePath=path.join(__dirname,'fixtures','shell-assets.json');
const sha256=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');

test('every precached app-shell file exists, so worker install cannot abort',()=>{
 const urls=[...sw.matchAll(/'(\.\/[^']+)'/g)].map(m=>m[1]).filter(u=>!u.startsWith('./.'));
 const missing=urls.filter(u=>!fs.existsSync(path.join(root,u.split('?')[0].replace(/^\.\//,''))));
 assert.deepEqual(missing,[],'missing files break cache.addAll and strand every installed app');
 assert.ok(urls.length>100,'app shell stays fully enumerated');
});

test('update marker, release constant, shell queries and cache version stay in sync',()=>{
 const marker=sw.match(/'\.\/\.pondo-update-ready-v(\d+)'/),release=html.match(/const release='(\d+)'/);
 assert.ok(marker&&release,'marker and release constant exist');
 assert.equal(marker[1],release[1],'worker marker suffix must match the About release constant');
 const cache=sw.match(/CACHE_VERSION = 'pondo-v(\d+)'/);
 assert.ok(cache,'CACHE_VERSION exists');
 for(const src of [html,sw])for(const m of src.matchAll(/shell=(\d+)/g))assert.equal(m[1],cache[1],'shell query matches CACHE_VERSION');
 for(const m of html.matchAll(/[?&]v=(\d+)/g))assert.equal(m[1],release[1],'version query matches the release constant');
});

test('versioned asset content is immutable until a shell release regenerates the fixture',()=>{
 const versioned=[...sw.matchAll(/'(\.\/[^']+\?[^']+)'/g)].map(m=>m[1]).sort();
 assert.ok(versioned.length>=30,'versioned assets enumerated');
 const current={};
 for(const url of versioned){const file=path.join(root,url.split('?')[0].replace(/^\.\//,''));assert.ok(fs.existsSync(file),url+' missing');current[url]=sha256(file);}
 if(process.env.SHELL_FIXTURE_UPDATE==='1'){fs.writeFileSync(fixturePath,JSON.stringify(current,null,2)+'\n');return}
 const recorded=JSON.parse(fs.readFileSync(fixturePath,'utf8'));
 const changed=Object.keys(current).filter(u=>recorded[u]!==current[u]);
 const gone=Object.keys(recorded).filter(u=>!(u in current));
 assert.deepEqual(changed,[],'assets changed at frozen URLs — perform the release ritual (bump sw.js CACHE_VERSION, ?shell= and ?v= queries, release constant, marker) then regenerate with SHELL_FIXTURE_UPDATE=1');
 assert.deepEqual(gone,[],'versioned URLs were removed without regenerating the fixture — run SHELL_FIXTURE_UPDATE=1');
});
