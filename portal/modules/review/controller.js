let reviewData=null,reviewEpoch=0,reviewBusy=false,reviewDirty=false,reviewSaving=false;
  let reviewActivities={sports:[],clubs:[]},removedActivities=[];
  const reviewKeys={
    conduct:{green_count:'crGreen',deeds:'crDeeds',red_count:'crRed',misconduct:'crMisconduct',cleanliness:'crClean',comments:'crComments',remarks:'crObservations'},
    health:{start_height_m:'crHeightStart',end_height_m:'crHeightEnd',start_weight_kg:'crWeightStart',end_weight_kg:'crWeightEnd',illness_days:'crIllDays',illness:'crIllness'},
    attendance:{sports_held:'crSportsHeld',sports_present:'crSportsPresent',sports_punctual:'crSportsPunctual',other_held:'crOtherHeld',other_present:'crOtherPresent',other_punctual:'crOtherPunctual'}
  };
  function clearPupil(){
    reviewActivities={sports:[],clubs:[]};removedActivities=[];reviewDirty=false;
    for(const fields of Object.values(reviewKeys)) for(const key of Object.values(fields)) el(key).value='';
    el('crRemark').value='';
    for(const key of ['reviewSports','reviewClubs','reviewName','reviewAverage','reviewProgress','reviewAttendance','reviewState','crSportsAbsent','crOtherAbsent']) el(key).textContent='';
    el('reviewStudent').hidden=true;
    el('reviewFields').disabled=el('reviewSave').disabled=true;
  }
  function clearReview(){
    reviewEpoch++;reviewData=null;reviewBusy=reviewSaving=false;
    clearPupil();
    el('reviewOverview').hidden=true;
    el('reviewReload').disabled=false;
    for(const key of ['reviewClass','reviewSubjects','reviewList','reviewMessage','reviewPeriod','reviewTotal','reviewDone','reviewPending','reviewRemarks']) el(key).textContent='';
    el('reviewSearch').value=el('reviewFilter').value='';
  }
  function leaveReview(){
    return !reviewSaving&&(!reviewDirty||window.confirm('Discard unsaved class record changes?'));
  }
  function listReview(){
    if(!reviewData) return;
    const q=el('reviewSearch').value.trim().toLowerCase(),filter=el('reviewFilter').value;
    const list=el('reviewList');list.textContent='';
    let shown=0;
    for(const pupil of reviewData.pupils){
      if(!(pupil.name+' '+pupil.admission).toLowerCase().includes(q)||
         (filter==='missing'&&!pupil.missing.length)||(filter==='complete'&&pupil.missing.length)||(filter==='locked'&&!pupil.locked)) continue;
      shown++;
      const card=regNode(list,'article','');
      regNode(card,'strong',pupil.name);
      regNode(card,'small',pupil.admission+' · '+pupil.complete+'/'+pupil.expected+' subject results');
      regNode(card,'p',pupil.missing.length?'Check '+pupil.missing.join(', '):'Checks complete');
      if(pupil.pendingSubjects?.length) regNode(card,'small','Outstanding · '+pupil.pendingSubjects.join(', '));
      if(pupil.sports||pupil.clubs) regNode(card,'small','Sports '+pupil.sports+' · Clubs '+pupil.clubs);
      if(pupil.locked) regNode(card,'small','Locked');
      regButton(card,reviewData.owner||pupil.locked?'View record':'Open record',()=>
        reviewRequest({classId:reviewData.classId,pupil:pupil.id}));
    }
    if(!shown) list.textContent=reviewData.pupils.length?'No matching pupils.':'No active pupils in this class.';
  }
  function overviewReview(){
    const v=reviewData;
    el('reviewOverview').hidden=false;
    periodChoices('reviewClass',v.classes,v.classId);
    el('reviewTotal').textContent=v.pupils.length;
    el('reviewDone').textContent=v.pupils.filter(p=>!p.missing.length).length;
    el('reviewRemarks').textContent=v.pupils.filter(p=>p.missing.includes('Remark')).length;
    el('reviewPending').textContent=v.outstanding.length;
    el('reviewSubjects').textContent=!v.subjects?'No subjects allocated.':v.outstanding.length?
      'Awaiting submission or correction · '+v.outstanding.join(', '):'All allocated subjects submitted.';
    listReview();
  }
  function reviewCounts(){
    for(const section of ['Sports','Other']){
      const values=['Held','Present','Punctual'].map(key=>el('cr'+section+key).value);
      const [held,present,punctual]=values.map(Number);
      el('cr'+section+'Absent').textContent=values.every(v=>v==='')?'':values.includes('')||present>held||punctual>present?
        'Check the three attendance figures.':(held-present)+' absent · '+(present-punctual)+' late';
    }
  }
  function reviewChanged(){
    reviewDirty=true;el('reviewSave').disabled=false;
    el('reviewState').textContent='Unsaved changes';reviewCounts();
  }
  function addReviewActivity(kind,item={}){
    const sport=kind==='sports',key=sport?'sport_id':'club_id';
    const line=regNode(el(sport?'reviewSports':'reviewClubs'),'div','');line.className='periodRow activityRow';
    const entry={id:item[key]||'',inputs:{}};
    const fields=sport?{activity:'Sport or event',level:'Level attained',comments:'Comments'}:
      {organisation:'Organisation',office:'Office held',contribution:'Significant contribution'};
    for(const [field,label] of Object.entries(fields)){
      const input=regNode(regNode(line,'label',label),'input','');
      input.value=item[field]||'';
      input.maxLength=field==='level'?80:field==='office'?100:['activity','organisation'].includes(field)?120:500;
      if(field==='activity'||field==='level') input.setAttribute('list',field==='activity'?'crSportsOptions':'crLevels');
      input.oninput=reviewChanged;entry.inputs[field]=input;
    }
    reviewActivities[kind].push(entry);
    regButton(line,'Remove',()=>{
      if(entry.id&&!window.confirm('Remove this entry when the pupil record is saved?')) return;
      if(entry.id) removedActivities.push(entry.id);
      reviewActivities[kind]=reviewActivities[kind].filter(r=>r!==entry);
      line.remove();reviewChanged();
    });
  }
  function showPupil(){
    const p=reviewData.detail,locked=reviewData.owner||p.locked;
    el('reviewOverview').hidden=true;el('reviewStudent').hidden=false;
    el('reviewName').textContent=p.name+' · '+p.admission;
    el('reviewProgress').textContent=(p.missing.length?'Check '+p.missing.join(', '):'Checks complete')+
      (p.pendingSubjects?.length?' · Outstanding subjects include '+p.pendingSubjects.join(', '):'');
    const a=p.attendance;
    el('reviewAttendance').textContent=a.school_opened===''?'No school attendance recorded.':
      a.school_opened+' days open · '+a.school_present+' present · '+a.school_punctual+' punctual · '+a.school_absent+' absent';
    for(const [section,map] of Object.entries(reviewKeys)){
      for(const [key,id] of Object.entries(map)){
        const value=p[section][key]??'';
        el(id).value=String(value);
        if(id==='crClean'&&value&&el(id).value!==value){
          regNode(el(id),'option',value).value=value;el(id).value=value;
        }
      }
    }
    el('reviewActivityCounts').hidden=!p.canAttendance;
    reviewCounts();
    for(const kind of ['sports','clubs']) for(const item of p[kind]) addReviewActivity(kind,item);
    el('crRemark').value=p.remark;
    el('reviewAverage').textContent=p.average===null?'Suggestions become available after all expected scores are submitted.':
      'Mean of submitted subject totals · '+p.average.toFixed(2)+'%';
    el('reviewSuggest').hidden=locked||!p.suggestion;
    el('reviewState').textContent=p.locked?'Report locked':reviewData.owner?'Super Admin review only':'No unsaved changes';
    el('reviewSave').hidden=locked;
    el('reviewFields').disabled=locked;
  }
  function pupilDraft(){
    const p=reviewData.detail;
    const change={version:p.version,remark:el('crRemark').value,removed:removedActivities};
    for(const [section,map] of Object.entries(reviewKeys)){
      if(section==='attendance'&&!p.canAttendance) continue;
      change[section]={};
      for(const [key,id] of Object.entries(map)){
        const input=el(id);
        if(input.validity&&!input.validity.valid){
          input.closest('details').open=true;input.reportValidity();return null;
        }
        change[section][key]=input.type==='number'&&input.value!==''?Number(input.value):input.value;
      }
    }
    for(const kind of ['sports','clubs']) change[kind]=reviewActivities[kind].map(item=>{
      const row={[kind==='sports'?'sport_id':'club_id']:item.id};
      for(const [field,input] of Object.entries(item.inputs)) row[field]=input.value;
      return row;
    });
    return change;
  }
  async function reviewRequest(target,change=null){
    if(!token||pending||reviewBusy) return;
    const epoch=++reviewEpoch;
    reviewSaving=!!change;
    reviewBusy=el('reviewClass').disabled=el('reviewReload').disabled=el('reviewSave').disabled=el('reviewFields').disabled=el('reviewBack').disabled=true;
    const msg=el('reviewMessage');
    msg.textContent=change?'Saving pupil record…':'Loading class records…';
    if(change) el('reviewState').textContent=msg.textContent;
    try{
      const reply=await portalCall('ownerClassReview',token,target,change);
      if(epoch!==reviewEpoch) return;
      if(!reply?.ok){
        const errors={NO_TERM:'Choose the current term in Settings.',NO_CLASS:'Create a class first.',INTEGRITY:'Check for duplicate records.',
          ACCESS_DENIED:'Check your class assignment and report preparation permission.',LOCKED:'The report is locked.',
          CONFLICT:'The record changed. Reload before saving.'};
        if(['ACCESS_DENIED','NO_TERM','LOCKED'].includes(reply?.error)) clearReview();
        msg.textContent=reply?.message||errors[reply?.error]||'Could not confirm class records. Reload to verify.';
        if(reviewData?.detail) el('reviewState').textContent=msg.textContent;
        return;
      }
      clearPupil();
      reviewData=reply.state;
      el('reviewPeriod').textContent=reviewData.period+' · '+regName(reviewData.classes,reviewData.classId);
      overviewReview();
      if(reviewData.detail) showPupil();
      msg.textContent=change?(reply.unchanged?'No changes.':'Pupil record saved.'):'';
      if(change) el('reviewState').textContent=msg.textContent;
      else window.scrollTo(0,0);
    }catch{
      if(epoch===reviewEpoch){
        msg.textContent='Could not confirm class records. Reload before retrying.';
        el('reviewState').textContent=msg.textContent;
      }
    }finally{
      if(epoch===reviewEpoch){
        reviewSaving=reviewBusy=el('reviewReload').disabled=el('reviewClass').disabled=el('reviewBack').disabled=false;
        if(reviewData){
          el('reviewClass').value=reviewData.classId;
          const locked=reviewData.owner||!reviewData.detail||reviewData.detail.locked;
          el('reviewFields').disabled=locked;
          el('reviewSave').disabled=locked||!reviewDirty;
        }
      }
    }
  }
  el('reviewSearch').oninput=el('reviewFilter').onchange=listReview;
  el('reviewClass').onchange=()=>reviewRequest({classId:el('reviewClass').value});
  el('reviewBack').onclick=()=>{
    if(!leaveReview()) return;
    clearPupil();reviewData.detail=null;overviewReview();el('reviewMessage').textContent='';window.scrollTo(0,0);
  };
  el('reviewReload').onclick=()=>{if(leaveReview()) return reviewRequest({classId:reviewData?.classId||'',pupil:reviewData?.detail?.id||''})};
  el('reviewAddSport').onclick=()=>{addReviewActivity('sports');reviewChanged()};
  el('reviewAddClub').onclick=()=>{addReviewActivity('clubs');reviewChanged()};
  for(const map of Object.values(reviewKeys)) for(const id of Object.values(map)) el(id).oninput=reviewChanged;
  el('crRemark').oninput=reviewChanged;
  el('reviewSuggest').onclick=()=>{
    if(el('crRemark').value&&!window.confirm('Replace the current remark with the suggestion?')) return;
    el('crRemark').value=reviewData.detail.suggestion;reviewChanged();
  };
  el('reviewSave').onclick=()=>{
    if(!reviewDirty||reviewBusy) return;
    const change=pupilDraft();
    if(change) return reviewRequest({classId:reviewData.classId,pupil:reviewData.detail.id},change);
  };
