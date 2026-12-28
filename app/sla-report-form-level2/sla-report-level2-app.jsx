const {Button,Badge,InputField,Textarea}=window.DesignSystem_cbd181;

const REPORT_LEVEL_OPTIONS=[
  {value:'/sla-report-form',label:'รายงานระดับฝ่าย'},
  {value:'/sla-report-form-level2',label:'รายงานระดับกอง'}
];

function ReportLevelSelect(){
  return React.createElement(window.SelectMenu,{
    className:'rlevel-select',
    value:'/sla-report-form-level2',
    options:REPORT_LEVEL_OPTIONS,
    ariaLabel:'เลือกระดับรายงาน SLA',
    onChange:href=>{if(href!=='/sla-report-form-level2')window.location.href=href;}
  });
}

const SLA_FORM_GUIDE=[
{part:'ขั้นที่ 1',title:'เลือกรายการทางซ้าย',desc:'กล่อง "ต้องบันทึก" ทางซ้ายมือจะเรียงรายการให้อัตโนมัติ โดยเริ่มจากรายการที่เลยกำหนดส่งก่อน ตามด้วยรายการที่ยังไม่ถึงกำหนด คลิกรายการใดก็ได้เพื่อเปิดบันทึกทางขวามือ'},
{part:'ขั้นที่ 2',title:'บันทึกข้อมูลทางขวาแล้วกด "ถัดไป"',desc:'บันทึกผลการดำเนินงาน (%) ระบบจะแจ้งผ่าน/ไม่ผ่านทันที ตามด้วยรายละเอียดการดำเนินงาน และแนวทางแก้ไข (กรณีผลไม่ผ่านเกณฑ์) แล้วกด "ถัดไป" เพื่อไปยังรายการถัดไปที่ยังไม่ครบ หากกดตอนบันทึกไม่ครบ ช่องที่ขาดจะขึ้นกรอบสีแดงให้แก้ไข'},
{part:'ขั้นที่ 3',title:'กด "ยืนยันส่งทั้งหมด"',desc:'เมื่อบันทึกครบทุกรายการ ตัวเลขในกล่อง "ต้องบันทึก" จะเปลี่ยนเป็นเครื่องหมายถูกสีเขียว และปุ่ม "ถัดไป" ทางขวาจะเปลี่ยนเป็นข้อความ "บันทึกครบทุกรายการแล้ว" เพราะไม่มีรายการให้ไปต่อแล้ว ให้กดปุ่ม "ยืนยันส่งทั้งหมด" ที่แถบด้านล่างสุดของหน้าเพื่อส่งรายงานทั้งหมดให้ กนอ. ในครั้งเดียว ระบบจะถามยืนยันอีกครั้งก่อนส่งจริง'},
{part:'สัญลักษณ์',title:'สีของการ์ดรอบรายงาน = เรื่องเวลาและผลลัพธ์',desc:'เขียว/แดง ใช้กับผล SLA ของเดือนที่ยืนยันส่งครบแล้วเท่านั้น (เขียว = ผ่านครบทุกรายการ, แดง = มีรายการไม่ผ่าน) ส่วนเดือนที่ยังไม่ได้ยืนยันส่งจะแสดงความคืบหน้าการบันทึกเป็น "บันทึกแล้ว x/y" โดยขอบสีชมพูคือยังอยู่ในกำหนด สีส้มคือเลยกำหนดส่งแล้ว (ยังบันทึกและส่งต่อได้ ระบบจะระบุว่าส่งล่าช้า) และเส้นประคือยังไม่ถึงรอบ บรรทัดล่างสุดของทุกการ์ดบอกวันที่เสมอ เช่น "ส่งภายใน 15 ส.ค." หรือ "เปิด 1 ก.ย."'},
{part:'สัญลักษณ์',title:'ไอคอนแม่กุญแจ = ยังยืนยันส่งไม่ได้',desc:'ระบบให้ส่งรายงานไล่ตามลำดับเดือน เดือนที่ขึ้นแม่กุญแจ ("ส่งหลัง มิ.ย.") คือเดือนที่ยังยืนยันส่งไม่ได้จนกว่าเดือนที่ค้างอยู่ก่อนหน้าจะส่งครบ แต่ยังเปิดเข้าไปใส่ข้อมูลและกดบันทึกร่างได้ตามปกติ พอส่งเดือนที่ค้างเสร็จ เดือนถัดไปจะปลดล็อกให้ยืนยันส่งได้ทันที ป้าย "เริ่มที่นี่" บนแถบเดือนคือเดือนแรกที่ต้องลงมือทำ ซึ่งอาจไม่ใช่เดือนปัจจุบันตามปฏิทินถ้ามีรายงานค้างส่ง'},
{part:'หมายเหตุ',title:'รายการที่รายงานในระดับกอง',desc:'หน้านี้รายงานผล SLA รายเดือนลงถึงระดับงานย่อย (Level 2 Jobs) เช่น S1.3.1, S1.3.2 ซึ่งเป็นงานภายใต้กระบวนการ (Level 1) ของฝ่าย — ระดับกองไม่มีรายงานผลตัวชี้วัดกระบวนการรายไตรมาส'},
{part:'หมายเหตุ',title:'แก้ไขรายการที่ยืนยันแล้วได้',desc:'รายการที่ "รายงานแล้ว" สามารถกด "แก้ไขข้อมูล" เพื่อปรับผลการดำเนินงาน รายละเอียด หรือแนวทางแก้ไขได้ภายหลัง แต่จะแก้ไขได้เฉพาะผู้ที่มีรายชื่อเป็นผู้มีสิทธิ์บันทึกของรายการนั้น และผู้ที่กดยืนยันส่งรายการนั้นด้วยตัวเอง ทุกครั้งที่แก้ไขจะถูกบันทึกไว้ใน "ประวัติการแก้ไข" ของรายการนั้น'}
];

function FormGuideModal({onClose}){
  const [open,setOpen]=React.useState(0);
  return React.createElement('div',{className:'modal-overlay',onClick:onClose},
    React.createElement('div',{className:'modal-card lfguide-modal',onClick:e=>e.stopPropagation()},
      React.createElement('div',{className:'modal-head'},
        React.createElement('h3',null,'คำอธิบายรายละเอียดการใช้งาน'),
        React.createElement('button',{className:'lfa-modal-close',onClick:onClose},React.createElement(Icon,{name:'x',size:18}))
      ),
      React.createElement('div',{className:'lfguide-list'},
        SLA_FORM_GUIDE.map((g,i)=>React.createElement('div',{key:i,className:'lfguide-item'+(open===i?' is-open':'')},
          React.createElement('button',{type:'button',className:'lfguide-item-head',onClick:()=>setOpen(o=>o===i?-1:i)},
            React.createElement('span',{className:'lfguide-item-part'},g.part),
            React.createElement('span',{className:'lfguide-item-title'},g.title),
            React.createElement(Icon,{name:open===i?'chevron-down':'chevron-right',size:16})
          ),
          open===i&&React.createElement('p',{className:'lfguide-item-desc'},g.desc)
        ))
      )
    )
  );
}

// การ์ดรอบรายงานใช้โมเดลเดียวกับหน้าระดับฝ่าย แยกสองเรื่องออกจากกัน ไม่ยุบรวมเป็นสีเดียว:
//   สี   = เรื่องเวลา/ผลลัพธ์ — เขียว/แดงใช้กับ "ผล SLA" ของเดือนที่ยืนยันส่งครบแล้วเท่านั้น
//          ส้มคือเลยกำหนดส่ง, ขาวขอบแบรนด์คือกำลังรายงานอยู่ในกำหนด, เส้นประคือยังไม่ถึงรอบ
//   ไอคอน= กรอก/ส่งได้ไหม — แม่กุญแจแปลว่า "ยืนยันส่งไม่ได้จนกว่าเดือนก่อนหน้าจะส่งครบ"
//          (ยังเปิดเข้าไปกรอกและบันทึกร่างได้ตามปกติ)
const PERIOD_CARD_ICON={pass:'check',fail:'x',ongoing:'edit',overdue:'clock',locked:'lock-01'};

function PeriodBox({period,isSelected,onSelect,card,isStart}){
  return React.createElement('button',{type:'button',onClick:()=>onSelect(period.key),
    className:'period-box period-box--'+card.kind+(period.isCurrent?' is-current':'')+(isSelected&&!period.isCurrent?' is-selected':'')},
    period.isCurrent&&React.createElement('span',{className:'period-box-badge'},'รอบปัจจุบัน'),
    isStart&&!period.isCurrent&&React.createElement('span',{className:'period-box-badge period-box-badge--start'},'เริ่มที่นี่'),
    React.createElement('div',{className:'period-box-label'},period.label),
    React.createElement('div',{className:'period-box-metric'},
      PERIOD_CARD_ICON[card.kind]&&React.createElement(Icon,{name:PERIOD_CARD_ICON[card.kind],size:11}),
      card.main
    ),
    React.createElement('div',{className:'period-box-sub'},card.sub)
  );
}

function PeriodBar({selectedKey,onSelect,periodCard,startKey,activeItem,onOpenHistory}){
  const periods=window.SLA_REPORT_L2_PERIODS_MONTHLY;
  return React.createElement('div',{className:'period-bar'},
    React.createElement('div',{className:'period-bar-head'},
      React.createElement('span',{className:'period-bar-title'},'รอบรายงาน · ปี 2569'),
      React.createElement('div',{className:'period-bar-head-right'},
        React.createElement('div',{className:'period-legend'},
          React.createElement('span',{className:'period-legend-item'},React.createElement('i',{className:'dot dot-success'}),'ส่งครบแล้ว · ผ่าน SLA'),
          React.createElement('span',{className:'period-legend-item'},React.createElement('i',{className:'dot dot-error'}),'ส่งครบแล้ว · มีรายการไม่ผ่าน'),
          React.createElement('span',{className:'period-legend-item'},React.createElement('i',{className:'dot dot-warning'}),'เลยกำหนดส่ง'),
          React.createElement('span',{className:'period-legend-item'},React.createElement(Icon,{name:'lock-01',size:11}),'รอเดือนก่อนหน้าส่งก่อน'),
          React.createElement('span',{className:'period-legend-item'},React.createElement('i',{className:'dot dot-gray'}),'ยังไม่ถึงรอบ')
        ),
        activeItem&&React.createElement('button',{type:'button',className:'period-history-btn',onClick:onOpenHistory},
          React.createElement(Icon,{name:'clock',size:14}),'ดูประวัติการรายงาน'
        )
      )
    ),
    React.createElement('div',{className:'period-grid'},
      periods.map(p=>React.createElement(PeriodBox,{key:p.key,period:p,isSelected:p.key===selectedKey,onSelect,card:periodCard(p),isStart:p.key===startKey}))
    )
  );
}

// แบนเนอร์เหนือแถบเดือน — บอกว่าตอนนี้ติดอะไรอยู่ และพาไปเดือนที่ต้องทำได้ในคลิกเดียว
function PeriodAlert({text,actionLabel,onAction}){
  return React.createElement('div',{className:'rperiod-alert'},
    React.createElement(Icon,{name:'alert-circle',size:18}),
    React.createElement('span',{className:'rperiod-alert-text'},text),
    React.createElement(Button,{variant:'secondary',size:'sm',onClick:onAction},actionLabel)
  );
}

// รอบที่ยังไม่ถึงกำหนดเปิดดูฟอร์มได้แบบอ่านอย่างเดียว แบนเนอร์นี้บอกว่าทำไมยังกรอกไม่ได้
function LockedPeriodNotice({onBack,backLabel}){
  return React.createElement('div',{className:'rlocked-note'},
    React.createElement(Icon,{name:'lock-01',size:20}),
    React.createElement('div',{className:'rlocked-note-body'},
      React.createElement('strong',null,'ยังบันทึกรายงานเดือนนี้ไม่ได้'),
      React.createElement('p',null,'เปิดให้บันทึกเมื่อถึงรอบรายงาน และส่งรายงานเดือนก่อนหน้าครบแล้ว')
    ),
    React.createElement(Button,{variant:'secondary',size:'sm',leadingIcon:React.createElement(Icon,{name:'corner-up-left',size:16}),onClick:onBack},backLabel)
  );
}

function computeStatus(result,target){
  if(result===''||result===null||isNaN(Number(result)))return null;
  return Number(result)>=Number(target)?'pass':'fail';
}

function itemIsComplete(item){
  const status=computeStatus(item.result,item.target);
  const detailOk=item.detail.trim().length>0;
  const improvementOk=status!=='fail'||item.improvement.trim().length>0;
  const resultOk=item.result!==''&&!isNaN(Number(item.result));
  return resultOk&&detailOk&&improvementOk;
}

// A result counts as "reported" once it holds a parseable number — same convention as the
// ฝ่าย-level report page's period boxes, which this mirrors.
function hasReportedResult(item){
  return item.result!==''&&item.result!==null&&item.result!==undefined&&!isNaN(Number(item.result));
}
function periodSummary(items){
  const reportedItems=items.filter(hasReportedResult);
  const pass=reportedItems.filter(it=>computeStatus(it.result,it.target)==='pass').length;
  return {pass,reported:reportedItems.length};
}

function findEmployee(id){return (window.EMPLOYEES||[]).find(e=>e.id===id);}
function employeeDisplay(emp){return emp?(emp.name+' · เบอร์ภายใน '+emp.ext):'';}
function currentUserDisplay(){
  const emp=findEmployee(window.CURRENT_USER&&window.CURRENT_USER.employeeId);
  return emp?employeeDisplay(emp):(window.CURRENT_USER?window.CURRENT_USER.name:'-');
}

// Authorization is checked by employee id against the item's own authorizedPreparers list —
// never by the logged-in account's ฝ่าย/กอง. This same canEdit() guard is what the save
// function itself re-checks (see saveSubmittedEdit in App), not just whether the UI shows
// the edit button — the closest a client-only build can get to "checked API-side too".
function canEdit(item){
  const uid=window.CURRENT_USER&&window.CURRENT_USER.employeeId;
  return !!(uid&&(item.authorizedPreparers||[]).includes(uid));
}

const EDIT_FIELD_LABELS={result:'ผลการดำเนินงาน (%)',detail:'รายละเอียดการดำเนินงาน',improvement:'แนวทางการแก้ไขปรับปรุง'};
function formatLogTime(iso){
  if(!iso)return '-';
  try{return new Date(iso).toLocaleString('th-TH',{dateStyle:'medium',timeStyle:'short'});}catch(e){return iso;}
}
function truncateText(s){
  const t=String(s||'').trim();
  return t.length>70?t.slice(0,70)+'…':t;
}
// Diffs only the 3 editable fields; returns one log entry per field that actually changed.
// Used both for the very first confirm (diffed against blank) and every later edit.
function buildLogEntries(oldItem,draft,editorId,editedAt){
  return ['result','detail','improvement']
    .filter(f=>draft[f]!==undefined&&String(draft[f])!==String(oldItem[f]||''))
    .map(f=>({field:f,oldValue:oldItem[f]||'',newValue:draft[f],editedBy:editorId,editedAt}));
}

function pendingReason(item){
  if(item.status==='overdue')return {type:'overdue',text:'เลยกำหนด '+item.dueDate};
  return {type:'normal',text:'ส่งภายใน '+item.dueDate};
}
const REASON_PRIORITY={overdue:0,normal:1};

function sortPending(items){
  return [...items].sort((a,b)=>REASON_PRIORITY[pendingReason(a).type]-REASON_PRIORITY[pendingReason(b).type]);
}

function PendingList({items,activeId,onSelect,isLocked}){
  const completeCount=items.filter(itemIsComplete).length;
  if(items.length===0)return React.createElement('div',{className:'card sidebar-card'},
    React.createElement('div',{className:'sidebar-card-head'},
      React.createElement('div',{className:'sidebar-card-title'},'ต้องบันทึก ',React.createElement('span',{className:'sidebar-count-badge sidebar-count-badge--muted'},0))
    ),
    React.createElement('div',{className:'sidebar-done-box'},
      React.createElement(Icon,{name:'check-circle',size:18}),
      React.createElement('span',null,'รอบนี้รายงานครบทุกรายการแล้ว')
    )
  );
  return React.createElement('div',{className:'card sidebar-card'},
    React.createElement('div',{className:'sidebar-card-head'},
      React.createElement('div',{className:'sidebar-card-title'},'ต้องบันทึก ',React.createElement('span',{className:'sidebar-count-badge'},items.length)),
      React.createElement('span',{className:'sidebar-progress'},'ครบแล้ว '+completeCount+'/'+items.length)
    ),
    React.createElement('div',{className:'sidebar-list'},
      items.map((item,i)=>{
        const complete=itemIsComplete(item);
        const reason=isLocked?{type:'normal',text:'เปิดให้บันทึกเมื่อถึงรอบ'}:pendingReason(item);
        const isActive=item.id===activeId;
        return React.createElement('button',{key:item.id,type:'button',className:'sidebar-item'+(isActive?' is-active':'')+(complete?' is-complete':''),onClick:()=>onSelect(item.id)},
          React.createElement('span',{className:'sidebar-item-num'+(complete?' is-done':'')},complete?React.createElement(Icon,{name:'check',size:13}):i+1),
          React.createElement('div',{className:'sidebar-item-body'},
            React.createElement('div',{className:'sidebar-item-title'},item.level2+' · '+item.slaName),
            React.createElement('div',{className:'sidebar-item-reason sidebar-item-reason--'+reason.type},reason.text)
          )
        );
      })
    )
  );
}

function SubmittedList({items,activeId,onSelect}){
  if(items.length===0)return null;
  return React.createElement('div',{className:'card sidebar-card sidebar-card--submitted'},
    React.createElement('div',{className:'sidebar-card-head'},
      React.createElement('div',{className:'sidebar-card-title'},'รายงานแล้ว ',React.createElement('span',{className:'sidebar-count-badge sidebar-count-badge--muted'},items.length))
    ),
    React.createElement('div',{className:'sidebar-list'},
      items.map(item=>{
        const status=computeStatus(item.result,item.target);
        const isActive=item.id===activeId;
        return React.createElement('button',{key:item.id,type:'button',className:'sidebar-item sidebar-item--submitted'+(isActive?' is-active':''),onClick:()=>onSelect(item.id)},
          React.createElement('div',{className:'sidebar-item-body'},
            React.createElement('div',{className:'sidebar-item-title'},item.level2+' · '+item.slaName)
          ),
          React.createElement(Badge,{label:(status==='pass'?'ผ่าน':'ไม่ผ่าน')+' '+item.result+'%',type:'pill-color',color:status==='pass'?'success':'error',size:'sm'})
        );
      })
    )
  );
}

function stepLabel(n,text){
  return React.createElement(React.Fragment,null,
    React.createElement('span',{className:'step-num'},n),
    React.createElement('span',null,text)
  );
}

// Report status is exactly 3 values — ยังไม่รายงาน (blue) / รายงานเกินกำหนด (red) /
// รายงานแล้ว (green). ผลลัพธ์ (ผ่าน/ไม่ผ่าน) is a wholly separate badge below, never merged in.
const REPORT_STATUS_META={
  not_reported:{label:'ยังไม่รายงาน',color:'blue'},
  overdue:{label:'รายงานเกินกำหนด',color:'error'},
  submitted:{label:'รายงานแล้ว',color:'success'}
};

function StatusMetaRow({item,isLocked}){
  const status=computeStatus(item.result,item.target);
  const isSubmitted=item.status==='submitted';
  const meta=REPORT_STATUS_META[item.status]||REPORT_STATUS_META.not_reported;
  const dueLabel=isSubmitted?null:(isLocked?'กำหนดส่งจะแจ้งเมื่อถึงรอบ':('กำหนดส่ง '+item.dueDate));
  return React.createElement('div',{className:'panel-status-row'},
    React.createElement('span',{className:'panel-status-pair'},
      React.createElement('span',{className:'panel-status-label'},'สถานะรายงาน'),
      React.createElement(Badge,{label:meta.label,type:'pill-color',color:meta.color,size:'sm'})
    ),
    status&&React.createElement('span',{className:'panel-status-pair'},
      React.createElement('span',{className:'panel-status-label'},'ผลลัพธ์'),
      React.createElement(Badge,{label:status==='pass'?'ผ่าน':'ไม่ผ่าน',type:'pill-color',color:status==='pass'?'success':'error',size:'sm'})
    ),
    dueLabel&&React.createElement('span',{className:'panel-status-pair panel-status-due'},React.createElement(Icon,{name:'clock',size:14}),dueLabel)
  );
}

function HistoryModal({item,onClose}){
  const rows=item.history||[];
  return React.createElement('div',{className:'modal-overlay',onClick:onClose},
    React.createElement('div',{className:'modal-card history-modal',onClick:e=>e.stopPropagation()},
      React.createElement('div',{className:'modal-head'},
        React.createElement('h3',null,'ประวัติการรายงาน · '+item.level2+' · '+item.slaName),
        React.createElement('button',{className:'lfa-modal-close',onClick:onClose},React.createElement(Icon,{name:'x',size:18}))
      ),
      rows.length===0?
        React.createElement('div',{className:'history-log-empty'},'ยังไม่มีประวัติการรายงานของรายการนี้'):
        React.createElement('div',{className:'history-table-wrap'},
          React.createElement('table',{className:'history-table'},
            React.createElement('thead',null,React.createElement('tr',null,
              ['รอบ','ผล','เป้า','ผลลัพธ์','สถานะรายงาน','ผู้บันทึก'].map(h=>React.createElement('th',{key:h},h))
            )),
            React.createElement('tbody',null,
              rows.map((r,i)=>React.createElement('tr',{key:i},
                React.createElement('td',null,r.period),
                React.createElement('td',null,r.result+'%'),
                React.createElement('td',null,r.target+'%'),
                React.createElement('td',null,React.createElement(Badge,{label:r.outcome==='pass'?'ผ่าน':'ไม่ผ่าน',type:'pill-color',color:r.outcome==='pass'?'success':'error',size:'sm'})),
                React.createElement('td',null,React.createElement(Badge,{label:'รายงานแล้ว',type:'pill-color',color:'blue',size:'sm'})),
                React.createElement('td',null,r.recorder)
              ))
            )
          )
        )
      )
  );
}

function EditableStepFields({draft,setField,target,showMissing}){
  const status=computeStatus(draft.result,target);
  const missing=f=>showMissing&&!String(draft[f]||'').trim()?'จำเป็นต้องบันทึก':undefined;
  return React.createElement(React.Fragment,null,
    React.createElement('div',{className:'result-input-col'},
      React.createElement(InputField,{fieldType:'default',label:stepLabel(1,'บันทึกผลการดำเนินงาน (%)'),size:'md',type:'text',value:String(draft.result),placeholder:'บันทึกตัวเลขร้อยละ',isRequired:true,onChange:v=>setField('result',v.replace(/[^0-9.]/g,'')),error:missing('result')})
    ),
    React.createElement(Textarea,{label:stepLabel(2,'รายละเอียดการดำเนินงาน'),placeholder:'อธิบายรายละเอียดการดำเนินงาน...',isRequired:true,value:draft.detail,onChange:v=>setField('detail',v),error:missing('detail')}),
    status==='fail'&&React.createElement(Textarea,{label:stepLabel(3,'แนวทางการแก้ไขปรับปรุง'),placeholder:'ระบุสาเหตุ แนวทางแก้ไข และกำหนดเวลาที่แล้วเสร็จ',isRequired:true,value:draft.improvement,onChange:v=>setField('improvement',v),error:missing('improvement')})
  );
}

function SubmittedEditForm({item,onSave,onCancel}){
  const [draft,setDraft]=React.useState({result:String(item.result),detail:item.detail,improvement:item.improvement});
  const [showMissing,setShowMissing]=React.useState(false);
  function setField(k,v){setDraft(d=>({...d,[k]:v}));}
  function isComplete(){
    const status=computeStatus(draft.result,item.target);
    const resultOk=draft.result!==''&&!isNaN(Number(draft.result));
    const detailOk=draft.detail.trim().length>0;
    const improvementOk=status!=='fail'||draft.improvement.trim().length>0;
    return resultOk&&detailOk&&improvementOk;
  }
  function handleSave(){
    if(!isComplete()){setShowMissing(true);return;}
    onSave(draft);
  }
  return React.createElement(React.Fragment,null,
    React.createElement(EditableStepFields,{draft,setField,target:item.target,showMissing}),
    React.createElement('div',{className:'edit-form-actions'},
      React.createElement(Button,{variant:'secondary',size:'md',onClick:onCancel},'ยกเลิก'),
      React.createElement(Button,{variant:'primary',size:'md',onClick:handleSave},'บันทึกการแก้ไข')
    )
  );
}

function HistoryLogModal({item,onClose}){
  const rows=[...(item.historyLog||[])].reverse();
  return React.createElement('div',{className:'modal-overlay',onClick:onClose},
    React.createElement('div',{className:'modal-card history-log-modal',onClick:e=>e.stopPropagation()},
      React.createElement('div',{className:'modal-head'},
        React.createElement('h3',null,'ประวัติการแก้ไข'),
        React.createElement('button',{className:'lfa-modal-close',onClick:onClose},React.createElement(Icon,{name:'x',size:18}))
      ),
      React.createElement('div',{className:'history-log-list'},
        rows.length?rows.map((r,i)=>{
          const emp=findEmployee(r.editedBy);
          return React.createElement('div',{key:i,className:'history-log-item'},
            React.createElement('div',{className:'history-log-item-head'},
              React.createElement('span',{className:'history-log-item-field'},EDIT_FIELD_LABELS[r.field]||r.field),
              React.createElement('span',{className:'history-log-item-time'},formatLogTime(r.editedAt))
            ),
            React.createElement('div',{className:'history-log-item-who'},'โดย '+(emp?emp.name:(r.editedBy||'-'))),
            React.createElement('div',{className:'history-log-item-diff'},
              React.createElement('span',{className:'history-log-old'},r.oldValue?truncateText(r.oldValue):'(ว่าง)'),
              React.createElement(Icon,{name:'arrow-right',size:12}),
              React.createElement('span',{className:'history-log-new'},r.newValue?truncateText(r.newValue):'(ว่าง)')
            )
          );
        }):React.createElement('div',{className:'history-log-empty'},'ยังไม่มีประวัติการแก้ไข')
      )
    )
  );
}

const SLA_OVERVIEW_HREF='/sla-overview?role=admin';

// กันพลาด: การยืนยันส่งเป็นการปิดรอบทั้งเดือนในครั้งเดียว จึงต้องถามก่อนเสมอ และบอกให้ชัดว่า
// ถ้ายังไม่พร้อมส่งก็ยัง "บันทึกร่าง" ได้จนถึงกำหนดส่ง
function SubmitConfirmModal({period,count,onCancel,onConfirm}){
  return React.createElement('div',{className:'rsm-overlay',onClick:onCancel},
    React.createElement('div',{className:'rsm-card',onClick:e=>e.stopPropagation()},
      React.createElement('span',{className:'rsm-icon rsm-icon--ok'},React.createElement(Icon,{name:'check-circle',size:26})),
      React.createElement('h3',{className:'rsm-title'},'ยืนยันส่งรายงาน '+period.full+'?'),
      React.createElement('p',{className:'rsm-text'},'กำลังส่งผลการดำเนินงาน '+count+' รายการของรอบ '+period.full+' ให้ฝ่ายต้นสังกัดในครั้งเดียว'),
      React.createElement('ul',{className:'rsm-list'},
        React.createElement('li',null,React.createElement('strong',null,'ยืนยันแล้วจะกลับมาแก้ไขเองไม่ได้'),' — รอบนี้จะถูกปิดรับการบันทึกทันที เหลือเพียงคุณซึ่งเป็นผู้ยืนยันส่ง และผู้มีสิทธิ์บันทึกคนอื่นของรายการนั้น ที่ยังแก้ไขได้ โดยทุกการแก้ไขจะถูกบันทึกไว้ใน "ประวัติการแก้ไข"'),
        React.createElement('li',null,'ถ้ายังไม่พร้อมส่ง ให้กด ',React.createElement('strong',null,'"บันทึกร่าง"'),' ไว้ก่อน ใส่ข้อมูลและบันทึกร่างได้ตลอดจนถึงกำหนดส่ง '+period.dueFull)
      ),
      React.createElement('div',{className:'rsm-foot'},
        React.createElement(Button,{variant:'secondary',size:'md',onClick:onCancel},'ยกเลิก'),
        React.createElement(Button,{variant:'primary',size:'md',onClick:onConfirm},'ยืนยันส่งทั้งหมด')
      )
    )
  );
}

// หลังส่งสำเร็จต้องมีคำยืนยันให้เห็นก่อนเสมอ แล้วค่อยพากลับไปหน้าภาพรวม
// ถ้ายังมีเดือนค้างส่งอยู่ จะไม่พาออกจากหน้าเอง เพราะงานยังไม่จบ ให้เลือกเองว่าจะไปต่อหรือออก
function SubmitDoneModal({period,count,next,countdown,onGoNext,onGoOverview,onStay}){
  // คลิกนอกกล่องเพื่อปิดได้ (และยกเลิกการนับถอยหลัง) เผื่ออยากอยู่ดูผลรอบนี้ต่อ
  return React.createElement('div',{className:'rsm-overlay',onClick:onStay},
    React.createElement('div',{className:'rsm-card',onClick:e=>e.stopPropagation()},
      React.createElement('span',{className:'rsm-icon rsm-icon--ok'},React.createElement(Icon,{name:'check-circle',size:26})),
      React.createElement('h3',{className:'rsm-title'},'ส่งรายงาน '+period.full+' เรียบร้อยแล้ว'),
      React.createElement('p',{className:'rsm-text'},'บันทึกผลการดำเนินงาน '+count+' รายการ พร้อมผู้ยืนยันและวันเวลาที่ส่งเรียบร้อยแล้ว'),
      next?
        React.createElement(React.Fragment,null,
          React.createElement('p',{className:'rsm-note'},React.createElement(Icon,{name:'alert-circle',size:15}),
            'ยังมีรายงานค้างส่งรอบ '+next.full+' อยู่ — ตอนนี้ปลดล็อกให้ยืนยันส่งได้แล้ว'),
          React.createElement('div',{className:'rsm-foot'},
            React.createElement(Button,{variant:'secondary',size:'md',onClick:onGoOverview},'ไปที่ภาพรวม SLA'),
            React.createElement(Button,{variant:'primary',size:'md',onClick:onGoNext},'ไปที่ '+next.label+' 2569')
          )
        ):
        React.createElement(React.Fragment,null,
          React.createElement('div',{className:'rsm-foot'},
            React.createElement(Button,{variant:'secondary',size:'md',onClick:onStay},'อยู่หน้านี้ต่อ'),
            React.createElement(Button,{variant:'primary',size:'md',onClick:onGoOverview},'ไปที่ภาพรวม SLA')
          ),
          React.createElement('p',{className:'rsm-redirect'},'กำลังพากลับไปหน้าภาพรวมรายงาน SLA ใน '+countdown+' วินาที')
        )
    )
  );
}

function ReportPanel({item,onChange,onSaveEdit,pendingIndex,pendingTotal,allPendingComplete,onPrev,onNext,isHistorical,isLocked}){
  const isSubmitted=item.status==='submitted';
  const status=computeStatus(item.result,item.target);
  const [showMissing,setShowMissing]=React.useState(false);
  const [isEditing,setIsEditing]=React.useState(false);
  const [logOpen,setLogOpen]=React.useState(false);
  React.useEffect(()=>{setShowMissing(false);setIsEditing(false);setLogOpen(false);},[item.id]);

  function set(field,value){onChange({...item,[field]:value});}
  function handleNext(){
    if(!itemIsComplete(item)){setShowMissing(true);return;}
    setShowMissing(false);
    onNext();
  }

  const missing=f=>showMissing&&!String(item[f]||'').trim()?'จำเป็นต้องบันทึก':undefined;
  const editable=!isHistorical&&!isLocked&&canEdit(item);

  const headerBlock=[
    React.createElement('div',{className:'panel-tags',key:'tags'},
      React.createElement('span',{className:'ba-tag'},item.level0+' · '+item.level0Label),
      React.createElement('span',{className:'ba-tag'},item.level1+' · '+item.level1Label),
      React.createElement('span',{className:'ba-tag ba-tag--sub'},item.level2+' · '+item.level2Label)
    ),
    React.createElement('h2',{className:'panel-title',key:'title'},item.slaName),
    React.createElement(StatusMetaRow,{item,isLocked,key:'status'}),
    React.createElement('div',{className:'panel-static-grid',key:'static-grid'},
      React.createElement('div',{className:'report-field'},
        React.createElement('span',{className:'report-field-label'},'ค่าเป้าหมาย (กำหนดโดย กนอ.)'),
        React.createElement('div',{className:'report-field-static'},item.target+'%')
      ),
      React.createElement('div',{className:'report-field'},
        React.createElement('span',{className:'report-field-label'},'ผู้รับบริการ SLA'),
        React.createElement('div',{className:'report-field-static'},item.customer)
      ),
      React.createElement('div',{className:'report-field'},
        React.createElement('span',{className:'report-field-label'},'แหล่งข้อมูลตรวจสอบ'),
        React.createElement('div',{className:'report-field-static'},item.source)
      )
    )
  ];

  if(isSubmitted){
    const improvementText=item.improvement.trim()?item.improvement:(status==='pass'?'ไม่มี (ผ่านเกณฑ์)':'-');
    const preparerEmp=findEmployee(item.preparer);
    return React.createElement('div',{className:'card panel-card'},
      ...headerBlock,
      isEditing?
        React.createElement(SubmittedEditForm,{item,
          onSave:draft=>{onSaveEdit(item,draft);setIsEditing(false);},
          onCancel:()=>setIsEditing(false)
        }):
        React.createElement(React.Fragment,null,
          React.createElement('div',{className:'panel-view-grid'},
            React.createElement('div',{className:'report-field'},
              React.createElement('span',{className:'report-field-label'},'ผลการดำเนินงาน'),
              React.createElement('div',{className:'report-field-static'},item.result+'%')
            ),
            React.createElement('div',{className:'report-field'},
              React.createElement('span',{className:'report-field-label'},'รายละเอียดการดำเนินงาน'),
              React.createElement('div',{className:'report-field-static report-field-static--multiline'},item.detail)
            )
          ),
          React.createElement('div',{className:'report-field'},
            React.createElement('span',{className:'report-field-label'},'แนวทางการแก้ไขปรับปรุง'),
            React.createElement('div',{className:'report-field-static report-field-static--multiline'},improvementText)
          ),
          React.createElement('div',{className:'report-field'},
            React.createElement('span',{className:'report-field-label'},'ผู้บันทึกข้อมูล'),
            React.createElement('div',{className:'report-field-static'},preparerEmp?employeeDisplay(preparerEmp):'-')
          ),
          React.createElement('div',{className:'panel-edit-actions'},
            isHistorical?null:(editable?
              React.createElement(Button,{variant:'secondary',size:'md',leadingIcon:React.createElement(Icon,{name:'edit',size:16}),onClick:()=>setIsEditing(true)},'แก้ไขข้อมูล'):
              React.createElement('span',{className:'panel-no-edit-note'},React.createElement(Icon,{name:'lock-01',size:13}),'คุณไม่มีสิทธิ์แก้ไขรายการนี้')),
            React.createElement(Button,{variant:'secondary',size:'md',leadingIcon:React.createElement(Icon,{name:'clock',size:16}),onClick:()=>setLogOpen(true)},'ประวัติการแก้ไข')
          )
        ),
      logOpen&&React.createElement(HistoryLogModal,{item,onClose:()=>setLogOpen(false)})
    );
  }

  // รอบที่ยังไม่เปิดให้กรอก: โชว์ฟอร์มชุดเดียวกับตอนกรอกจริง แต่ปิดช่องไว้ทั้งหมด
  // เพื่อให้เห็นล่วงหน้าว่าถึงรอบแล้วต้องรายงานอะไรบ้าง (รวมช่องแนวทางแก้ไขที่ปกติขึ้นเฉพาะตอนไม่ผ่าน)
  return React.createElement('div',{className:'card panel-card'},
    ...headerBlock,
    React.createElement('div',{className:'result-input-col'},
      React.createElement(InputField,{fieldType:'default',label:stepLabel(1,'บันทึกผลการดำเนินงาน (%)'),size:'md',type:'text',value:String(item.result),placeholder:'บันทึกตัวเลขร้อยละ',isRequired:true,isDisabled:isLocked,onChange:v=>set('result',v.replace(/[^0-9.]/g,'')),error:missing('result')})
    ),
    React.createElement(Textarea,{label:stepLabel(2,'รายละเอียดการดำเนินงาน'),placeholder:'อธิบายรายละเอียดการดำเนินงาน...',isRequired:true,isDisabled:isLocked,value:item.detail,onChange:v=>set('detail',v),error:missing('detail')}),
    (status==='fail'||isLocked)&&React.createElement(Textarea,{label:stepLabel(3,'แนวทางการแก้ไขปรับปรุง'),placeholder:'ระบุสาเหตุ แนวทางแก้ไข และกำหนดเวลาที่แล้วเสร็จ',hint:isLocked?'บันทึกเฉพาะกรณีผลไม่ผ่านเกณฑ์':undefined,isRequired:!isLocked,isDisabled:isLocked,value:item.improvement,onChange:v=>set('improvement',v),error:missing('improvement')}),
    React.createElement('div',{className:'report-field'},
      React.createElement('span',{className:'report-field-label'},'ผู้บันทึกข้อมูล'),
      React.createElement('div',{className:'report-field-static'},currentUserDisplay())
    ),
    !isLocked&&React.createElement('div',{className:'panel-footer-nav'},
      React.createElement('span',{className:'panel-footer-count'},'รายการที่ '+(pendingIndex+1)+' จาก '+pendingTotal),
      React.createElement('div',{className:'panel-footer-btns'},
        React.createElement(Button,{variant:'secondary',size:'md',isDisabled:pendingIndex===0,leadingIcon:React.createElement(Icon,{name:'chevron-left',size:16}),onClick:onPrev},'ก่อนหน้า'),
        // กรอกครบแล้วไม่มีรายการให้ไปต่อ ปุ่มนี้จึงไม่มีงานให้ทำ — การส่งจริงอยู่ที่แถบล่างสุดของหน้า
        // เปลี่ยนเป็นข้อความชี้ทางแทนปุ่มตาย จะได้ไม่มีปุ่มที่กดแล้วเงียบ
        allPendingComplete?
          React.createElement('span',{className:'panel-footer-done'},
            React.createElement(Icon,{name:'check-circle',size:15}),
            'บันทึกครบทุกรายการแล้ว — ไปต่อที่แถบด้านล่างของหน้า'):
          React.createElement(Button,{variant:'primary',size:'md',trailingIcon:React.createElement(Icon,{name:'arrow-right',size:16}),onClick:handleNext},'ถัดไป')
      )
    )
  );
}

function PanelEmpty(){
  return React.createElement('div',{className:'card panel-card panel-empty'},
    React.createElement(Icon,{name:'check-circle',size:28}),
    React.createElement('div',{className:'panel-empty-title'},'ไม่มีรายการที่ต้องบันทึกในรอบนี้'),
    React.createElement('div',{className:'panel-empty-desc'},'เลือกรายการในกล่อง "รายงานแล้ว" ทางซ้ายเพื่อดูรายละเอียดที่ส่งไปแล้ว')
  );
}

// ทุกรอบที่ถึงกำหนดแล้วแต่ยังไม่ได้ยืนยันส่ง (status:'open') มีชุดรายการที่แก้ไขได้ของตัวเอง
// ไม่ใช่เฉพาะเดือนปัจจุบัน เพราะเดือนที่ค้างส่งก็ยังต้องกรอก/บันทึกร่างต่อได้
function buildInitialEditable(periods,baseItems){
  const rounds=window.SLA_REPORT_L2_OPEN_ROUNDS||{};
  const map={};
  periods.filter(pr=>pr.status==='open').forEach(pr=>{map[pr.key]=rounds[pr.key]||baseItems;});
  return map;
}
// เดือนแรกที่ยังไม่ได้ยืนยันส่ง = เดือนที่ต้องลงมือทำก่อน ใช้เป็นเดือนที่เปิดมาเจอตอนแรก
// (ไม่ใช่เดือนตามปฏิทิน เพราะถ้ามีเดือนค้าง สองอย่างนี้ไม่ใช่เดือนเดียวกัน)
function initialStartKey(periods,editable){
  const start=periods.find(pr=>pr.status==='open'&&!(editable[pr.key]||[]).every(i=>i.status==='submitted'));
  return start?start.key:(periods.find(pr=>pr.isCurrent)||periods[0]).key;
}

function App(){
  const [guideOpen,setGuideOpen]=React.useState(false);
  const [historyOpen,setHistoryOpen]=React.useState(false);
  const periods=window.SLA_REPORT_L2_PERIODS_MONTHLY;
  const currentPeriodKey=(periods.find(pr=>pr.isCurrent)||periods[0]).key;
  const baseItems=window.SLA_REPORT_L2_ITEMS;

  const [editableByPeriod,setEditableByPeriod]=React.useState(()=>buildInitialEditable(periods,baseItems));
  // เปิดมาเจอเดือนแรกที่ต้องลงมือทำ (คำนวณครั้งเดียวตอน mount จะได้ไม่เด้งเปลี่ยนเดือนเองหลังกดส่ง)
  const [selectedPeriodKey,setSelectedPeriodKeyRaw]=React.useState(()=>initialStartKey(window.SLA_REPORT_L2_PERIODS_MONTHLY,buildInitialEditable(window.SLA_REPORT_L2_PERIODS_MONTHLY,window.SLA_REPORT_L2_ITEMS)));
  const selectedPeriod=periods.find(pr=>pr.key===selectedPeriodKey);
  const isEditablePeriod=!!editableByPeriod[selectedPeriodKey];
  const isUpcomingPeriod=selectedPeriod&&selectedPeriod.status==='upcoming';
  const isHistoricalView=!isEditablePeriod&&!isUpcomingPeriod;

  // Single source of truth for "what are this period's items" — the period-bar's cards,
  // the sidebar and the panel all read from here, same pattern as the ฝ่าย-level report page.
  function itemsForPeriodKey(key){
    if(editableByPeriod[key])return editableByPeriod[key];
    const idx=periods.findIndex(pr=>pr.key===key);
    if(idx===-1)return [];
    // รอบที่ยังไม่ถึง ยังไม่มีข้อมูลให้ดึง จึงคืนรายการที่ต้องรายงานแบบค่าว่างไว้ให้ดูล่วงหน้า
    if(periods[idx].status==='upcoming')
      return baseItems.map(it=>({...it,status:'pending',result:'',detail:'',improvement:'',first_confirmed_at:null,historyLog:[]}));
    return baseItems.map(it=>{
      const h=(it.history||[])[idx];
      if(!h)return null;
      return {...it,status:'submitted',result:h.reported?String(h.result):'',target:h.target,
        detail:h.reported?h.detail:'',improvement:h.reported?(h.improvement||''):'',
        preparer:h.reported?(window.SLA_REPORT_L2_RECORDER_ID||it.preparer):'',
        historyLog:h.reported?(h.editLog||[]):[],
        first_confirmed_at:h.reported?h.confirmedAt:null};
    }).filter(Boolean);
  }

  // รอบจะ "ส่งครบแล้ว" ก็ต่อเมื่อทุกรายการถูกยืนยันส่ง — ปุ่มยืนยันส่งทั้งหมดส่งทีเดียวทั้งเดือน
  // จึงไม่มีสถานะส่งครึ่งเดียว และผล SLA (เขียว/แดง) จะโชว์ได้ก็ต่อเมื่อถึงจุดนี้เท่านั้น
  function periodIsSubmitted(key){
    const list=itemsForPeriodKey(key);
    return list.length>0&&list.every(i=>i.status==='submitted');
  }
  const backlog=periods.filter(pr=>pr.status==='open'&&!periodIsSubmitted(pr.key));
  const startPeriod=backlog[0]||null;
  // ล็อก = ค้างส่งอยู่แต่ไม่ใช่คิวแรก จึงยังยืนยันส่งไม่ได้ (แต่กรอกและบันทึกร่างได้)
  function isLockedPeriodKey(key){return !!startPeriod&&key!==startPeriod.key&&backlog.some(pr=>pr.key===key);}

  function periodCard(pr){
    const list=itemsForPeriodKey(pr.key);
    if(pr.status==='upcoming')return {kind:'upcoming',main:'ยังไม่ถึงรอบ',sub:'เปิด '+pr.opens};
    const sum=periodSummary(list);
    if(periodIsSubmitted(pr.key))
      return {kind:sum.pass===sum.reported?'pass':'fail',main:'ผ่าน '+sum.pass+'/'+sum.reported,sub:'ส่งครบแล้ว'};
    const timeSub=pr.overdue?('เลยกำหนด '+pr.due):('ส่งภายใน '+pr.due);
    if(isLockedPeriodKey(pr.key))return {kind:'locked',main:'ส่งหลัง '+startPeriod.label,sub:timeSub};
    return {kind:pr.overdue?'overdue':'ongoing',main:'บันทึกแล้ว '+list.filter(itemIsComplete).length+'/'+list.length,sub:timeSub};
  }

  const isLockedForSubmit=isLockedPeriodKey(selectedPeriodKey);
  const items=itemsForPeriodKey(selectedPeriodKey);
  const livePendingItems=isHistoricalView?[]:sortPending(items.filter(i=>i.status!=='submitted'));
  const liveSubmittedItems=isHistoricalView?[]:items.filter(i=>i.status==='submitted');
  const pendingItems=livePendingItems;
  const submittedItems=isHistoricalView?items:liveSubmittedItems;
  const displayItems=items;
  const incompleteCount=livePendingItems.filter(i=>!itemIsComplete(i)).length;
  const canSubmitAll=livePendingItems.length>0&&incompleteCount===0&&!isLockedForSubmit;

  const [activeId,setActiveId]=React.useState(()=>{
    const startItems=(buildInitialEditable(window.SLA_REPORT_L2_PERIODS_MONTHLY,window.SLA_REPORT_L2_ITEMS)[selectedPeriodKey])||window.SLA_REPORT_L2_ITEMS;
    const pend=sortPending(startItems.filter(i=>i.status!=='submitted'));
    return pend[0]?pend[0].id:(startItems[0]?startItems[0].id:null);
  });

  function selectPeriod(key){
    setHistoryOpen(false);
    setSelectedPeriodKeyRaw(key);
    const periodEditable=editableByPeriod[key];
    if(periodEditable){
      const pend=sortPending(periodEditable.filter(i=>i.status!=='submitted'));
      setActiveId(pend[0]?pend[0].id:(periodEditable[0]?periodEditable[0].id:null));
    }else{
      setActiveId(baseItems[0]?baseItems[0].id:null);
    }
    document.querySelector('.report-layout')?.scrollIntoView({behavior:'smooth',block:'start'});
  }

  function updateItem(next){
    setEditableByPeriod(prev=>({...prev,[selectedPeriodKey]:(prev[selectedPeriodKey]||[]).map(i=>i.id===next.id?next:i)}));
  }
  const [confirmOpen,setConfirmOpen]=React.useState(false);
  const [doneInfo,setDoneInfo]=React.useState(null);
  const [redirectIn,setRedirectIn]=React.useState(5);
  function confirmSubmitAll(){
    const editorId=window.CURRENT_USER&&window.CURRENT_USER.employeeId;
    const now=new Date().toISOString();
    // คิดเดือนค้างที่เหลือจากสถานะก่อนเขียน เพราะ state ยังไม่อัปเดตในจังหวะนี้
    const remaining=backlog.filter(pr=>pr.key!==selectedPeriodKey);
    const count=livePendingItems.length;
    setEditableByPeriod(prev=>({...prev,[selectedPeriodKey]:(prev[selectedPeriodKey]||[]).map(i=>{
      if(i.status==='submitted')return i;
      const entries=buildLogEntries({result:'',detail:'',improvement:''},{result:i.result,detail:i.detail,improvement:i.improvement},editorId,now);
      // คนที่กดยืนยันส่งต้องได้สิทธิ์แก้รายการนั้นเสมอ ไม่งั้นจะกรอกเองแต่กลับมาแก้ของตัวเองไม่ได้
      const authorized=(i.authorizedPreparers||[]).includes(editorId)?
        (i.authorizedPreparers||[]):[...(i.authorizedPreparers||[]),editorId];
      return {...i,status:'submitted',preparer:editorId,authorizedPreparers:authorized,
        first_confirmed_at:i.first_confirmed_at||now,
        historyLog:[...(i.historyLog||[]),...entries]};
    })}));
    setConfirmOpen(false);
    setRedirectIn(5);
    setDoneInfo({period:selectedPeriod,count,next:remaining[0]||null});
  }
  // นับถอยหลังพากลับไปหน้าภาพรวมเฉพาะตอนไม่มีเดือนค้างแล้ว กดปุ่มไปเองหรือกด "อยู่หน้านี้ต่อ" ได้ตลอด
  React.useEffect(()=>{
    if(!doneInfo||doneInfo.next)return undefined;
    if(redirectIn<=0){window.location.href=SLA_OVERVIEW_HREF;return undefined;}
    const t=setTimeout(()=>setRedirectIn(n=>n-1),1000);
    return ()=>clearTimeout(t);
  },[doneInfo,redirectIn]);
  // Re-checked here, not just by hiding the "แก้ไขข้อมูล" button — this is the function
  // every edit actually goes through, so an unauthorized employee id can never get a write
  // applied even if something else on the page tried to call it directly.
  function saveSubmittedEdit(item,draft){
    if(!canEdit(item))return;
    const editorId=window.CURRENT_USER&&window.CURRENT_USER.employeeId;
    const entries=buildLogEntries(item,draft,editorId,new Date().toISOString());
    if(entries.length===0)return;
    const next={...item,...draft,historyLog:[...(item.historyLog||[]),...entries]};
    setEditableByPeriod(prev=>({...prev,[selectedPeriodKey]:(prev[selectedPeriodKey]||[]).map(i=>i.id===item.id?next:i)}));
  }

  const [draftNote,setDraftNote]=React.useState('');
  const draftTimerRef=React.useRef(null);
  function saveDraft(){
    setDraftNote('บันทึกร่างล่าสุด '+new Date().toLocaleTimeString('th-TH',{hour:'2-digit',minute:'2-digit'})+' น.');
    if(draftTimerRef.current)clearTimeout(draftTimerRef.current);
    draftTimerRef.current=setTimeout(()=>setDraftNote(''),4000);
  }
  function goToFirstIncomplete(){
    const first=livePendingItems.find(i=>!itemIsComplete(i));
    if(!first)return;
    setActiveId(first.id);
    document.querySelector('.panel-col')?.scrollIntoView({behavior:'smooth',block:'start'});
  }

  const activeItem=(displayItems||[]).find(i=>i.id===activeId)||null;
  const activePendingIndex=activeItem?livePendingItems.findIndex(i=>i.id===activeItem.id):-1;
  const allPendingComplete=livePendingItems.length>0&&incompleteCount===0;

  function goPrev(){
    if(activePendingIndex>0)setActiveId(livePendingItems[activePendingIndex-1].id);
  }
  function goNext(){
    const after=livePendingItems.slice(activePendingIndex+1).find(i=>!itemIsComplete(i));
    if(after){setActiveId(after.id);return;}
    const anyIncomplete=livePendingItems.find(i=>!itemIsComplete(i));
    if(anyIncomplete){setActiveId(anyIncomplete.id);return;}
    const bar=document.querySelector('.report-submit-bar');
    if(bar)bar.scrollIntoView({behavior:'smooth',block:'center'});
  }

  // ปุ่ม "กลับ" ทุกจุดพาไปเดือนที่ต้องลงมือทำ ซึ่งไม่จำเป็นต้องเป็นเดือนปัจจุบันตามปฏิทิน
  const backKey=startPeriod?startPeriod.key:currentPeriodKey;
  const backLabel=(startPeriod&&startPeriod.key!==currentPeriodKey)?('ไปที่ '+startPeriod.label+' 2569'):'กลับไปรอบปัจจุบัน';
  function goBackToWork(){selectPeriod(backKey);}

  // ลำดับความสำคัญของแบนเนอร์: ติดล็อกที่เดือนที่กำลังดูอยู่ > มีหลายเดือนค้าง > เดือนเดียวที่เลยกำหนด
  const periodAlert=(()=>{
    if(isLockedForSubmit)return {
      text:'ต้องยืนยันส่งรายงาน '+startPeriod.full+' ก่อน จึงจะยืนยันส่ง '+selectedPeriod.label+' ได้ (บันทึกร่าง '+selectedPeriod.label+' ได้ตามปกติ)',
      actionLabel:'ไปที่ '+startPeriod.full,onAction:()=>selectPeriod(startPeriod.key)};
    if(backlog.length>1)return {
      text:'มีรายงานค้างส่ง '+backlog.length+' เดือน ('+backlog[0].label+' – '+backlog[backlog.length-1].label+' 2569) ต้องส่งตามลำดับ เริ่มจาก '+startPeriod.label,
      actionLabel:'ไปที่ '+startPeriod.full,onAction:()=>selectPeriod(startPeriod.key)};
    if(backlog.length===1&&backlog[0].overdue)return {
      text:'รอบ '+backlog[0].full+' เลยกำหนดส่งแล้ว ('+backlog[0].due+') ยังบันทึกต่อได้ ระบบจะระบุว่าส่งล่าช้า',
      actionLabel:'บันทึกต่อ',onAction:()=>selectPeriod(backlog[0].key)};
    return null;
  })();

  return React.createElement(React.Fragment,null,
    React.createElement(window.PageHeader,{
      // ปุ่มกลับพาไปหน้าภาพรวมการรายงานผล SLA ซึ่งเป็นหน้าที่ลิงก์เข้ามาที่ฟอร์มนี้ เหมือนฟอร์มระดับฝ่าย
      backHref:'/sla-overview',
      systemSubtitle:'รายงานผลการดำเนินงาน SLA',
      breadcrumb:[{label:'หน้าหลัก',href:'/'},{label:'ภาพรวมการรายงานผล SLA',href:'/sla-overview'},{label:'รายงานผล SLA (ระดับกอง)'}],
      title:'รายงานผลการดำเนินงาน SLA (ระดับกอง)',
      actions:React.createElement(React.Fragment,null,
        React.createElement(Button,{variant:'secondary',size:'md',leadingIcon:React.createElement(Icon,{name:'help-circle',size:16}),onClick:()=>setGuideOpen(true)},'คำอธิบายรายละเอียด'),
        React.createElement(ReportLevelSelect)
      ),
      subtitle:React.createElement(React.Fragment,null,
        React.createElement('div',{className:'rpage-head-subtitle'},window.SLA_REPORT_L2_DEPT.name),
        React.createElement('div',{className:'rpage-head-meta'},
          isHistoricalView?
            React.createElement(Badge,{label:'รอบ '+selectedPeriod.full+' · ย้อนหลัง',type:'pill-color',color:'gray',icon:'dot',size:'md'}):
          isUpcomingPeriod?
            React.createElement(Badge,{label:'รอบ '+selectedPeriod.full+' · ยังไม่ถึงรอบ',type:'pill-color',color:'gray',icon:'dot',size:'md'}):
          selectedPeriod.overdue?
            React.createElement(Badge,{label:'รอบ '+selectedPeriod.full+' · เลยกำหนด',type:'pill-color',color:'warning',icon:'dot',size:'md'}):
            React.createElement(Badge,{label:'รอบ '+selectedPeriod.full,type:'pill-color',color:'brand',icon:'dot',size:'md'}),
          !isHistoricalView&&!isUpcomingPeriod&&React.createElement('span',{className:'rpage-deadline'},React.createElement(Icon,{name:'clock',size:14}),'กำหนดส่ง '+selectedPeriod.dueFull)
        )
      )
    }),
    React.createElement('main',{className:'rcontent'},
      periodAlert&&React.createElement(PeriodAlert,periodAlert),
      React.createElement(PeriodBar,{selectedKey:selectedPeriodKey,onSelect:selectPeriod,periodCard,startKey:startPeriod?startPeriod.key:null,activeItem,onOpenHistory:()=>setHistoryOpen(true)}),
      isUpcomingPeriod&&React.createElement(LockedPeriodNotice,{onBack:goBackToWork,backLabel}),
      React.createElement('div',{className:'report-layout'+(isUpcomingPeriod?' report-layout--locked':'')},
        React.createElement('div',{className:'sidebar-col'},
          React.createElement(PendingList,{items:pendingItems,activeId,onSelect:setActiveId,isLocked:isUpcomingPeriod}),
          React.createElement(SubmittedList,{items:submittedItems,activeId,onSelect:setActiveId})
        ),
        React.createElement('div',{className:'panel-col'},
          activeItem?React.createElement(ReportPanel,{
            item:activeItem,onChange:updateItem,onSaveEdit:saveSubmittedEdit,
            pendingIndex:activePendingIndex,pendingTotal:livePendingItems.length,
            allPendingComplete,onPrev:goPrev,onNext:goNext,
            isHistorical:isHistoricalView,isLocked:isUpcomingPeriod
          }):React.createElement(PanelEmpty)
        )
      ),
      React.createElement('div',{className:'report-submit-spacer'})
    ),
    isHistoricalView?
      React.createElement('div',{className:'report-submit-bar'},
        React.createElement('div',{className:'report-submit-left'},
          React.createElement('span',{className:'report-submit-history-note'},
            React.createElement(Icon,{name:'clock',size:15}),
            'กำลังดูรายงานย้อนหลัง รอบ '+selectedPeriod.label+' 2569 — รายงานครบแล้ว ไม่สามารถแก้ไขได้'
          )
        ),
        React.createElement('div',{className:'report-submit-right'},
          React.createElement(Button,{variant:'secondary',size:'md',leadingIcon:React.createElement(Icon,{name:'corner-up-left',size:16}),onClick:goBackToWork},backLabel)
        )
      ):
    isUpcomingPeriod?
      React.createElement('div',{className:'report-submit-bar'},
        React.createElement('div',{className:'report-submit-left'},
          React.createElement('span',{className:'report-submit-history-note'},
            React.createElement(Icon,{name:'clock',size:15}),
            'ยังไม่ถึงรอบ '+selectedPeriod.label+' 2569 — ยังไม่สามารถบันทึกข้อมูลได้'
          )
        ),
        React.createElement('div',{className:'report-submit-right'},
          React.createElement(Button,{variant:'secondary',size:'md',leadingIcon:React.createElement(Icon,{name:'corner-up-left',size:16}),onClick:goBackToWork},backLabel)
        )
      ):
      React.createElement('div',{className:'report-submit-bar'},
        React.createElement('div',{className:'report-submit-left'},
          isLockedForSubmit?
            React.createElement('span',{className:'report-submit-lock-note'},
              React.createElement(Icon,{name:'lock-01',size:15}),
              'ยืนยันส่งได้หลังส่งรายงาน '+startPeriod.full+' แล้ว — ระหว่างนี้ใส่ข้อมูลและบันทึกร่าง '+selectedPeriod.label+' ได้ตามปกติ'
            ):
          livePendingItems.length===0?
            React.createElement('span',{className:'submitted-note'},React.createElement(Icon,{name:'check',size:16}),'ส่งรายงานครบทุกรายการแล้ว'):
            incompleteCount>0&&React.createElement('span',{className:'report-submit-hint'},
              React.createElement(Icon,{name:'alert-triangle',size:15}),
              'ยังบันทึกไม่ครบ '+incompleteCount+' จาก '+livePendingItems.length+' รายการ',
              React.createElement('button',{type:'button',className:'report-submit-jump',onClick:goToFirstIncomplete},'ไปที่รายการที่ยังไม่ครบ')
            ),
          draftNote&&React.createElement('span',{className:'report-submit-draft-note'},draftNote)
        ),
        React.createElement('div',{className:'report-submit-right'},
          React.createElement(Button,{variant:'secondary',size:'md',leadingIcon:React.createElement(Icon,{name:'save-01',size:16}),onClick:saveDraft},'บันทึกร่าง'),
          React.createElement(Button,{variant:'primary',size:'md',isDisabled:!canSubmitAll,trailingIcon:React.createElement(Icon,{name:'arrow-right',size:16}),onClick:()=>setConfirmOpen(true)},'ยืนยันส่งทั้งหมด')
        )
      ),
    guideOpen&&React.createElement(FormGuideModal,{onClose:()=>setGuideOpen(false)}),
    historyOpen&&activeItem&&React.createElement(HistoryModal,{item:activeItem,onClose:()=>setHistoryOpen(false)}),
    confirmOpen&&React.createElement(SubmitConfirmModal,{period:selectedPeriod,count:livePendingItems.length,
      onCancel:()=>setConfirmOpen(false),onConfirm:confirmSubmitAll}),
    doneInfo&&React.createElement(SubmitDoneModal,{period:doneInfo.period,count:doneInfo.count,next:doneInfo.next,
      countdown:redirectIn,
      onGoNext:()=>{const k=doneInfo.next.key;setDoneInfo(null);selectPeriod(k);},
      onGoOverview:()=>{window.location.href=SLA_OVERVIEW_HREF;},
      onStay:()=>setDoneInfo(null)})
  );
}

export default App;
