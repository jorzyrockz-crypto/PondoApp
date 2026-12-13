'use strict';
// Runs in the browser. Audit selected common text, not a full accessibility certification.
module.exports = function previewContrast() {
 const rgb = value => {const parts=(value.match(/[\d.]+/g)||[]).map(Number);return value.startsWith('color(srgb ')?parts.map((v,i)=>i<3?v*255:v):parts;};
 const blend = (front, back) => front.slice(0,3).map((c,i)=>c*(front[3]??1)+back[i]*(1-(front[3]??1)));
 function background(el) {
  if(!el) return [255,255,255];
  const c=rgb(getComputedStyle(el).backgroundColor);
  return blend(c, c[3]===1 ? [255,255,255] : background(el.parentElement));
 }
 const luminance = c => c.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
 const selector = '.tab-section .dashboard-page-head :is(h1,h2,p),.tab-section .fund-page-head :is(h2,p),.tab-section .reports-page-head :is(h2,p),.tab-section .project-page-summary :is(span,strong,small),.tab-section .fund-page-summary :is(span,strong,small),.topbar .org-name,.topbar .app-tagline';
 return [...document.querySelectorAll(selector)].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden').map(e=>{
  const style=getComputedStyle(e),bg=background(e),fg=blend(rgb(style.color),bg),a=luminance(fg),b=luminance(bg);
  const ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05),large=parseFloat(style.fontSize)>=24||(parseFloat(style.fontSize)>=18.66&&parseFloat(style.fontWeight)>=700);
  return {text:e.textContent.trim().slice(0,90),ratio:Math.round(ratio*100)/100,minimum:large?3:4.5};
 });
};
