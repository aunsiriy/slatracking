const {Button,Badge}=window.DesignSystem_cbd181;

// มุมมองของสายงาน (default) — ติดตามและคัดเลือก QIR ของฝ่ายภายใต้สายงาน
const QLO_LINE_NAME='สายงานดิจิทัลและการสื่อสาร';
// ผู้คัดเลือกของแต่ละปี — เก็บรหัสพนักงานและเบอร์ภายในไว้ด้วย ตารางประวัติจะได้ระบุตัวคนได้จริง
// ไม่ใช่มีแค่ชื่อซึ่งซ้ำกันได้
const QLO_ROWS=[
  {year:'2569',recorder:'สวิชญา พฤกษหิรัญ',recorderId:'489717',recorderExt:'9520',picked:0,lineAdded:0,date:'—',status:'pending'},
  {year:'2568',recorder:'สวิชญา พฤกษหิรัญ',recorderId:'489717',recorderExt:'9520',picked:6,lineAdded:2,date:'05/10/2568',status:'submitted'},
  {year:'2567',recorder:'ธงชัย มีนวล',recorderId:'327575',recorderExt:'6844',picked:5,lineAdded:1,date:'28/09/2567',status:'submitted'},
  {year:'2566',recorder:'ธงชัย มีนวล',recorderId:'327575',recorderExt:'6844',picked:4,lineAdded:0,date:'01/10/2566',status:'submitted'}
];
// มุมมองของเขต — ใช้ flow เดียวกัน แต่คัดเลือก QIR จาก 3 ฝ่ายในเขต + 1 กองสนับสนุนงานเขต แทน
const QLO_ZONE_ROWS=[
  {year:'2569',recorder:'ดำรงค์ ศักดิ์สิทธิ์',recorderId:'481203',recorderExt:'7103',picked:0,lineAdded:0,date:'—',status:'pending'},
  {year:'2568',recorder:'ดำรงค์ ศักดิ์สิทธิ์',recorderId:'481203',recorderExt:'7103',picked:4,lineAdded:1,date:'03/10/2568',status:'submitted'},
  {year:'2567',recorder:'ดำรงค์ ศักดิ์สิทธิ์',recorderId:'481203',recorderExt:'7103',picked:3,lineAdded:0,date:'25/09/2567',status:'submitted'}
];
const QLO_SCOPE_ROWS={line:QLO_ROWS,zone:QLO_ZONE_ROWS};

// A small pill toggle between the two scopes this page can run under — same flow for
// both, only which unit-level data feeds it differs (ฝ่ายของสายงาน vs ฝ่าย/กองของเขต).
function QloScopeToggle({scope,setScope}){
  return React.createElement('div',{className:'lfscope-toggle'},
    React.createElement('button',{type:'button',className:'lfscope-toggle-opt'+(scope==='line'?' is-active':''),onClick:()=>setScope('line')},'มุมมองของสายงาน'),
    React.createElement('button',{type:'button',className:'lfscope-toggle-opt'+(scope==='zone'?' is-active':''),onClick:()=>setScope('zone')},'มุมมองของเขต')
  );
}

// แท็บย่อยของแท็บ "คัดเลือกประจำปี" — ดูประวัติของหน่วยงานตัวเอง หรือดูภาพรวม
// การส่งคัดเลือกของหน่วยงานอื่นทั้งองค์กร (เดิม กนอ. เห็นแต่ภาพรวม ส่วน role อื่นเห็นแต่ของตัวเอง)
function QloUnitToggle({unit,setUnit}){
  return React.createElement('div',{className:'lfscope-toggle'},
    React.createElement('button',{type:'button',className:'lfscope-toggle-opt'+(unit==='own'?' is-active':''),onClick:()=>setUnit('own')},'หน่วยงานตัวเอง'),
    React.createElement('button',{type:'button',className:'lfscope-toggle-opt'+(unit==='other'?' is-active':''),onClick:()=>setUnit('other')},'หน่วยงานอื่น')
  );
}

// Tabs for the two distinct jobs this page covers: picking the year's QIR proposals
// (an annual, occasional task) vs. reporting progress on them every quarter (the
// recurring one). A small badge surfaces how many processes still need this quarter's
// report, mirroring the nav/tab badges in the reference mockup. Both scopes report
// quarterly — the line on everything it picked, the zone on its own QIR only.
function QloTabs({active,setActive,pendingCount,showReporting}){
  const tabs=[{key:'sel',label:'คัดเลือกประจำปี',icon:'calendar'}].concat(
    showReporting?[{key:'rep',label:'รายงานรายไตรมาส',icon:'trending-up'}]:[]
  );
  return React.createElement('nav',{className:'qlo-tabs'},
    tabs.map(t=>React.createElement('button',{key:t.key,type:'button',className:'qlo-tab'+(active===t.key?' is-active':''),onClick:()=>setActive(t.key)},
      React.createElement(Icon,{name:t.icon,size:16}),t.label,
      t.key==='rep'&&pendingCount>0&&React.createElement('span',{className:'qlo-tab-badge'},pendingCount)
    ))
  );
}

// Cumulative narrative log of what's been done on the line's QIR this fiscal year,
// one entry per quarter it was updated in (some quarters cover several dated actions).
// Shown expanded by default above the KPI cards on the "รายงานรายไตรมาส" tab — a
// quick narrative overview distinct from the per-process quarterly grid below it.
const QLO_QUARTERLY_LOG=[
  {quarter:'Q1',lines:[
    'ศึกษาข้อมูลกระบวนการและปัญหาที่เกิดขึ้น เช่น ข้อร้องเรียนจากลูกค้าด้านการให้บริการ ปี 2567-2568, โครงสร้างการบริหารงานของ กฟภ. และ Kick off ประชุมกระบวนการ C7.3 กระบวนการสร้างความสัมพันธ์กับลูกค้า (Q1)'
  ]},
  {quarter:'Q2',lines:[
    '1. ประชุมหารือหน่วยงานที่เกี่ยวข้อง กสล. และ กสธ. เพื่อศึกษากระบวนการทำงานและรวบรวมข้อมูลในการจัดทำร่าง Workflow กระบวนการ C7.3 วันพุธที่ 8 เมษายน 2569',
    '2. กนอ. จัดทำร่าง Workflow กระบวนการ C7.3',
    '3. ประชุมหารือเพื่อพิจารณาจัดทำร่างกระบวนการ C7.3 กระบวนการจัดการข้อร้องเรียนลูกค้า วันพฤหัสบดีที่ 23 เมษายน 2569',
    '4. กนอ. มีหนังสือแจ้งเวียนให้ผู้เกี่ยวข้องกับกระบวนการ C7.3 พิจารณาตรวจสอบ Workflow ภายในวันศุกร์ที่ 22 พฤษภาคม 2569 (Q2)'
  ]},
  {quarter:'Q3',lines:[
    'จัดทำบันทึกขออนุเคราะห์พิจารณาตรวจสอบผังการไหลของกระบวนการ C7.3 กระบวนการสร้างความสัมพันธ์กับลูกค้า ตามหนังสือเลขที่ กนอ.(พร.(ภ))242/2569 ลงวันที่ 14 พฤษภาคม 2569 โดยอยู่ระหว่างรวบรวมข้อมูลเพื่อกำหนด Painpoint และประชุมหารือกับหน่วยงานที่เกี่ยวข้อง (Q3)'
  ]}
];

// ชุดเดียวกันของมุมมองเขต — เขตติดตามเฉพาะ QIR ของเขตเอง บันทึกจึงเป็นคนละเรื่องกับของสายงาน
const QLO_ZONE_QUARTERLY_LOG=[
  {quarter:'Q1',lines:[
    'สำรวจสถิติอุบัติเหตุและเหตุเกือบเกิดของหน่วยปฏิบัติการทั้งเขตย้อนหลัง 2 ปี และตั้งคณะทำงานยกระดับมาตรฐานความปลอดภัยระดับเขต (Q1)'
  ]},
  {quarter:'Q2',lines:[
    '1. ประชุมคณะทำงานเพื่อทบทวนมาตรฐานความปลอดภัยในการทำงานกับระบบไฟฟ้าที่ใช้อยู่เดิม',
    '2. จัดทำร่างแนวปฏิบัติความปลอดภัยฉบับปรับปรุงสำหรับหน่วยปฏิบัติการในเขต',
    '3. แจ้งเวียนร่างแนวปฏิบัติให้ทุกฝ่ายและกองในเขตพิจารณาให้ความเห็น (Q2)'
  ]},
  {quarter:'Q3',lines:[
    'สรุปความเห็นจากหน่วยงานในเขต ปรับปรุงแนวปฏิบัติเป็นฉบับสมบูรณ์ และเริ่มจัดอบรมให้หน่วยปฏิบัติการกลุ่มแรก โดยอยู่ระหว่างติดตามผลการนำไปใช้จริงในพื้นที่ (Q3)'
  ]}
];
const QLO_SCOPE_QUARTERLY_LOG={line:QLO_QUARTERLY_LOG,zone:QLO_ZONE_QUARTERLY_LOG};

function QloQuarterlyLogSection({year,scope}){
  const [open,setOpen]=React.useState(true);
  const entries=QLO_SCOPE_QUARTERLY_LOG[scope]||QLO_QUARTERLY_LOG;
  return React.createElement('div',{className:'card qlo-log'},
    React.createElement('button',{type:'button',className:'qlo-log-head',onClick:()=>setOpen(!open)},
      React.createElement('span',{className:'qlo-log-head-left'},
        React.createElement(Icon,{name:'file-text',size:18}),
        React.createElement('span',{className:'qlo-log-title'},'รายละเอียดผลการดำเนินงาน รายไตรมาส ปี '+year)
      ),
      React.createElement(Icon,{name:open?'chevron-down':'chevron-right',size:18})
    ),
    open&&React.createElement('div',{className:'qlo-log-body'},
      React.createElement('ul',{className:'qlo-log-list'},
        entries.map((entry,i)=>React.createElement('li',{key:i,className:'qlo-log-item'},
          React.createElement('span',null,entry.lines[0]),
          entry.lines.length>1&&React.createElement('ul',{className:'qlo-log-sublist'},
            entry.lines.slice(1).map((ln,j)=>React.createElement('li',{key:j,className:'qlo-log-subitem'},ln))
          )
        ))
      )
    )
  );
}

// กนอ. watches every line and zone at once, so its selection tab leads with an org-wide
// view of who has sent their annual QIR selection in. A closed year counts as complete.
// หน่วยงานที่ส่งคัดเลือกแล้วกดเข้าไปดูผลการคัดเลือกของปีนั้นได้ (หน้าเดียวกับที่กด
// จากตารางประวัติ) — ปีที่ยังไม่ปิดรอบจะเปิดเป็นหน้าคัดเลือกซึ่งมีข้อเสนอของหน่วยงานอยู่
function qirSelDetailHref(scopeKey,year){
  return '/qir-line-form?year='+year+'&mode=view&scope='+scopeKey;
}
function qirSelBuildGroups(scopeKey,year){
  const open=year===window.QIR_SEL_OPEN_YEAR;
  const href=qirSelDetailHref(scopeKey,year);
  if(scopeKey==='line'){
    const depts=window.ORG_LINE_DEPTS||[];
    const sentDepts=window.QIR_SEL_SENT_DEPTS||[];
    return Array.from(new Set(depts.map(d=>d.line))).map(line=>({
      key:line,name:line,
      children:depts.filter(d=>d.line===line).map(d=>{
        const sent=!open||sentDepts.indexOf(d.dept)>=0;
        return {name:d.dept,sent,href:sent?href:null};
      })
    }));
  }
  return (window.ORG_ZONES||[]).map(zone=>{
    const sentUnits=(window.QIR_SEL_SENT_ZONE_UNITS||{})[zone]||[];
    return {
      key:zone,name:zone,
      children:(window.ORG_ZONE_UNIT_NAMES||[]).map((unit,i)=>{
        const sent=!open||sentUnits.indexOf(i)>=0;
        return {name:unit,sent,href:sent?href:null};
      })
    };
  });
}

function SelectionOverview({headExtra}){
  return React.createElement(window.SubmissionOverview,{
    headExtra,
    title:'ภาพรวมการส่งคัดเลือก QIR ประจำปี',
    subtitle:s=>'สถานะการส่งผลคัดเลือก QIR ประจำปี รายหน่วยงาน ในแต่ละ'+s.label,
    years:window.QIR_SEL_YEARS||['2569'],
    scopes:[{key:'line',label:'สายงาน',unitWord:'ฝ่าย'},{key:'zone',label:'การไฟฟ้าเขต',unitWord:'หน่วยงาน'}],
    buildGroups:qirSelBuildGroups
  });
}

// รอบคัดเลือกประจำปีมีวันตัดรอบชัดเจน (31 ธ.ค. ของปีที่คัดเลือก) และผลที่ส่งจะไปมีผลในปีถัดไป
// เรื่องพวกนี้เดิมไม่ได้บอกไว้ที่ไหนเลย ผู้ใช้จึงไม่รู้ว่ามีเวลาถึงเมื่อไร และยืนยันแล้วจะเกิดอะไรขึ้น
function QloSelectionNotice({year,stored,onGo}){
  const deadline=window.qlfDeadline?window.qlfDeadline(year):('31 ธ.ค. '+year);
  const effective=window.qlfEffectiveYear?window.qlfEffectiveYear(year):String(Number(year)+1);
  const submitted=!!stored&&stored.status==='submitted';
  const isDraft=!!stored&&stored.status==='draft';
  const chip=submitted?{cls:'is-done',text:'ส่งแล้ว '+(stored.submittedAt||'')}
    :isDraft?{cls:'is-draft',text:'บันทึกร่างล่าสุด '+(stored.savedAt||'—')}
    :{cls:'is-idle',text:'ยังไม่เริ่มคัดเลือก'};
  return React.createElement('div',{className:'card qlo-notice'+(submitted?' qlo-notice--done':'')},
    React.createElement('span',{className:'qlo-notice-icon'},React.createElement(Icon,{name:submitted?'check-circle':'calendar',size:20})),
    React.createElement('div',{className:'qlo-notice-body'},
      React.createElement('div',{className:'qlo-notice-head'},
        React.createElement('strong',null,'รอบคัดเลือก QIR ประจำปี '+year),
        React.createElement('span',{className:'qlo-notice-chip '+chip.cls},chip.text)
      ),
      React.createElement('p',null,'คัดเลือกวันสุดท้าย ',React.createElement('strong',null,'ตัดรอบ '+deadline),' · บันทึกร่างและแก้ไขได้ตลอดจนกว่าจะกด "ยืนยันส่งผลคัดเลือก" เมื่อยืนยันแล้วจะแก้ไขไม่ได้อีก'),
      React.createElement('p',null,'ผลการคัดเลือกของปี '+year+' จะ',React.createElement('strong',null,'มีผลในปี '+effective),' โดยต้องรายงานผล QIR รายไตรมาสของปีนั้น ทั้งระดับสายงานและระดับเขต')
    ),
    !submitted&&React.createElement(Button,{variant:'primary',size:'md',trailingIcon:React.createElement(Icon,{name:'arrow-right',size:16}),onClick:onGo},isDraft?'บันทึกร่างต่อ':'เริ่มคัดเลือก')
  );
}

// ตารางรายหน่วยงานใต้แผงภาพรวม — แผงด้านบนตอบว่า "ส่งไปกี่หน่วยงานแล้ว" ส่วนตารางนี้ตอบว่า
// "หน่วยงานไหนบ้าง สังกัดใคร สถานะอะไร" และกดเข้าไปดูผลคัดเลือกของหน่วยงานนั้นได้เลย
function qirSelDateValue(d){
  const m=/^(\d{2})\/(\d{2})\/(\d{4})\s+(\d{2}):(\d{2})$/.exec(d||'');
  if(!m)return 0;
  return Number(m[3])*100000000+Number(m[2])*1000000+Number(m[1])*10000+Number(m[4])*100+Number(m[5]);
}
const QIR_UNIT_SCOPES=[
  {key:'line',label:'สายงาน',groupLabel:'สังกัดสายงาน',groupAll:'ทุกสายงาน',unitWord:'ฝ่าย'},
  {key:'zone',label:'การไฟฟ้าเขต',groupLabel:'สังกัดเขต',groupAll:'ทุกเขต',unitWord:'หน่วยงาน'}
];
function QirUnitTable(){
  const years=window.QIR_SEL_YEARS||['2569'];
  const [scopeKey,setScopeKey]=React.useState('line');
  const [year,setYear]=React.useState(years[0]);
  const [group,setGroup]=React.useState('all');
  const [search,setSearch]=React.useState('');
  const scope=QIR_UNIT_SCOPES.find(s=>s.key===scopeKey)||QIR_UNIT_SCOPES[0];
  const groups=qirSelBuildGroups(scopeKey,year);
  // ตารางนี้เป็น "ประวัติการส่ง" จึงมีเฉพาะหน่วยงานที่ส่งผลคัดเลือกแล้ว เรียงจากที่ส่งล่าสุด
  // (ส่วนภาพรวมว่าใครยังไม่ส่ง อ่านได้จากเกจและชิปในแผงด้านบน)
  const rows=groups.reduce((acc,g)=>acc.concat(g.children.filter(c=>c.sent).map(c=>{
    const meta=window.qirSelMeta(c.name,g.name,year);
    return {unit:c.name,group:g.name,href:c.href,recorder:meta.recorder,date:meta.date};
  })),[]).sort((a,b)=>qirSelDateValue(b.date)-qirSelDateValue(a.date));
  const q=search.trim().toLowerCase();
  const items=rows
    .filter(r=>group==='all'||r.group===group)
    .filter(r=>!q||(r.unit+' '+r.group+' '+r.recorder).toLowerCase().includes(q));
  const hasFilter=group!=='all'||q!=='';
  function clearAll(){setGroup('all');setSearch('');}
  function changeScope(next){setScopeKey(next);setGroup('all');setSearch('');}
  function openUnit(r){if(r.href)window.location.href=r.href;}
  return React.createElement('div',{className:'card lsection qlo-unit-table'},
    React.createElement('div',{className:'lsection-head'},
      React.createElement('div',null,
        React.createElement('h3',null,'ประวัติการคัดเลือก QIR รายหน่วยงาน'),
        React.createElement('p',{className:'lsection-hint'},scope.unitWord+'ที่ส่งผลการคัดเลือก QIR ประจำปีแล้ว เรียงจากหน่วยงานที่ส่งล่าสุด — คลิกที่แถวเพื่อดูรายละเอียดผลการคัดเลือกของหน่วยงานนั้น')
      ),
      React.createElement('div',{className:'lfscope-toggle'},
        QIR_UNIT_SCOPES.map(sc=>React.createElement('button',{key:sc.key,type:'button',className:'lfscope-toggle-opt'+(sc.key===scopeKey?' is-active':''),onClick:()=>changeScope(sc.key)},sc.label))
      )
    ),
    React.createElement('div',{className:'qlo-filters'},
      React.createElement('div',{className:'qlo-search'},
        React.createElement(Icon,{name:'search',size:15}),
        React.createElement('input',{placeholder:'ค้นหาหน่วยงาน / ผู้บันทึกข้อมูล...',value:search,onChange:e=>setSearch(e.target.value)})
      ),
      React.createElement(window.SelectMenu,{style:{width:'170px'},value:year,onChange:setYear,options:years.map(y=>({value:y,label:'ประจำปี '+y}))}),
      React.createElement(window.SelectMenu,{style:{width:'260px'},value:group,onChange:setGroup,options:[{value:'all',label:scope.groupAll},...groups.map(g=>({value:g.name,label:g.name}))]}),
      hasFilter&&React.createElement(Button,{variant:'secondary',size:'md',onClick:clearAll},'ล้างค่า')
    ),
    items.length===0
      ?React.createElement('div',{className:'qlo-empty'},
        React.createElement(Icon,{name:'search',size:22}),
        React.createElement('span',{className:'qlo-empty-title'},hasFilter?'ไม่มีหน่วยงานตามเงื่อนไขที่เลือก':'ยังไม่มีหน่วยงานที่ส่งผลคัดเลือกในรอบปี '+year),
        React.createElement('span',{className:'qlo-empty-sub'},hasFilter?'ลองปรับคำค้นหรือเลือกปีใหม่':'เมื่อมีหน่วยงานส่งผลการคัดเลือก รายการจะมาแสดงที่นี่'),
        hasFilter&&React.createElement(Button,{variant:'secondary',size:'sm',onClick:clearAll},'ล้างตัวกรอง')
      )
      :React.createElement('table',{className:'ltable qlo-table'},
        React.createElement('thead',null,React.createElement('tr',null,
          ['หน่วยงาน',scope.groupLabel,'ประจำปี','ผู้บันทึกข้อมูล','วันที่ดำเนินการ','สถานะ',''].map((h,i)=>React.createElement('th',{key:i},h))
        )),
        React.createElement('tbody',null,items.map((r,i)=>
          React.createElement('tr',{key:i,className:'qlo-row',onClick:()=>openUnit(r)},
            React.createElement('td',{className:'qlo-unit-name'},r.unit),
            React.createElement('td',null,r.group),
            React.createElement('td',null,'ปี '+year),
            React.createElement('td',null,r.recorder),
            React.createElement('td',{className:'qlo-nowrap'},r.date),
            React.createElement('td',null,React.createElement(Badge,{label:'ส่งผลคัดเลือกแล้ว',type:'pill-color',color:'success',size:'sm'})),
            React.createElement('td',{className:'qlo-row-action'},
              React.createElement(Button,{variant:'secondary',size:'sm',iconOnly:true,
                leadingIcon:React.createElement(Icon,{name:'file-search-02',size:16}),
                'aria-label':'ดูรายละเอียดผลคัดเลือกของ'+r.unit,title:'ดูรายละเอียด',
                onClick:e=>{e.stopPropagation();openUnit(r);}})
            )
          )
        ))
      )
  );
}

function SelectionKpiCards({rows,latestYear}){
  const cards=[
    {icon:'calendar',label:'รอบปีทั้งหมด',value:rows.length,color:'brand'},
    {icon:'check-circle',label:'ปีล่าสุดที่ส่ง',value:latestYear?'ปี '+latestYear:'—',color:'success'}
  ];
  return React.createElement('div',{className:'qlo-kpi-grid'},
    cards.map((c,i)=>React.createElement('div',{key:i,className:'card qlo-kpi-card'},
      React.createElement('span',{className:'qlo-kpi-icon qlo-kpi-icon--'+c.color},React.createElement(Icon,{name:c.icon,size:18})),
      React.createElement('div',null,
        React.createElement('div',{className:'qlo-kpi-value'},c.value),
        React.createElement('div',{className:'qlo-kpi-label'},c.label)
      )
    ))
  );
}

// Same card shell, but speaking the quarterly-reporting tab's own language (which
// quarter, how many still unreported, how many already certified) instead of years.
function ReportingKpiCards({processes,currentQuarter,pendingCount}){
  const approved=processes.filter(p=>{
    const rec=window.QQ_STORE.get(window.QIR_QUARTERLY_YEAR,p.key,currentQuarter.key);
    return rec&&rec.status==='submitted'&&rec.approvedBy;
  }).length;
  const cards=[
    {icon:'calendar',label:'รอบที่ต้องรายงาน',value:currentQuarter.label,color:'brand'},
    {icon:'alert-triangle',label:'ยังไม่รายงาน',value:pendingCount+' กระบวนการ',color:pendingCount>0?'warning':'success'},
    {icon:'check-circle',label:'รับรองแล้ว',value:approved+' จาก '+processes.length,color:'success'}
  ];
  return React.createElement('div',{className:'qlo-kpi-grid qlo-kpi-grid--3'},
    cards.map((c,i)=>React.createElement('div',{key:i,className:'card qlo-kpi-card'},
      React.createElement('span',{className:'qlo-kpi-icon qlo-kpi-icon--'+c.color},React.createElement(Icon,{name:c.icon,size:18})),
      React.createElement('div',null,
        React.createElement('div',{className:'qlo-kpi-value'},c.value),
        React.createElement('div',{className:'qlo-kpi-label'},c.label)
      )
    ))
  );
}

function mergeRow(r,scope){
  const stored=(typeof window!=='undefined'&&window.QLF_STORE)?window.QLF_STORE.get(r.year,scope):null;
  if(!stored)return r;
  return {...r,
    status:stored.status||r.status,
    date:stored.submittedAt||r.date,
    picked:(stored.selectedIds||[]).length,
    lineAdded:(stored.ownGroups||[]).length,
    lastEditedAt:stored.lastEditedAt||null
  };
}

const QLO_INITIAL_SCOPE=(typeof window!=='undefined'&&new URLSearchParams(window.location.search).get('scope')==='zone')?'zone':'line';
// กนอ. oversees every line and zone rather than sitting in one of them, so it gets the
// page without the scope toggle and always lands on the annual-selection tab.
const QLO_IS_ADMIN=typeof window!=='undefined'&&new URLSearchParams(window.location.search).get('role')==='admin';

function App(){
  const [scope,setScope]=React.useState(QLO_INITIAL_SCOPE);
  const scopeDef=(window.QLF_SCOPES||{})[scope]||{label:'สายงาน',name:QLO_LINE_NAME};
  const scopeLabel=scopeDef.label;
  const scopeName=scopeDef.name;
  const scopeRowsRaw=QLO_SCOPE_ROWS[scope];
  // The history table is a record of what's actually happened, so only years with a
  // real submitted selection belong in it — a year nobody has picked yet isn't "history".
  const mergedRows=scopeRowsRaw.map(r=>mergeRow(r,scope));
  const rows=mergedRows.filter(r=>r.status==='submitted');
  // รอบที่ยังเปิดให้คัดเลือกอยู่ (ยังไม่ได้ยืนยันส่ง) — อาจมีร่างค้างไว้แล้วหรือยังไม่เริ่มเลย
  const openYearRow=mergedRows.find(r=>r.status!=='submitted')||null;
  const openStored=(openYearRow&&window.QLF_STORE)?window.QLF_STORE.get(openYearRow.year,scope):null;
  const latestYear=rows.length?rows.map(r=>Number(r.year)).sort((a,b)=>b-a)[0]:null;
  const [yearFilter,setYearFilter]=React.useState('all');
  const [search,setSearch]=React.useState('');

  // มุมมองสายงานติดตามทั้ง QIR ของสายงานและข้อเสนอที่คัดเลือกมาจากฝ่ายในสังกัด
  // ส่วนมุมมองเขตติดตามเฉพาะ QIR ของเขตเอง (ดู qqBuildProcesses)
  const processes=window.qqBuildProcesses(scope);
  const quarters=window.QIR_QUARTERLY_QUARTERS;
  const currentQuarter=quarters.find(q=>q.isCurrent)||quarters[quarters.length-1];
  const pendingCount=processes.filter(p=>{
    const rec=window.QQ_STORE.get(window.QIR_QUARTERLY_YEAR,p.key,currentQuarter.key);
    return !rec||rec.status!=='submitted';
  }).length;

  // Default tab follows whether there's a report due, not whatever tab was open last —
  // someone who just finished picking proposals in October shouldn't land back on the
  // selection tab in January when reports are waiting, and vice versa.
  const [tab,setTab]=React.useState(()=>(!QLO_IS_ADMIN&&pendingCount>0)?'rep':'sel');
  function changeScope(next){setScope(next);}
  const [unit,setUnit]=React.useState('own');
  const [modal,setModal]=React.useState(null);
  const [toast,setToast]=React.useState(null);

  const yearOptions=rows.map(r=>r.year);
  const q=search.trim().toLowerCase();
  const filtered=rows
    .filter(r=>yearFilter==='all'||r.year===yearFilter)
    .filter(r=>!q||[r.year,r.recorder,r.date].join(' ').toLowerCase().includes(q));
  const hasFilter=yearFilter!=='all'||q!=='';
  function clearFilter(){setYearFilter('all');setSearch('');}
  function openRow(r){
    window.location.href='/qir-line-form?year='+r.year+'&mode=view&scope='+scope;
  }
  function goSelect(){
    window.location.href='/qir-line-form?year='+(openYearRow?openYearRow.year:scopeRowsRaw[0].year)+'&scope='+scope;
  }

  const scopeToggle=React.createElement(QloScopeToggle,{scope,setScope:changeScope});
  const unitToggle=React.createElement(QloUnitToggle,{unit,setUnit});

  return React.createElement(React.Fragment,null,
    React.createElement(window.PageHeader,{
      backHref:'/',
      avatarText:'สด',
      navbarExtra:QLO_IS_ADMIN?null:scopeToggle,
      breadcrumb:[{label:'หน้าหลัก',href:'/'},{label:'ภาพรวม QIR '+scopeLabel}],
      title:'ภาพรวม QIR '+scopeLabel,
      actions:tab==='sel'
        ?React.createElement(Button,{variant:'primary',size:'md',leadingIcon:React.createElement(Icon,{name:'plus',size:16}),onClick:goSelect},'คัดเลือกประจำปี')
        :React.createElement(Button,{variant:'secondary',size:'md',leadingIcon:React.createElement(Icon,{name:'download',size:16}),onClick:()=>window.qqExportExcel(processes,quarters)},'Export Excel'),
      subtitle:QLO_IS_ADMIN
        ?'ติดตามสถานะการคัดเลือก QIR ทุกสายงาน ในแต่ละรอบปีและตรวจสอบ จัดทำรายงานรายไตรมาส'
        :tab==='sel'
          ?'ติดตามสถานะการคัดเลือก QIR ระดับ'+scopeLabel+'ของ '+scopeName+' ในแต่ละรอบปี'
          :'ติดตามความคืบหน้ารายไตรมาสของ QIR ที่ '+scopeName+' คัดเลือกไว้ · คลิกที่การ์ดไตรมาสเพื่อดูรายละเอียดหรือรายงานผล',
      tabs:React.createElement(QloTabs,{active:tab,setActive:setTab,pendingCount,showReporting:true})
    }),
    tab==='sel'?React.createElement('main',{className:'lfcontent'},
      // กนอ. ดูแลทุกสายงาน/เขต จึงเห็นภาพรวมการส่งของทั้งองค์กรค้างไว้บนสุดเสมอ
      // ส่วนการ์ด KPI กับประวัติด้านล่างเป็นของหน่วยงานตัวเอง (สลับด้วย toggle)
      // toggle อยู่บนสุดของแท็บตำแหน่งเดียวทั้งสองมุมมอง — เดิมมันย้ายที่ไปอยู่ใน header ของการ์ด
      // คนละใบเวลาสลับมุมมอง พอเลื่อนลงมาดูตารางแล้วหาทางกลับไปมุมมองของตัวเองไม่เจอ
      React.createElement('div',{className:'qlo-unitbar'},unitToggle),
      QLO_IS_ADMIN&&unit==='own'&&React.createElement(SelectionOverview,null),
      unit==='other'?React.createElement(React.Fragment,null,
        React.createElement(SelectionOverview,null),
        React.createElement(QirUnitTable,null)
      ):React.createElement(React.Fragment,null,
      openYearRow&&React.createElement(QloSelectionNotice,{year:openYearRow.year,stored:openStored,onGo:goSelect}),
      React.createElement(SelectionKpiCards,{rows,latestYear}),
      React.createElement('div',{className:'card lsection'},
        React.createElement('div',{className:'lsection-head'},
          React.createElement('div',null,
            React.createElement('h3',null,'ประวัติการคัดเลือกรายปี'),
            React.createElement('p',{className:'lsection-hint'},'แต่ละปีระบุว่าได้ส่งผลการคัดเลือก QIR ของ'+scopeLabel+'เรียบร้อยแล้วหรือยัง')
          )
        ),
        rows.length>0&&React.createElement('div',{className:'qlo-filters'},
          React.createElement('div',{className:'qlo-search'},
            React.createElement(Icon,{name:'search',size:15}),
            React.createElement('input',{placeholder:'ค้นหาปี / ผู้คัดเลือก...',value:search,onChange:e=>setSearch(e.target.value)})
          ),
          React.createElement(window.SelectMenu,{style:{width:'170px'},value:yearFilter,onChange:setYearFilter,options:[{value:'all',label:'ทุกปี'},...yearOptions.map(y=>({value:y,label:'ประจำปี '+y}))]}),
          hasFilter&&React.createElement(Button,{variant:'secondary',size:'md',onClick:clearFilter},'ล้างค่า')
        ),
        rows.length===0
          ?React.createElement('div',{className:'qlo-empty'},
            React.createElement(Icon,{name:'file-text',size:22}),
            React.createElement('span',{className:'qlo-empty-title'},'ยังไม่มีประวัติการคัดเลือก'),
            React.createElement('span',{className:'qlo-empty-sub'},'เมื่อส่งผลการคัดเลือก QIR ของ'+scopeLabel+'ในปีใด ประวัติของปีนั้นจะมาแสดงที่นี่'),
            React.createElement(Button,{variant:'primary',size:'sm',leadingIcon:React.createElement(Icon,{name:'plus',size:14}),onClick:goSelect},'คัดเลือกประจำปี')
          )
          :filtered.length===0
            ?React.createElement('div',{className:'qlo-empty'},
              React.createElement(Icon,{name:'search',size:22}),
              React.createElement('span',{className:'qlo-empty-title'},'ไม่พบข้อมูลตามที่ค้นหา'),
              React.createElement('span',{className:'qlo-empty-sub'},'ลองปรับคำค้นหรือเลือกปีใหม่'),
              React.createElement(Button,{variant:'secondary',size:'sm',onClick:clearFilter},'ล้างตัวกรอง')
            )
            :React.createElement('table',{className:'ltable qlo-table'},
              React.createElement('thead',null,React.createElement('tr',null,
                ['ประจำปี','ผู้คัดเลือก','ข้อเสนอที่คัดเลือก','QIR ของ'+scopeLabel,'วันที่ส่ง',''].map((h,i)=>React.createElement('th',{key:i},h))
              )),
              React.createElement('tbody',null,filtered.map(r=>
                React.createElement('tr',{key:r.year,className:'qlo-row',onClick:()=>openRow(r)},
                  React.createElement('td',null,'ปี '+r.year),
                  React.createElement('td',null,
                    React.createElement('div',{className:'qlo-person-name'},r.recorder),
                    React.createElement('div',{className:'qlo-person-meta'},
                      'รหัส '+r.recorderId+' · เบอร์ภายใน '+r.recorderExt)
                  ),
                  React.createElement('td',null,r.picked?r.picked+' ข้อเสนอ':'—'),
                  React.createElement('td',null,r.lineAdded?r.lineAdded+' รายการ':'—'),
                  React.createElement('td',null,
                    React.createElement('div',null,r.date),
                    r.lastEditedAt&&React.createElement('div',{className:'qlo-edited'},'แก้ไขล่าสุด '+r.lastEditedAt)
                  ),
                  React.createElement('td',{className:'qlo-row-action'},
                    React.createElement(Button,{variant:'secondary',size:'sm',iconOnly:true,
                      leadingIcon:React.createElement(Icon,{name:'file-search-02',size:16}),
                      'aria-label':'ดูรายละเอียดผลคัดเลือกประจำปี '+r.year,title:'ดูรายละเอียด',
                      onClick:e=>{e.stopPropagation();openRow(r);}})
                  )
                )
              ))
            )
      )
      )
    ):React.createElement('main',{className:'lfcontent'},
      React.createElement(QloQuarterlyLogSection,{year:Number(window.QIR_QUARTERLY_YEAR)+1,scope}),
      React.createElement(ReportingKpiCards,{processes,currentQuarter,pendingCount}),
      React.createElement(window.QqOverview,{processes,quarters,onOpenCell:(process,quarter,mode)=>setModal({process,quarter,mode})})
    ),
    modal&&React.createElement(window.QqDetailModal,{process:modal.process,quarter:modal.quarter,mode:modal.mode,
      onClose:()=>setModal(null),
      onSaved:status=>{
        setModal(null);
        setToast(status==='submitted'?'ยืนยันการรายงานเรียบร้อยแล้ว':'บันทึกร่างเรียบร้อยแล้ว');
      }
    }),
    toast&&React.createElement('div',{className:'ltoast'},React.createElement(Icon,{name:'check-circle',size:16}),toast)
  );
}

export default App;
