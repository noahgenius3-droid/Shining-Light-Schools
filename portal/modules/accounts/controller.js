let directory=[],directoryEpoch=0,directoryPage=0;
  let staffVersion='',staffBusy=false,secretTimer,roleGrants=[];
  function roleEditor(card,account){
    if(account.roles.some(r=>['PARENT','STUDENT'].includes(r))) return;
    const box=document.createElement('details'),summary=document.createElement('summary');
    summary.textContent='Roles and permissions';
    box.appendChild(summary);
    const inputs=[];
    for(const role of ['CLASS_TEACHER','SUBJECT_TEACHER','HEAD_TEACHER','PRINCIPAL']){
      const label=document.createElement('label'),input=document.createElement('input');
      input.type='checkbox';input.value=role;input.checked=account.roles.includes(role);
      inputs.push(input);
      label.appendChild(input);
      regNode(label,'b',accountLabel(role));
      regNode(label,'small',roleGrants.filter(g=>g[0]===role&&g[4]).map(g=>accountLabel(g[1])+' ('+accountLabel(g[2])+')').join(' · ')||'No active permissions');
      box.appendChild(label);
    }
    regButton(box,'Save roles',()=>{
      const roles=inputs.filter(i=>i.checked).map(i=>i.value);
      if(!roles.length){el('staffMessage').textContent='Keep at least one role.';return}
      if(window.confirm('Set roles for '+account.name+' to '+roles.map(accountLabel).join(', ')+'? Existing assignments remain on record.'))
        return loadDirectory({action:'roles',id:account.id,roles,version:staffVersion});
    });
    card.appendChild(box);
  }
  function hideStaffCode(){
    clearTimeout(secretTimer);
    el('staffCode').textContent=el('staffRecipient').textContent='';
    el('staffSecret').hidden=true;
  }
  el('dismissCode').onclick=hideStaffCode;
  const accountLabel=value=>value.toLowerCase().replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
  function clearDirectory(){
    hideStaffCode();
    el('roleSettings').open=false;
    el('permissionList').textContent='';
    staffVersion='';
    staffBusy=false;
    el('staffForm').disabled=true;
    el('newStaff').open=false;
    el('staffName').value=el('staffEmail').value=el('staffRole').value='';
    el('staffMessage').textContent='';
    directoryEpoch++;
    directory=[];
    directoryPage=0;
    el('accountSearch').value='';
    for(const key of ['accountRole','accountStatus','accountCount','accountList']) el(key).textContent='';
    el('accountFilters').disabled=true;
    el('reloadAccounts').disabled=false;
    el('accountPages').hidden=true;
  }
  function showDirectory(){
    const query=el('accountSearch').value.trim().toLowerCase();
    const role=el('accountRole').value,status=el('accountStatus').value;
    const matches=directory.filter(a=>(!role||a.roles.includes(role))&&(!status||a.status===status)&&
      (a.name.toLowerCase().includes(query)||a.id.toLowerCase().includes(query)));
    const list=el('accountList'),start=directoryPage*20;
    list.textContent='';
    for(const account of matches.slice(start,start+20)){
      const card=document.createElement('article');
      for(const [tag,value] of [['strong',account.name||'Unnamed account'],['span',accountLabel(account.status)],
        ['small',account.id],['p',account.roles.map(accountLabel).join(' · ')||'No active role']]){
        const node=document.createElement(tag);
        node.textContent=value;
        card.appendChild(node);
      }
      if(account.codeState){
        const actions=document.createElement('div');
        for(const action of account.codeState==='Issued'?['replace','revoke']:['replace']){
          const button=document.createElement('button');
          button.type='button';
          button.textContent=action==='revoke'?'Revoke code':account.codeState==='Issued'?'Replace code':'Issue code';
          button.onclick=()=>{
            if(window.confirm(button.textContent+' for '+account.name+' ('+account.id+')? Any current code and sessions will stop working.'))
              return loadDirectory({action,id:account.id,version:staffVersion});
          };
          actions.appendChild(button);
        }
        card.appendChild(actions);
        roleEditor(card,account);
      }
      list.appendChild(card);
    }
    el('accountCount').textContent=!directory.length?'No accounts registered.':!matches.length?'No matching accounts.':
      'Showing '+(start+1)+'–'+Math.min(start+20,matches.length)+' of '+matches.length;
    el('accountPages').hidden=matches.length<=20;
    el('previousAccounts').disabled=!start;
    el('nextAccounts').disabled=start+20>=matches.length;
  }
  async function loadDirectory(change=null){
    if(!token||pending||staffBusy) return;
    if(!change) clearDirectory();
    else hideStaffCode();
    const epoch=++directoryEpoch;
    staffBusy=true;
    el('staffForm').disabled=true;
    el('staffMessage').textContent=change?'Updating account…':'';
    el('reloadAccounts').disabled=true;
    if(!change) el('accountCount').textContent='Loading accounts…';
    try{
      const reply=await portalCall('ownerAccounts',token,change);
      if(epoch!==directoryEpoch) return;
      if(reply?.error==='ACCESS_DENIED') return reset('Account access unavailable. Sign in again.');
      if(!reply?.ok){
        const messages={CONFLICT:'Accounts changed. Reload before continuing.',DUPLICATE:'Check the existing account with this name or email.',INVALID:'Check the name, email and initial role.'};
        if(!messages[reply?.error]) throw Error();
        el('staffMessage').textContent=messages[reply.error];
        return;
      }
      staffVersion=reply.version;
      if(change){
        el('staffMessage').textContent=(change.action==='permission'?'Role permission updated.':change.action==='roles'?'Roles updated for '+reply.name+'.':reply.issued?'Code issued.':'Code revoked for '+reply.name+'.')+
          (reply.auditWarning?' Activity log unavailable.':'');
        if(reply.issued){
          el('staffRecipient').textContent=reply.name+' · '+reply.id;
          el('staffCode').textContent=reply.issued;
          el('staffSecret').hidden=false;
          secretTimer=setTimeout(hideStaffCode,120000);
        }
        el('staffMessage').scrollIntoView?.({block:'center'});
        if(change.action==='create'){
          el('staffName').value=el('staffEmail').value=el('staffRole').value='';
          el('newStaff').open=false;
        }
        directoryPage=0;
        el('accountSearch').value=reply.id||'';
      }
      directory=reply.accounts;
      roleGrants=reply.permissions||[];
      el('permissionList').textContent='';
      for(const [role,action,scope,id,enabled] of roleGrants){
        const line=regNode(el('permissionList'),'article','');
        const title=accountLabel(role)+' · '+accountLabel(action);
        regNode(line,'strong',title);
        regNode(line,'p',(enabled?'Enabled':'Disabled')+' · '+accountLabel(scope));
        regButton(line,enabled?'Disable':'Enable',()=>{
          if(window.confirm((enabled?'Disable ':'Enable ')+title+' for all staff with this role?'))
            return loadDirectory({action:'permission',id,enabled:!enabled,version:staffVersion});
        });
      }
      const choices=(id,label,values)=>periodChoices(id,[{id:'',name:label},
        ...Array.from(new Set(values)).sort().map(value=>({id:value,name:accountLabel(value)}))],'');
      choices('accountRole','All roles',directory.flatMap(a=>a.roles));
      choices('accountStatus','All statuses',directory.map(a=>a.status));
      el('accountFilters').disabled=false;
      showDirectory();
    }catch{
      if(epoch===directoryEpoch) el('accountCount').textContent=change?'Could not confirm the update. Reload and check the account before retrying.':'Could not load accounts. Try reloading.';
    }finally{
      if(epoch===directoryEpoch){
        staffBusy=el('reloadAccounts').disabled=false;
        el('staffForm').disabled=!staffVersion;
      }
    }
  }
  el('reloadAccounts').onclick=()=>loadDirectory();
  el('createStaff').onclick=()=>{
    const name=el('staffName').value.trim(),email=el('staffEmail').value.trim(),role=el('staffRole').value;
    if(!name||!role||el('staffEmail').validity?.typeMismatch){
      el('staffMessage').textContent='Enter a full name, choose a role and check any email address.';
      return;
    }
    if(window.confirm('Create '+accountLabel(role)+' account for '+name+' and issue a private code?'))
      return loadDirectory({action:'create',name,email,role,version:staffVersion});
  };
  el('accountSearch').oninput=el('accountStatus').onchange=el('accountRole').onchange=()=>{
    directoryPage=0;
    showDirectory();
  };
  el('previousAccounts').onclick=()=>{directoryPage--;showDirectory()};
  el('nextAccounts').onclick=()=>{directoryPage++;showDirectory()};
