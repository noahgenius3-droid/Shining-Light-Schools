el('alertsOpen').onclick=openInbox;
  el('teacherReports').onclick=()=>navigate('reports');
  el('teacherApprovals').onclick=()=>navigate('approvals');
  el('teacherBoard').onclick=()=>navigate('sheets');
  el('teacherReview').onclick=()=>navigate('review');
  let teacherMode=false,teacherPages=[];
  el('teacherScores').onclick=()=>navigate('scores');
  el('teacherAttendance').onclick=()=>navigate('attendance');
  const narrow=window.matchMedia('(max-width: 860px)');
  function menu(open) {
    open=!!(open && narrow.matches && token && !pending);
    el('menu').setAttribute('aria-expanded',String(open));
    el('sidebar').setAttribute('data-open',String(open));
    el('shade').hidden=!open;
    el('workspace').inert=open;
    el('logout').inert=open;
    el('menu').inert=open;
    if(open){
      el('sidebar').scrollTop=0;
      el('closeNav').focus({preventScroll:true});
    }
  }
  function dismissMenu(){
    if(el('menu').getAttribute('aria-expanded')!=='true') return;
    menu(false);
    el('menu').focus({preventScroll:true});
  }
  el('closeNav').onclick=dismissMenu;
  el('shade').onclick=dismissMenu;
  narrow.addEventListener('change',()=>menu(false));
  function navigate(id) {
    if (!token || pending || (teacherMode&&!teacherPages.includes(id)) || !leaveSheet() || !leaveAttendance() || !leaveReview() || boardSaving || reportSaving) return;
    const page=pages.find(item=>item.id===id);
    if (!page) return;
    menu(false);
    for (const item of pages)
      el('nav_'+item.id).setAttribute('aria-current',item===page?'page':'false');
    el('group').textContent=page.group;
    el('pageTitle').textContent=id==='overview'?'Welcome back, Admin':page.title;
    el('description').textContent=page.description;
    el('shortcuts').hidden=id!=='overview';
    if(id==='overview') updateIfDue();
    el('planned').hidden=['overview','settings','classes','subjects','calendar','accounts','students','teachers','parents','scores','attendance','review','sheets','reports','approvals','logs','alerts'].includes(id);
    el('alertsPanel').hidden=id!=='alerts';
    el('operationsPanel').hidden=id!=='logs';
    if(id==='logs') opsRequest({action:'logs'});
    clearReports();
    el('reportPanel').hidden=!['reports','approvals'].includes(id);
    if(!el('reportPanel').hidden){approvalView=id==='approvals';requestReports({})}
    clearBoard();
    el('boardPanel').hidden=id!=='sheets';
    if(id==='sheets') boardRequest('');
    el('reviewPanel').hidden=id!=='review';
    clearReview();
    if(id==='review') reviewRequest({});
    el('attendancePanel').hidden=id!=='attendance';
    clearAttendance();
    if(id==='attendance') attendanceRequest({});
    el('queuePanel').hidden=id!=='scores';
    if(id==='scores') loadQueue(); else clearQueue();
    openRegistry(id);
    el('accountsPanel').hidden=id!=='accounts';
    if(id==='accounts') loadDirectory(); else clearDirectory();
    el('calendarPanel').hidden=id!=='calendar';
    if(id==='calendar' && !calendarRows) loadCalendar(null);
    el('subjectsPanel').hidden=id!=='subjects';
    if(id==='subjects' && !subjects) loadSubjects(null,true);
    el('cataloguePanel').hidden=id!=='classes';
    if(id==='classes' && !catalogue) loadCatalogue(null,true);
    el('settingsPanel').hidden=id!=='settings';
    if(id==='settings' && !savedSchool) schoolProfile(false,true);
    el('pageTitle').focus({preventScroll:true});
    window.scrollTo(0,0);
  }
  for(const page of pages) {
    el('nav_'+page.id).onclick=()=>navigate(page.id);
    const shortcut=el('go_'+page.id);
    if(shortcut) shortcut.onclick=()=>navigate(page.id);
  }
  el('backHome').onclick=()=>navigate('overview');
  el('menu').onclick=()=>menu(el('menu').getAttribute('aria-expanded')!=='true');
  window.addEventListener('keydown',event=>{if(event.key==='Escape') dismissMenu()});
