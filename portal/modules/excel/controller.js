// Read only values from a single worksheet. Never evaluate formulas or fetch linked resources.
  async function readRegistrationFile(file,headers){
    if(!file||!file.name.toLowerCase().endsWith('.xlsx')||file.size>5000000) throw Error('Select an .xlsx file no larger than 5 MB.');
    const bytes=new Uint8Array(await file.arrayBuffer()),view=new DataView(bytes.buffer);
    const u16=i=>view.getUint16(i,true),u32=i=>view.getUint32(i,true);
    const decoder=new TextDecoder('utf-8',{fatal:true});
    let end=bytes.length-22;
    while(end>=0&&u32(end)!==0x06054b50) end--;
    if(end<0||u16(end+10)>200) throw Error('Use the original Excel template.');
    let pos=u32(end+16);
    const parts=new Map();
    for(let i=0;i<u16(end+10);i++){
      if(u32(pos)!==0x02014b50||u16(pos+8)&1) throw Error('Use an unencrypted .xlsx workbook.');
      const len=u16(pos+28),path=decoder.decode(bytes.slice(pos+46,pos+46+len));
      if(parts.has(path)) throw Error('Duplicate workbook part.');
      parts.set(path,{method:u16(pos+10),size:u32(pos+24),packed:u32(pos+20),local:u32(pos+42),crc:u32(pos+16)});
      pos+=46+len+u16(pos+30)+u16(pos+32);
    }
    const sheets=[...parts.keys()].filter(p=>/^xl\/worksheets\/sheet\d+\.xml$/.test(p));
    if(sheets.length!==1) throw Error('Use a workbook with one worksheet.');
    async function xml(path){
      const {method,size,packed,local,crc}=parts.get(path);
      if(size>4000000||![0,8].includes(method)||u32(local)!==0x04034b50) throw Error('Unsupported worksheet size or format.');
      const offset=local+30+u16(local+26)+u16(local+28);
      let stream=new Blob([bytes.slice(offset,offset+packed)]).stream();
      if(method===8) stream=stream.pipeThrough(new DecompressionStream('deflate-raw'));
      const reader=stream.getReader(),out=new Uint8Array(size);
      let n=0;
      while(true){
        const {done,value}=await reader.read();
        if(done) break;
        if(n+value.length>size){await reader.cancel();throw Error('Invalid workbook size.')}
        out.set(value,n);n+=value.length;
      }
      let checksum=-1;
      for(const byte of out){
        checksum^=byte;
        for(let bit=0;bit<8;bit++) checksum=(checksum>>>1)^((checksum&1)?0xedb88320:0);
      }
      if(n!==size||(~checksum>>>0)!==crc) throw Error('The file is damaged. Save a fresh copy.');
      const text=decoder.decode(out);
      if(/<!DOCTYPE|<!ENTITY/i.test(text)) throw Error('Unsupported workbook content.');
      const doc=new DOMParser().parseFromString(text,'application/xml');
      if(doc.querySelector('parsererror')) throw Error('Could not read the workbook.');
      return doc;
    }
    const shared=parts.has('xl/sharedStrings.xml')?[...(await xml('xl/sharedStrings.xml')).querySelectorAll('si')].map(n=>n.textContent):[];
    const sheet=await xml(sheets[0]);
    if(sheet.querySelector('f')) throw Error('Remove formulas and paste values only.');
    const students=headers.includes('className')&&headers.includes('surname');
    const helperColumns=students&&[...sheet.querySelectorAll('col')].some(c=>c.getAttribute('hidden')==='1'&&Number(c.getAttribute('min'))===11);
    const epoch=parts.has('xl/workbook.xml')&&['true','1'].includes((await xml('xl/workbook.xml')).querySelector('workbookPr')?.getAttribute('date1904'))?24107:25569;
    const rows=[];
    for(const row of sheet.querySelectorAll('sheetData row')){
      const cells=Array(headers.length).fill('');
      for(const cell of row.querySelectorAll('c')){
        const type=cell.getAttribute('t'),ref=cell.getAttribute('r');
        if(helperColumns&&/^[KLM]\d+$/.test(ref)) continue;
        let value=cell.querySelector('v')?.textContent||'';
        if(type==='s'&&value!=='') value=shared[Number(value)];
        if(type==='inlineStr') value=cell.querySelector('is')?.textContent||'';
        if(value==='') continue;
        if(!ref||!/^([A-Z])\d+$/.test(ref)||ref.charCodeAt(0)-65>=headers.length||typeof value!=='string'||type==='e')
          throw Error('Check the columns and cell values against the template.');
        const col=ref.charCodeAt(0)-65;
        if(/Date$/.test(headers[col])){
          if(!['s','inlineStr','str'].includes(type)&&/^\d{1,5}(?:\.0+)?$/.test(value))
            value=new Date((Number(value)-epoch)*86400000).toISOString().slice(0,10);
          else value=value.trim().replace(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})$/,(_,d,m,y)=>y+'-'+m.padStart(2,'0')+'-'+d.padStart(2,'0'));
        }
        cells[col]=value.trim();
      }
      if(students&&cells[0].toUpperCase()==='EXAMPLE-ONLY'){
        if(cells[1]!=='Okafor'||cells[2]!=='Ada') throw Error('Row 2 is for the example. Move your student to row 3 and clear EXAMPLE-ONLY.');
        continue;
      }
      if(students&&cells[1]==='Okafor'&&cells[2]==='Ada'&&cells[7]==='12 Example Road')
        throw Error('Remove the example row or restore its EXAMPLE-ONLY label.');
      if(cells.some(Boolean)) rows.push(cells);
      if(rows.length>501) throw Error('Use up to 500 records per workbook.');
    }
    const headings=rows.shift()||[];
    const normalized=s=>s.toLowerCase().replace(/[ *_]/g,'');
    const aliases={admission:'admissionnumber',birthDate:'dateofbirth',className:'class'};
    if(headers.some((h,i)=>students?![normalized(h),aliases[h]].includes(normalized(headings[i]||'')):headings[i]!==h))
      throw Error('Keep all template headings in their original order.');
    if(!rows.length) throw Error(students?'Enter at least one student starting at row 3. The example is skipped.':'Add at least one record below the headings.');
    return rows.map(row=>Object.fromEntries(headers.map((key,i)=>[key,row[i]])));
  }

  // The same Excel package used by the score roster, with live registration choices.
  function studentWorkbook(view){
    const files={...scoreParts};
    const xml=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
    const cell=(ref,value,style=1)=>'<c r="'+ref+'" t="inlineStr" s="'+style+'"><is><t>'+xml(value)+'</t></is></c>';
    const classes=view.classes.map(c=>c.name),departments=view.departments.map(d=>d.name);
    const senior=view.classes.find(c=>c.section==='Senior Secondary');
    const lists=[['E','K',['Female','Male'],'Gender'],['I','L',classes,'Class'],['J','M',departments,'Department']].filter(l=>l[2].length);
    const labels=['Admission number','Surname *','First name *','Middle name','Gender','Date of birth','Admission date','Address','Class *','Department'];
    const example=['EXAMPLE-ONLY','Okafor','Ada','Grace','Female','2011-04-16','2026-09-14','12 Example Road',senior?.name||classes[0]||'',senior?departments[0]||'':''];
    const rows=[];
    for(let i=0;i<Math.max(2,classes.length,departments.length);i++){
      const n=i+1;
      const values=i===0?labels:i===1?example:[];
      const main=values.map((v,c)=>cell(String.fromCharCode(65+c)+n,v,i===0?2:3)).join('');
      const choices=lists.map(([,col,items])=>i<items.length?cell(col+n,items[i]):'').join('');
      rows.push('<row r="'+n+'" ht="'+(i<2?24:18)+'" customHeight="1">'+main+choices+'</row>');
    }
    const rules=lists.map(([column,source,items,title])=>
      '<dataValidation type="list" allowBlank="1" showErrorMessage="1" showInputMessage="1" promptTitle="'+title+'" prompt="Choose from the list." error="Choose an option from the list." sqref="'+column+'3:'+column+'502"><formula1>$'+source+'$1:$'+source+'$'+items.length+'</formula1></dataValidation>').join('');
    const widths=[22,18,18,18,14,17,18,30,21,21];
    const cols=widths.map((w,i)=>'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+w+'" customWidth="1" style="1"/>').join('');
    files['xl/workbook.xml']=files['xl/workbook.xml'].replace('name="scores"','name="Students"');
    files['xl/styles.xml']=files['xl/styles.xml'].replace('<fills count="3">','<fills count="4">')
      .replace('</fills>','<fill><patternFill patternType="solid"><fgColor rgb="FFFFF0C2"/><bgColor indexed="64"/></patternFill></fill></fills>')
      .replace('<cellXfs count="3">','<cellXfs count="4">')
      .replace('</cellXfs>','<xf numFmtId="49" fontId="0" fillId="3" borderId="0" xfId="0" applyFill="1" applyNumberFormat="1"/></cellXfs>');
    files['xl/worksheets/sheet1.xml']='<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'+
      '<sheetViews><sheetView workbookViewId="0"><pane ySplit="2" topLeftCell="A3" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="B3" sqref="B3"/></sheetView></sheetViews>'+
      '<cols>'+cols+'<col min="11" max="13" width="18" hidden="1" customWidth="1"/></cols><sheetData>'+rows.join('')+
      '</sheetData><dataValidations count="'+lists.length+'">'+rules+'</dataValidations></worksheet>';
    return workbookBlob(files);
  }
