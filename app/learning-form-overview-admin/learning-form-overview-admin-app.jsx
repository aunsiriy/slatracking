const {Button,Badge,InputField,Avatar}=window.DesignSystem_cbd181;

const LFOA_MY_DEPT='ฝ่ายพัฒนาองค์กรและบริหารการเปลี่ยนแปลง';
function getTrackRows(scope){
  const depts=window.LFOA_DEPTS||[];
  if(scope==='own'){
    const allYears=Object.keys(window.LFOA_PROGRESS).sort().reverse();
    return allYears.map(y=>{
      const p=(window.LFOA_PROGRESS[y]||{})[LFOA_MY_DEPT];
      const ref='own-'+y;
      return {year:y,dept:LFOA_MY_DEPT,line:'',ref,status:window.lfoResolveStatus(ref,p?p.status:'pending',p&&p.due),recorder:p?p.recorder:'—',date:p?p.date:'—',hasForm:!!p};
    });
  }
  const prog=(window.LFOA_PROGRESS||{})['2569']||{};
  return depts.filter(d=>d.dept!==LFOA_MY_DEPT).map(d=>{
    const p=prog[d.dept];
    const ref='dept-'+d.dept;
    return {dept:d.dept,line:d.line,ref,status:window.lfoResolveStatus(ref,p?p.status:'pending',p&&p.due),recorder:p?p.recorder:'—',date:p?p.date:'—',hasForm:!!p};
  });
}
const LFOA_KPI_ICON={pending:'file-text',draft:'edit',certified:'check-circle',overdue:'alert-triangle'};
function KpiCards({scope}){
  const rows=getTrackRows(scope);
  const SM=window.LFO_STATUS_MAP;
  const cards=window.LFO_STATUS_ORDER.map(key=>({
    icon:LFOA_KPI_ICON[key],
    label:SM[key].label,
    value:rows.filter(r=>r.status===key).length,
    color:SM[key].color
  }));
  return React.createElement('div',{className:'lfakpi-grid'},
    cards.map((c,i)=>React.createElement('div',{key:i,className:'card lfakpi-card'},
      React.createElement('span',{className:`lfakpi-icon lfakpi-icon--${c.color}`},React.createElement(Icon,{name:c.icon,size:18})),
      React.createElement('div',null,
        React.createElement('div',{className:'lfakpi-value'},c.value),
        React.createElement('div',{className:'lfakpi-label'},c.label)
      )
    ))
  );
}

function FormGuideModal({onClose}){
  const [open,setOpen]=React.useState(0);
  return React.createElement('div',{className:'modal-overlay',onClick:onClose},
    React.createElement('div',{className:'modal-card lfguide-modal',onClick:e=>e.stopPropagation()},
      React.createElement('div',{className:'modal-head'},
        React.createElement('h3',null,'คำอธิบายแบบฟอร์ม'),
        React.createElement('button',{className:'lfa-modal-close',onClick:onClose},React.createElement(Icon,{name:'x',size:18}))
      ),
      React.createElement('div',{className:'lfguide-list'},
        (window.LFO_FORM_GUIDE||[]).map((g,i)=>React.createElement('div',{key:i,className:'lfguide-item'+(open===i?' is-open':'')},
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

function MenuCards({onGuide}){
  const cards=[
    {icon:'help-circle',title:'คำอธิบายแบบฟอร์ม',desc:'รายละเอียดการกรอกข้อมูลส่วนที่ 0-7 ของ Learning Form พร้อมคำนิยามแต่ละหัวข้อ',cta:'ดูคำอธิบาย',onClick:onGuide},
    {icon:'download-01',title:'Export Learning Form',desc:'ดาวน์โหลดแบบฟอร์มของทุกหน่วยงานเป็นไฟล์ PDF / Excel เพื่อจัดเก็บหรือรายงาน',cta:'Export',href:'/learning-form-export'},
    {icon:'map-pin',title:'QIR การไฟฟ้าจังหวัด',desc:'ภาพรวมเกณฑ์ P1-P11 และแบบฟอร์ม QIR ประจำปี สำหรับหน่วยงาน กฟฟ.',cta:'ดู Overview P1-P11',href:'/p1-p11-overview'}
  ];
  return React.createElement('div',{className:'lfamenu-grid'},
    cards.map((c,i)=>React.createElement('div',{key:i,className:'card lfamenu-card'},
      React.createElement('span',{className:'lfamenu-icon'},React.createElement(Icon,{name:c.icon,size:22})),
      React.createElement('h3',{className:'lfamenu-title'},c.title),
      React.createElement('p',{className:'lfamenu-desc'},c.desc),
      React.createElement(Button,{variant:'secondary',size:'md',trailingIcon:React.createElement(Icon,{name:'arrow-right',size:16}),onClick:()=>{if(c.onClick)c.onClick();else window.location.href=c.href;}},c.cta)
    ))
  );
}

function TrackList({scope,setScope}){
  const [line,setLine]=React.useState('all');
  const [stat,setStat]=React.useState('all');
  const [search,setSearch]=React.useState('');
  const depts=window.LFOA_DEPTS||[];
  const SM=window.LFO_STATUS_MAP;
  const lineOptions=Array.from(new Set(depts.map(d=>d.line)));
  const rows=getTrackRows(scope);
  const counts={all:rows.length};
  window.LFO_STATUS_ORDER.forEach(key=>{counts[key]=rows.filter(r=>r.status===key).length;});
  const items=rows
    .filter(r=>line==='all'||r.line===line)
    .filter(r=>stat==='all'||r.status===stat)
    .filter(r=>!search.trim()||r.dept.toLowerCase().includes(search.trim().toLowerCase()));
  const chips=[['all','ทั้งหมด'],...window.LFO_STATUS_ORDER.map(key=>[key,SM[key].label])];
  return React.createElement('div',{className:'card lflist-card'},
    React.createElement('div',{className:'lflist-head'},
      React.createElement('div',null,
        React.createElement('h3',null,scope==='own'?'Learning Form ล่าสุด':'ความคืบหน้าการจัดทำ Learning Form ทุกหน่วยงาน'),
        React.createElement('p',{className:'lftrack-sub'},scope==='own'?'รายงานประจำปีของหน่วยงานที่คุณรับผิดชอบ — คลิกที่แถวเพื่อดูหรือแก้ไขแบบฟอร์ม':'ติดตามว่าแต่ละฝ่ายจัดทำแบบฟอร์มประจำปีครบแล้วหรือยัง — คลิกที่แถวเพื่อดูรายละเอียดแบบฟอร์ม')
      ),
      React.createElement('div',{className:'lfscope-toggle'},
        React.createElement('button',{className:'lfscope-toggle-opt'+(scope==='own'?' is-active':''),onClick:()=>setScope('own')},'ระดับฝ่ายของตัวเอง'),
        React.createElement('button',{className:'lfscope-toggle-opt'+(scope==='other'?' is-active':''),onClick:()=>setScope('other')},'ดูระดับฝ่ายอื่นๆ')
      )
    ),
    scope==='other'&&React.createElement('div',{className:'lftrack-chips'},
      chips.map(([k,label])=>React.createElement('button',{key:k,type:'button',className:'lftrack-chip'+(stat===k?' is-active':''),onClick:()=>setStat(k)},
        label,React.createElement('span',{className:'lftrack-chip-n'},counts[k])
      ))
    ),
    scope==='other'&&React.createElement('div',{className:'lfscope-filters'},
      React.createElement('div',{className:'lfscope-search'},
        React.createElement(Icon,{name:'search',size:15}),
        React.createElement('input',{placeholder:'ค้นหาฝ่าย...',value:search,onChange:e=>setSearch(e.target.value)})
      ),
      React.createElement(window.SelectMenu,{style:{width:'224px'},value:line,onChange:setLine,options:[{value:'all',label:'ทุกสายงาน'},...lineOptions.map(l=>({value:l,label:l}))]}),
      React.createElement(Button,{variant:'secondary',size:'md',onClick:()=>{setSearch('');setLine('all');setStat('all');}},'ล้างค่า')
    ),
    items.length===0?React.createElement('div',{className:'lflist-empty'},'ไม่มีหน่วยงานตามเงื่อนไขที่เลือก'):
    React.createElement('table',{className:'lftable'},
      React.createElement('thead',null,
        React.createElement('tr',null,
          React.createElement('th',null,scope==='own'?'ประจำปี':'ฝ่ายที่รับผิดชอบ'),
          scope==='other'&&React.createElement('th',null,'สายงาน'),
          React.createElement('th',null,'ผู้บันทึกข้อมูล'),
          React.createElement('th',null,'วันที่ดำเนินการ'),
          React.createElement('th',null,'สถานะ'),
          React.createElement('th',null,'')
        )
      ),
      React.createElement('tbody',null,
        items.map((r,i)=>{
          const st=SM[r.status];
          return React.createElement('tr',{key:i,className:r.hasForm?'lftable-row':'lftrack-row-empty',onClick:r.hasForm?()=>{window.location.href=window.lfoFormHref(r.status,r.ref)+'&back=%2Flearning-form-overview-admin';}:undefined},
            React.createElement('td',{className:'lftrack-dept'},scope==='own'?'การประเมินและปรับปรุงกระบวนการ ประจำปี '+r.year:r.dept),
            scope==='other'&&React.createElement('td',null,r.line),
            React.createElement('td',null,r.recorder),
            React.createElement('td',null,r.date),
            React.createElement('td',null,React.createElement(Badge,{label:st.label,type:'pill-color',color:st.color,size:'sm'})),
            React.createElement('td',{className:'lftrack-action'},
              r.hasForm?React.createElement('span',{className:'lftrack-link'},'ดูรายละเอียด',React.createElement(Icon,{name:'arrow-right',size:14})):React.createElement('span',{className:'lftrack-muted'},'ยังไม่มีแบบฟอร์ม')
            )
          );
        })
      )
    )
  );
}

// Only a certified form counts as sent; draft/pending mean the unit is still working on it.
function lfoaSentDept(year,dept){
  return (((window.LFOA_PROGRESS||{})[year]||{})[dept]||{}).status==='certified';
}
function lfoaBuildGroups(scopeKey,year){
  if(scopeKey==='line'){
    const depts=window.ORG_LINE_DEPTS||[];
    return Array.from(new Set(depts.map(d=>d.line))).map(line=>({
      key:line,name:line,
      children:depts.filter(d=>d.line===line).map(d=>({name:d.dept,sent:lfoaSentDept(year,d.dept)}))
    }));
  }
  return (window.ORG_ZONES||[]).map(zone=>({
    key:zone,name:zone,
    children:(window.ORG_ZONE_UNIT_NAMES||[]).map((unit,i)=>({
      name:unit,
      sent:((((window.LFOA_ZONE_PCT||{})[zone]||[])[i]||{})[year]||0)>=100
    }))
  }));
}

function SubmissionDashboard(){
  return React.createElement(window.SubmissionOverview,{
    title:'ภาพรวมการส่ง Learning Form',
    subtitle:s=>'สถานะการจัดทำ Learning Form รายหน่วยงาน ในแต่ละ'+s.label,
    years:Object.keys(window.LFOA_PROGRESS||{}).sort().reverse(),
    scopes:[{key:'line',label:'สายงาน',unitWord:'ฝ่าย'},{key:'zone',label:'การไฟฟ้าเขต',unitWord:'หน่วยงาน'}],
    buildGroups:lfoaBuildGroups
  });
}

function App(){
  const [scope,setScope]=React.useState('own');
  const [guideOpen,setGuideOpen]=React.useState(false);
  return React.createElement(React.Fragment,null,
    React.createElement(window.PageHeader,{
      backHref:'/',
      avatarText:'สด',
      breadcrumb:[{label:'หน้าหลัก',href:'/'},{label:'ภาพรวม Learning Form'}],
      title:'ภาพรวม Learning Form',
      actions:React.createElement(Button,{variant:'primary',size:'md',leadingIcon:React.createElement(Icon,{name:'plus',size:16}),onClick:()=>{window.location.href='/learning-form?back=%2Flearning-form-overview-admin';}},'สร้าง Learning Form ของตัวเอง'),
      subtitle:'สรุปจำนวน Learning Form ทั้งองค์กร และติดตามความคืบหน้าของแต่ละหน่วยงาน'
    }),
    React.createElement('main',{className:'lfacontent'},
      React.createElement(MenuCards,{onGuide:()=>setGuideOpen(true)}),
      React.createElement(SubmissionDashboard,null),
      React.createElement(KpiCards,{scope}),
      React.createElement(TrackList,{scope,setScope}),
      guideOpen&&React.createElement(FormGuideModal,{onClose:()=>setGuideOpen(false)})
    )
  );
}

export default App;
