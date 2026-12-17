let allocation=null,selectedClass='',chosen=new Set(),assignEpoch=0,assignBusy=false;
  let selectedDept='';
  const savedRules=new Map(),draftRules=new Map();
  function ruleChanges(){
    return [...chosen].filter(id=>draftRules.get(id)!==savedRules.get(id))
      .map(id=>({id,type:draftRules.get(id)}));
  }
  function clearAssignments(){
    clearBulk();
    assignEpoch++;
    allocation=null;
    selectedClass='';
    selectedDept='';
    el('assignDeptLabel').hidden=true;
    el('assignDept').textContent='';
    chosen.clear();
    savedRules.clear();
    draftRules.clear();
    el('ruleCount').textContent='';
    assignBusy=false;
    el('assignments').open=false;
    el('assignFields').disabled=true;
    el('reloadAssignments').disabled=false;
    el('assignSearch').value='';
    for(const id of ['assignYear','assignClass','assignList','assignCount','assignStatus']) el(id).textContent='';
  }
  function sharedIds(){
    return (allocation?.assigned||[]).filter(pair=>pair[0]===selectedClass).map(pair=>pair[1]);
  }
  function savedIds(){
    if(!selectedDept) return sharedIds();
    return allocation.departmentAssigned.filter(pair=>pair[0]===selectedClass && pair[2]===selectedDept).map(pair=>pair[1]);
  }
  function scopeName(){
    const cls=allocation.classes.find(c=>c.id===selectedClass);
    const dept=allocation.departments?.find(d=>d.id===selectedDept);
    return (cls?.name||'')+(dept?' · '+dept.name:' · Whole class');
  }
  function assignmentsDirty(){
    const ids=savedIds();
    return ids.length!==chosen.size || ids.some(id=>!chosen.has(id)) || ruleChanges().length>0;
  }
  function countAssignments(){
    const shared=new Set(sharedIds());
    const extra=[...chosen].filter(id=>!shared.has(id)).length;
    el('assignCount').textContent=selectedDept?
      shared.size+' shared + '+extra+' department = '+(shared.size+extra)+' subjects':chosen.size+' selected';
    el('saveAssignments').disabled=!selectedClass || !assignmentsDirty();
    const all=new Set([...chosen,...(selectedDept?shared:[])]);
    let compulsory=0,elective=0;
    for(const id of all){
      if(draftRules.get(id)==='COMPULSORY') compulsory++;
      if(draftRules.get(id)==='ELECTIVE') elective++;
    }
    el('ruleCount').textContent=selectedClass?
      compulsory+' compulsory · '+elective+' elective · '+(all.size-compulsory-elective)+' not set':'';
  }
  function renderAssignments(){
    const list=el('assignList');
    list.textContent='';
    if(!allocation || !selectedClass) return;
    const filter=el('assignSearch').value.trim().toLowerCase();
    const saved=new Set(savedIds());
    const shared=new Set(selectedDept?sharedIds():[]);
    let count=0;
    for(const subject of allocation.subjects){
      const inherited=shared.has(subject.id);
      if(subject.status!=='ACTIVE' && !saved.has(subject.id) && !inherited) continue;
      if(!(subject.name+' '+subject.code).toLowerCase().includes(filter)) continue;
      const label=document.createElement('label');
      const card=document.createElement('div');
      const rule=document.createElement('select');
      rule.setAttribute('aria-label',subject.name+' requirement');
      for(const [value,title] of [['','Not set'],['COMPULSORY','Compulsory'],['ELECTIVE','Elective']]){
        const option=document.createElement('option');
        option.value=value;
        option.textContent=title;
        rule.appendChild(option);
      }
      rule.value=draftRules.get(subject.id)||'';
      rule.disabled=inherited;
      rule.hidden=!inherited && !chosen.has(subject.id);
      rule.onchange=()=>{
        if(inherited || !chosen.has(subject.id)) return;
        draftRules.set(subject.id,rule.value);
        countAssignments();
        el('assignStatus').textContent=assignmentsDirty()?'Unsaved changes':'';
      };
      const checkbox=document.createElement('input');
      checkbox.type='checkbox';
      checkbox.checked=inherited||chosen.has(subject.id);
      checkbox.disabled=inherited;
      checkbox.onchange=()=>{
        rule.hidden=!checkbox.checked;
        if(checkbox.checked) chosen.add(subject.id);
        else chosen.delete(subject.id);
        countAssignments();
        el('assignStatus').textContent=assignmentsDirty()?'Unsaved changes':'';
      };
      const text=document.createElement('span');
      text.textContent=subject.name+' · '+subject.code+(inherited?' · Whole class':'')+
        (subject.status==='ACTIVE'?'':' (inactive)');
      label.appendChild(checkbox);
      label.appendChild(text);
      card.appendChild(label);
      card.appendChild(rule);
      list.appendChild(card);
      count++;
    }
    if(!count) list.textContent=filter?'No matching subjects.':'Add or activate subjects in the register below.';
  }
  function showClassSubjects(dept=''){
    selectedClass=el('assignClass').value;
    const senior=allocation.classes.find(c=>c.id===selectedClass)?.section==='Senior Secondary';
    el('assignDeptLabel').hidden=!senior;
    periodChoices('assignDept',[{id:'',name:'Whole class'},...(senior?allocation.departments||[]:[])],dept);
    selectedDept=el('assignDept').value;
    chosen=new Set(savedIds());
    savedRules.clear();
    draftRules.clear();
    const shared=new Set(sharedIds());
    for(const [cls,dept,id,type] of allocation.requirements||[]){
      if(cls!==selectedClass || dept!==(shared.has(id)?'':selectedDept)) continue;
      savedRules.set(id,type);
      draftRules.set(id,type);
    }
    for(const subject of allocation.subjects){
      if(!savedRules.has(subject.id)){
        savedRules.set(subject.id,'');
        draftRules.set(subject.id,'');
      }
    }
    el('assignSearch').value='';
    el('assignStatus').textContent='';
    renderAssignments();
    countAssignments();
  }
  async function syncAssignments(save){
    if(!token || pending || assignBusy || (save && (!allocation || !selectedClass || !assignmentsDirty()))) return;
    if(!save && assignmentsDirty() && !window.confirm('Discard unsaved assignments and reload?')) return;
    if(bulkDirty() && !window.confirm('Discard the unsaved multiple-class selection?')) return;
    const previousIds=new Set(savedIds());
    const removed=[...previousIds].filter(id=>!chosen.has(id));
    if(save && removed.length && !window.confirm('Remove '+removed.length+' assignment(s) from '+scopeName()+' for this session? Existing results and separate department assignments will be kept.')) return;
    const epoch=++assignEpoch;
    const change=save?{version:allocation.version,year:allocation.year,classId:selectedClass,departmentId:selectedDept,selected:[...chosen],requirements:ruleChanges()}:null;
    const status=el('assignStatus');
    assignBusy=el('assignFields').disabled=el('reloadAssignments').disabled=true;
    el('bulkFields').disabled=el('reloadBulk').disabled=true;
    el('bulkStatus').textContent=status.textContent='Loading assignments…';
    status.textContent=save?'Saving assignments…':'Loading assignments…';
    try{
      const result=await portalCall('ownerAssignments',token,change);
      if(epoch!==assignEpoch) return;
      if(result?.error==='ACCESS_DENIED') return reset('Access expired. Sign in again.');
      if(!result?.ok){
        status.textContent=result?.error==='NO_SESSION'?'Set the current academic session in Settings first.':
          result?.error==='SHARED'?'Manage shared subjects under Whole class. Reload to review.':
          result?.error==='CONFLICT'?'The session or register changed. Reload assignments and review your choices.':
          'Could not confirm assignments. Reload to check.';
        return;
      }
      allocation=result.state;
      if(el('bulkPanel').open) startBulk();
      else clearBulk();
      el('assignYear').textContent='Session · '+allocation.label;
      periodChoices('assignClass',[{id:'',name:'Choose a class'},...allocation.classes],selectedClass);
      showClassSubjects(selectedDept);
      status.textContent=result.auditWarning?'Saved. Activity logging failed.':save?'Saved for '+scopeName()+'.':'';
      if(save && (removed.length || change.selected.some(id=>!previousIds.has(id)))) refresh();
    }catch{
      if(epoch===assignEpoch) status.textContent='Could not confirm assignments. Reload to check.';
    }finally{
      if(epoch===assignEpoch){
        assignBusy=el('reloadAssignments').disabled=false;
        el('assignFields').disabled=!allocation;
        el('bulkFields').disabled=!allocation;
        el('reloadBulk').disabled=false;
        if(el('bulkPanel').open) el('bulkStatus').textContent=status.textContent;
      }
    }
  }
  el('assignments').ontoggle=()=>{if(el('assignments').open && !allocation) syncAssignments(false)};
  el('assignClass').onchange=()=>{
    if(assignmentsDirty() && !window.confirm('Discard unsaved changes and switch classes?')){
      el('assignClass').value=selectedClass;
      return;
    }
    showClassSubjects();
  };
  el('assignSearch').oninput=renderAssignments;
  el('assignDept').onchange=()=>{
    if(assignmentsDirty() && !window.confirm('Discard unsaved changes and switch departments?')){
      el('assignDept').value=selectedDept;
      return;
    }
    showClassSubjects(el('assignDept').value);
  };
  el('saveAssignments').onclick=()=>syncAssignments(true);
  el('reloadAssignments').onclick=()=>syncAssignments(false);
  function invalidateAssignments(){
    if(!allocation && !assignBusy) return;
    if(assignBusy || assignmentsDirty() || bulkDirty()){
      el('assignStatus').textContent='School data changed. Reload assignments before saving.';
      el('bulkStatus').textContent=el('assignStatus').textContent;
    }else if(el('assignments').open || el('bulkPanel').open) syncAssignments(false);
    else clearAssignments();
  }
