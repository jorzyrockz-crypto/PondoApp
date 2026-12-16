/* Keep phone native-dialog keyboard navigation inside its visible controls.
   Native showModal still owns background inertness, Escape and focus restoration. */
(function(){
 'use strict';
 const phone=matchMedia('(max-width:800px), (max-height:500px) and (pointer:coarse)');
 document.addEventListener('keydown',event=>{
  if(event.key!=='Tab'||event.defaultPrevented||!phone.matches)return;
  const dialog=event.target.closest?.('dialog[open]');if(!dialog)return;
  const nodes=[...dialog.querySelectorAll('button,input,select,textarea,a[href],[tabindex]')].filter(el=>!el.disabled&&el.tabIndex>=0&&el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden');
  if(!nodes.length){event.preventDefault();return;}
  const first=nodes[0],last=nodes[nodes.length-1];
  if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
  else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
 });
})();
