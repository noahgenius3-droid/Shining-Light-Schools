let overviewUpdated=0;
  function updateIfDue(){
    if(token&&!teacherMode&&!document.hidden&&!el('shortcuts').hidden&&!el('refresh').disabled&&Date.now()-overviewUpdated>=60000) refresh();
  }
  setInterval(updateIfDue,30000);
  document.addEventListener('visibilitychange',updateIfDue);
  function clearDashboard(){
    overviewUpdated=0;
    el('dashboardStatus').removeAttribute('aria-busy');
    el('totals').hidden=true;
    for(const id of ['classRows','countStudents','countTeachers','countParents','countClasses','dashboardStatus','period','submissionText']) el(id).textContent='';
    el('progress').hidden=true;
    el('progress').value=0;
  }
  function renderSummary(data){
    clearDashboard();
    dashboardBrand(data);
    if(data.schoolName && !savedSchool) el('schoolBrand').textContent=data.schoolName;
    el('countClasses').textContent=data.classes.length;
    for(const key of ['students','teachers','parents'])
      el('count'+key[0].toUpperCase()+key.slice(1)).textContent=data[key];
    el('period').textContent=[data.session,data.term].filter(Boolean).join(' · ') || 'Academic session not set';
    let total=0,done=0;
    for(const row of data.classes){
      total+=row.total;
      done+=row.done;
      const tr=document.createElement('tr');
      for(const value of [row.name,row.students??'—',row.total?row.done+' / '+row.total:'—']){
        const cell=document.createElement('td');
        cell.textContent=value;
        tr.appendChild(cell);
      }
      el('classRows').appendChild(tr);
    }
    if(total){
      el('progress').max=total;
      el('progress').value=done;
      el('progress').hidden=false;
    }
    el('submissionText').textContent=total ?
      done+' of '+total+' subject score sheets submitted ('+Math.round(done/total*100)+'%)' :
      !data.session?'Set up a session and term before tracking submissions.' :
      !data.term?'Select a term to track submissions.':'No subjects assigned to classes yet.';
    el('dashboardStatus').textContent='Updated at '+new Date().toLocaleTimeString('en-GB',{timeZone:'Africa/Lagos'})+' WAT';
    el('totals').hidden=false;overviewUpdated=Date.now();
  }
  async function refresh(){
    if(!token || pending) return;
    const current=++revision;
    el('dashboardStatus').setAttribute('aria-busy',String(el('totals').hidden));
    el('refresh').disabled=true;
    el('dashboardStatus').textContent='Loading school totals…';
    try{
      const result=await portalCall('ownerDashboard',token);
      if(current!==revision) return;
      if(result?.error==='ACCESS_DENIED') return reset('Access expired. Sign in again.');
      if(!result?.ok) throw Error();
      renderSummary(result.summary);
    }catch{
      if(current===revision) el('dashboardStatus').textContent='Could not load school totals. Select Refresh to retry.';
    }finally{
      if(current===revision){
        el('dashboardStatus').removeAttribute('aria-busy');
        el('refresh').disabled=false;
      }
    }
  }
  el('refresh').onclick=refresh;
