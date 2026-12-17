let periodData=null, periodEpoch=0, periodBusy=false;
  function clearPeriods(){
    periodEpoch++;
    periodData=null;
    periodBusy=false;
    el('periods').open=false;
    el('periodFields').disabled=true;
    el('reloadPeriods').disabled=false;
    el('newYear').value='';
    for(const id of ['chooseYear','chooseTerm','currentPeriod','periodMessage']) el(id).textContent='';
  }
  function periodChoices(id,rows,selected){
    const picker=el(id);
    picker.textContent='';
    for(const row of rows){
      const option=document.createElement('option');
      option.value=row.id;
      option.textContent=row.name;
      picker.appendChild(option);
    }
    picker.value=rows.some(r=>r.id===selected)?selected:(rows[0]?.id||'');
    picker.disabled=!rows.length;
  }
  function currentChoice(){
    const year=periodData.years.find(y=>y.id===el('chooseYear').value);
    const term=year?.terms.find(t=>t.id===el('chooseTerm').value);
    return {year,term};
  }
  function checkChoice(){
    if(!periodData) return;
    const {year,term}=currentChoice();
    el('activatePeriod').disabled=!term || (year.id===periodData.year && term.id===periodData.term);
  }
  function chooseTerms(){
    if(!periodData) return;
    const {year}=currentChoice();
    periodChoices('chooseTerm',year?.terms||[],periodData.term);
    checkChoice();
  }
  async function periodsRequest(change,opening=false){
    if(periodBusy || !token || pending) return;
    const epoch=++periodEpoch;
    periodBusy=true;
    el('periodFields').disabled=el('reloadPeriods').disabled=true;
    const status=el('periodMessage');
    status.textContent=change?'Saving…':'Loading sessions…';
    try{
      const reply=await (opening?firstVisit('periods',()=>portalCall('ownerPeriods',token,change)):portalCall('ownerPeriods',token,change));
      if(epoch!==periodEpoch) return;
      if(reply?.error==='ACCESS_DENIED') return reset('Access expired. Sign in again.');
      if(!reply?.ok){
        const errors={CONFLICT:'The list changed. Reload sessions before continuing.',
          INVALID_YEAR:'Enter consecutive years, for example 2026/2027.',
          INVALID_TERM:'Select an available term in this session.',DUPLICATE:'That session already exists.'};
        status.textContent=errors[reply?.error]||'Unable to confirm changes. Reload sessions to check.';
        return;
      }
      periodData=reply;
      const active=reply.years.find(y=>y.id===reply.year);
      const term=active?.terms.find(t=>t.id===reply.term);
      el('currentPeriod').textContent=term?'Current · '+active.name+' · '+term.name:'No current term selected';
      const created=change?.action==='create';
      const select=created?reply.years.find(y=>y.name===change.name)?.id:reply.year;
      periodChoices('chooseYear',reply.years,select);
      chooseTerms();
      status.textContent=reply.auditWarning?'Saved. Activity logging failed.':created?
        'Session created. Select the term to make current.':change?'Current term saved.':
        reply.years.length?'Sessions loaded.':'Create your first academic session above.';
      if(change && !calendarDirty && !eventDirty && !eventBusy) clearCalendar();
      if(created) el('newYear').value='';
      if(change?.action==='activate'){invalidateAssignments();clearGrading();refresh()}
    }catch{
      if(epoch===periodEpoch) status.textContent='Could not confirm the session details. Reload to verify.';
    }finally{
      if(epoch===periodEpoch){
        periodBusy=false;
        el('periodFields').disabled=!periodData;
        el('reloadPeriods').disabled=false;
      }
    }
  }
  el('periods').ontoggle=()=>{if(el('periods').open && !periodData) periodsRequest(null,true)};
  el('reloadPeriods').onclick=()=>periodsRequest(null);
  el('chooseYear').onchange=chooseTerms;
  el('chooseTerm').onchange=checkChoice;
  el('createYear').onclick=()=>{
    const name=el('newYear').value.trim();
    if(!/^\d{4}\/\d{4}$/.test(name) || Number(name.slice(0,4))+1!==Number(name.slice(5))){
      el('periodMessage').textContent='Enter consecutive years, for example 2026/2027.';
      return;
    }
    if(periodData) return periodsRequest({action:'create',name,version:periodData.version});
  };
  el('activatePeriod').onclick=()=>{
    if(!periodData) return;
    const {year,term}=currentChoice();
    if(term && window.confirm('Set '+year.name+' · '+term.name+' as the current term for the whole school?'))
      return periodsRequest({action:'activate',year:year.id,term:term.id,version:periodData.version});
  };
