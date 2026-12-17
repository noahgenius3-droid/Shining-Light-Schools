const scoreHeaders=['admission','name','ca','exam','sheetKey'];
  const scoreParts={"[Content_Types].xml":"<Types xmlns=\"http://schemas.openxmlformats.org/package/2006/content-types\"><Default Extension=\"rels\" ContentType=\"application/vnd.openxmlformats-package.relationships+xml\"/><Default Extension=\"xml\" ContentType=\"application/xml\"/><Override PartName=\"/xl/workbook.xml\" ContentType=\"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml\"/><Override PartName=\"/xl/worksheets/sheet1.xml\" ContentType=\"application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml\"/><Override PartName=\"/xl/styles.xml\" ContentType=\"application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml\"/></Types>","_rels/.rels":"<Relationships xmlns=\"http://schemas.openxmlformats.org/package/2006/relationships\"><Relationship Id=\"rId1\" Type=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument\" Target=\"xl/workbook.xml\"/></Relationships>","xl/workbook.xml":"<workbook xmlns=\"http://schemas.openxmlformats.org/spreadsheetml/2006/main\" xmlns:r=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships\"><sheets><sheet name=\"scores\" sheetId=\"1\" r:id=\"rId1\"/></sheets></workbook>","xl/_rels/workbook.xml.rels":"<Relationships xmlns=\"http://schemas.openxmlformats.org/package/2006/relationships\"><Relationship Id=\"rId1\" Type=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet\" Target=\"worksheets/sheet1.xml\"/><Relationship Id=\"rId2\" Type=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles\" Target=\"styles.xml\"/></Relationships>","xl/styles.xml":"<styleSheet xmlns=\"http://schemas.openxmlformats.org/spreadsheetml/2006/main\"><fonts count=\"2\"><font><sz val=\"11\"/><name val=\"Calibri\"/></font><font><b/><color rgb=\"FFFFFFFF\"/><sz val=\"11\"/><name val=\"Calibri\"/></font></fonts><fills count=\"3\"><fill><patternFill patternType=\"none\"/></fill><fill><patternFill patternType=\"gray125\"/></fill><fill><patternFill patternType=\"solid\"><fgColor rgb=\"FF006B43\"/><bgColor indexed=\"64\"/></patternFill></fill></fills><borders count=\"1\"><border/></borders><cellStyleXfs count=\"1\"><xf numFmtId=\"0\" fontId=\"0\" fillId=\"0\" borderId=\"0\"/></cellStyleXfs><cellXfs count=\"3\"><xf numFmtId=\"0\" fontId=\"0\" fillId=\"0\" borderId=\"0\" xfId=\"0\"/><xf numFmtId=\"49\" fontId=\"0\" fillId=\"0\" borderId=\"0\" xfId=\"0\" applyNumberFormat=\"1\"/><xf numFmtId=\"49\" fontId=\"1\" fillId=\"2\" borderId=\"0\" xfId=\"0\" applyFont=\"1\" applyFill=\"1\"/></cellXfs><cellStyles count=\"1\"><cellStyle name=\"Normal\" xfId=\"0\" builtinId=\"0\"/></cellStyles></styleSheet>","xl/worksheets/sheet1.xml":"<worksheet xmlns=\"http://schemas.openxmlformats.org/spreadsheetml/2006/main\"><sheetViews><sheetView workbookViewId=\"0\"><pane ySplit=\"1\" topLeftCell=\"A2\" activePane=\"bottomLeft\" state=\"frozen\"/></sheetView></sheetViews><cols><col min=\"1\" max=\"5\" width=\"23\" customWidth=\"1\" style=\"1\"/></cols><sheetData><row r=\"1\" ht=\"22\" customHeight=\"1\"><c r=\"A1\" s=\"2\" t=\"inlineStr\"><is><t>admission</t></is></c><c r=\"B1\" s=\"2\" t=\"inlineStr\"><is><t>name</t></is></c><c r=\"C1\" s=\"2\" t=\"inlineStr\"><is><t>ca</t></is></c><c r=\"D1\" s=\"2\" t=\"inlineStr\"><is><t>exam</t></is></c><c r=\"E1\" s=\"2\" t=\"inlineStr\"><is><t>sheetKey</t></is></c></row></sheetData></worksheet>"};
  function scoreWorkbook(state,marks){
    const files={...scoreParts},xml=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
    const rows=state.pupils.map((p,i)=>{
      const values=[p.admission,p.name,marks[i].ca,marks[i].exam,'SLS-'+state.version];
      return '<row r="'+(i+2)+'">'+values.map((value,c)=>'<c r="'+String.fromCharCode(65+c)+(i+2)+'" s="1" t="inlineStr"><is><t>'+xml(value)+'</t></is></c>').join('')+'</row>';
    }).join('');
    const path='xl/worksheets/sheet1.xml';
    files[path]=files[path].replace('</sheetData>',()=>rows+'</sheetData>');
    return workbookBlob(files);
  }
  function workbookBlob(files){
    const local=[],central=[],encoder=new TextEncoder();
    let offset=0,centralSize=0;
    for(const [name,text] of Object.entries(files)){
      const filename=encoder.encode(name),data=encoder.encode(text);
      let crc=-1;
      for(const byte of data){
        crc^=byte;
        for(let j=0;j<8;j++) crc=(crc>>>1)^((crc&1)?0xedb88320:0);
      }
      const header=new Uint8Array(30),h=new DataView(header.buffer);
      h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(12,33,true);
      h.setUint32(14,~crc,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);
      h.setUint16(26,filename.length,true);
      const entry=new Uint8Array(46),e=new DataView(entry.buffer);
      e.setUint32(0,0x02014b50,true);e.setUint16(4,20,true);entry.set(header.slice(4),6);e.setUint32(42,offset,true);
      local.push(header,filename,data);central.push(entry,filename);
      offset+=header.length+filename.length+data.length;
      centralSize+=entry.length+filename.length;
    }
    const end=new Uint8Array(22),e=new DataView(end.buffer);
    e.setUint32(0,0x06054b50,true);e.setUint16(8,central.length/2,true);e.setUint16(10,central.length/2,true);
    e.setUint32(12,centralSize,true);e.setUint32(16,offset,true);
    return new Blob([...local,...central,end],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
  }
  function scoreImportPlan(state,current,rows){
    const seen=new Set(),pupils=new Map(state.pupils.map((p,i)=>[p.admission,i]));
    const marks=current.map(m=>({...m})),changes=[];
    for(const r of rows){
      if(r.sheetKey!=='SLS-'+state.version) throw Error('Wrong or outdated sheet. Download a fresh roster.');
      const index=pupils.get(r.admission);
      if(index===undefined||state.pupils[index].name!==r.name) throw Error('Check the admission number and name for '+r.admission+'.');
      if(seen.has(r.admission)) throw Error('Duplicate admission number '+r.admission+'.');
      seen.add(r.admission);
      const previous=marks[index],calc=scoreCalculation_(r.ca===''?previous.ca:r.ca,r.exam===''?previous.exam:r.exam,state.bands);
      if(!calc) throw Error('Invalid marks for '+r.admission+'. CA is 0–40 and exam is 0–60.');
      if(calc.ca!==previous.ca||calc.exam!==previous.exam){
        changes.push(r.admission+' · '+r.name+' · CA '+(previous.ca===''?'–':previous.ca)+' → '+(calc.ca===''?'–':calc.ca)+
          ' · Exam '+(previous.exam===''?'–':previous.exam)+' → '+(calc.exam===''?'–':calc.exam));
        marks[index]={id:previous.id,ca:calc.ca,exam:calc.exam};
      }
    }
    if(seen.size!==pupils.size) throw Error('Keep all students on the roster. Leave missing marks blank.');
    return {marks,changes};
  }
  let sheetState=null,sheetTarget=null,sheetEpoch=0,sheetBusy=false,sheetDirty=false,sheetCells=[],sheetPlan=null;
  function clearScorePreview(){
    sheetPlan=null;
    el('scoreImport').hidden=true;
    el('scoreChanges').textContent='';
  }
  function clearScoreEditor(){
    sheetEpoch++;
    sheetState=sheetTarget=null;
    sheetCells=[];
    sheetBusy=sheetDirty=false;
    clearScorePreview();
    for(const key of ['scoreTitle','scoreMeta','scoreNotice','scoreRows','scoreProgress','scoreStatus','scoreLog']) el(key).textContent='';
    el('scoreReason').value=el('scoreFile').value='';
    el('scoreExcel').open=el('scoreHistory').open=false;
    el('scoreEditor').hidden=true;
    el('scoreList').hidden=false;
  }
  function leaveSheet(){
    return !sheetBusy&&(!sheetDirty||window.confirm('Discard unsaved marks?'));
  }
  function sheetMessage(message){
    el('scoreStatus').textContent=message;
    el('scoreStatus').scrollIntoView?.({block:'nearest'});
  }
  function currentMarks(){
    return sheetCells.map(cell=>({id:cell.id,ca:scoreMark_(cell.ca.value,40),exam:scoreMark_(cell.exam.value,60)}));
  }
  function updateMarks(){
    let invalid=0,complete=0;
    sheetDirty=false;
    const marks=currentMarks();
    sheetCells.forEach((cell,i)=>{
      const p=sheetState.pupils[i],m=marks[i];
      const calc=scoreCalculation_(m.ca,m.exam,sheetState.bands);
      if(m.ca!==p.ca||m.exam!==p.exam) sheetDirty=true;
      cell.ca.setAttribute('aria-invalid',String(m.ca===null));
      cell.exam.setAttribute('aria-invalid',String(m.exam===null));
      if(!calc){invalid++;cell.output.textContent='Check marks';return}
      if(calc.total!=='') complete++;
      const showSaved=sheetState.locked&&p.total!=='';
      cell.output.textContent=showSaved?p.total+' · '+p.grade:calc.total===''?'Incomplete':calc.total+' · '+calc.grade+' · '+calc.remark;
    });
    el('scoreProgress').textContent=complete+' / '+marks.length+' complete'+(invalid?' · '+invalid+' invalid':'')+(sheetDirty?' · Unsaved changes':'');
    el('scoreDraft').disabled=!!invalid||!sheetDirty;
    el('scoreSubmit').disabled=!!invalid||complete!==marks.length;
    el('scoreDownload').disabled=!!invalid;
    el('scorePreview').disabled=!!invalid;
  }
  function renderScoreSheet(state){
    sheetState=state;
    clearScorePreview();
    el('scoreReason').value=el('scoreFile').value='';
    el('scoreTitle').textContent=state.className+' · '+state.subject;
    el('scoreMeta').textContent=state.period+' · '+state.teacher+' · '+accountLabel(state.status)+(state.deadline?' · Due '+state.deadline:'');
    el('scoreNotice').textContent=(state.locked?'Submitted marks are locked.':state.pastDue?'Deadline passed. Contact the Super Admin.':
      state.owner?'Review only. Use the assigned subject teacher’s account to enter marks.':'CA is out of 40 and examination is out of 60. Save your draft before leaving.')+
      (state.status==='REOPENED'?' Correction requested: '+state.reason:'');
    el('scoreActions').hidden=el('scoreExcel').hidden=!state.editable;
    el('scoreAdmin').hidden=!state.canReopen;
    el('scoreRows').textContent='';
    sheetCells=state.pupils.map(p=>{
      const card=regNode(el('scoreRows'),'article','');
      const label=regNode(card,'div','');
      regNode(label,'strong',p.name);
      regNode(label,'small',p.admission);
      const cell={id:p.id};
      for(const field of ['ca','exam']){
        const title=field==='ca'?'CA /40':'Exam /60';
        const wrap=regNode(card,'label',title),input=regNode(wrap,'input','');
        input.type='text';input.inputMode='decimal';input.autocomplete='off';input.readOnly=!state.editable;
        input.setAttribute('aria-label',p.name+' '+title);
        input.value=String(p[field]);
        input.oninput=()=>{clearScorePreview();el('scoreStatus').textContent='';updateMarks()};
        cell[field]=input;
      }
      cell.output=regNode(card,'strong','');
      return cell;
    });
    updateMarks();
    const log=el('scoreLog');log.textContent=state.history.length?'':'No changes recorded yet.';
    for(const item of state.history){
      const entry=regNode(log,'article','');
      regNode(entry,'strong',accountLabel(item.action)+' · '+item.actor);
      regNode(entry,'small',new Date(item.at).toLocaleString('en-GB',{timeZone:'Africa/Lagos'})+' WAT');
      const pair=values=>values.map(v=>v===''?'–':v).join(' / ');
      if(item.before) regNode(entry,'p',item.name+' · CA / exam: '+pair(item.before)+' → '+pair(item.after));
      if(item.reason) regNode(entry,'p',item.reason);
    }
  }
  async function requestSheet(target,change=null){
    if(!token||pending||sheetBusy) return;
    const epoch=++sheetEpoch;
    sheetTarget=target;
    sheetBusy=el('scoreControls').disabled=el('scoreReload').disabled=el('scoreBack').disabled=true;
    el('scoreEditor').hidden=false;el('scoreList').hidden=true;
    el('scoreStatus').textContent=change?'Saving…':'Loading score sheet…';
    try{
      const reply=await portalCall('ownerScoreSheet',token,target,change);
      if(epoch!==sheetEpoch) return;
      if(reply?.error==='ACCESS_DENIED') return reset('Score sheet access unavailable. Sign in again.');
      if(!reply?.ok){
        const errors={CONFLICT:'This sheet, roster or grading policy changed. Reload before saving.',SETUP:'Resolve the assignment or roster issue first.',
          INTEGRITY:'Conflicting score records. Ask the administrator to check this sheet.',LOCKED:'This sheet is locked.',
          NO_TERM:'Choose a current term.',DEADLINE:'The submission deadline has passed.',REASON:'Provide a correction reason (up to 300 characters).',
          ROSTER:'Check the student list.',INVALID:'Check CA and examination limits.',INCOMPLETE:'Complete all marks before submitting.'};
        return sheetMessage(errors[reply?.error]||'Could not confirm this sheet. Reload to check before retrying.');
      }
      renderScoreSheet(reply.state);
      const messages={draft:'Draft saved.',submit:'Submitted and locked.',reopen:'Reopened for correction.'};
      el('scoreStatus').textContent=change?messages[change.action]:'';
      if(change) el('scoreNotice').textContent=messages[change.action]+' '+el('scoreNotice').textContent;
      window.scrollTo(0,0);
    }catch{
      if(epoch===sheetEpoch) sheetMessage('Could not confirm the sheet. Reload before retrying.');
    }finally{
      if(epoch===sheetEpoch){
        sheetBusy=el('scoreReload').disabled=el('scoreBack').disabled=false;
        el('scoreControls').disabled=!sheetState;
      }
    }
  }
  el('scoreBack').onclick=()=>{if(leaveSheet()) return loadQueue()};
  el('scoreReload').onclick=()=>{if(leaveSheet()) return requestSheet(sheetTarget)};
  el('scoreDraft').onclick=()=>requestSheet(sheetTarget,{action:'draft',version:sheetState.version,marks:currentMarks()});
  el('scoreSubmit').onclick=()=>{
    if(window.confirm('Submit and lock '+sheetState.className+' · '+sheetState.subject+'? Only the Super Admin can reopen it.'))
      return requestSheet(sheetTarget,{action:'submit',version:sheetState.version,marks:currentMarks()});
  };
  el('scoreReopen').onclick=()=>{
    const reason=el('scoreReason').value.trim();
    if(!reason) return sheetMessage('Enter the reason for reopening this sheet.');
    if(window.confirm('Reopen this sheet? Affected approved reports will be withheld until reviewed again.'))
      return requestSheet(sheetTarget,{action:'reopen',version:sheetState.version,reason});
  };
  el('scoreDownload').onclick=()=>{
    const link=document.createElement('a');
    link.href=URL.createObjectURL(scoreWorkbook(sheetState,currentMarks()));
    link.download=(sheetState.className+'-'+sheetState.subject+'-scores.xlsx').replace(/[^a-z0-9._-]/gi,'-');
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  };
  el('scoreFile').onchange=clearScorePreview;
  el('scorePreview').onclick=async()=>{
    const file=el('scoreFile').files[0],epoch=sheetEpoch;
    clearScorePreview();
    try{
      const rows=await readRegistrationFile(file,scoreHeaders);
      if(epoch!==sheetEpoch||file!==el('scoreFile').files[0]) return;
      const plan=scoreImportPlan(sheetState,currentMarks(),rows);
      if(!plan.changes.length) return sheetMessage('No mark changes found.');
      sheetPlan=plan;
      el('scoreChanges').textContent=plan.changes.join('\n');
      el('scoreImport').hidden=false;
      el('scoreStatus').textContent='Review the changes, then apply them and save a draft.';
    }catch(error){if(epoch===sheetEpoch) sheetMessage(error.message)}
  };
  el('scoreApply').onclick=()=>{
    if(!sheetPlan) return;
    sheetPlan.marks.forEach((m,i)=>{
      sheetCells[i].ca.value=String(m.ca);sheetCells[i].exam.value=String(m.exam);
    });
    clearScorePreview();updateMarks();
    el('scoreStatus').textContent='Applied to the editor. Save or submit to keep these changes.';
  };
  window.addEventListener('beforeunload',event=>{
    if(sheetDirty||sheetBusy){event.preventDefault();event.returnValue=''}
  });
