let reportSaving=false,reportBusy=false,reportEpoch=0,reportData=null,approvalView=false;
  function cardMarkup(c,status,logo){
    const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
    const img=(src,cls='')=>src===reportLogo()?'<img class="'+cls+'" alt="" src="'+reportLogo()+'">':/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(src)?'<img class="'+cls+'" alt="" src="'+src+'">':'';
    const num=n=>Number.isFinite(n)?Number(n.toFixed(c.decimals)):'';
    const cap=x=>'<div class="cap">'+x+'</div>';
    const line=(title,x)=>'<div class="line"><b>'+title+'</b> '+esc(x)+'</div>';
    function table(head,rows,matrix=false){
      const cells=(row,tag)=>'<tr>'+row.map((x,i)=>'<'+tag+'>'+(matrix&&tag==='th'&&i?'<span>'+esc(x)+'</span>':esc(x))+'</'+tag+'>').join('')+'</tr>';
      return '<table class="'+(matrix?'matrix':'')+'"><thead>'+cells(head,'th')+'</thead><tbody>'+rows.map(r=>cells(r,'td')).join('')+'</tbody></table>';
    }
    const [green,deeds,red,bad,clean,comments,remarks]=c.conduct;
    const [school]=c.attendance;
    const signer=(label,s)=>'<div><b>'+label+'</b>'+img(s?.image)+'<div>'+esc(s?.name)+' '+esc(s?.date)+'</div></div>';
    const scores=[];
    for(let i=0;i<c.cells.length;i+=16){
      const group=c.cells.slice(i,i+16);
      const row=(label,f)=>[label,...group.map(f)];
      scores.push(table(['Marks obtainable',...group.map(x=>x.name)],[
        row('Continuous assessment /40',x=>x.ca),row('Examination /60',x=>x.exam),
        row('Total /100',x=>num(x.score)),row('Grade',x=>x.grade),row('Subject position',x=>x.position),
        row('Second term /100',x=>num(x.scores[1])),row('First term /100',x=>num(x.scores[0])),
        row('Annual score /100',x=>num(x.annual)),row('Teacher signature',()=> '')],true));
    }
    const events=['Indoor Games','Ball Games','Combative Games','Track','Jumps','Throws','Swimming','Weight Lifting'];
    const level=name=>c.sports.find(r=>String(r[0]).toLowerCase()===name.toLowerCase())?.[1]||'';
    const other=c.sports.filter(r=>!events.some(e=>e.toLowerCase()===String(r[0]).toLowerCase()));
    const manager=c.section==='Primary'?'Head teacher':'Principal';
    const summary=s=>s?'Total '+num(s.total)+' / '+c.cells.length*100+'   ·   Average '+num(s.average)+'%   ·   Grade '+s.grade+'   ·   Position '+(s.position??'—')+' / '+c.size:'Pending';
    return '<article class="slsPaper">'+img(c.logo||logo,'watermark')+
      (status?'<div class="draft">'+esc(status)+' · REVIEW COPY</div>':'')+
      '<div class="paperHead">'+img(c.logo||logo)+'<div><strong>'+esc(c.school.toUpperCase())+'</strong>'+
      (c.section==='Primary'?'':'<b>(An Arm of Shining Light Schools)</b><br>')+esc(c.address)+'</div></div>'+
      '<div class="paperTitle">Report card for '+esc(c.section)+' · '+esc(c.period)+'</div>'+
      table(['Student’s name','Admission no.','Class / department','Sex','Date of birth'],[[c.name,c.admission,[c.cls,c.department].filter(Boolean).join(' · '),c.gender,c.dob]])+
      cap('1. Attendance (regularity and punctuality)')+table(['Attendance','School','Sports','Other activities'],
        ['Times opened / held','Times present','Times punctual','Times absent'].map((k,i)=>[k,...c.attendance.map(a=>a[i])]))+
      cap('2. Conduct')+table(['Green count','Exemplary deed','Red count','Misconduct','Cleanliness'],[[green,deeds,red,bad,clean]])+
      line('Comments',comments)+line('Remarks',remarks)+cap('3. Physical development, health and hygiene')+
      table(['Start height (m)','End height (m)','Start weight (kg)','End weight (kg)','Illness days','Nature of illness'],[c.health])+
      cap('4. Performance in subjects')+line('Term',summary(c.term)+'   ·   Attendance '+(school[0]?num(school[1]*100/school[0])+'%':'—'))+
      (c.annual?line('Annual',summary(c.annual)):'')+scores.join('')+
      cap('5. Sports')+table(['Events',...events],[['Level attained',...events.map(level)]])+
      (other.length?table(['Activity','Level'],other.map(r=>r.slice(0,2))):'')+
      line('Comments',c.sports.filter(r=>r[2]).map(r=>r[0]+' — '+r[2]).join(' · '))+
      cap('6. Clubs, youth organisations etc.')+table(['Organisation','Office held','Significant contribution'],c.clubs.length?c.clubs:[['','','']])+
      line('Class teacher’s comments',c.teacherRemark)+line(manager+'’s comments',c.managementRemark)+
      line('Parent / guardian',c.guardian+'                  Signature ____________________')+
      line('Next term begins',c.resume)+'<div class="signers">'+signer('Class teacher’s signature',c.teacher)+signer(manager+'’s signature',c.management)+
      '<div>'+(img(c.stamp,'seal')||'School stamp')+'</div></div></article>';
  }
  function reportLogo(){
    return new URL('assets/crest.jpeg',document.baseURI).href;
  }
  function clearReports(){
    reportEpoch++;reportData=null;reportBusy=reportSaving=false;
    el('reportBody').hidden=el('reportDetail').hidden=true;
    el('reportBody').disabled=el('reportRefresh').disabled=false;
    for(const key of ['Class','Pupil','Status','Period','State','Issues','Preview','Actions','Count']) el('report'+key).textContent='';
    el('reportSign').value=el('reportNote').value=el('reportFilter').value='';
  }
  function reportList(){
    const filter=el('reportFilter').value;
    const list=reportData.pupils.filter(p=>!filter||p.status===filter||p.release===filter);
    const printable=reportData.pupils.filter(p=>p.print).length;
    el('reportCount').textContent=list.length+' shown · '+printable+' eligible for class printing. Class printing includes all eligible pupils across filters.';
    periodChoices('reportPupil',[{id:'',name:'Select a pupil'},...list.map(p=>({id:p.id,name:p.name+' · '+p.admission+' · '+p.status}))],reportData.detail?.id);
    el('reportBatch').disabled=!printable;
  }
  function showReports(v){
    const initial=!reportData;
    reportData=v;
    el('reportBody').hidden=false;
    el('reportPeriod').textContent=v.period;
    periodChoices('reportClass',v.classes,v.classId);
    if(initial) el('reportFilter').value=approvalView?'SUBMITTED':'';
    const d=v.detail;
    if(d&&![d.status,d.release,''].includes(el('reportFilter').value)) el('reportFilter').value='';
    reportList();
    el('reportDetail').hidden=!d;
    el('reportSign').value=el('reportNote').value='';
    const actions=el('reportActions'),preview=el('reportPreview');
    actions.textContent=preview.textContent='';
    if(!d) return;
    el('reportState').textContent=d.name+' · '+d.status+' · '+d.release;
    el('reportIssues').textContent=[d.reason,d.missing.length?'Check '+d.missing.join(', '):''].filter(Boolean).join(' · ');
    const submit=d.canSubmit&&['DRAFT','RETURNED','REJECTED','REVIEW_REQUIRED'].includes(d.status);
    const approve=d.canManage&&d.status==='SUBMITTED',approved=d.status==='APPROVED';
    el('reportNoteBox').hidden=!d.canManage||(!approved&&!approve);
    el('reportSignBox').hidden=!(submit||approve);
    const button=(label,action,disabled=false)=>{
      regButton(actions,label,()=>reportAction(action,label));
      actions.lastChild.disabled=disabled;
    };
    if(submit) button('Submit for approval','SUBMIT',!!d.missing.length);
    if(approve) button('Approve report','APPROVE',!!d.missing.length);
    if(d.canManage&&(approve||approved)) button('Return for correction','RETURN');
    if(d.canManage&&approved){
      if(d.release!=='PUBLISHED') button(d.release==='WITHHELD'?'Release and publish':'Publish','PUBLISH');
      if(d.release!=='WITHHELD') button('Withhold','WITHHOLD');
    }
    if(d.print) regButton(actions,'Print / Save PDF',()=>printReports([d.id]));
    if(d.card) preview.innerHTML=cardMarkup(d.card,d.print?'':d.release==='WITHHELD'?'WITHHELD':d.status,reportLogo());
  }
  function reportRpc(target,change){
    return portalCall('ownerReports',token,target,change||null);
  }
  async function reportAction(action,label){
    const v=reportData,d=v.detail,note=el('reportNote').value.trim();
    if(['RETURN','APPROVE','WITHHOLD'].includes(action)&&!note){el('reportStatus').textContent='Enter the management comment or reason first.';return}
    if(!window.confirm(label+' for '+d.name+'?')) return;
    const file=el('reportSign').files[0];
    let signature='';
    if(file&&['SUBMIT','APPROVE'].includes(action)){
      if(file.size>175*1024||!['image/jpeg','image/png'].includes(file.type)){el('reportStatus').textContent='Use a PNG or JPEG up to 175 KB.';return}
      try{signature=await new Promise((resolve,reject)=>{
        const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file);
      })}catch{el('reportStatus').textContent='Could not read the signature.';return}
    }
    if(reportData!==v) return;
    return requestReports({classId:v.classId,pupil:d.id},{action,version:d.version,note:['RETURN','APPROVE','WITHHOLD'].includes(action)?note:'',signature});
  }
  async function requestReports(target,change=null){
    if(!token||reportBusy) return;
    const epoch=++reportEpoch;reportSaving=!!change;
    reportBusy=el('reportBody').disabled=el('reportRefresh').disabled=true;
    el('reportStatus').textContent=change?'Saving decision…':'Loading reports…';
    try{
      const reply=await reportRpc(target,change);
      if(epoch!==reportEpoch) return;
      if(!reply.ok){
        const errors={ACCESS_DENIED:'Report access unavailable.',CONFLICT:'Report changed. Reload and review again.',INCOMPLETE:'Complete missing records or return for correction.',SIGNATURE:'Invalid signature image.',NOTE:'Check the comment or reason.',SEPARATE:'A different manager must approve this report.'};
        if(!change||['ACCESS_DENIED','CONFLICT'].includes(reply.error)) clearReports();
        el('reportStatus').textContent=errors[reply.error]||'Could not verify the report. Reload to check its status.';
        return;
      }
      showReports(reply.state);
      el('reportStatus').textContent=change?'Report updated.':'';
    }catch{if(epoch===reportEpoch){clearReports();el('reportStatus').textContent='Report unavailable. Reload to retry.'}}
    finally{if(epoch===reportEpoch) reportSaving=reportBusy=el('reportBody').disabled=el('reportRefresh').disabled=false}
  }
  async function printReports(ids){
    if(reportBusy||!ids.length) return;
    const popup=window.open('','_blank');
    if(!popup){el('reportStatus').textContent='Allow pop-ups to open print preview.';return}
    const epoch=reportEpoch;
    reportBusy=el('reportBody').disabled=el('reportRefresh').disabled=true;
    try{
      const doc=popup.document;
      doc.title='Shining Light reports';doc.body.style.margin='0';
      regNode(doc.head,'style',el('cardStyle').textContent);
      const logo=reportLogo();
      for(let i=0;i<ids.length;i+=5){
        el('reportStatus').textContent='Preparing '+(i+1)+' of '+ids.length+'…';
        const result=await reportRpc({classId:reportData.classId,batch:ids.slice(i,i+5)});
        if(!result.ok||epoch!==reportEpoch||popup.closed) throw Error();
        for(const card of result.cards) doc.body.insertAdjacentHTML('beforeend',cardMarkup(card,'',logo));
      }
      await waitForReportImages(doc);
      if(epoch!==reportEpoch) throw Error();
      popup.focus();popup.print();
      el('reportStatus').textContent='Choose Save as PDF or your printer. Close the preview after use.';
    }catch{
      popup.close();
      if(epoch===reportEpoch) el('reportStatus').textContent='Printing stopped. Reload to check approvals and withheld reports.';
    }finally{if(epoch===reportEpoch) reportSaving=reportBusy=el('reportBody').disabled=el('reportRefresh').disabled=false}
  }
  el('reportRefresh').onclick=()=>requestReports({classId:reportData?.classId||''});
  el('reportClass').onchange=()=>requestReports({classId:el('reportClass').value});
  el('reportPupil').onchange=()=>requestReports({classId:reportData.classId,pupil:el('reportPupil').value});
  el('reportFilter').onchange=()=>showReports({...reportData,detail:null});
  el('reportBatch').onclick=()=>printReports(reportData.pupils.filter(p=>p.print).map(p=>p.id));

function waitForReportImages(doc){
  return Promise.all(Array.from(doc.images,image=>new Promise((resolve,reject)=>{
    const finish=()=>image.naturalWidth?resolve():reject(Error('Report image unavailable'));
    if(image.complete) finish();
    else{
      image.addEventListener('load',finish,{once:true});
      image.addEventListener('error',finish,{once:true});
    }
  })));
}
