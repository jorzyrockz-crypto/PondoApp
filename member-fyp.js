/* Read-only feed projection. Inputs must already be restricted to the member. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.PondoMemberFyp=factory();})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const arr=x=>Array.isArray(x)?x:[];
 const str=x=>typeof x==='string'?x:'';
 const date=x=>/^\d{4}-\d{2}-\d{2}$/.test(str(x))?x:'';
 function build(report,claims,refunds,uid){
  const out=[],add=(kind,title,when,amount,status,destination,key)=>out.push({kind,title:str(title),date:date(when),amount:Number.isSafeInteger(amount)?amount:null,status:str(status),destination,key:str(key)});
  for(const c of arr(report?.contributions))for(const p of arr(c.payments))add('payment','Contribution · '+str(c.title),p.date,p.amount,p.method,'activity','contribution:'+str(c.id)+':'+str(p.id));
  for(const p of arr(report?.death))if(Number.isSafeInteger(p.amount)&&p.amount>0)add('payment',p.title,p.date,p.amount,p.status,'activity','death:'+str(p.activityId)+':'+str(p.id));
  for(const p of arr(report?.other))add('payment','Other Funds · '+str(p.title),p.date,p.amount,p.status,'activity','other:'+str(p.id));
  for(const p of arr(report?.donations))add('payment','Donation · '+str(p.title),p.date,p.amount,p.direction,'activity','donation:'+str(p.id));
  // Confirmed claims are represented by their official recorded payment, not a
  // second financial event. Claim history remains accessible in its own section.
  for(const c of arr(claims))if(c?.uid===uid&&['pending','rejected'].includes(c.status))add('request','Payment claim',c.paymentDate,c.amountCents,c.status==='pending'?'Pending review · not a recorded payment':'Rejected · not a recorded payment','claims','claim:'+str(c.id));
  for(const r of arr(refunds))if(r?.uid===uid)add('request',r.description||'Refund request',r.expenseDate,r.amountCents,r.status==='approved'?'Approved · not necessarily paid':r.status==='pending'?'Pending review':r.status==='rejected'?'Rejected':'Status unavailable','refund','refund:'+str(r.id));
  return out.sort((a,b)=>b.date.localeCompare(a.date)||a.key.localeCompare(b.key));
 }
 return {build};
});
