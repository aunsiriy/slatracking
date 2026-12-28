const {Button,Badge,InputField,Textarea}=window.DesignSystem_cbd181;

// Shared quarterly-reporting grid + detail modal, used by /qir-line-overview's
// "รายงานรายไตรมาส" tab. Depends on src/shared/qir-quarterly-data.jsx (window.QQ_STORE,
// window.qqBuildProcesses, etc.) being imported first.

// ภาพรวมรายไตรมาส — one row per QIR item the line already selected (own + dept-selected),
// one status cell per quarter. Pulled live from window.qqBuildProcesses() so it always
// matches whatever was confirmed on the selection-detail page. Each cell is the single
// entry point into reporting: a future quarter is inert; the current quarter's cell opens
// the editable form while nothing has been confirmed yet (no record, or a saved draft);
// once "ยืนยันการรายงาน" is pressed the quarter locks, so that cell and every past
// quarter's cell open a read-only view of what was submitted.
function QqOverviewCell({process,quarter,onOpen}){
  const rec=window.QQ_STORE.get(window.QIR_QUARTERLY_YEAR,process.key,quarter.key);
  const isCurrent=!!quarter.isCurrent;
  const submitted=!!rec&&rec.status==='submitted';
  const editable=isCurrent&&!submitted;
  if(!rec&&!isCurrent)return React.createElement('div',{className:'qq-cell qq-cell--future'},
    React.createElement(Icon,{name:'clock',size:14}),'ยังไม่ถึงรอบ'
  );
  if(!rec&&isCurrent)return React.createElement('button',{type:'button',className:'qq-cell qq-cell--todo',onClick:()=>onOpen(process,quarter,'edit')},
    React.createElement(Icon,{name:'edit-05',size:16}),
    React.createElement('span',{className:'qq-cell-todo-text'},'ยังไม่รายงาน'),
    React.createElement('span',{className:'qq-cell-todo-cta'},'บันทึกรายงาน ',React.createElement(Icon,{name:'arrow-right',size:12}))
  );
  const total=window.qqProcessTotal(process,quarter.index);
  return React.createElement('button',{type:'button',className:'qq-cell',onClick:()=>onOpen(process,quarter,editable?'edit':'view')},
    React.createElement('div',{className:'qq-cell-head'},
      React.createElement(Badge,{label:submitted?'ส่งรายงานแล้ว':'บันทึกร่าง',type:'pill-color',color:submitted?'success':'warning',size:'sm'}),
      React.createElement('span',{className:'qq-cell-pct'},total+'%')
    ),
    React.createElement('div',{className:'qq-progress'},React.createElement('div',{className:'qq-progress-bar',style:{width:total+'%'}})),
    React.createElement('div',{className:'qq-cell-person'},React.createElement(Icon,{name:'edit',size:12}),rec.reportedBy),
    React.createElement('div',{className:'qq-cell-person'},React.createElement(Icon,{name:'check-circle',size:12}),rec.approvedBy||window.QIR_QUARTERLY_APPROVER.name)
  );
}
function QqOverview({processes,quarters,onOpenCell}){
  return React.createElement('div',{className:'card qq-ov-card'},
    React.createElement('div',{className:'qq-ov-head'},
      React.createElement('span',{className:'qq-ov-head-name'},'กระบวนการ / ข้อเสนอ QIR'),
      quarters.map(q=>React.createElement('span',{key:q.key,className:'qq-ov-head-q'},q.label,q.isCurrent&&React.createElement('span',{className:'qq-ov-head-current'},'ปัจจุบัน')))
    ),
    processes.length===0?React.createElement('div',{className:'qq-empty'},'ยังไม่มี QIR ที่คัดเลือกไว้สำหรับปีนี้'):
    processes.map(p=>React.createElement('div',{key:p.key,className:'qq-ov-row'},
      React.createElement('div',{className:'qq-ov-info'},
        React.createElement('span',{className:'qq-ov-group'},p.group),
        React.createElement('div',{className:'qq-ov-title'},p.title),
        React.createElement('div',{className:'qq-ov-process'},window.qlfProcessLabel(p.processKey))
      ),
      quarters.map(q=>React.createElement(QqOverviewCell,{key:q.key,process:p,quarter:q,onOpen:onOpenCell}))
    ))
  );
}

function QqFieldStatic({label,value,boxed}){
  return React.createElement('div',{className:'qq-static-field'+(boxed?' qq-static-field--boxed':'')},
    React.createElement('span',{className:'report-field-label'},label),
    React.createElement('div',{className:'qq-static-value'},value||'-')
  );
}

// ช่อง "ไตรมาสนี้ (%)" กรอกเองได้ทุกไตรมาส — เดิมไตรมาสที่ไตรมาสก่อนถึง 100% แล้วจะถูกล็อก
// ค่าไว้ที่ 100% แก้ไม่ได้ ซึ่งทำให้กรอกความคืบหน้าจริงของไตรมาสนั้นไม่ได้
function QqActivityRow({activity,draftValue,onChange,error,quarterIndex,readOnly}){
  const prev=quarterIndex>0?window.qqValueAt(activity,quarterIndex-1):null;
  const displayValue=Number(draftValue)||0;
  return React.createElement('tr',null,
    React.createElement('td',null,activity.name),
    React.createElement('td',{className:'qq-weight-cell'},activity.weight),
    React.createElement('td',{className:'qq-weight-cell'},prev===null?'-':prev+'%'),
    React.createElement('td',{className:'qq-value-cell'},
      readOnly?React.createElement('span',{className:'qq-readonly-value'},(draftValue===null||draftValue===undefined||draftValue==='')?'-':draftValue+'%'):
        React.createElement(InputField,{fieldType:'default',size:'sm',type:'text',value:draftValue===null||draftValue===undefined?'':String(draftValue),placeholder:'0-100',onChange:v=>onChange(v.replace(/[^0-9]/g,'')),error})
    ),
    React.createElement('td',{className:'qq-weight-cell'},(activity.weight*displayValue/100).toFixed(2))
  );
}

// --- ประวัติการแก้ไขของแต่ละ (กระบวนการ, ไตรมาส) ---
// เก็บเป็นรายการต่อการกดบันทึกหนึ่งครั้ง: ใคร ทำอะไร เมื่อไหร่ และเปลี่ยนค่าอะไรจากอะไรเป็นอะไร
// เทียบค่าเก่ากับค่าใหม่ตอนกดบันทึก จึงได้เฉพาะช่องที่เปลี่ยนจริง ไม่ใช่ทุกช่องในฟอร์ม
function qqTrim(v){return String(v===null||v===undefined?'':v).trim();}
function qqShort(v){const t=qqTrim(v);return t.length>70?t.slice(0,70)+'…':t;}
function qqDiffChanges(process,prev,next,isQ4){
  const changes=[];
  const prevValues=(prev&&prev.values)||{};
  process.activities.forEach(a=>{
    const from=qqTrim(prevValues[a.id]),to=qqTrim(next.values[a.id]);
    if(from!==to)changes.push({label:a.name,from:from===''?'':from+'%',to:to===''?'':to+'%'});
  });
  if(qqTrim(prev&&prev.narrative)!==qqTrim(next.narrative))
    changes.push({label:'รายละเอียดผลการดำเนินงาน',from:qqShort(prev&&prev.narrative),to:qqShort(next.narrative)});
  if(isQ4){
    const pe=(prev&&prev.effectiveness)||{},ne=next.effectiveness||{};
    [['before','ก่อนปรับปรุง'],['after','หลังปรับปรุง'],['gain','เพิ่มผลผลิต (ร้อยละ)']].forEach(([k,label])=>{
      if(qqTrim(pe[k])!==qqTrim(ne[k]))changes.push({label,from:qqShort(pe[k]),to:qqShort(ne[k])});
    });
  }
  return changes;
}

function QqHistoryList({entries}){
  const rows=[...(entries||[])].reverse();
  if(rows.length===0)return React.createElement('div',{className:'card qq-hist-card'},
    React.createElement('div',{className:'qq-hist-empty'},
      React.createElement(Icon,{name:'clock',size:22}),
      React.createElement('span',{className:'qq-hist-empty-title'},'ยังไม่มีประวัติการแก้ไขของไตรมาสนี้'),
      React.createElement('span',{className:'qq-hist-empty-sub'},'ทุกครั้งที่กดบันทึกร่างหรือยืนยันการรายงาน ระบบจะบันทึกไว้ที่นี่ว่าใครแก้อะไรเมื่อไหร่')
    ));
  return React.createElement('div',{className:'card qq-hist-card'},
    React.createElement('div',{className:'qq-hist-list'},
      rows.map((h,i)=>React.createElement('div',{key:i,className:'qq-hist-item'},
        React.createElement('div',{className:'qq-hist-item-head'},
          React.createElement('span',{className:'qq-hist-action'},h.action),
          React.createElement('span',{className:'qq-hist-time'},h.at||'-')
        ),
        React.createElement('div',{className:'qq-hist-by'},'โดย '+(h.by||'-')),
        (h.changes||[]).length>0&&React.createElement('div',{className:'qq-hist-changes'},
          h.changes.map((c,j)=>React.createElement('div',{key:j,className:'qq-hist-change'},
            React.createElement('span',{className:'qq-hist-field'},c.label),
            React.createElement('span',{className:'qq-hist-old'},c.from||'(ว่าง)'),
            React.createElement(Icon,{name:'arrow-right',size:12}),
            React.createElement('span',{className:'qq-hist-new'},c.to||'(ว่าง)')
          ))
        )
      ))
    )
  );
}

// แท็บบนสุดของโมดัล — แยก "กรอก/ดูผลรายงาน" ออกจาก "ประวัติการแก้ไข" ของไตรมาสนั้น
function QqModalTabs({view,setView,historyCount}){
  return React.createElement('div',{className:'qq-modal-tabs'},
    React.createElement('button',{type:'button',className:'qq-modal-tab'+(view==='form'?' is-active':''),onClick:()=>setView('form')},
      React.createElement(Icon,{name:'file-text',size:15}),'รายงานผลไตรมาสนี้'),
    React.createElement('button',{type:'button',className:'qq-modal-tab'+(view==='hist'?' is-active':''),onClick:()=>setView('hist')},
      React.createElement(Icon,{name:'clock',size:15}),'ประวัติการแก้ไข',
      React.createElement('span',{className:'qq-modal-tab-count'},historyCount))
  );
}

// หารหัสพนักงาน/เบอร์ภายในจากชื่อ เพื่อให้การ์ดผู้รายงานระบุตัวคนได้ ไม่ใช่มีแค่ชื่อ
// ดู EMPLOYEES (ชุดเดียวกับที่ฟอร์มรายงาน SLA ใช้) ก่อน แล้วค่อย fallback ไปที่ผู้ใช้ที่ล็อกอิน
function qqPersonMeta(name){
  if(!name)return null;
  const dir=window.LF_EMPLOYEES||{};
  const id=Object.keys(dir).find(k=>dir[k].name===name);
  if(id)return {empId:id,ext:dir[id].tel};
  const e=(window.EMPLOYEES||[]).find(x=>x.name===name);
  if(e)return {empId:e.id,ext:e.ext};
  const u=window.LF_CURRENT_USER;
  if(u&&u.name===name)return {empId:u.empId,ext:u.tel};
  return null;
}
function qqPersonMetaLine(meta){
  if(!meta)return null;
  return 'รหัส '+meta.empId+' · เบอร์ภายใน '+meta.ext;
}

// ถามยืนยันก่อน เพราะการกดยืนยันคือการปิดรายงานของไตรมาสนั้นและนับเป็น "ส่งรายงานแล้ว" ทันที
// (ยังแก้ไขภายหลังได้ แต่ทุกการแก้จะถูกบันทึกไว้ในแท็บประวัติการแก้ไข จึงบอกไว้ให้ชัด)
function QqConfirmModal({process,quarter,total,onCancel,onConfirm}){
  return React.createElement('div',{className:'qqc-overlay',onClick:onCancel},
    React.createElement('div',{className:'qqc-card',onClick:e=>e.stopPropagation()},
      React.createElement('span',{className:'qqc-icon'},React.createElement(Icon,{name:'check-circle',size:26})),
      React.createElement('h3',{className:'qqc-title'},'ยืนยันการรายงาน QIR ไตรมาสนี้?'),
      React.createElement('p',{className:'qqc-text'},
        quarter.label+' ('+quarter.range+') · '+process.title+' · ความคืบหน้ารวม '+total+'%'),
      React.createElement('ul',{className:'qqc-list'},
        React.createElement('li',null,'ยืนยันแล้วไตรมาสนี้จะขึ้นเป็น ',React.createElement('strong',null,'"ส่งรายงานแล้ว"'),' ทันที และส่งต่อให้ '+window.QIR_QUARTERLY_APPROVER.name+' รับรอง'),
        React.createElement('li',null,React.createElement('strong',null,'ยืนยันแล้วจะกลับมาแก้ไขไม่ได้'),' ไตรมาสนี้จะถูกล็อก เปิดดูได้อย่างเดียว'),
        React.createElement('li',null,'ถ้ายังไม่พร้อมส่ง ให้กด ',React.createElement('strong',null,'"บันทึกร่าง"'),' ไว้ก่อนได้')
      ),
      React.createElement('div',{className:'qqc-foot'},
        React.createElement(Button,{variant:'secondary',size:'md',onClick:onCancel},'ยกเลิก'),
        React.createElement(Button,{variant:'primary',size:'md',onClick:onConfirm},'ยืนยันการรายงาน')
      )
    )
  );
}

// The report form itself — used both for the current quarter (editable, whether a draft
// already exists or not) and for a past quarter opened read-only from the overview grid.
function QqReportForm({process,quarter,onSaved,onClose,readOnly}){
  const existing=window.QQ_STORE.get(window.QIR_QUARTERLY_YEAR,process.key,quarter.key);
  const [values,setValues]=React.useState(()=>{
    const init={};
    process.activities.forEach(a=>{
      // ยังไม่เคยกรอกไตรมาสนี้ → ตั้งต้นด้วยค่าสะสมของไตรมาสก่อน แล้วแก้เป็นค่าจริงได้
      const prev=quarter.index>0?window.qqValueAt(a,quarter.index-1):null;
      init[a.id]=existing?existing.values[a.id]:(prev===null?'':prev);
    });
    return init;
  });
  const [narrative,setNarrative]=React.useState(existing?existing.narrative:'');
  const [eff,setEff]=React.useState(existing&&existing.effectiveness?existing.effectiveness:{before:'',after:'',gain:''});
  const [errors,setErrors]=React.useState({});
  const [view,setView]=React.useState('form');
  const [confirmOpen,setConfirmOpen]=React.useState(false);
  const isQ4=quarter.key==='q4';
  const submitted=existing&&existing.status==='submitted';

  function setVal(id,v){setValues(s=>({...s,[id]:v}));}
  function total(){return Math.round(process.activities.reduce((s,a)=>s+a.weight*Number(values[a.id]||0)/100,0));}
  function validate(){
    const errs={};
    process.activities.forEach(a=>{
      const v=values[a.id];
      const prev=window.qqValueAt(a,quarter.index-1);
      if(v===''||v===null||v===undefined||isNaN(Number(v)))errs[a.id]='บันทึกตัวเลข 0-100';
      else if(Number(v)>100)errs[a.id]='ต้องไม่เกิน 100';
      else if(Number(v)<prev)errs[a.id]='ต้องไม่ต่ำกว่าไตรมาสก่อน ('+prev+'%)';
    });
    if(!narrative.trim())errs.narrative='กรุณาระบุรายละเอียดผลการดำเนินงาน';
    if(isQ4&&(!eff.before.trim()||!eff.after.trim()||eff.gain===''))errs.eff='กรุณาบันทึกข้อมูลประสิทธิผลให้ครบ (เฉพาะไตรมาส 4)';
    return errs;
  }
  function askSubmit(){
    const errs=validate();
    if(Object.keys(errs).length>0){setErrors(errs);return;}
    setErrors({});
    setConfirmOpen(true);
  }
  function save(status){
    const errs=status==='submitted'?validate():{};
    if(Object.keys(errs).length>0){setErrors(errs);return;}
    setErrors({});
    const by=window.LF_CURRENT_USER?window.LF_CURRENT_USER.name:'-';
    const at=window.qqNow();
    const next={values,narrative,effectiveness:isQ4?eff:null};
    const changes=qqDiffChanges(process,existing,next,isQ4);
    const entry={action:status==='submitted'?'ยืนยันการรายงาน':'บันทึกร่าง',by,at,changes};
    // บันทึกร่างซ้ำ ๆ โดยไม่ได้แก้อะไรเลย ไม่ต้องเพิ่มบรรทัดใหม่ให้ประวัติรก
    const keep=(existing&&existing.history)||[];
    const history=(changes.length===0&&status!=='submitted')?keep:keep.concat([entry]);
    const record={
      status,values,narrative,effectiveness:isQ4?eff:null,
      reportedBy:by,reportedAt:at,history,
      // ไม่มีขั้นตอนรับรอง — เก็บชื่อผู้อนุมัติของหน่วยงานไว้แสดงและส่งออกเท่านั้น
      approvedBy:window.QIR_QUARTERLY_APPROVER.name,approvedAt:existing?existing.approvedAt:null
    };
    window.QQ_STORE.save(window.QIR_QUARTERLY_YEAR,process.key,quarter.key,record);
    onSaved(status);
  }

  const history=(existing&&existing.history)||[];
  const reporterName=readOnly?((existing&&existing.reportedBy)||'-'):(window.LF_CURRENT_USER?window.LF_CURRENT_USER.name:'-');
  return React.createElement(React.Fragment,null,
    React.createElement(QqModalTabs,{view,setView,historyCount:history.length}),
    view==='hist'?React.createElement(React.Fragment,null,
      React.createElement(QqHistoryList,{entries:history}),
      React.createElement('div',{className:'qq-form-actions'},
        React.createElement(Button,{variant:'secondary',size:'md',leadingIcon:React.createElement(Icon,{name:'corner-up-left',size:16}),onClick:()=>setView('form')},'กลับไปหน้ารายงานผล')
      )
    ):React.createElement(React.Fragment,null,
    React.createElement('div',{className:'card qq-form-card'},
      React.createElement('div',{className:'qq-form-head'},
        React.createElement('div',null,
          React.createElement('span',{className:'ba-tag'},process.group),
          React.createElement('h2',{className:'qq-form-title'},process.title)
        ),
        submitted&&React.createElement(Badge,{label:'ส่งรายงานแล้ว',type:'pill-color',color:'success',size:'sm'})
      ),
      // ยืนยันการรายงานแล้ว = ล็อก บอกเหตุผลไว้ด้วย ไม่ปล่อยให้ผู้ใช้งงว่าทำไมพิมพ์ไม่ได้
      readOnly&&submitted&&React.createElement('div',{className:'qq-lock-note'},
        React.createElement(Icon,{name:'lock-01',size:15}),
        React.createElement('span',null,'ไตรมาสนี้ยืนยันการรายงานไปแล้ว จึงแก้ไขไม่ได้ ดูว่าใครแก้อะไรไปบ้างได้ที่แท็บ "ประวัติการแก้ไข"')
      ),
      React.createElement('div',{className:'qq-table-wrap'},
        React.createElement('table',{className:'ltable qq-table'},
          React.createElement('thead',null,React.createElement('tr',null,
            ['กิจกรรมที่จะดำเนินการ','น้ำหนัก','ไตรมาสก่อน','ไตรมาสนี้ (%)','ร้อยละจริง'].map(h=>React.createElement('th',{key:h},h))
          )),
          React.createElement('tbody',null,
            process.activities.map(a=>React.createElement(QqActivityRow,{key:a.id,activity:a,draftValue:values[a.id],onChange:v=>setVal(a.id,v),error:errors[a.id],quarterIndex:quarter.index,readOnly}))
          )
        ),
        React.createElement('div',{className:'qq-table-footer'},
          React.createElement('span',null,'รวมน้ำหนัก 100'),
          React.createElement('span',{className:'qq-table-total'},'รวม '+total()+'%')
        )
      ),
      readOnly?React.createElement(QqFieldStatic,{label:'รายละเอียดผลการดำเนินงานไตรมาสนี้',value:narrative,boxed:true}):
        React.createElement(Textarea,{label:'รายละเอียดผลการดำเนินงานไตรมาสนี้',isRequired:true,placeholder:'อธิบายสิ่งที่ดำเนินการในไตรมาสนี้ เช่น วันที่ประชุม หนังสือที่อ้างอิง ผลที่ได้',value:narrative,onChange:setNarrative,error:errors.narrative}),
      isQ4&&React.createElement('div',{className:'qq-eff-box'},
        React.createElement('div',{className:'qq-eff-head'},
          React.createElement(Icon,{name:'trending-up',size:16}),
          'ประสิทธิผลจากการปรับปรุงกระบวนการ',
          !readOnly&&React.createElement('span',{className:'qq-eff-hint'},'บันทึกเฉพาะไตรมาส 4')
        ),
        readOnly?React.createElement('div',{className:'qq-eff-grid'},
          React.createElement(QqFieldStatic,{label:'ก่อนปรับปรุง',value:eff.before}),
          React.createElement(QqFieldStatic,{label:'หลังปรับปรุง',value:eff.after}),
          React.createElement(QqFieldStatic,{label:'เพิ่มผลผลิต (ร้อยละ)',value:eff.gain&&eff.gain+'%'})
        ):React.createElement('div',{className:'qq-eff-grid'},
          React.createElement(InputField,{fieldType:'default',label:'ก่อนปรับปรุง',size:'sm',placeholder:'เช่น ใช้เวลา 5 วันทำการ',value:eff.before,onChange:v=>setEff(s=>({...s,before:v}))}),
          React.createElement(InputField,{fieldType:'default',label:'หลังปรับปรุง',size:'sm',placeholder:'เช่น เหลือ 2 วันทำการ',value:eff.after,onChange:v=>setEff(s=>({...s,after:v}))}),
          React.createElement(InputField,{fieldType:'default',label:'เพิ่มผลผลิต (ร้อยละ)',size:'sm',type:'text',placeholder:'บันทึกตัวเลขร้อยละ เช่น 60',value:eff.gain,onChange:v=>setEff(s=>({...s,gain:v.replace(/[^0-9.]/g,'')}))})
        ),
        !readOnly&&errors.eff&&React.createElement('div',{className:'qq-eff-error'},errors.eff)
      ),
      React.createElement('div',{className:'qq-people-grid'},
        React.createElement('div',{className:'qq-people-card'},
          React.createElement('span',{className:'report-field-label'},React.createElement(Icon,{name:'edit',size:13}),'ผู้สรุป/รายงานผล'),
          // ตอนกรอกให้ขึ้นชื่อคนที่เข้ามากรอกตอนนี้ (ซึ่งคือชื่อที่จะถูกบันทึกลงไปจริง)
          // ไม่ใช่ชื่อผู้รายงานคนก่อน เพราะไม่ได้ล็อกว่าต้องเป็นคนเดิมเท่านั้น
          React.createElement('div',{className:'qq-people-name'},reporterName),
          qqPersonMetaLine(qqPersonMeta(reporterName))&&
            React.createElement('div',{className:'qq-people-meta'},qqPersonMetaLine(qqPersonMeta(reporterName))),
          React.createElement('div',{className:'qq-people-note'},
            readOnly?'รายงานเมื่อ '+existing.reportedAt:'บันทึกชื่อผู้ที่กดยืนยันและเวลาให้อัตโนมัติ')
        ),
        React.createElement('div',{className:'qq-people-card'},
          React.createElement('span',{className:'report-field-label'},React.createElement(Icon,{name:'check-circle',size:13}),window.QIR_QUARTERLY_APPROVER.position),
          React.createElement('div',{className:'qq-people-name'},window.QIR_QUARTERLY_APPROVER.name),
          React.createElement('div',{className:'qq-people-meta'},
            'รหัส '+window.QIR_QUARTERLY_APPROVER.empId+' · เบอร์ภายใน '+window.QIR_QUARTERLY_APPROVER.ext),
          React.createElement('div',{className:'qq-people-note'},'ผู้อนุมัติของหน่วยงาน')
        )
      )
    ),
    React.createElement('div',{className:'qq-form-actions'},
      readOnly?React.createElement(Button,{variant:'secondary',size:'md',onClick:onClose},'ปิด'):
        React.createElement(React.Fragment,null,
          React.createElement(Button,{variant:'secondary',size:'md',leadingIcon:React.createElement(Icon,{name:'save-01',size:16}),onClick:()=>save('draft')},'บันทึกร่าง'),
          React.createElement(Button,{variant:'primary',size:'md',trailingIcon:React.createElement(Icon,{name:'arrow-right',size:16}),onClick:askSubmit},'ยืนยันการรายงาน')
        )
    )
    ),
    confirmOpen&&React.createElement(QqConfirmModal,{process,quarter,total:total(),
      onCancel:()=>setConfirmOpen(false),
      onConfirm:()=>{setConfirmOpen(false);save('submitted');}})
  );
}

function QqDetailModal({process,quarter,mode,onClose,onSaved}){
  return React.createElement('div',{className:'qq-modal-overlay',onClick:onClose},
    React.createElement('div',{className:'qq-modal-card',onClick:e=>e.stopPropagation()},
      React.createElement('div',{className:'qq-modal-head'},
        React.createElement('span',{className:'qq-modal-quarter'},quarter.label+' ('+quarter.range+')'),
        React.createElement('button',{type:'button',className:'qq-modal-close',onClick:onClose},React.createElement(Icon,{name:'x',size:18}))
      ),
      React.createElement('div',{className:'qq-modal-body'},
        React.createElement(QqReportForm,{key:process.key+quarter.key,process,quarter,readOnly:mode==='view',onClose,onSaved})
      )
    )
  );
}

Object.assign(window,{QqOverview,QqDetailModal});
