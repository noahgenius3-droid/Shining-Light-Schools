const targetClasses=new Set(),targetSubjects=new Map();
  let bulkDraft=null,bulkReady=false;
  function bulkDirty(){return targetClasses.size>0 || targetSubjects.size>0}
  function hideBulkPreview(){
    bulkDraft=null;
    el('bulkReview').hidden=true;
    el('bulkRows').textContent=el('bulkTotals').textContent=el('bulkStatus').textContent='';
  }
  function clearBulk(){
    bulkReady=false;
    targetClasses.clear();
    targetSubjects.clear();
    hideBulkPreview();
    el('bulkFields').disabled=true;
    el('reloadBulk').disabled=false;
    for(const id of ['bulkClasses','bulkSubjects','bulkYear','bulkScope']) el(id).textContent='';
  }
  function bulkCheckbox(parent,name,change){
    const label=document.createElement('label');
    const box=document.createElement('input');
    box.type='checkbox';
    box.onchange=()=>{hideBulkPreview();change(box.checked)};
    const text=document.createElement('span');
    text.textContent=name;
    label.appendChild(box);
    label.appendChild(text);
    parent.appendChild(label);
    return box;
  }
  function listBulkClasses(){
    hideBulkPreview();
    const container=el('bulkClasses');
    container.textContent='';
    for(const cls of allocation.classes){
      if(el('bulkScope').value && cls.section!=='Senior Secondary'){
        targetClasses.delete(cls.id);
        continue;
      }
      const box=bulkCheckbox(container,cls.name,checked=>{
        if(checked) targetClasses.add(cls.id);
        else targetClasses.delete(cls.id);
      });
      box.checked=targetClasses.has(cls.id);
    }
  }
  function startBulk(){
    clearBulk();
    if(!allocation) return;
    el('bulkYear').textContent='Session · '+allocation.label;
    periodChoices('bulkScope',[{id:'',name:'Whole class'},...allocation.departments],'');
    listBulkClasses();
    for(const subject of allocation.subjects){
      if(subject.status!=='ACTIVE') continue;
      const card=document.createElement('div');
      const rule=document.createElement('select');
      rule.hidden=true;
      rule.setAttribute('aria-label',subject.name+' requirement for new assignments');
      for(const [value,title] of [['','Not set'],['COMPULSORY','Compulsory'],['ELECTIVE','Elective']]){
        const option=document.createElement('option');
        option.value=value;
        option.textContent=title;
        rule.appendChild(option);
      }
      rule.value='';
      bulkCheckbox(card,subject.name+' · '+subject.code,checked=>{
        rule.hidden=!checked;
        if(checked) targetSubjects.set(subject.id,rule.value);
        else targetSubjects.delete(subject.id);
      });
      rule.onchange=()=>{hideBulkPreview();targetSubjects.set(subject.id,rule.value)};
      card.appendChild(rule);
      el('bulkSubjects').appendChild(card);
    }
    if(!allocation.subjects.some(s=>s.status==='ACTIVE')) el('bulkSubjects').textContent='Add an active subject first.';
    bulkReady=true;
    el('bulkFields').disabled=false;
  }
  el('bulkPanel').ontoggle=()=>{
    if(!el('bulkPanel').open || bulkReady || assignBusy) return;
    if(allocation) startBulk();
    else syncAssignments(false);
  };
  el('bulkScope').onchange=listBulkClasses;
  el('reloadBulk').onclick=()=>syncAssignments(false);
  el('previewBulk').onclick=()=>{
    hideBulkPreview();
    if(!allocation || !bulkReady || assignBusy) return;
    if(!targetClasses.size || !targetSubjects.size){
      el('bulkStatus').textContent='Select at least one class and one subject.';
      return;
    }
    const change={action:'bulk',year:allocation.year,version:allocation.version,departmentId:el('bulkScope').value,
      classIds:[...targetClasses],items:[...targetSubjects].map(([id,type])=>({id,type}))};
    const preview=bulkPlan_(allocation,change);
    if(preview.error){el('bulkStatus').textContent='Reload to check the latest assignments.';return}
    const scope=allocation.departments.find(d=>d.id===change.departmentId)?.name||'Whole class';
    el('bulkTotals').textContent=scope+' · '+preview.changes.length+' to apply · '+preview.skipped.length+' skipped';
    for(const item of [...preview.changes,...preview.skipped]){
      const line=document.createElement('p');
      const name=allocation.classes.find(c=>c.id===item.classId).name;
      const subject=allocation.subjects.find(s=>s.id===item.id).name;
      const type={COMPULSORY:'Compulsory',ELECTIVE:'Elective','':'Not set'}[item.type];
      line.textContent=name+' · '+subject+' — '+(item.reason?'Skip · '+item.reason:(item.restore?'Restore':'Add')+' · '+type);
      el('bulkRows').appendChild(line);
    }
    el('bulkReview').hidden=false;
    el('applyBulk').disabled=!preview.changes.length;
    if(preview.changes.length) bulkDraft=change;
  };
  el('applyBulk').onclick=async()=>{
    if(!token || pending || assignBusy || !bulkDraft) return;
    const status=el('bulkStatus');
    if(assignmentsDirty()){status.textContent='Save or reload your single-class changes first.';return}
    const epoch=++assignEpoch;
    function busy(value){
      assignBusy=value;
      for(const id of ['bulkFields','assignFields','reloadBulk','reloadAssignments']) el(id).disabled=value;
    }
    busy(true);
    status.textContent='Saving assignments…';
    try{
      const result=await portalCall('ownerAssignments',token,bulkDraft);
      if(epoch!==assignEpoch) return;
      if(result?.error==='ACCESS_DENIED') return reset('Access expired. Sign in again.');
      if(!result?.ok){
        hideBulkPreview();
        status.textContent=result?.error==='CONFLICT'?'School data changed. Reload saved data and preview again.':'Save could not be confirmed. Reload to check.';
        return;
      }
      allocation=result.state;
      showClassSubjects(selectedDept);
      startBulk();
      status.textContent=result.applied+' assignments saved.'+(result.auditWarning?' Activity logging failed.':'');
      if(result.applied) refresh();
    }catch{
      if(epoch===assignEpoch) status.textContent='Save could not be confirmed. Reload to check.';
    }finally{
      if(epoch===assignEpoch) busy(false);
    }
  };
