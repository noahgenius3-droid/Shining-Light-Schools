// Shared validation for manual entry, workbook previews and the server.
function scoreMark_(value,max){
  if(value==='') return '';
  if(typeof value==='string'&&!/^\d+(?:\.\d+)?$/.test(value)) return null;
  if(typeof value!=='string'&&typeof value!=='number') return null;
  const n=Number(value);
  return Number.isFinite(n)&&n>=0&&n<=max?n:null;
}
function scoreCalculation_(ca,exam,bands){
  const c=scoreMark_(ca,40),x=scoreMark_(exam,60);
  if(c===null||x===null) return null;
  if(c===''||x==='') return {ca:c,exam:x,total:'',grade:'',remark:''};
  const total=Number((c+x).toPrecision(15));
  const band=gradeForScore_(bands,total);
  if(!band) return null;
  return {ca:c,exam:x,total,grade:band.grade,remark:band.remark};
}

function calendarError_(dates){
  if(!Array.isArray(dates)||dates.length!==6||dates.some(d=>typeof d!=='string'||d!==''&&
    (!/^\d{4}-\d{2}-\d{2}$/.test(d)||!Number.isFinite(Date.parse(d))||new Date(d).toISOString().slice(0,10)!==d)))
    return 'Enter valid dates.';
  const [start,end,first,last,due,next]=dates;
  if(start&&end&&start>end) return 'Closing must be on or after opening.';
  if(first&&last&&first>last) return 'Exams must end on or after they start.';
  if([first,last].some(d=>d&&((start&&d<start)||(end&&d>end)))) return 'Exams must fall within the term.';
  if(due&&start&&due<start) return 'Submission cannot be before opening.';
  if(next&&[start,end,first,last].some(d=>d&&next<=d)) return 'Resumption must follow the term and exams.';
  return '';
}

const schoolEventTypes_=['Holiday','Meeting','Sports','Academic','Celebration','Other'];
function validSchoolEvent_(event){
  return event && schoolEventTypes_.includes(event.type) && typeof event.title==='string' &&
    event.title.trim().length>0 && event.title.length<=120 && !/^[=+@'-]|[\u0000-\u001f]/.test(event.title.trim()) &&
    !!event.start && !!event.end && !calendarError_([event.start,event.end,'','','','']);
}
// Minimums are inclusive. The preceding minimum provides the exclusive upper
// bound, except for the highest grade, which includes 100.
function validBands_(bands){
  if(!Array.isArray(bands) || !bands.length) return null;
  const result=[],seen=new Set();
  let last=101;
  for(const band of bands){
    if(!band || typeof band.grade!=='string' || typeof band.remark!=='string') return null;
    const {minimum}=band,grade=band.grade.trim().toUpperCase(),remark=band.remark.trim();
    if(!Number.isFinite(minimum) || minimum<0 || minimum>100 || minimum>=last ||
       !grade || grade.length>20 || !remark || remark.length>150 || seen.has(grade) ||
       [grade,remark].some(s=>/^[=+@'-]|[\u0000-\u001f\u007f]/.test(s))) return null;
    result.push({minimum,grade,remark});
    last=minimum;
    seen.add(grade);
  }
  return last===0 ? result : null;
}

function gradeForScore_(bands,score){
  if(!Number.isFinite(score) || score<0 || score>100) return null;
  return bands.find(b=>score>=b.minimum)||null;
}

function annualWeights_(method,weights){
  if(method==='EQUAL') return [1,1,1];
  if(method!=='WEIGHTED'||!Array.isArray(weights)||weights.length!==3||
    !weights.every(w=>Number.isInteger(w)&&w>0&&w<=100)||
    weights.reduce((sum,w)=>sum+w,0)!==100) return null;
  return weights.slice();
}

function annualPreview_(scores,weights){
  if(!weights || scores.length!==3 || !scores.every(s=>Number.isFinite(s)&&s>=0&&s<=100)) return null;
  return scores.reduce((sum,s,i)=>sum+s*weights[i],0)/weights.reduce((sum,w)=>sum+w,0);
}

// Pure planner shared by the preview and the server. The server rebuilds it under lock.
function bulkPlan_(state,change){
  if(change.version!==state.version || change.year!==state.year) return {error:'CONFLICT'};
  const {classIds,departmentId,items}=change;
  const invalid={error:'INVALID'};
  if(!Array.isArray(classIds) || !classIds.length || classIds.length>state.classes.length ||
     new Set(classIds).size!==classIds.length || !Array.isArray(items) || !items.length ||
     items.length>state.subjects.length || typeof departmentId!=='string') return invalid;
  if(departmentId && state.departments.filter(d=>d.id===departmentId).length!==1) return invalid;
  const ids=new Set();
  for(const item of items){
    if(!item || ids.has(item.id) || !['','COMPULSORY','ELECTIVE'].includes(item.type) ||
       !state.subjects.some(s=>s.id===item.id && s.status==='ACTIVE')) return invalid;
    ids.add(item.id);
  }
  const changes=[],skipped=[];
  for(const classId of classIds){
    const cls=state.classes.find(c=>c.id===classId);
    if(!cls || (departmentId && cls.section!=='Senior Secondary')) return invalid;
    const common=new Set(state.assigned.filter(p=>p[0]===classId).map(p=>p[1]));
    const departmental=state.departmentAssigned.filter(p=>p[0]===classId);
    for(const {id,type} of items){
      const reason=common.has(id)?'Whole class already assigned':
        departmental.some(p=>p[1]===id && (!departmentId || p[2]===departmentId))?
          (departmentId?'Already assigned':'Department-specific'):'';
      if(reason){skipped.push({classId,id,reason});continue}
      const prior=state.requirements.filter(p=>p[0]===classId && p[1]===departmentId && p[2]===id);
      if(prior.length>1) return {error:'CONFLICT'};
      changes.push({classId,id,restore:prior.length===1,type:prior.length?prior[0][3]:type});
    }
  }
  return {changes,skipped};
}
