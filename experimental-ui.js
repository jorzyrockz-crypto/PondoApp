/* Device-local visual preview. Deliberately independent of synced appSettings. */
(function(){
 'use strict';
 const key='pondo_experimental_ui_v1';
 const fypKey='pondo_member_fyp_preview_v1';
 const artworkKey='pondo_experimental_artwork_v1';
 const presetKey='pondo_inspired_blue_artwork_v1';
 let presetApplied=false;
 function prepareAppearance(a){
  if(!enabled||presetApplied)return false;
  try{if(localStorage.getItem(presetKey)==='1'){presetApplied=true;return false;}}catch{}
  // Approved one-time reset for existing preview users and first enable.
  // Disable dynamic accent and artwork overrides so the requested preset is visible.
  presetApplied=true;a.accent='blue';a.dynamicAccent=false;a.background='pondoArtwork';artwork='existing';
  try{localStorage.setItem(artworkKey,'existing');localStorage.setItem(presetKey,'1');}catch{/* Session-only when storage is blocked. */}
  const art=document.getElementById('experimentalArtwork');if(art)art.value=artwork;
  return true;
 }
 const artworkValue=v=>['existing','pondo','contours','none'].includes(v)?v:'existing';
 let enabled=false,fypEnabled=false,artwork='existing',lastTeamMode;
 const managed=['--accent','--accent-strong','--accent-deep','--accent-readable','--accent-dark','--accent-soft','--accent-light-surface','--accent-dark-surface','--accent-on-dark','--tint','--tint2','--preview-primary','--preview-primary-hover'].map(k=>k.startsWith('--preview-')?k:k.replace('--','--preview-'));
 function sync(a,palette){
  const body=document.body;if(!body)return;
  if(!enabled){managed.forEach(k=>body.style.removeProperty(k));document.documentElement.style.removeProperty('--preview-background');delete body.dataset.previewHero;delete body.dataset.previewArtwork;return;}
  const dark=body.classList.contains('dark-mode');
  const values={'--accent':dark?palette.onDark:palette.strong,'--accent-strong':dark?palette.onDark:palette.strong,'--accent-deep':palette.deep,'--accent-dark':palette.deep,'--accent-readable':palette.strong,'--accent-soft':palette.lightBg,'--accent-light-surface':dark?palette.darkBg:palette.lightBg,'--accent-dark-surface':palette.darkBg,'--accent-on-dark':palette.onDark,'--tint':dark?palette.darkBg:palette.lightBg,'--tint2':dark?palette.darkBg:palette.lightBg,'--preview-primary':palette.strong,'--preview-primary-hover':palette.deep};
  Object.entries(values).forEach(([k,v])=>body.style.setProperty(k.startsWith('--preview-')?k:k.replace('--','--preview-'),v));
  // Read the original theme's computed background, including dark/OLED variants.
  // Temporarily unscoping the preview is synchronous and does not change preferences.
  document.documentElement.removeAttribute('data-pondo-ui');
  const background=getComputedStyle(body).background;
  document.documentElement.dataset.pondoUi='inventory';
  document.documentElement.style.setProperty('--preview-background',a.background==='white'?(body.classList.contains('oled-mode')?'#000':dark?'#0b1220':'#f1f5f9'):background);
  body.dataset.previewHero=a.heroSkin||'classic';
  body.dataset.previewArtwork=artwork;
 }
 window.pondoExperimentalUI={sync,prepareAppearance};
 function render(message=''){
  if(enabled)document.documentElement.dataset.pondoUi='inventory';
  else document.documentElement.removeAttribute('data-pondo-ui');
  if(fypEnabled)document.documentElement.dataset.memberFyp='on';
  else document.documentElement.removeAttribute('data-member-fyp');
  const fypToggle=document.getElementById('experimentalFypToggle'),fypStatus=document.getElementById('experimentalFypStatus');
  if(fypToggle)fypToggle.checked=fypEnabled;
  if(fypStatus)fypStatus.textContent=fypEnabled?'For you preview on · this device only.':'For you preview off · original My Account.';
  const input=document.getElementById('experimentalUiToggle'),status=document.getElementById('experimentalUiStatus');
  if(input)input.checked=enabled;
  const art=document.getElementById('experimentalArtwork');if(art){art.value=artwork;art.disabled=!enabled;art.title=enabled?'Choose background artwork for the preview':'Turn on Inventory-inspired UI · Preview above to choose artwork';}
  if(window.trackerReady&&typeof window.applyAppearance==='function')window.applyAppearance();
  if(lastTeamMode!==enabled){lastTeamMode=enabled;window.pondoTeam?.refreshPanel?.();}
  if(status)status.textContent=message||(enabled?'Preview on · Inventory-inspired styling on this device.':'Preview off · Original Pondo styling.');
 }
 try{enabled=localStorage.getItem(key)==='inventory';fypEnabled=localStorage.getItem(fypKey)==='on';artwork=artworkValue(localStorage.getItem(artworkKey))}catch{/* Storage blocked: original UI remains the default. */}
 render();
 function bind(){
  render();
  document.getElementById('experimentalArtwork')?.addEventListener('change',e=>{
   artwork=artworkValue(e.target.value);
   try{localStorage.setItem(artworkKey,artwork);render()}catch{render('Artwork changed for this session only. Your browser could not save the preference.')}
  });
  document.getElementById('experimentalFypToggle')?.addEventListener('change',e=>{
   fypEnabled=e.target.checked;
   try{if(fypEnabled)localStorage.setItem(fypKey,'on');else localStorage.removeItem(fypKey);render()}
   catch{render();const status=document.getElementById('experimentalFypStatus');if(status)status.textContent='Changed for this session only. Your browser could not save the preview preference.';}
  });
  document.getElementById('experimentalUiToggle')?.addEventListener('change',e=>{
   enabled=e.target.checked;
   try{if(enabled)localStorage.setItem(key,'inventory');else localStorage.removeItem(key);render()}
   catch{render('Changed for this session only. Your browser could not save the preview preference.');}
  });
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bind,{once:true});else bind();
 window.addEventListener('storage',e=>{if(e.key===fypKey){fypEnabled=e.newValue==='on';render()}else if(e.key===artworkKey){artwork=artworkValue(e.newValue);render()}else if(e.key===key||e.key===null){enabled=e.key===null?false:e.newValue==='inventory';if(e.key===null){artwork='existing';fypEnabled=false;}render()}});
})();
