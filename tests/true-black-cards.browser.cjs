/* Synthetic Chromium checks; no real user data or Firebase project. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require('playwright-core');
async function main(){
 const html=fs.readFileSync('index.html','utf8').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'');
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage'],headless:true});
 try{
  const page=await browser.newPage({viewport:{width:420,height:900}});await page.route('**/*',r=>r.abort());await page.setContent(html);
  const sample=await page.evaluate(()=>{
   document.documentElement.setAttribute('data-pondo-ui','inventory');
   const rail=document.getElementById('dashboardContributionCards');
   rail.innerHTML='<article class="dashboard-contribution-card" id="plainCard" style="--card-color:#059669"><div class="dashboard-contribution-card-top"><div class="contribution-identity"><span class="fund-icon">i</span><div><h3>Tanod</h3><p class="dashboard-contribution-due">Monthly</p></div></div></div><div class="dashboard-contribution-values"><div><span>Expected</span><strong>1</strong></div></div><div class="dashboard-contribution-track"><span style="width:50%"></span></div><button class="dashboard-contribution-open">View details</button><button class="btn btn-light contrib-share-update">Share update</button></article>';
   const pick=()=>{const c=document.getElementById('plainCard');const g=s=>getComputedStyle(c.querySelector(s)).backgroundColor;return {card:getComputedStyle(c).backgroundColor,open:g('.dashboard-contribution-open'),track:g('.dashboard-contribution-track'),share:g('.contrib-share-update')}};
   const out={};
   document.body.classList.remove('dark-mode','oled-mode');
   document.body.classList.add('dark-mode');out.dark=pick();
   document.body.classList.add('oled-mode');out.oled=pick();
   return out;
  });
  // Dark keeps the designed navy controls on the navy surface.
  assert.equal(sample.dark.card,'rgb(23, 41, 66)','dark cards keep the navy surface');
  assert.equal(sample.dark.open,'rgba(15, 26, 48, 0.38)','dark keeps the navy padded button');
  assert.equal(sample.dark.track,'rgb(44, 70, 106)','dark keeps the navy track');
  // True black stays neutral: no navy boxes on the black-based card.
  assert.equal(sample.oled.card,'rgb(12, 12, 12)','true black cards are black-based');
  assert.equal(sample.oled.open,'rgb(27, 27, 27)','true black button is neutral, not navy');
  assert.equal(sample.oled.track,'rgb(21, 21, 21)','true black track is neutral, not navy');
  assert.ok(!sample.oled.open.includes('15, 26, 48')&&!sample.oled.track.includes('44, 70, 106'));
  console.log('True black contribution card surfaces passed.');
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exit(1)});
