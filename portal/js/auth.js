let sessionDeadline=0;
  function checkDeadline(){
    if(token&&sessionDeadline&&Date.now()>=sessionDeadline)reset('Session expired. Sign in again.');
  }
  document.addEventListener('visibilitychange',checkDeadline,true);
  window.addEventListener('focus',checkDeadline);
  const request=data=>portalCall('ownerPortalRequest',JSON.stringify(data));
  if(directMode()){
    const intro=el('entry').querySelector('p');
    intro.textContent='Enter your school access code.';
    const label=document.createElement('label'),field=document.createElement('input');
    label.className='field';
    field.id='schoolCode';field.type='password';field.autocomplete='off';
    field.required=true;field.maxLength=48;field.placeholder='Access code';
    field.setAttribute('aria-label','School access code');
    label.appendChild(field);intro.after(label);
  }
  function busy(value) {
    pending=value;
    for(const id of ['submit','logout']) el(id).disabled=value;
  }
  function reset(message) {
    teacherMode=false;teacherPages=[];clearOperations();clearFamily();clearReports();clearBoard();clearReview();clearAttendance();el('teacherTabs').hidden=true;
    el('signed').removeAttribute('data-teacher');
    clearRegistry();
    clearQueue();
    clearCatalogue();
    clearSubjects();
    clearAssignments();
    clearPeriods();
    clearCalendar();
    clearDirectory();
    clearGrading();
    clearBrand();
    schoolRequest++;
    savedSchool=null;
    for(const key of schoolKeys) el('edit_'+key).value='';
    el('schoolBrand').textContent='Shining Light Schools';
    schoolMessage('');
    setEditing(false);
    revision++;
    clearDashboard();
    el('refresh').disabled=false;
    if(el('schoolCode'))el('schoolCode').value='';
    clearTimeout(timer);sessionDeadline=0;
    token='';
    endPortalSession();
    el('profile').textContent='';
    el('signed').hidden=true;
    el('loginPanel').hidden=false;
    menu(false);
    el('entry').hidden=false;
    el('feedback').textContent=message;
    el('sessionStatus').textContent='';
    window.scrollTo(0,0);
    busy(false);
  }
  el('entry').onsubmit=async event=>{
    event.preventDefault();
    if(pending || token) return;
    if(!gatewayOrigin&&!directMode()){el('feedback').textContent='Private testing is in progress. Online sign-in is not enabled yet.';return}
    busy(true);
    const started=performance.now();
    el('feedback').textContent=directMode()?'Checking your access code…':'Continue in the sign-in window…';
    try {
      const login=await portalSignIn();
      if(!login.ok) return reset(login.error==='ACCESS_DENIED'?'Sign-in unsuccessful. Check your code or try again later.':'Service unavailable. Please try again.');
      token=login.token;
      el('feedback').textContent='Loading your account…';
      const account=login.profile?login:await request({action:'profile',token});
      if(!account.ok) throw Error();
      teacherMode=!account.profile.roles.includes('SUPER_ADMIN');
      teacherPages=[];
      if(account.profile.roles.includes('SUBJECT_TEACHER')) teacherPages.push('scores');
      if(account.profile.roles.includes('CLASS_TEACHER')) teacherPages.push('attendance','review');
      const leadership=account.profile.roles.some(r=>['HEAD_TEACHER','PRINCIPAL'].includes(r));
      if(leadership||teacherPages.includes('review')) teacherPages.push('sheets','reports');
      if(leadership) teacherPages.push('approvals');
      el('teacherReports').hidden=!teacherPages.includes('reports');
      el('teacherApprovals').hidden=!leadership;
      el('teacherBoard').hidden=!teacherPages.includes('sheets');
      el('teacherScores').hidden=!teacherPages.includes('scores');
      el('teacherAttendance').hidden=el('teacherReview').hidden=!teacherPages.includes('review');
      const family=account.profile.roles.length===1&&['PARENT','STUDENT'].includes(account.profile.roles[0]);
      if(teacherMode&&!teacherPages.length&&!family) throw Error();
      el('teacherTabs').hidden=!teacherMode||teacherPages.length<2;
      el('signed').setAttribute('data-teacher',String(teacherMode));
      const remaining=account.profile.expires_at-Date.now();
      if(!Number.isFinite(remaining)||!(remaining>0)) throw Error();
      el('profile').textContent=account.profile.name+(teacherMode?' · '+(leadership?'Management':teacherPages.length===5?'Teacher':teacherPages[0]==='scores'?'Subject Teacher':'Class Teacher'):' · Super Admin');
      el('entry').hidden=true;
      el('loginPanel').hidden=true;
      el('signed').hidden=false;
      sessionDeadline=account.profile.expires_at;
      timer=setTimeout(()=>reset('Session expired. Sign in again.'),remaining);
      busy(false);
      if(family){
        el('profile').textContent=account.profile.name+' · '+(account.profile.roles[0]==='PARENT'?'Parent':'Student');
        el('workspace').hidden=true;el('familyPanel').hidden=false;
        familyLoad('');
        return;
      }
      if(teacherMode){
        navigate(teacherPages[0]);
        return;
      }
      navigate('overview');
            prepareAdminPages(login);
    } catch {
      if(token) await request({action:'logout',token}).catch(()=>{});
      reset(directMode()?'Could not connect to the school. Try again.':'Could not confirm your account. Allow the sign-in window and try again.');
    }
  };
  el('logout').onclick=async()=>{
    if(pending || !token || !leaveSheet() || !leaveAttendance() || !leaveReview() || boardSaving || reportSaving) return;
    // Clear shared-screen data immediately, even when the gateway is offline.
    const confirmation=request({action:'logout',token});
    reset('Signing out…');
    const epoch=sessionEpoch;
    const confirmed=await confirmation.then(result=>result?.ok===true,()=>false);
    if(epoch===sessionEpoch&&!pending&&!token)
      el('feedback').textContent=confirmed?'Signed out successfully.':
        'Signed out on this device. The server could not confirm session closure.';
  };
  window.addEventListener('pagehide',()=>reset(''));
