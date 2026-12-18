// No persistent browser storage. Keep one first page, scoped to this session.
let firstPage=null,writeGeneration=0,pageExpiry;
const pendingWrites=new Map();
const preparedPages=new Map();
const preparedLifetime=120000;
let resumePreparation=null;
function prepareAdminPages(login={}){
  if(!directMode()||!token||teacherMode||pending)return;
  if(document.hidden){
    if(!resumePreparation){
      const batch=login.registerBatch===true,academic=login.academicBatch===true;
      resumePreparation=()=>{
        if(document.hidden)return;
        document.removeEventListener('visibilitychange',resumePreparation);
        resumePreparation=null;
        prepareAdminPages({registerBatch:batch,academicBatch:academic});
      };
      document.addEventListener('visibilitychange',resumePreparation);
    }
    return;
  }
  const epoch=sessionEpoch,generation=writeGeneration;
  const batch=login.registerBatch===true;
  for(const [key,method,...args] of [
    ['students','ownerRegistry',token,null,{kind:'students',page:0,search:'',includeTeachers:batch}],
    ['teachers','ownerRegistry',token,null,batch?{kind:'students',page:0,search:'',includeTeachers:true}:{kind:'teachers',page:0,search:''}],
    ['parents','ownerRegistry',token,null,{kind:'parents',page:0,search:''}],
    ['settings','ownerDashboard',token]
  ]){
    const entry={};
    preparedPages.set(key,entry);
    entry.ready=portalCall(method,...args).then(reply=>{
      const data=batch&&key==='teachers'?reply?.teachers:reply;
      if(epoch!==sessionEpoch||generation!==writeGeneration||!data?.ok)return null;
      if(key==='settings'&&!data.school?.ok)return null;
      entry.at=Date.now();
      scheduleExpiry(key,entry);
      return key==='settings'?data.school:data;
    }).catch(()=>null);
  }
  const status=document.getElementById?.('registerProgress');
  const progress=document.getElementById?.('academicProgress');
  if(progress)progress.textContent=login.academicBatch?'Academic pages queued…':'';
  if(login.academicBatch){
    const initial=['students','teachers'].map(key=>preparedPages.get(key).ready);
    Promise.all(initial).then(()=>{
      if(epoch!==sessionEpoch||generation!==writeGeneration||pending||!token||teacherMode||pendingWrites.size)return;
      if(progress)progress.textContent='Loading classes, subjects and terms…';
      const request=portalCall('ownerAcademicSetup',token);
      for(const key of ['classes','subjects','periods']){
        const entry={};
        preparedPages.set(key,entry);
        entry.ready=request.then(data=>{
          if(epoch!==sessionEpoch||generation!==writeGeneration||!data.ok||!data[key]?.ok)return null;
          entry.at=Date.now();
          scheduleExpiry(key,entry);
          return data[key];
        }).catch(()=>null);
      }
      const academic=['classes','subjects','periods'].map(key=>preparedPages.get(key).ready);
      Promise.all(academic).then(pages=>{
        if(progress&&epoch===sessionEpoch&&generation===writeGeneration){
          progress.textContent=pages.every(Boolean)?'Classes, subjects and terms ready':'';
        }
      });
    });
  }
  if(status){
    status.textContent='Loading Students, Teachers and Parents…';
    const entries=['students','teachers','parents'].map(key=>preparedPages.get(key));
    Promise.all(entries.map(e=>e.ready)).then(results=>{
      if(epoch!==sessionEpoch||generation!==writeGeneration)return;
      status.textContent=results.every(Boolean)?'Students, Teachers and Parents loaded':'Some registers will load when opened';
    });
  }
}
function forgetRegister(key){
  preparedPages.delete(key);
  if(key==='students')firstPage=null;
  const status=document.getElementById?.('registerProgress');
  if(status)status.textContent='';
}
function scheduleExpiry(key,entry){
  setTimeout(()=>{
    if(preparedPages.get(key)!==entry)return;
    if(!['students','teachers','parents'].includes(key)){
      preparedPages.delete(key);
      const progress=typeof document!=='undefined'&&document.getElementById?.('academicProgress');
      if(progress&&key!=='settings')progress.textContent='';
    }
    else forgetRegister(key);
  },preparedLifetime);
}
function rememberRegister(key,reply,generation){
  if(!['students','teachers','parents'].includes(key)||generation!==writeGeneration||pendingWrites.size||!reply?.ok||!reply.view)return;
  const entry={at:Date.now(),ready:Promise.resolve(structuredClone(reply))};
  preparedPages.set(key,entry);
  scheduleExpiry(key,entry);
}
async function firstVisit(key,load,describe=()=>{}){
  const entry=preparedPages.get(key),epoch=sessionEpoch;
  if(!['students','teachers','parents'].includes(key))preparedPages.delete(key);
  if(entry){
    const ready=entry.at!==undefined;
    const generation=writeGeneration;
    const result=await entry.ready;
    if(epoch!==sessionEpoch)throw Error('Session ended');
    if(result&&generation===writeGeneration&&Date.now()-entry.at<preparedLifetime){

      entry.used=true;
      return structuredClone(result);
    }
  }

  const generation=writeGeneration;
  const reply=await load();
  rememberRegister(key,reply,generation);
  return reply;
}
function invalidatePages(){
  if(resumePreparation){
    document.removeEventListener('visibilitychange',resumePreparation);
    resumePreparation=null;
  }
  if(typeof document!=='undefined'){
    const progress=document.getElementById?.('academicProgress');
    if(progress)progress.textContent='';
    const status=document.getElementById?.('registerProgress');
    if(status)status.textContent='';
  }
  preparedPages.clear();
  firstPage=null;
  if(pageExpiry) clearTimeout(pageExpiry);
  activeReads.clear();
  writeGeneration++;
}
function recentStudents(){
  if(preparedPages.has('students'))return null;
  return firstPage && Date.now()-firstPage.at<15000 ? structuredClone(firstPage.view) : null;
}
let activeReads=new Map(),sessionEpoch=0,authCancel=null;
function endPortalSession(){
  sessionEpoch++;
  invalidatePages();
  pendingWrites.clear();
  if(authCancel) authCancel();
}
function directMode(){
  return typeof scriptEndpoint==='string' && !!scriptEndpoint && !gatewayOrigin;
}
async function sendPortal(body){
  const direct=directMode();
  const r=await fetch(direct?scriptEndpoint:gatewayOrigin+'/rpc',{
    method:'POST',body,headers:{'Content-Type':direct?'text/plain;charset=UTF-8':'application/json'},
    credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',redirect:direct?'follow':'error',
    signal:AbortSignal.timeout(120000)
  });
  if(!r.ok) throw Error('Portal unavailable');
  return r.json();
}
function portalSignIn(){
  if(directMode()){
    const field=el('schoolCode'),code=field.value.trim(),epoch=sessionEpoch;
    field.value='';
    if(!/^(?:[a-f0-9]{32}|[a-f0-9]{4}(?:-[a-f0-9]{4}){7})$/i.test(code))
      return Promise.resolve({ok:false,error:'ACCESS_DENIED'});
    return sendPortal(JSON.stringify({method:'ownerPortalRequest',args:[JSON.stringify({action:'login',code})]}))
      .then(data=>{
        if(epoch!==sessionEpoch)throw Error('Session ended');
        if(data?.ok&&(!/^[a-f0-9]{64}$/.test(data.token)||!data.profile))throw Error('Invalid login response');
        return data;
      });
  }
  if(!gatewayOrigin||new URL(gatewayOrigin).origin!==gatewayOrigin||!gatewayOrigin.startsWith('https://'))
    return Promise.reject(Error('Gateway unavailable'));
  const popup=window.open(gatewayOrigin+'/signin','_blank','popup,width=480,height=680');
  if(!popup) return Promise.reject(Error('Allow sign-in popups'));
  return new Promise((resolve,reject)=>{
    function complete(data){
      window.removeEventListener('message',receive);
      clearInterval(watch);clearTimeout(limit);authCancel=null;
      if(!popup.closed) popup.close();
      if(data) resolve(data);else reject(Error('Sign-in interrupted'));
    }
    function receive(event){
      if(event.source!==popup||event.origin!==gatewayOrigin||event.data?.type!=='sls-signin') return;
      const data=event.data.result;
      if(data?.ok&&(!/^[a-f0-9]{64}$/.test(data.token)||!data.profile)) return complete();
      complete(data);
    }
    authCancel=()=>complete();
    const watch=setInterval(()=>{if(popup.closed) complete()},500);
    const limit=setTimeout(authCancel,180000);
    window.addEventListener('message',receive);
  });
}
function portalCall(method,...args){
  if(!token||(!gatewayOrigin&&!directMode())) return Promise.reject(Error('Sign in first'));
  const body=JSON.stringify({method,args});
  const readOnly=method==='ownerDashboard'||method==='ownerScoreQueue'||method==='ownerAcademicSetup'||
    method==='ownerFamily'||
    (['ownerGrading','ownerEvents','ownerScoreSheet','ownerAttendance','ownerClassReview','ownerBroadsheet','ownerReports'].includes(method)&&args[2]==null)||
    (method==='ownerOperations'&&['logs','inbox'].includes(args[1]?.action))||
    (method==='ownerAssignments'&&args[1]==null)||
    (method==='ownerBranding'&&args[1]==='logo')||
    (['ownerCatalogue','ownerSubjects','ownerSchoolProfile','ownerPeriods','ownerCalendar','ownerAccounts','ownerRegistry'].includes(method)&&args[1]==null);
  if(readOnly&&activeReads.has(body)) return activeReads.get(body);
  if(!readOnly){
    if(pendingWrites.has(body)) return pendingWrites.get(body);
    invalidatePages();
  }
  const generation=writeGeneration;
  const baseline=method==='ownerRegistry' && args[2]?.version ? firstPage?.view : null;
  const logout=method==='ownerPortalRequest' && JSON.parse(args[0]).action==='logout';
  const epoch=sessionEpoch;
  const run=sendPortal(body).then(data=>{
      if(logout) return {ok:data?.ok===true};
      if(sessionEpoch!==epoch) throw Error('Session ended');
      if(data?.error==='ACCESS_DENIED') invalidatePages();
      if(!readOnly) invalidatePages();
      const q=args[2];
      if(method==='ownerRegistry' && readOnly && data?.ok && q?.version){
        if(generation!==writeGeneration || !baseline || baseline.version!==q.version)
          throw Error('Register changed');
        if(data.unchanged) data.view=structuredClone(baseline);
        else if(data.view?.tags){
          data.view.students=data.view.students.map((row,i)=>{
            if(row) return row;
            if(baseline.tags[i]!==data.view.tags[i]) throw Error('Register changed');
            return structuredClone(baseline.students[i]);
          });
        }
      }
      if(readOnly && method==='ownerRegistry' && q?.kind==='students' && !q.page && !q.search &&
         data?.ok && data.view?.page && generation===writeGeneration && !pendingWrites.size){
        firstPage={at:Date.now(),view:structuredClone(data.view)};
        clearTimeout(pageExpiry);
        pageExpiry=setTimeout(()=>{firstPage=null},15000);
      }
      return data;
    }).finally(()=>{
      if(activeReads.get(body)===run) activeReads.delete(body);
      if(pendingWrites.get(body)===run) pendingWrites.delete(body);
    });
  if(readOnly) activeReads.set(body,run); else pendingWrites.set(body,run);
  return run;
}
