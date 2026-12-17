let gradeData=null,gradeDraft=[],gradeEpoch=0,gradeBusy=false,gradeDirty=false;
  function clearGrading(){
    gradeEpoch++;
    gradeData=null;
    gradeDraft=[];
    gradeDirty=gradeBusy=false;
    el('grading').open=false;
    el('gradeSection').value='ALL';
    el('gradeScore').value='75';
    for(const i of [1,2,3]) el('sample'+i).value=String(40+i*10);
    el('annualPreview').textContent='';
    el('gradeFields').disabled=true;
    el('gradeSection').disabled=el('reloadGrades').disabled=false;
    for(const id of ['gradeRows','gradeInfo','gradeStatus','gradePreview']) el(id).textContent='';
  }
  function annualInputs(prefix){
    return [1,2,3].map(i=>{
      const value=el(prefix+i).value;
      return value===''?null:Number(value);
    });
  }
  function draftWeights(){
    return annualWeights_(el('annualMethod').value,annualInputs('weight'));
  }
  function previewGrade(){
    const bands=validBands_(gradeDraft),value=el('gradeScore').value;
    const match=bands && gradeForScore_(bands,value===''?null:Number(value));
    el('gradePreview').textContent=!bands?'Use distinct grades, nonempty remarks and decreasing minimums from 100 or less down to 0.':
      match?match.grade+' · '+match.remark:'Enter a score from 0 to 100.';
    const weights=draftWeights();
    el('annualWeights').hidden=el('annualMethod').value==='EQUAL';
    const average=annualPreview_(annualInputs('sample'),weights);
    el('annualPreview').textContent=!weights?'Check the percentages. They must add up to 100%.':
      average===null?'Enter three scores between 0 and 100.':'Annual score ≈ '+average.toFixed(2)+' / 100';
    el('saveGrades').disabled=!bands || !gradeDirty || !weights;
    el('gradeStatus').textContent=gradeDirty?'Unsaved changes.':el('gradeStatus').textContent;
  }
  function renderGrades(bands,dirty){
    gradeDirty=dirty;
    gradeDraft=bands.map(b=>({...b}));
    el('gradeRows').textContent='';
    gradeDraft.forEach((band,index)=>{
      const row=document.createElement('div');
      row.className='gradeRow';
      for(const [key,title] of [['minimum','Minimum'],['grade','Grade'],['remark','Remark']]){
        const label=document.createElement('label'),input=document.createElement('input');
        label.textContent=title;
        if(key==='minimum'){input.type='number';input.min=0;input.max=100;input.step='any'}
        else input.maxLength=key==='grade'?20:150;
        input.value=band[key]??'';
        input.oninput=()=>{
          band[key]=key==='minimum'?(input.value===''?null:Number(input.value)):input.value;
          gradeDirty=true;
          previewGrade();
        };
        label.appendChild(input);
        row.appendChild(label);
      }
      const remove=document.createElement('button');
      remove.type='button';
      remove.textContent='Remove';
      remove.disabled=gradeDraft.length===1;
      remove.onclick=()=>renderGrades(gradeDraft.filter((_,i)=>i!==index),true);
      row.appendChild(remove);
      el('gradeRows').appendChild(row);
    });
    previewGrade();
  }
  async function requestGrades(change){
    if(gradeBusy || !token || pending) return;
    const section=el('gradeSection').value || 'ALL',status=el('gradeStatus');
    if(!change && gradeDirty && !window.confirm('Discard unsaved grading changes?')){
      el('gradeSection').value=gradeData.section;
      return;
    }
    const epoch=++gradeEpoch;
    gradeBusy=el('gradeFields').disabled=el('gradeSection').disabled=el('reloadGrades').disabled=true;
    status.textContent=change?'Saving…':'Loading grading rules…';
    try{
      const reply=await portalCall('ownerGrading',token,section,change);
      if(epoch!==gradeEpoch) return;
      if(reply?.error==='ACCESS_DENIED') return reset('Access expired. Sign in again.');
      if(!reply?.ok){
        const messages={INVALID_WEIGHTS:'Check the annual percentages.',NO_TERM:'Set a current term first.',CLOSED:'This term is closed.',
          CONFLICT:'The term or rules changed. Reload before editing.',INVALID:'Check your grade names, remarks and minimum scores.'};
        status.textContent=messages[reply?.error]||'Could not confirm grading rules. Reload to verify.';
        return;
      }
      gradeData=reply.state;
      el('gradeInfo').textContent=gradeData.period+' · Version '+gradeData.number+' · '+
        (gradeData.source==='ALL'?'Whole school':gradeData.source);
      el('annualMethod').value=gradeData.method||'EQUAL';
      for(const i of [1,2,3]) el('weight'+i).value=gradeData.method==='WEIGHTED'?gradeData.weights[i-1]:'';
      renderGrades(gradeData.bands,false);
      status.textContent=reply.auditWarning?'Saved. Activity log unavailable.':reply.unchanged?'No changes.':change?'Grading rules saved.':'Rules loaded.';
    }catch{
      if(epoch===gradeEpoch) status.textContent='Could not confirm grading rules. Reload to verify.';
    }finally{
      if(epoch===gradeEpoch){
        if(gradeData) el('gradeSection').value=gradeData.section;
        gradeBusy=el('gradeSection').disabled=el('reloadGrades').disabled=false;
        el('gradeFields').disabled=!gradeData;
      }
    }
  }
  el('grading').ontoggle=()=>{if(el('grading').open && !gradeData) return requestGrades(null)};
  el('reloadGrades').onclick=el('gradeSection').onchange=()=>requestGrades(null);
  el('gradeScore').oninput=previewGrade;
  el('annualMethod').onchange=()=>{gradeDirty=true;previewGrade()};
  for(const i of [1,2,3]){
    el('weight'+i).oninput=el('annualMethod').onchange;
    el('sample'+i).oninput=previewGrade;
  }
  el('addGrade').onclick=()=>renderGrades([{minimum:null,grade:'',remark:''},...gradeDraft],true);
  el('defaultGrades').onclick=()=>{
    if(!gradeDirty || window.confirm('Replace your draft with A1–F9 defaults?')) renderGrades(gradeData.defaults,true);
  };
  el('saveGrades').onclick=()=>{
    const bands=validBands_(gradeDraft);
    const weights=draftWeights(),method=el('annualMethod').value;
    if(gradeData && bands && weights && gradeDirty && window.confirm('Save grading and annual rules for '+
      (gradeData.section==='ALL'?'the whole school':gradeData.section)+' from '+gradeData.period+' onward?'))
      return requestGrades({version:gradeData.version,bands,method,weights});
  };
