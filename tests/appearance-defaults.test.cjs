const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const source=html.slice(html.indexOf('const defaultAppSettings = {'),html.indexOf('let storedSettings;'));
const ctx=vm.createContext({CURRENCIES:{PHP:{},USD:{}}});vm.runInContext(source,ctx);
const normalize=value=>ctx.normalizeSettings(value);
test('new and partial settings use light mode, lavender and Pondo Artwork while existing choices remain',()=>{
 const fresh=normalize(null),partial=normalize({appearance:{mode:'dark'},version:4}),saved=normalize({appearance:{mode:'dark',accent:'teal',background:'softWave'},version:4});
 assert.equal(fresh.appearance.mode,'light');assert.equal(fresh.appearance.accent,'lavender');assert.equal(fresh.appearance.background,'pondoArtwork');
 assert.equal(partial.appearance.mode,'dark');assert.equal(partial.appearance.accent,'lavender');assert.equal(partial.appearance.background,'pondoArtwork');
 assert.equal(saved.appearance.mode,'dark');assert.equal(saved.appearance.accent,'teal');assert.equal(saved.appearance.background,'softWave');
 assert.doesNotMatch(html,/if\(appSettings\.version<4\)[^\n]*appearance\.(accent|background)/);
});
test('optional artwork uses orientation-specific images and a readable top strip',()=>{
 assert.match(html,/data-bg="pondoArtwork"/);assert.match(html,/@media \(orientation:portrait\)\{:root\{--pondo-artwork-light:url\('assets\/branding\/pondo-clay-light-portrait.jpg'\)/);
 assert.match(html,/--pondo-art-top:12%;--pondo-art-mid:35%/);
 assert.match(html,/body\.dark-mode \{[^}]*--pondo-art-top:22%/);
 assert.match(html,/a\.background==='pondoArtwork'/);
});

test('artwork headings retain solid surfaces rather than relying on an opaque image veil',()=>{
 assert.match(html,/body\[data-background="pondoArtwork"\] #pondoApp :is\(\.member-section-head,\.fund-list-heading,\.section-title,\.tracker-scope-notice\) \{background:var\(--surface\)/);
 assert.match(html,/@media\(prefers-reduced-transparency:reduce\)/);
});

test('hero skin defaults to classic and preserves valid saved choices',()=>{
 assert.equal(normalize(null).appearance.heroSkin,'classic');
 assert.equal(normalize({appearance:{heroSkin:'vibrant'}}).appearance.heroSkin,'vibrant');
 assert.equal(normalize({appearance:{heroSkin:'unexpected'}}).appearance.heroSkin,'classic');
});

 test('true black remains an optional saved mode without changing existing choices',()=>{
  const saved=normalize({appearance:{mode:'black',background:'softWave'},version:4});
  assert.equal(saved.appearance.mode,'black');assert.equal(saved.appearance.background,'softWave');
  assert.match(html,/data-mode="black"/);assert.match(html,/classList\.toggle\('oled-mode',a\.mode==='black'\)/);
 });
