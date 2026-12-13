const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
test('login and workspace artwork use light/dark clay counterparts in both orientations',()=>{
 assert.match(html,/\.auth-gate\{[^}]*var\(--pondo-artwork\)/);
 assert.match(html,/body\.dark-mode\{--pondo-artwork:var\(--pondo-artwork-dark\)/);
 for(const theme of ['light','dark'])for(const orientation of ['portrait','landscape']){
  const name='pondo-clay-'+theme+'-'+orientation+'.jpg';
  assert.ok(fs.existsSync('assets/branding/'+name));assert.ok(sw.includes('./assets/branding/'+name));assert.ok(html.includes(name));
 }
});

test('wide landscape centers the card vertically in the left area without the extra branding',()=>{
 assert.match(html,/@media \(orientation:landscape\) and \(min-width:1024px\) and \(min-height:560px\)/);
 assert.match(html,/\.auth-gate\{justify-content:flex-start;padding-left:clamp\(54\.08px,9\.295vw,169px\)/);
 assert.doesNotMatch(html,/auth-landscape-brand/);
 assert.match(html,/\.auth-layout\{[^}]*margin:auto 0/);
 assert.match(html,/id="authGateLogo"/);
 assert.match(html,/id="authOfflineBtn"/);
 assert.match(html,/overflow-y:auto;padding:24px;background:#0c0b26/);
});
