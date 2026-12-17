const schoolKeys=['school_name','college_name','motto','slogan','address','phone','email'];
  let savedSchool=null, schoolRequest=0, editing=false;
  const schoolValues=()=>Object.fromEntries(schoolKeys.map(key=>[key,el('edit_'+key).value]));
  const dirty=()=>savedSchool && schoolKeys.some(key=>el('edit_'+key).value!==savedSchool.values[key]);
  function schoolMessage(text,error=false){
    el('settingsStatus').textContent=text;
    el('settingsStatus').setAttribute('data-error',String(error));
  }
  function setEditing(waiting){
    editing=waiting;
    el('reloadSchool').disabled=waiting;
    el('schoolFields').disabled=waiting || !savedSchool;
    el('saveSchool').disabled=waiting || !dirty();
  }
  async function schoolProfile(save,opening=false){
    if (!token || pending || editing || (save && !dirty())) return;
    if (!save && dirty() && !window.confirm('Discard your edits and reload the saved school profile?')) return;
    const current=++schoolRequest;
    const change=save?{version:savedSchool.version,values:schoolValues()}:null;
    setEditing(true);
    schoolMessage(save?'Saving school profile…':'Loading saved details…');
    try{
      const started=performance.now();
      const load=()=>portalCall('ownerSchoolProfile',token,change);
      const result=opening?await firstVisit('settings',load):await load();
      if(current!==schoolRequest) return;
      if(result?.error==='ACCESS_DENIED') return reset('Access expired. Sign in again.');
      if(result?.error==='CONFLICT') return schoolMessage('The saved details changed elsewhere. Copy any edits you need before reloading.',true);
      if(result?.error==='INVALID') return schoolMessage('Check the names, email and phone. Entries cannot start with = or an apostrophe.',true);
      if(!result?.ok) throw Error();
      savedSchool=result;
      for(const key of schoolKeys) el('edit_'+key).value=result.values[key];
      el('schoolBrand').textContent=result.values.school_name;
      schoolMessage(result.auditWarning?'Profile saved. The activity log could not be updated.':
        save?'School profile saved.':'Saved details loaded.',!!result.auditWarning);
    }catch{
      if(current===schoolRequest) schoolMessage(save?'Save could not be confirmed. Reload to verify.':'Unable to load the profile. Try reloading.',true);
    }finally{
      if(current===schoolRequest) setEditing(false);
    }
  }
  el('schoolForm').oninput=()=>{if(!editing){setEditing(false);schoolMessage(dirty()?'Unsaved changes':'')}};
  el('schoolForm').onsubmit=e=>{e.preventDefault();return schoolProfile(true)};
  el('reloadSchool').onclick=()=>schoolProfile(false);
