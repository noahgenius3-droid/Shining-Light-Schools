let subjects=null,subjectId='',subjectBusy=false,subjectEpoch=0;
  function editSubject(row){
    subjectId=row?.id||'';
    el('subjectName').value=row?.name||'';
    el('subjectCode').value=row?.code||'';
    el('saveSubject').textContent=row?'Save changes':'Add subject';
    el('cancelSubject').hidden=!row;
    if(row){
      el('subjectStatus').textContent='';
      el('subjectName').focus();
      el('subjectName').select();
    }
  }
  function clearSubjects(){
    subjectEpoch++;
    subjects=null;
    subjectBusy=false;
    editSubject(null);
    el('subjectsBody').hidden=true;
    el('subjectFilter').value=el('subjectSearch').value='';
    el('subjectStatus').textContent=el('subjectList').textContent=el('subjectCount').textContent='';
  }
  function renderSubjects(){
    if(!subjects) return;
    const query=el('subjectSearch').value.trim().toLowerCase();
    const status=el('subjectFilter').value;
    const rows=subjects.rows.filter(r=>(!status || status===r.status) &&
      (r.name+' '+r.code).toLowerCase().includes(query)).sort((a,b)=>a.name.localeCompare(b.name));
    el('subjectCount').textContent=subjects.rows.length ?
      'Showing '+rows.length+' of '+subjects.rows.length+' subjects':'No subjects yet. Add your first subject above.';
    const list=el('subjectList');
    list.textContent='';
    for(const row of rows){
      const line=document.createElement('div');
      const active=row.status==='ACTIVE';
      const label=document.createElement('div');
      const title=document.createElement('strong');
      title.textContent=row.name;
      label.appendChild(title);
      const subtitle=document.createElement('span');
      subtitle.textContent=row.code+' · '+(active?'Active':'Inactive');
      label.appendChild(subtitle);
      line.appendChild(label);
      const actions=document.createElement('div');
      const button=(text,click)=>{
        const b=document.createElement('button');
        b.textContent=text;
        b.type='button';
        b.setAttribute('aria-label',text+' '+row.name);
        b.onclick=click;
        actions.appendChild(b);
      };
      button('Edit',()=>editSubject(row));
      const verb=active?'Deactivate':'Activate';
      button(verb,()=>{
        if(window.confirm(verb+' '+row.name+'? Existing assignments and results will be kept.'))
          return loadSubjects({action:verb.toLowerCase(),id:row.id,version:subjects.version});
      });
      line.appendChild(actions);
      list.appendChild(line);
    }
  }
  async function loadSubjects(change,opening=false){
    if(!token || pending || subjectBusy) return;
    const epoch=++subjectEpoch;
    const status=el('subjectStatus');
    function setBusy(value){
      subjectBusy=value;
      el('subjectFields').disabled=el('refreshSubjects').disabled=value;
      el('subjectList').inert=value;
    }
    setBusy(true);
    status.textContent=change?'Saving subject…':'Loading subjects…';
    try{
      const result=await (opening?firstVisit('subjects',()=>portalCall('ownerSubjects',token,change)):portalCall('ownerSubjects',token,change));
      if(epoch!==subjectEpoch) return;
      if(result?.error==='ACCESS_DENIED') return reset('Access expired. Sign in again.');
      if(!result?.ok){
        const messages={CONFLICT:'The register changed. Refresh and review the latest entry before editing.',
          NAME:'Enter a valid subject name.',CODE:'Use letters, numbers, hyphens or underscores. Start with a letter or number.',
          DUPLICATE_NAME:'This subject already exists. Check inactive subjects too.',
          DUPLICATE_CODE:'This subject code is already in use.',UNCHANGED:'No changes to save.'};
        status.textContent=messages[result?.error]||'Could not confirm changes. Refresh to check.';
        return;
      }
      subjects=result.register;
      if(change) invalidateAssignments();
      if(!change || ['add','edit'].includes(change.action)){
        editSubject(null);
        el('subjectFilter').value=el('subjectSearch').value='';
      }
      renderSubjects();
      el('subjectsBody').hidden=false;
      status.textContent=result.auditWarning?'Saved. Activity logging failed.':change?'Subject saved.':'';
    }catch{
      if(epoch===subjectEpoch) status.textContent='Unable to confirm the register. Refresh to retry.';
    }finally{
      if(epoch===subjectEpoch) setBusy(false);
    }
  }
  el('subjectSearch').oninput=el('subjectFilter').onchange=renderSubjects;
  el('refreshSubjects').onclick=()=>loadSubjects(null);
  el('cancelSubject').onclick=()=>editSubject(null);
  el('subjectForm').onsubmit=event=>{
    event.preventDefault();
    if(subjects) return loadSubjects({action:subjectId?'edit':'add',id:subjectId,name:el('subjectName').value,
      code:el('subjectCode').value,version:subjects.version});
  };
