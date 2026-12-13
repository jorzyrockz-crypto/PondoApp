'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path'),{chromium}=require('playwright-core');
(async()=>{const root=path.resolve(__dirname,'..'),server=http.createServer((req,res)=>{const f=path.resolve(root,decodeURIComponent(new URL(req.url,'http://local').pathname).replace(/^\/+/, '')||'index.html');if(!f.startsWith(root+path.sep))return res.writeHead(403).end();fs.readFile(f,(err,data)=>{if(err)return res.writeHead(404).end();res.setHeader('Content-Type',({'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.json':'application/json','.css':'text/css'})[path.extname(f)]||'application/octet-stream');res.end(data)})});await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage']});
try{const page=await browser.newPage({viewport:{width:1280,height:900},reducedMotion:'reduce'}),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('https://www.gstatic.com/firebasejs/**',r=>r.abort());await page.addInitScript(()=>localStorage.setItem('pondo_experimental_ui_v1','inventory'));await page.goto(`http://127.0.0.1:${server.address().port}/`);await page.locator('#authOfflineBtn').click();await page.waitForFunction(()=>window.trackerReady);await page.evaluate(()=>{if(typeof closePondoAbout==='function')closePondoAbout();document.getElementById('teamModal').hidden=false;document.getElementById('teamLoading').hidden=true;document.getElementById('teamSignedInPanel').hidden=false;document.getElementById('teamActiveOrgPanel').hidden=false;for(const id of ['teamAppearanceOwner','teamDiscoveryOwner','teamInviteCard'])document.getElementById(id).hidden=false;document.getElementById('teamDisplayName').value='114656 Oquendo ES';document.getElementById('teamJoinRequests').textContent='No pending requests.';document.getElementById('teamMembersList').innerHTML='<div class="team-member-row"><div><div class="tm-name">Example member</div><div class="tm-meta">member@example.com</div></div><select aria-label="Team role"><option>Viewer / Reviewer</option></select></div>';window.pondoCurrentUser={uid:'owner'};window.pondoTeamState={uid:'owner',orgId:'school',orgName:'114656 Oquendo ES',role:'owner',memberConfirmed:true,teamColor:'emerald',teamIcon:'diamond'};window.refreshTeamAppearancePreview(true);window.actionCalls=[];window.pondoTeam={saveAppearance:()=>actionCalls.push('appearance'),saveDisplayName:()=>actionCalls.push('name'),setDiscovery:v=>actionCalls.push('discovery:'+v),loadJoinRequests:()=>actionCalls.push('requests'),generateInvite:()=>actionCalls.push('invite'),leaveOrganization:()=>actionCalls.push('leave')};});
// Exercise the real panel visibility logic with a synthetic signed-in team; no network writes.
const html=fs.readFileSync(path.join(root,'index.html'),'utf8'),renderSrc=html.slice(html.indexOf('function renderTeamPanel()'),html.indexOf('\nfunction downloadTeamDraft()',html.indexOf('function renderTeamPanel()')));
await page.evaluate(src=>{const s=window.pondoTeamState;Object.assign(s,{memberships:[{orgId:'school',name:'School',role:'owner'}],members:[],membershipsLoading:false,membershipsLoadError:false,orgName:'School'});window.testRenderPanel=new Function('pondoTeamState','updateHeaderTeamBadge','ROLE_LABELS','setSyncBadge','switchActiveWorkspace','selectMemberRole','removeMember',src+';return renderTeamPanel')(s,()=>{},window.ROLE_LABELS||{},()=>{},()=>{},()=>{},()=>{});window.testRenderPanel()},renderSrc);

await page.addStyleTag({content:'*,*::before,*::after{transition:none!important;animation:none!important}'});
await page.evaluate(()=>{
 window.calls=[];window.openIdentityLinkPanel=uid=>calls.push(['link',uid]);
 pondoTeamState.memberships.push({orgId:'second',name:'Second workspace with a long descriptive name',role:'member'});
 pondoTeamState.members=[{uid:'owner',displayName:'Synthetic Owner',email:'owner@example.test',role:'owner'},{uid:'member',displayName:'Synthetic member with an extended family name',email:'extended.member@example.test',role:'member'},{uid:'ao',displayName:'Synthetic Administrative Officer',email:'ao@example.test',role:'disbursing'}];
 testRenderPanel();
});
assert.equal(await page.locator('#teamWorkspaceSelect').isVisible(),true);
assert.equal(await page.locator('#teamWorkspaceList>.team-member-row').first().isVisible(),false);
assert.equal(await page.locator('#teamWorkspaceSelect option').count(),3);
assert.equal(await page.locator('#teamWorkspaceSelect').inputValue(),'school');
assert.equal(await page.locator('.team-workspace-picker button').isDisabled(),true);
await page.locator('#teamWorkspaceSelect').selectOption('personal');assert.equal(await page.locator('.team-workspace-picker button').isEnabled(),true);
assert.equal(await page.evaluate(()=>pondoTeamState.orgId),'school','selection alone does not switch workspaces');
await page.locator('#teamWorkspaceSelect').selectOption('school');
await page.locator('#teamColor').selectOption('rose');await page.locator('#teamIcon').selectOption('sun');
assert.equal(await page.locator('#teamColorChoices').isVisible(),false);assert.equal(await page.locator('#teamIconChoices').isVisible(),false);
assert.deepEqual(await page.evaluate(()=>{const p=getTeamAppearancePreview();return [p.color,p.icon,pondoTeamState.teamColor,pondoTeamState.teamIcon]}),['rose','sun','emerald','diamond']);
const cards=page.locator('#teamMembersList .team-member-card');assert.equal(await cards.count(),3);
assert.equal(await cards.first().locator('select').count(),0,'no own role editor');assert.equal(await cards.first().getByRole('button',{name:'Remove',exact:true}).count(),0,'no own remove');
assert.equal(await cards.nth(1).locator('select').isVisible(),false);
await cards.nth(1).locator('summary').click();assert.equal(await cards.nth(1).locator('select').isVisible(),true);
await cards.nth(1).locator('.identity-link-open').click();assert.deepEqual(await page.evaluate(()=>calls),[['link','member']]);
await cards.nth(2).locator('summary').click();await page.waitForFunction(()=>!document.querySelectorAll('#teamMembersList .team-member-more')[1].open);assert.equal(await cards.nth(1).locator('select').isVisible(),false);
await cards.nth(2).locator('summary').focus();await page.keyboard.press('Escape');assert.equal(await cards.nth(2).locator('details').getAttribute('open'),null);assert.equal(await cards.nth(2).locator('summary').evaluate(e=>document.activeElement===e),true);
for(const mode of ['light','dark','black'])for(const width of [320,390,768,1280]){
 await page.setViewportSize({width,height:800});await page.evaluate(m=>setAppearance('mode',m),mode);
 for(const selector of ['.team-workspace-picker','.team-appearance-fields','#teamMembersList','.team-member-card'])for(const b of await page.locator(selector).evaluateAll(es=>es.map(e=>({scroll:e.scrollWidth,client:e.clientWidth}))))assert.ok(b.scroll<=b.client+1,JSON.stringify({width,mode,selector,b}));
 const cols=await page.locator('.team-appearance-fields').evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length);assert.equal(cols,2);
}
await page.evaluate(()=>{pondoTeamState.role='disbursing';testRenderPanel()});assert.equal(await cards.locator('select').count(),0);assert.equal(await cards.getByRole('button',{name:'Remove',exact:true}).count(),0);assert.equal(await cards.locator('summary').count(),3);
await page.evaluate(()=>{pondoTeamState.role='member';testRenderPanel()});assert.equal(await cards.locator('summary').count(),0);assert.equal(await cards.locator('select').count(),0);
await page.evaluate(()=>{pondoTeamState.role='owner';window.pondoTeam.refreshPanel=testRenderPanel;closeTeamModal();openSettings();switchSettingsTab('appearance')});
await page.locator('#experimentalUiToggle').uncheck();await page.evaluate(()=>{closeSettings();document.getElementById('teamModal').hidden=false});assert.equal(await page.locator('#teamWorkspaceSelect').isVisible(),false);assert.equal(await page.locator('#teamMembersList .team-member-more').count(),0);assert.equal(await page.locator('#teamColorChoices input').count(),6);
assert.deepEqual(errors,[]);console.log('Compact preview Team: workspace dropdown, two-column native choices, member disclosures/role guards, Escape, 12 theme/width layouts and preview-off restoration passed.');
}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
