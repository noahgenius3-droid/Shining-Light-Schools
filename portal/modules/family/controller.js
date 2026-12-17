let familyData=null,familyEpoch=0,familyChild='',familyWindow=null;
  function familyHideResult(){
    el('familyResult').hidden=true;
    el('familyFull').open=false;
    for(const part of ['Term','Metrics','Scores','Remarks','Paper']) el('family'+part).textContent='';
    if(familyWindow&&!familyWindow.closed) familyWindow.close();
    familyWindow=null;
  }
  function clearFamily(){
    familyEpoch++;familyData=null;familyChild='';
    familyHideResult();
    el('familyPanel').hidden=el('familyFields').hidden=true;
    el('workspace').hidden=false;
    for(const part of ['Name','Children','Period','Message','Identity']) el('family'+part).textContent='';
  }
  function familySelect(child){
    familyHideResult();
    familyChild=child.id;
    for(const button of el('familyChildren').children) button.setAttribute('aria-pressed',String(button.value===child.id));
    el('familyName').textContent=child.name;
    el('familyIdentity').textContent=[child.admission,child.className].filter(Boolean).join(' · ');
    el('familyPicker').hidden=!child.reports.length;
    el('familyMessage').textContent=child.reports.length?'Choose a term to view the published result.':'No published reports for this pupil yet.';
    periodChoices('familyPeriod',[{id:'',name:'Select a report'},...child.reports.map(r=>({id:r.id,
      name:[r.year,r.term,r.className,r.current?'Current term':''].filter(Boolean).join(' · ')}))],'');
  }
  function familyRender(v){
    familyData={children:v.children,parent:v.parent};
    el('familyTitle').textContent=v.parent?'Family results':'My results';
    el('familyFields').hidden=!v.children.length;
    const list=el('familyChildren');list.textContent='';list.hidden=!v.parent;
    if(!v.children.length){
      el('familyMessage').textContent='No linked children. Please contact the school office.';
      return;
    }
    for(const child of v.children){
      regButton(list,child.name+' · '+child.admission,()=>familySelect(child));
      list.lastChild.value=child.id;
    }
    const selected=v.children.find(c=>v.reportId&&c.reports.some(r=>r.id===v.reportId))||
      v.children.find(c=>c.id===familyChild)||v.children[0];
    familySelect(selected);
    if(!v.card) return;
    const c=v.card,t=c.term;
    el('familyPeriod').value=v.reportId;
    el('familyMessage').textContent='';
    el('familyResult').hidden=false;
    el('familyTerm').textContent=c.period+' · '+c.cls;
    const format=n=>Number.isFinite(n)?Number(n.toFixed(c.decimals)):'—';
    const metrics=[['Total',format(t.total)+' / '+c.cells.length*100],['Average',format(t.average)+'%'],['Grade',t.grade]];
    if(t.position) metrics.push(['Position',t.position+' / '+c.size]);
    if(c.annual) metrics.push(['Annual average',format(c.annual.average)+'%']);
    for(const [key,value] of metrics) regNode(regNode(el('familyMetrics'),'div',key),'strong',value);
    for(const cell of c.cells){
      const row=regNode(el('familyScores'),'article','');
      const subject=regNode(row,'div',cell.name);
      regNode(subject,'small','CA '+cell.ca+' / 40 · Exam '+cell.exam+' / 60'+(cell.position?' · Position '+cell.position:''));
      regNode(row,'b',format(cell.score)+' · '+cell.grade);
    }
    for(const [title,value] of [['Class teacher',c.teacherRemark],[c.section==='Primary'?'Head teacher':'Principal',c.managementRemark],['Next term begins',c.resume]]){
      if(value){regNode(el('familyRemarks'),'strong',title);regNode(el('familyRemarks'),'p',value)}
    }
    el('familyPaper').innerHTML=cardMarkup(c,'',reportLogo());
  }
  async function familyLoad(id,print=false){
    if(!token||el('familyPanel').hidden) return;
    const epoch=++familyEpoch;
    familyHideResult();
    const popup=print?window.open('','_blank'):null;
    familyWindow=popup;
    el('familyFields').disabled=el('familyReload').disabled=true;
    el('familyMessage').textContent='Checking published results…';
    try{
      const reply=await portalCall('ownerFamily',token,id);
      if(epoch!==familyEpoch) return;
      if(!reply.ok||id&&reply.state.reportId!==id) throw Error();
      familyWindow=null;
      familyRender(reply.state);
      if(print){
        if(!popup){el('familyMessage').textContent='Allow pop-ups to open the print preview.';return}
        familyWindow=popup;
        const doc=popup.document;doc.title='Shining Light report';doc.body.style.margin='0';
        regNode(doc.head,'style',el('cardStyle').textContent);
        doc.body.innerHTML=el('familyPaper').innerHTML;
        await waitForReportImages(doc);
        if(epoch!==familyEpoch||popup.closed) return;
        popup.focus();popup.print();
        el('familyMessage').textContent='Choose Save as PDF or a printer. Keep the report private.';
      }
    }catch{
      if(popup&&!popup.closed) popup.close();
      if(epoch!==familyEpoch) return;
      familyHideResult();familyData=null;
      el('familyFields').hidden=true;
      for(const key of ['Children','Period','Name','Identity']) el('family'+key).textContent='';
      el('familyMessage').textContent='Results unavailable. Refresh to check access or contact the school office.';
    }finally{
      if(epoch===familyEpoch) el('familyFields').disabled=el('familyReload').disabled=false;
    }
  }
  el('familyReload').onclick=()=>familyLoad('');
  el('familyPeriod').onchange=()=>familyLoad(el('familyPeriod').value);
  el('familyPrint').onclick=()=>familyLoad(el('familyPeriod').value,true);
