let opsEpoch=0,opsData=null,opsLimit=30,opsBusy=false;
  function clearOperations(){
    opsEpoch++;opsData=null;opsBusy=false;
    if(el('opsDialog').open) el('opsDialog').close();
    el('opsBody').hidden=el('inboxBody').hidden=true;
    el('opsReload').disabled=el('inboxButton').disabled=false;
    el('opsCompose').open=false;
    el('inboxButton').textContent='Inbox';
    for(const id of ['opsStatus','inboxStatus','opsFeed','opsCopies','opsFilter','opsPlan','inboxList','opsSchedule']) el(id).textContent='';
    el('opsTitle').value=el('opsText').value=el('opsFind').value='';
    el('opsAudience').value='STAFF';
  }
  function opsDate(at){
    const d=new Date(at);
    return isNaN(d)?'':d.toLocaleString('en-GB',{timeZone:'Africa/Lagos'})+' WAT';
  }
  function showLogs(){
    if(!opsData) return;
    const feed=el('opsFeed'),key=el('opsFind').value.trim().toLowerCase(),kind=el('opsFilter').value;
    const rows=opsData.logs.filter(r=>(!kind||r.kind===kind)&&Object.values(r).join(' ').toLowerCase().includes(key));
    feed.textContent=rows.length?'':'No matching events.';
    for(const r of rows.slice(0,opsLimit)){
      const item=regNode(feed,'article','');
      regNode(item,'strong',r.action.replaceAll('_',' ')+' · '+r.actor);
      regNode(item,'small',[opsDate(r.at),r.kind,r.record,r.reference].filter(Boolean).join(' · '));
    }
    el('opsMore').hidden=rows.length<=opsLimit;
  }
  function showInbox(s){
    const list=el('inboxList');
    el('inboxBody').hidden=false;
    el('opsCompose').hidden=!s.admin;
    list.textContent=s.items.length?'':'No notifications yet.';
    const unread=s.items.filter(i=>i.unread).length;
    el('inboxButton').textContent=unread?'Inbox ('+unread+')':'Inbox';
    for(const i of s.items){
      const item=regNode(list,'article','');
      regNode(item,'strong',(i.unread?'New · ':'')+i.title);
      regNode(item,'small',opsDate(i.at));
      regNode(item,'p',i.text);
      if(i.unread) regButton(item,'Mark read',()=>opsRequest({action:'read',key:i.key}));
    }
  }
  async function opsRequest(request){
    if(!token||opsBusy) return;
    const inbox=['inbox','read','announce'].includes(request.action),epoch=opsEpoch;
    const status=el(inbox?'inboxStatus':'opsStatus');
    opsBusy=el('inboxButton').disabled=el('opsReload').disabled=el('opsBody').disabled=el('inboxBody').disabled=true;
    status.textContent=['inbox','logs'].includes(request.action)?'Loading…':'Working… Please wait for confirmation.';
    try{
      const r=await portalCall('ownerOperations',token,request);
      if(epoch!==opsEpoch) return;
      if(!r.ok){
        if(r.error==='ACCESS_DENIED') return reset('Access unavailable. Sign in again.');
        status.textContent=r.error==='INVALID'?'Check the audience, title and message.':r.error==='CONFLICT'?'Records changed. Reload and review again.':'Could not confirm completion. Reload and check the activity log.';
        return;
      }
      const s=r.state;status.textContent=s.result||'';
      if(inbox){
        if(request.action==='announce'){el('opsText').value=el('opsTitle').value='';el('opsCompose').open=false}
        showInbox(s);return;
      }
      opsData=s;opsLimit=30;
      el('opsBody').hidden=false;
      el('opsSchedule').textContent=s.scheduled?'Daily backups enabled · 2–3 am WAT':'Daily backups are off.';
      el('opsToggle').textContent=s.scheduled?'Pause daily backup':'Enable daily backup';
      el('opsPlan').textContent=s.plan.message;el('opsRoll').disabled=!s.plan.ready;
      periodChoices('opsCopies',s.backups.map(b=>({id:b.id,name:opsDate(b.name)})),'');
      el('opsRecover').disabled=!s.backups.length;
      periodChoices('opsFilter',[{id:'',name:'All events'},...Array.from(new Set(s.logs.map(r=>r.kind))).map(k=>({id:k,name:k.replaceAll('_',' ')}))],'');
      showLogs();
    }catch{if(epoch===opsEpoch) status.textContent='Connection interrupted. Refresh to verify the latest status.'}
    finally{if(epoch===opsEpoch) opsBusy=el('inboxButton').disabled=el('opsReload').disabled=el('opsBody').disabled=el('inboxBody').disabled=false}
  }
  function openInbox(){
    if(!el('opsDialog').open) el('opsDialog').showModal();
    return opsRequest({action:'inbox'});
  }
  el('inboxButton').onclick=openInbox;
  el('opsClose').onclick=()=>el('opsDialog').close();
  el('opsPost').onclick=()=>{
    const audience=el('opsAudience');
    if(window.confirm('Post this announcement to '+audience.selectedOptions[0].textContent+'?'))
      return opsRequest({action:'announce',audience:audience.value,title:el('opsTitle').value,message:el('opsText').value});
  };
  el('opsFind').oninput=el('opsFilter').onchange=()=>{opsLimit=30;showLogs()};
  el('opsMore').onclick=()=>{opsLimit+=30;showLogs()};
  el('opsReload').onclick=()=>opsRequest({action:'logs'});
  el('opsBackup').onclick=()=>opsRequest({action:'backup'});
  el('opsRecover').onclick=()=>{if(window.confirm('Create a separate recovery copy in Drive?')) return opsRequest({action:'recover',backup:el('opsCopies').value})};
  el('opsToggle').onclick=()=>{if(window.confirm(el('opsToggle').textContent+'?')) return opsRequest({action:'schedule',enabled:!opsData.scheduled})};
  el('opsRoll').onclick=()=>{if(window.confirm(opsData.plan.message+' · Activate First Term?')) return opsRequest({action:'rollover',version:opsData.plan.version})};
