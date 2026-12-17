let catalogue=null, kind='class', editId='', catalogueBusy=false, catalogueEpoch=0;
  function editItem(row){
    if(catalogueBusy) return;
    editId=row?.id||'';
    el('catalogueName').value=row?.name||'';
    el('catalogueLabel').textContent=kind==='class'?'Class name':'Department name';
    el('sectionLabel').hidden=kind!=='class'||!!editId;
    el('saveCatalogue').textContent=editId?'Save name':'Add '+kind;
    el('cancelCatalogue').hidden=el('renameNote').hidden=!editId;
    if(row){
      el('catalogueStatus').textContent='';
      el('catalogueName').focus();
      el('catalogueName').select();
    }
  }
  function clearCatalogue(){
    catalogueEpoch++;
    catalogue=null;
    catalogueBusy=false;
    kind='class';
    editItem(null);
    el('catalogueBody').hidden=true;
    el('catalogueList').textContent=el('catalogueStatus').textContent='';
    el('catalogueSection').value='Primary';
  }
  function showCatalogue(next){
    if(!catalogue||catalogueBusy) return;
    kind=next;
    editItem(null);
    const isClass=kind==='class';
    el('showClasses').textContent='Classes ('+catalogue.classes.length+')';
    el('showDepartments').textContent='Departments ('+catalogue.departments.length+')';
    el('showClasses').setAttribute('aria-pressed',String(isClass));
    el('showDepartments').setAttribute('aria-pressed',String(!isClass));
    const list=el('catalogueList');
    list.textContent='';
    const sections=isClass?['Primary','Junior Secondary','Senior Secondary']:['Senior Secondary departments'];
    for(const section of sections){
      const group=document.createElement('div');
      const title=document.createElement('h3');
      title.textContent=section;
      group.appendChild(title);
      const rows=isClass?catalogue.classes.filter(r=>r.section===section):catalogue.departments;
      for(const row of rows){
        const line=document.createElement('div');
        const label=document.createElement('span');
        label.textContent=row.name;
        const button=document.createElement('button');
        button.type='button';
        button.textContent='Rename';
        button.setAttribute('aria-label','Rename '+row.name);
        button.onclick=()=>editItem(row);
        line.appendChild(label);
        line.appendChild(button);
        group.appendChild(line);
      }
      list.appendChild(group);
    }
    el('catalogueBody').hidden=false;
  }
  async function loadCatalogue(change,opening=false){
    if(!token||pending||catalogueBusy) return;
    const epoch=++catalogueEpoch;
    function busyList(value){
      catalogueBusy=value;
      for(const id of ['reloadCatalogue','showClasses','showDepartments','catalogueFields']) el(id).disabled=value;
      el('catalogueList').inert=value;
    }
    busyList(true);
    const status=el('catalogueStatus');
    status.textContent=change?'Saving…':'Loading classes and departments…';
    try{
      const result=await (opening?firstVisit('classes',()=>portalCall('ownerCatalogue',token,change)):portalCall('ownerCatalogue',token,change));
      if(epoch!==catalogueEpoch) return;
      if(result?.error==='ACCESS_DENIED') return reset('Access expired. Sign in again.');
      if(!result?.ok){
        const messages={CONFLICT:'The list changed. Refresh before editing.',INVALID:'Enter a valid name and section.',
          DUPLICATE:'That name already exists.',UNCHANGED:'The name has not changed.'};
        status.textContent=messages[result?.error]||'Could not confirm the list. Refresh to check.';
        return;
      }
      catalogue=result.catalogue;
      busyList(false);
      showCatalogue(kind);
      status.textContent=result.auditWarning?'Saved. Activity logging failed.':change?'Saved successfully.':'';
      if(change) invalidateAssignments();
      if(change?.kind==='class') refresh();
    }catch{
      if(epoch===catalogueEpoch) status.textContent='Could not confirm the list. Refresh to check.';
    }finally{
      if(epoch===catalogueEpoch) busyList(false);
    }
  }
  el('showClasses').onclick=()=>showCatalogue('class');
  el('showDepartments').onclick=()=>showCatalogue('department');
  el('reloadCatalogue').onclick=()=>loadCatalogue(null);
  el('cancelCatalogue').onclick=()=>editItem(null);
  el('catalogueForm').onsubmit=event=>{
    event.preventDefault();
    if(!catalogue) return;
    const name=el('catalogueName').value.trim();
    if(!name){el('catalogueStatus').textContent='Enter a name.';return}
    return loadCatalogue({kind,id:editId,name,section:el('catalogueSection').value,version:catalogue.version});
  };
