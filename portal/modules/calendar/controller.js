let calendarRows=null,calendarRow=null,calendarEpoch=0,calendarBusy=false,calendarDirty=false;
  const dateFields=[0,1,2,3,4,5].map(i=>el('termDate'+i));
  function clearCalendar(){
    clearEvents();
    calendarEpoch++;
    calendarRows=calendarRow=null;
    calendarBusy=calendarDirty=false;
    el('calendarTerm').textContent=el('calendarStatus').textContent='';
    el('calendarFields').disabled=el('calendarTerm').disabled=true;
    el('reloadCalendar').disabled=false;
    dateFields.forEach(input=>input.value='');
  }
  function calendarDraft(){
    return dateFields.map(input=>input.value);
  }
  function checkDates(){
    const dates=calendarDraft();
    calendarDirty=JSON.stringify(dates)!==JSON.stringify(calendarRow.dates);
    const error=dateFields.some(input=>input.validity?.badInput)?'Complete the date or clear it.':calendarError_(dates);
    el('calendarStatus').textContent=error||(calendarDirty?'Unsaved changes.':'');
    el('saveCalendar').disabled=!!error||!calendarDirty||calendarRow.closed;
  }
  function selectCalendar(message){
    clearEvents();
    calendarRow=calendarRows.find(r=>r.id===el('calendarTerm').value);
    el('eventPanel').hidden=!calendarRow;
    calendarDirty=false;
    dateFields.forEach((input,i)=>input.value=calendarRow?.dates[i]||'');
    el('saveCalendar').disabled=true;
    el('calendarFields').disabled=!calendarRow||calendarRow.closed;
    el('calendarStatus').textContent=!calendarRow?'Create a session in Settings first.':
      calendarRow.closed?'This term is closed.':message;
  }
  async function loadCalendar(change){
    if(!token||pending||calendarBusy) return;
    if(eventBusy||eventDirty){el('calendarStatus').textContent='Finish the event or clear its form first.';return}
    if(!change&&calendarDirty&&!window.confirm('Discard unsaved dates?')) return;
    el('eventPanel').hidden=true;
    const epoch=++calendarEpoch,status=el('calendarStatus');
    calendarBusy=el('calendarFields').disabled=el('calendarTerm').disabled=el('reloadCalendar').disabled=true;
    status.textContent=change?'Saving dates…':'Loading calendar…';
    try{
      const reply=await portalCall('ownerCalendar',token,change);
      if(epoch!==calendarEpoch) return;
      if(reply?.error==='ACCESS_DENIED') return reset('Access expired. Sign in again.');
      if(!reply?.ok){
        const errors={CONFLICT:'Term details changed. Reload the calendar.',CLOSED:'This term is closed.',INVALID:'Check the dates.'};
        status.textContent=errors[reply?.error]||'Unable to confirm dates. Reload to verify.';
        return;
      }
      calendarRows=reply.rows;
      periodChoices('calendarTerm',calendarRows,calendarRow?.id||reply.current);
      selectCalendar(reply.auditWarning?'Saved. Activity log unavailable.':change?'Dates saved.':'Calendar loaded.');
    }catch{
      if(epoch===calendarEpoch) status.textContent='Could not confirm dates. Reload to verify.';
    }finally{
      if(epoch===calendarEpoch){
        el('eventPanel').hidden=!calendarRow;
        calendarBusy=el('reloadCalendar').disabled=false;
        el('calendarFields').disabled=!calendarRow||calendarRow.closed;
        el('calendarTerm').disabled=!calendarRows?.length;
      }
    }
  }
  dateFields.forEach(input=>input.oninput=checkDates);
  el('calendarTerm').onchange=()=>{
    if(eventBusy||((calendarDirty||eventDirty)&&!window.confirm('Discard unsaved calendar changes?'))){
      el('calendarTerm').value=calendarRow.id;
      return;
    }
    selectCalendar('');
  };
  el('reloadCalendar').onclick=()=>loadCalendar(null);
  el('saveCalendar').onclick=()=>{
    if(!calendarRow||el('saveCalendar').disabled) return;
    const {id,version,name}=calendarRow,dates=calendarDraft();
    const clearing=calendarRow.dates.filter((date,i)=>date&&!dates[i]).length;
    if(window.confirm('Save dates for '+name+'?'+(clearing?' Previously saved dates to clear: '+clearing+'.':'')))
      return loadCalendar({id,version,dates});
  };

  let eventEpoch=0,eventBusy=false,eventDirty=false,eventState=null,editingEvent=null;
  periodChoices('eventType',schoolEventTypes_.map(name=>({id:name,name})),'Academic');
  function fillEvent(item){
    editingEvent=item||null;
    eventDirty=!!item;
    el('eventTitle').value=item?.title||'';
    el('eventType').value=item?.type||'Academic';
    el('eventStart').value=item?.start||'';
    el('eventEnd').value=item&&item.start!==item.end?item.end:'';
    el('saveEvent').textContent=item?'Save event':'Add event';
    el('cancelEvent').textContent=item?'Cancel edit':'Clear form';
  }
  function clearEvents(){
    eventEpoch++;
    eventState=null;
    eventBusy=false;
    fillEvent(null);
    el('eventPanel').open=false;
    el('eventPanel').hidden=true;
    el('eventList').textContent=el('eventStatus').textContent='';
    el('eventControls').disabled=true;
    el('reloadEvents').disabled=false;
  }
  function renderEvents(){
    const list=el('eventList');
    list.textContent=eventState.events.length?'':'No events for this term yet.';
    el('eventEditor').hidden=calendarRow.closed;
    for(const item of eventState.events){
      const card=document.createElement('article');
      const title=document.createElement('strong'),info=document.createElement('p');
      title.textContent=item.title;
      info.textContent=item.type+' · '+item.start+(item.start===item.end?'':' to '+item.end);
      card.appendChild(title);
      card.appendChild(info);
      if(!calendarRow.closed){
        for(const label of ['Edit','Remove']){
          const button=document.createElement('button');
          button.type='button';
          button.textContent=label;
          button.onclick=()=>{
            if(eventDirty&&!window.confirm('Discard the current event draft?')) return;
            if(label==='Edit'){
              fillEvent(item);
              el('eventTitle').focus();
            }else if(window.confirm('Remove '+item.title+' from '+calendarRow.name+'?')){
              return loadEvents({action:'remove',id:item.id,version:eventState.version});
            }
          };
          card.appendChild(button);
        }
      }
      list.appendChild(card);
    }
  }
  async function loadEvents(change){
    if(!token||pending||calendarBusy||eventBusy||!calendarRow) return;
    if(!change&&eventDirty&&!window.confirm('Discard the current event draft?')) return;
    const epoch=++eventEpoch,status=el('eventStatus');
    eventBusy=el('eventControls').disabled=el('reloadEvents').disabled=el('calendarTerm').disabled=true;
    status.textContent=change?'Saving…':'Loading events…';
    try{
      const reply=await portalCall('ownerEvents',token,calendarRow.id,change);
      if(epoch!==eventEpoch) return;
      if(reply?.error==='ACCESS_DENIED') return reset('Access expired. Sign in again.');
      if(!reply?.ok){
        const errors={CLOSED:'This term is closed.',INVALID:'Check the event details.',
          CONFLICT:'Calendar changed. Reload events before continuing.',DUPLICATE:'An event with this title and dates already exists.'};
        status.textContent=errors[reply?.error]||'Unable to confirm events. Reload to verify.';
        return;
      }
      eventState=reply;
      fillEvent(null);
      renderEvents();
      status.textContent=reply.auditWarning?'Saved. Activity log unavailable.':
        change?.action==='remove'?'Event removed.':change?'Event saved.':calendarRow.name;
    }catch{
      if(epoch===eventEpoch) status.textContent='Unable to confirm events. Reload to verify.';
    }finally{
      if(epoch===eventEpoch){
        eventBusy=el('reloadEvents').disabled=el('calendarTerm').disabled=false;
        el('eventControls').disabled=!eventState;
      }
    }
  }
  el('eventPanel').ontoggle=()=>{if(el('eventPanel').open&&!eventState) return loadEvents(null)};
  el('reloadEvents').onclick=()=>loadEvents(null);
  for(const field of ['eventTitle','eventType','eventStart','eventEnd'])
    el(field).oninput=()=>{eventDirty=true};
  el('cancelEvent').onclick=()=>{fillEvent(null);el('eventStatus').textContent=''};
  el('saveEvent').onclick=()=>{
    if(!eventState||calendarRow.closed) return;
    const start=el('eventStart').value;
    const event={title:el('eventTitle').value.trim(),type:el('eventType').value,start,end:el('eventEnd').value||start};
    if(!validSchoolEvent_(event)||el('eventEnd').validity?.badInput){
      el('eventStatus').textContent='Enter a title and start date. The end date cannot precede the start.';
      return;
    }
    return loadEvents({action:editingEvent?'edit':'create',id:editingEvent?.id||'',version:eventState.version,event});
  };
