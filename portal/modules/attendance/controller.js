let attMode='DAILY',attSaving=false,attData=null,attBusy=false,attDirty=false,attEpoch=0,attInputs=[];
  function clearAttendance(){
    attEpoch++;attData=null;attInputs=[];attSaving=attBusy=attDirty=false;
    for(const key of ['attRows','attClass','attCounts','attNotice','attMessage']) el(key).textContent='';
    el('attPeriod').textContent='Attendance register';
    el('attReason').value=el('attDay').value='';
    el('attFields').disabled=true;
    el('attReload').disabled=false;
    el('attManual').hidden=el('attAll').hidden=el('attSave').hidden=true;
  }
  function leaveAttendance(){
    return !attSaving&&(!attDirty||window.confirm('Discard unsaved attendance changes?'));
  }
  function attDraft(){
    return attInputs.map(row=>{
      if(row.status) return {id:row.id,status:row.status.value};
      const number=input=>input.value===''?null:Number(input.value);
      return {id:row.id,opened:number(row.opened),present:number(row.present),punctual:number(row.punctual)};
    });
  }
  function attCheck(changed){
    if(changed) {attDirty=true;el('attMessage').textContent='Unsaved attendance changes.'}
    const rows=attDraft(),manual=el('attMode').value==='MANUAL';
    let invalid=false;
    if(manual){
      rows.forEach(({opened,present,punctual},i)=>{
        const ok=[opened,present,punctual].every(v=>Number.isInteger(v)&&v>=0&&v<=366)&&present<=opened&&punctual<=present;
        attInputs[i].result.textContent=ok?(opened-present)+' absent · '+(present-punctual)+' late':'Check totals';
        if(!ok) invalid=true;
      });
      el('attCounts').textContent=invalid?'Punctual ≤ present ≤ days open':rows.length+' pupils · Term totals';
      if(!el('attReason').value.trim()) invalid=true;
    }else{
      const count=status=>rows.filter(r=>r.status===status).length;
      const late=count('LATE'),absent=count('ABSENT'),present=count('PRESENT')+late;
      el('attCounts').textContent=present+' present ('+late+' late) · '+absent+' absent · '+(rows.length-present-absent)+' unmarked';
      invalid=present+absent!==rows.length||!attData.day;
    }
    el('attSave').disabled=invalid||!attDirty||!rows.length||attData.owner||attData.locked;
  }
  function renderAttendance(mode){
    attMode=mode;
    const data=attData,manual=mode==='MANUAL',readonly=data.owner||data.locked;
    el('attMode').value=mode;
    el('attManual').hidden=!manual;
    el('attReason').value=data.reason;
    el('attReason').readOnly=readonly;
    el('attDayLabel').hidden=manual;
    el('attDay').min=data.start;
    el('attDay').max=data.last;
    el('attDay').value=data.day;
    el('attDay').disabled=!data.day;
    el('attAll').hidden=manual||readonly||!data.day||!data.pupils.length;
    el('attSave').hidden=readonly;
    el('attSave').textContent=manual?'Save term totals':'Save register';
    el('attNotice').textContent=(data.locked?'Approved reports have locked attendance for this class. ':data.owner?'Super Admin review only. ':'')+
      (!data.pupils.length?'No current enrolments in this class.':!manual&&!data.dated?'Set non-overlapping term opening and closing dates in Academic calendar.':
      !manual&&!data.day?'This term has not started.':data.mode!==mode?'Viewing an alternative method. Saving it replaces the active term totals.':
      manual?'Manual totals are active.':'Late pupils count as present. The totals below each name cover all recorded days this term.');
    el('attRows').textContent='';
    attInputs=data.pupils.map(p=>{
      const card=regNode(el('attRows'),'article',''),name=regNode(card,'div','');
      regNode(name,'strong',p.name);
      regNode(name,'small',p.admission);
      const row={id:p.id};
      if(manual){
        for(const [key,title] of [['opened','Days open'],['present','Present'],['punctual','Punctual']]){
          const label=regNode(card,'label',title),input=regNode(label,'input','');
          input.type='number';input.min=0;input.max=366;input.step=1;
          input.value=String(p.counts[key]??'');input.readOnly=readonly;
          input.setAttribute('aria-label',p.name+' '+title);
          input.oninput=()=>attCheck(true);row[key]=input;
        }
        row.result=regNode(card,'small','');
      }else{
        const s=p.daily;
        regNode(name,'small',s.opened+' days · '+s.present+' present · '+s.punctual+' punctual · '+s.absent+' absent');
        const select=regNode(card,'select','');
        select.setAttribute('aria-label',p.name+' attendance');
        for(const [value,label] of [['','Unmarked'],['PRESENT','Present on time'],['LATE','Late'],['ABSENT','Absent']])
          regNode(select,'option',label).value=value;
        select.value=p.status;
        select.disabled=readonly||!data.day;
        select.onchange=()=>attCheck(true);
        row.status=select;
      }
      return row;
    });
    attDirty=!readonly&&mode!==data.mode;
    attCheck(false);
  }
  async function attendanceRequest(target,change=null,displayMode=''){
    if(!token||pending||attBusy) return;
    const epoch=++attEpoch;
    attSaving=!!change;
    attBusy=el('attFields').disabled=el('attReload').disabled=true;
    const message=el('attMessage');
    message.textContent=change?'Saving attendance…':'Loading attendance…';
    try{
      const reply=await portalCall('ownerAttendance',token,target,change);
      if(epoch!==attEpoch) return;
      if(!reply?.ok){
        const errors={NO_TERM:'Choose an active term in Settings.',NO_CLASS:'Create a class first.',LOCKED:'Attendance is locked by approved reports.',
          CONFLICT:'These records changed. Reload before saving.',REASON:'Enter a reason for manual totals.',
          DATE:'Choose a day inside the current term, no later than today.',INVALID:'Check totals and class membership.',
          INCOMPLETE:'Mark every pupil before saving.',INTEGRITY:'Check for duplicate or inconsistent attendance records.',
          ACCESS_DENIED:'No attendance access. Check your class teacher assignment, permission and current enrolments.'};
        if(reply?.error==='ACCESS_DENIED'||reply?.error==='NO_TERM') clearAttendance();
        message.textContent=errors[reply?.error]||'Could not confirm the register. Reload to check.';
        if(attData){el('attClass').value=attData.classId;el('attDay').value=attData.day}
        return;
      }
      attData=reply.state;
      periodChoices('attClass',attData.classes,attData.classId);
      el('attPeriod').textContent=attData.period;
      renderAttendance(displayMode||attData.mode);
      message.textContent=change?'Attendance saved.':'Register loaded.';
    }catch{
      if(epoch===attEpoch){
        message.textContent='Could not confirm the register. Reload to check.';
        if(attData){el('attClass').value=attData.classId;el('attDay').value=attData.day}
      }
    }finally{
      if(epoch===attEpoch){
        attSaving=attBusy=el('attReload').disabled=false;
        el('attFields').disabled=!attData;
      }
    }
  }
  el('attClass').onchange=()=>{
    if(!leaveAttendance()){el('attClass').value=attData.classId;return}
    return attendanceRequest({classId:el('attClass').value});
  };
  el('attDay').onchange=()=>{
    if(!el('attDay').value||!leaveAttendance()){el('attDay').value=attData.day;return}
    return attendanceRequest({classId:attData.classId,day:el('attDay').value},null,'DAILY');
  };
  el('attMode').onchange=()=>{
    if(!leaveAttendance()){el('attMode').value=attMode;return}
    el('attMessage').textContent='';
    renderAttendance(el('attMode').value);
  };
  el('attReason').oninput=()=>attCheck(true);
  el('attAll').onclick=()=>{
    for(const r of attInputs) if(r.status&&!r.status.value) r.status.value='PRESENT';
    attCheck(true);
  };
  el('attReload').onclick=()=>{if(leaveAttendance()) return attendanceRequest(attData?{classId:attData.classId}:{})};
  el('attSave').onclick=()=>{
    if(!attData||el('attSave').disabled) return;
    const mode=el('attMode').value;
    const label=attData.classes.find(c=>c.id===attData.classId).name;
    if(window.confirm('Save '+label+' attendance for '+(mode==='DAILY'?attData.day:attData.period)+'?'+
      (mode!==attData.mode?' This replaces the active term totals.':'')))
      return attendanceRequest({classId:attData.classId,day:attData.day},
        {mode,version:attData.version,reason:el('attReason').value,rows:attDraft()});
  };
