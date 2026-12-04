// Three fixed slots bound storage and keep catch-up reads small. Rules enforce
// the same owner-only templates and a one-minute cooldown per slot.
export const REMINDER_TEMPLATES=Object.freeze({
  'death-aid':Object.freeze({title:'Death Aid payment reminder',body:'The workspace owner asks members to review Death Aid payments.',tab:'contributions',visualKind:'death-aid'}),
  contributions:Object.freeze({title:'Contribution reminder',body:'The workspace owner asks members to review contributions.',tab:'contributions',visualKind:'contribution'}),
  general:Object.freeze({title:'Workspace reminder',body:'The workspace owner asks members to check the workspace.',tab:'dashboard'})
});
export const REMINDER_MAX_AGE_MS=7*24*60*60*1000;
export function validReminder(kind,data,now=Date.now()){
  if(!Object.hasOwn(REMINDER_TEMPLATES,kind)||!data||data.kind!==kind||typeof data.actorUid!=='string'||!data.actorUid)return false;
  let sent;try{sent=data.sentAt?.toMillis?.()}catch{return false}
  return Number.isFinite(sent)&&sent<=now+300000&&sent>=now-REMINDER_MAX_AGE_MS;
}
export function createWorkspaceReminderService({db,api,getContext,deliver,storage=globalThis.localStorage,now=Date.now,onStatus=()=>{}}){
  let unsubscribers=[],generation=0,watchKey='',pending=false;
  const context=()=>{const s=getContext();return s&&s.uid&&s.orgId&&s.memberConfirmed&&s.baselineReady&&!s.listenerError&&!s.syncError&&!s.recoveryLocked&&s.online&&s.browserOnline?s:null};
  const key=s=>JSON.stringify([s.uid,s.orgId]);
  const same=(s)=>{const current=context();return !!current&&key(current)===key(s)};
  const slot=(s,k)=>api.doc(db,'organizations',s.orgId,'teamReminders',k);
  const seenKey=(s,k)=>'ft_team_reminder_seen_v1:'+encodeURIComponent(s.uid)+':'+encodeURIComponent(s.orgId)+':'+k;
  function stop(){generation++;for(const unsub of unsubscribers)unsub();unsubscribers=[];watchKey=''}
  function start(){
    const s=context();if(!s){stop();return}const next=key(s);if(watchKey===next)return;
    stop();watchKey=next;const mine=++generation,confirmed=new Set();
    for(const kind of Object.keys(REMINDER_TEMPLATES)){
      const unsub=api.onSnapshot(slot(s,kind),{includeMetadataChanges:true},snap=>{
        if(mine!==generation||!same(s)||snap.metadata.fromCache||snap.metadata.hasPendingWrites)return;
        confirmed.add(kind);if(confirmed.size===Object.keys(REMINDER_TEMPLATES).length)onStatus('');
        if(!snap.exists())return;
        const data=snap.data();if(!validReminder(kind,data,now())||data.actorUid===s.uid)return;
        const marker=String(data.sentAt.toMillis()),stored=seenKey(s,kind);
        try{const last=Number(storage.getItem(stored));if(Number.isFinite(last)&&last>=Number(marker))return}catch{return}
        const t=REMINDER_TEMPLATES[kind];
        if(deliver({type:'team',title:t.title,body:t.body,action:{tab:t.tab},recipientUid:s.uid,orgId:s.orgId,actorUid:data.actorUid,...(t.visualKind?{visualKind:t.visualKind}:{})})){
          try{storage.setItem(stored,marker)}catch{/* Local delivery is best-effort. */}
        }
      },()=>{if(mine===generation&&same(s)){stop();onStatus('Team reminders are unavailable. Check connection and workspace rules.');}});
      unsubscribers.push(unsub);
    }
  }
  async function send(kind){
    const s=context();if(!s||s.role!=='owner')throw Error('Only an online, confirmed workspace owner can send a reminder.');
    if(!Object.hasOwn(REMINDER_TEMPLATES,kind))throw Error('Choose a reminder type.');
    if(pending)throw Error('A reminder is already being sent.');pending=true;
    try{await api.setDoc(slot(s,kind),{kind,actorUid:s.uid,sentAt:api.serverTimestamp()});return same(s)}finally{pending=false}
  }
  return {start,stop,send};
}
