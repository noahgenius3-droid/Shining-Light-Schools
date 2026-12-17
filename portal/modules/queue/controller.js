let queueData=null,queueEpoch=0;
  function clearQueue(){
    clearScoreEditor();
    queueData=null;
    queueEpoch++;
    for(const key of ['queueTeacher','queueClass','queueCards','queueMessage','queueDeadline']) el(key).textContent='';
    el('queueTerm').textContent='Score sheets';
    el('queueFilter').value=el('queueSearch').value='';
    el('queueContent').hidden=true;
    el('queueRefresh').disabled=false;
  }
  function drawQueue(){
    if(!queueData) return;
    const teacher=el('queueTeacher').value,cls=el('queueClass').value;
    const filter=el('queueFilter').value,query=el('queueSearch').value.trim().toLowerCase();
    const rows=queueData.rows.filter(r=>(!teacher||teacher===(r.teacherId||'unassigned'))&&
      (!cls||cls===r.classId)&&r.subject.toLowerCase().includes(query));
    const done=rows.filter(r=>r.locked).length;
    el('queueTotal').textContent=rows.length;
    el('queueDone').textContent=done;
    el('queueOpen').textContent=rows.length-done;
    el('queueIssues').textContent=rows.filter(r=>r.issues.length).length;
    const shown=rows.filter(r=>!filter||filter===r.status||filter==='open'&&!r.locked||
      filter==='done'&&r.locked||filter==='issues'&&r.issues.length);
    const cards=el('queueCards');
    cards.textContent='';
    for(const row of shown){
      const card=regNode(cards,'article','');
      const badge=regNode(card,'span',accountLabel(row.status));
      badge.className=row.locked?'sheetLocked':'sheetOpen';
      regNode(card,'h3',row.className+' · '+row.subject);
      regNode(card,'p',row.teacher||'No eligible teacher');
      regNode(card,'strong',row.complete+' of '+row.total+' students with both marks');
      if(row.total){
        const meter=regNode(card,'progress','');
        meter.max=row.total;
        meter.value=row.complete;
        meter.setAttribute('aria-label',row.className+' '+row.subject+' completed scores');
      }
      if(!row.issues.length) regButton(card,queueData.owner||row.locked?'Review sheet':'Enter scores',()=>{
        window.scrollTo(0,0);
        return requestSheet({classId:row.classId,subjectId:row.subjectId});
      });
      for(const issue of row.issues) regNode(card,'p',issue).className='sheetIssue';
    }
    el('queueMessage').textContent=!queueData.rows.length?(queueData.owner?
      'No score sheets yet. Allocate active subjects to classes in Subjects.':'No current subject assignments.'):
      !shown.length?'No sheets match these filters.':'Showing '+shown.length+' of '+rows.length+' sheets';
  }
  async function loadQueue(){
    if(!token||pending) return;
    clearQueue();
    const epoch=queueEpoch;
    el('queueRefresh').disabled=true;
    el('queueMessage').textContent='Loading score sheets…';
    try{
      const data=await portalCall('ownerScoreQueue',token);
      if(epoch!==queueEpoch) return;
      if(data?.error==='ACCESS_DENIED') return reset('Score sheet access unavailable. Sign in again.');
      if(data?.error==='NO_TERM'){
        el('queueMessage').textContent='Choose a current session and term in Settings first.';
        return;
      }
      if(!data?.ok) throw Error();
      queueData=data;
      el('queueTerm').textContent=data.year+' · '+data.term;
      el('queueDeadline').textContent=data.deadline?'Submission deadline · '+data.deadline+
        (data.deadline<data.today?' · Passed':data.deadline===data.today?' · Due today':''):'Submission deadline not set';
      const classes=new Map(),teachers=new Map();
      for(const r of data.rows){
        classes.set(r.classId,r.className);
        teachers.set(r.teacherId||'unassigned',r.teacher||'No eligible teacher');
      }
      const options=map=>Array.from(map,([id,name])=>({id,name}));
      regOption('queueClass',options(classes),'All classes');
      regOption('queueTeacher',options(teachers),'All teachers');
      el('queueTeacherLabel').hidden=!data.owner;
      el('queueContent').hidden=false;
      drawQueue();
    }catch{
      if(epoch===queueEpoch) el('queueMessage').textContent='Could not load score sheets. Try refreshing.';
    }finally{if(epoch===queueEpoch) el('queueRefresh').disabled=false}
  }
  el('queueRefresh').onclick=loadQueue;
  el('queueClass').onchange=el('queueTeacher').onchange=el('queueFilter').onchange=drawQueue;
  el('queueSearch').oninput=drawQueue;
