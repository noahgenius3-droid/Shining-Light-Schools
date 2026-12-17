let boardData=null,boardEpoch=0,boardSaving=false,boardRows=[];
  function clearBoard(){
    boardEpoch++;boardData=null;boardSaving=false;boardRows=[];
    el('boardBody').hidden=true;el('boardBody').disabled=false;
    el('boardReload').disabled=false;
    el('boardMode').value='term';el('boardFind').value='';
    el('boardRules').open=el('boardDecisions').open=false;
    for(const key of ['Period','Class','Pupil','Choice','Dept','Advice','Stats','Hint','Message','Table','Year'])
      el('board'+key).textContent='';
  }
  function drawBoard(){
    const v=boardData;
    if(!v) return;
    const mode=el('boardMode').value,history=mode==='history',annual=mode==='annual';
    const format=n=>n==null?'Pending':Number(n).toFixed(v.rules.decimals);
    const subjects=new Map(v.pupils.flatMap(p=>p.cells.map(c=>[c.sid,c.name])));
    const q=el('boardFind').value.toLowerCase().trim();
    const header=['Pupil','Admission','Department'];
    if(history) header.push('Subject',...['First','Second','Third'].slice(0,v.at+1),'Annual','Grade','Annual position');
    else header.push(...subjects.values(),'Total','Possible','Average %','Grade','Passed','Failed','Position','Group size',...(annual?['Advice','Decision']:[]));
    boardRows=[header];
    for(const p of v.pupils){
      if(!(p.name+' '+p.admission).toLowerCase().includes(q)) continue;
      const start=[p.name,p.admission,p.department||'—'];
      if(history){
        for(const c of p.cells) boardRows.push([...start,c.name,...c.scores.map(format),format(c.annual),c.annualGrade,c.annualPosition??'—']);
        continue;
      }
      const s=p[mode],row=[...start];
      for(const sid of subjects.keys()){
        const c=p.cells.find(x=>x.sid===sid);
        if(!c){row.push('—');continue}
        const pos=annual?c.annualPosition:c.position;
        row.push([format(annual?c.annual:c.score),annual?c.annualGrade:c.grade,pos?'#'+pos:''].filter(Boolean).join(' · '));
      }
      row.push(format(s?.total),100*p.cells.length,format(s?.average),s?.grade||'',s?.passed??'',s?.failed??'',s?.position??'—',p.size);
      if(annual) row.push(p.recommendation,p.decision||'Pending');
      boardRows.push(row);
    }
    const table=el('boardTable');table.textContent='';
    boardRows.forEach((row,i)=>{
      const tr=regNode(table,'tr','');
      for(const value of row) regNode(tr,i?'td':'th',String(value));
    });
    el('boardCsv').disabled=boardRows.length<2;
    el('boardHint').textContent=boardRows.length<2?'No matching records.':history?
      'Annual scores require all three terms. Weights · '+v.weights.join(' / '):
      'Subject cells show score, grade and position (#). A dash means not applicable or unranked. Scroll across for totals.';
  }
  function boardAdvice(){
    const v=boardData,p=v.pupils.find(x=>x.id===el('boardPupil').value);
    const choice=el('boardChoice').value;
    const dept=choice==='PROMOTE'?v.senior:choice==='REPEAT'&&v.section==='Senior Secondary';
    el('boardDeptLabel').hidden=!dept;
    el('boardAdvice').textContent=p?'Recommendation · '+p.recommendation+' · '+(p.decision|| (p.placed?'Already enrolled':'Awaiting management decision')):'';
    el('boardDecide').disabled=!p||!!p.decision||p.placed||!choice||(!v.year&&choice!=='GRADUATE')||(dept&&!el('boardDept').value);
  }
  function showBoard(v){
    boardData=v;
    el('boardBody').hidden=false;
    el('boardPeriod').textContent=v.period;
    periodChoices('boardClass',v.classes,v.classId);
    const r=v.rules;
    el('boardStats').textContent=v.pupils.filter(p=>p.term).length+' of '+v.pupils.length+' complete this term · '+(r.scope==='CLASS'?'Class':'Department')+
      ' ranking · Ties '+(r.tie==='DENSE'?'1, 1, 2':'1, 1, 3')+(v.locked?' · Locked':'')+
      (v.at===2?' · '+v.pupils.filter(p=>p.annual).length+' annual results complete':'');
    el('boardRules').hidden=!v.owner;
    el('boardRuleTitle').textContent=v.section+' · Ranking and promotion rules';
    for(const key of ['Scope','Tie','Decimals','Threshold','Passes']) el('board'+key).value=r[key.toLowerCase()];
    el('boardSubject').checked=r.subject;el('boardOverall').checked=r.overall;
    el('boardApply').disabled=v.locked;
    el('boardSave').hidden=!v.manager;
    el('boardSave').disabled=!v.ready||v.locked||v.pupils.some(p=>p.decision);
    el('boardDecisions').hidden=!v.manager||!v.annualReady;
    el('boardYear').textContent=(!v.next&&!v.terminal?'No automatic progression path for this custom class. ':'')+(v.year?'Next session · '+v.year:'Create the next session in Settings before placing pupils.')+' Save annual results first. Confirmed decisions are final here.';
    const blank={id:'',name:'Choose…'};
    periodChoices('boardPupil',[blank,...v.pupils.map(p=>({id:p.id,name:p.name+' · '+p.admission}))],'');
    periodChoices('boardChoice',[blank,...(v.next?[{id:'PROMOTE',name:'Promote to '+v.next}]:[]),{id:'REPEAT',name:'Repeat current class'},...(v.terminal?[{id:'GRADUATE',name:'Graduate'}]:[])],'');
    periodChoices('boardDept',[blank,...v.departments],'');
    boardAdvice();drawBoard();
  }
  async function boardRequest(classId,change=null){
    if(!token||boardSaving) return;
    const epoch=++boardEpoch;
    boardSaving=!!change;
    el('boardReload').disabled=el('boardBody').disabled=true;
    el('boardMessage').textContent=change?'Saving…':'Calculating results…';
    try{
      const reply=await portalCall('ownerBroadsheet',token,classId,change);
      if(epoch!==boardEpoch) return;
      if(!reply.ok){
        const errors={ACCESS_DENIED:'This class is unavailable to your account.',CONFLICT:'Results changed. Reload and review again.',NO_TERM:'Set an active term in Settings.',
          LOCKED:'This section or class has locked results or decisions.',SAVE_FIRST:'Save the latest annual results first.',DUPLICATE:'A decision or placement already exists.',
          INVALID:'Check your entries.',INCOMPLETE:'Complete the required scores first.',NEXT_YEAR:'Create the next session first.',DEPARTMENT:'Choose a department.'};
        if(!change||['ACCESS_DENIED','CONFLICT'].includes(reply.error)) clearBoard();
        el('boardMessage').textContent=errors[reply.error]||'Unable to verify results. Reload before retrying.';
        return;
      }
      showBoard(reply.state);
      el('boardMessage').textContent=change?({rules:'Section rules saved. Recalculate and save affected classes.',save:reply.state.annualReady?'Term and annual results saved.':'Term results saved.',decide:'Decision recorded.'})[change.action]:'';
    }catch{
      if(epoch===boardEpoch){clearBoard();el('boardMessage').textContent='Connection interrupted. Reload to verify the latest records.'}
    }finally{
      if(epoch===boardEpoch){boardSaving=false;el('boardReload').disabled=el('boardBody').disabled=false}
    }
  }
  el('boardClass').onchange=()=>{el('boardFind').value='';return boardRequest(el('boardClass').value)};
  el('boardReload').onclick=()=>boardRequest(boardData?.classId||'');
  el('boardFind').oninput=el('boardMode').onchange=drawBoard;
  el('boardPupil').onchange=()=>{el('boardChoice').value=el('boardDept').value='';boardAdvice()};
  el('boardChoice').onchange=el('boardDept').onchange=boardAdvice;
  el('boardApply').onclick=()=>{
    const rules={scope:el('boardScope').value,tie:el('boardTie').value,subject:el('boardSubject').checked,overall:el('boardOverall').checked};
    for(const key of ['Decimals','Threshold','Passes']){
      const field=el('board'+key);
      if(!field.value||!field.checkValidity()){el('boardMessage').textContent='Enter valid rounding, minimum average and pass requirements.';field.focus();return}
      rules[key.toLowerCase()]=Number(field.value);
    }
    if(window.confirm('Apply these rules to all '+boardData.section+' classes from this term?'))
      return boardRequest(boardData.classId,{action:'rules',rules,version:boardData.version});
  };
  el('boardSave').onclick=()=>boardRequest(boardData.classId,{action:'save',version:boardData.version});
  el('boardDecide').onclick=()=>{
    const label=id=>el(id).selectedOptions[0].textContent;
    if(window.confirm(label('boardPupil')+' — '+label('boardChoice')+(el('boardDeptLabel').hidden?'':' · '+label('boardDept'))+'. Confirm this final decision?'))
      return boardRequest(boardData.classId,{action:'decide',version:boardData.version,pupil:el('boardPupil').value,decision:el('boardChoice').value,department:el('boardDept').value});
  };
  el('boardCsv').onclick=()=>{
    const quote=x=>'"'+String(x).replace(/^(?=\s*[=+@-])/,"'").replace(/"/g,'""')+'"';
    const csv=boardRows.map(row=>row.map(quote).join(',')).join('\r\n');
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}));
    link.download='Broadsheet-'+boardData.classId+'-'+el('boardMode').value+'.csv';
    link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
  };
