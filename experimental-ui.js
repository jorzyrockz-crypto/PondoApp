/* Device-local visual preview. Deliberately independent of synced appSettings. */
(function(){
 'use strict';
 const key='pondo_experimental_ui_v1';
 let enabled=false;
 function render(message=''){
  if(enabled)document.documentElement.dataset.pondoUi='inventory';
  else document.documentElement.removeAttribute('data-pondo-ui');
  const input=document.getElementById('experimentalUiToggle'),status=document.getElementById('experimentalUiStatus');
  if(input)input.checked=enabled;
  if(status)status.textContent=message||(enabled?'Preview on · Inventory-inspired styling on this device.':'Preview off · Original Pondo styling.');
 }
 try{enabled=localStorage.getItem(key)==='inventory'}catch{/* Storage blocked: original UI remains the default. */}
 render();
 function bind(){
  render();
  document.getElementById('experimentalUiToggle')?.addEventListener('change',e=>{
   enabled=e.target.checked;
   try{if(enabled)localStorage.setItem(key,'inventory');else localStorage.removeItem(key);render()}
   catch{render('Changed for this session only. Your browser could not save the preview preference.');}
  });
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bind,{once:true});else bind();
 window.addEventListener('storage',e=>{if(e.key===key||e.key===null){enabled=e.key===null?false:e.newValue==='inventory';render()}});
})();
