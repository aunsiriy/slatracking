const {Button,Badge}=window.DesignSystem_cbd181;

// กนอ. มีทางเข้า SLA Tracking และแบบฟอร์มรายงานจากหน้าหลักอยู่แล้ว หน้านี้จึงไม่ต้องมีการ์ดทางลัดซ้ำ
// เหลือแค่ Export Excel ที่ย้ายขึ้นไปอยู่กับปุ่มรายงานผลบนหัวข้อหน้า
const SO_IS_ADMIN=(typeof window!=='undefined'&&new URLSearchParams(window.location.search).get('role')==='admin');

const STATUS_MAP={
  reported:{label:'รายงานแล้ว',color:'success'},
  not_reported:{label:'ยังไม่รายงาน',color:'gray'},
  overdue:{label:'รายงานเกินกำหนด',color:'error'}
};

function KpiCards({data,showAll}){
  const k=showAll?{kpiTotal:data.kpiTotal,pass:data.pass,fail:data.fail}:data.ownKpi;
  const cards=[
    {label:'KPI ทั้งหมด',value:k.kpiTotal,color:'brand',icon:'list-check'},
    {label:'ผ่าน SLA',value:k.pass,color:'success',icon:'shield-check'},
    {label:'ไม่ผ่าน SLA',value:k.fail,color:'error',icon:'alert-triangle'}
  ];
  return React.createElement('div',{className:'okpi-grid'},
    cards.map((c,i)=>React.createElement('div',{key:i,className:'card okpi-card'},
      React.createElement('span',{className:`okpi-icon okpi-icon--${c.color}`},React.createElement(Icon,{name:c.icon,size:18})),
      React.createElement('div',null,
        React.createElement('div',{className:'okpi-value'},c.value),
        React.createElement('div',{className:'okpi-label'},c.label)
      )
    ))
  );
}

function FeatureCards(){
  const cards=[
    {icon:'trending-up',title:'SLA Tracking',desc:'ติดตามสถานะ SLA ระดับหน้างานแบบ Workflow',cta:'ไปที่ SLA Tracking',href:'/sla-status-tracking'},
    {icon:'file-text',title:'รายงานผล SLA ระดับฝ่าย/เขต/สนง.ใหญ่',desc:'กรอกและส่งผลการดำเนินงาน SLA ประจำรอบ',cta:'ไปที่แบบฟอร์มรายงาน',href:'/sla-report-form'},
    {icon:'download',title:'ออกรายงาน',desc:'สรุปผล SLA ทุกหน่วยงาน พร้อม Export เป็น Excel',cta:'Export Excel',href:null}
  ];
  return React.createElement('div',{className:'ofeature-grid'},
    cards.map((c,i)=>React.createElement('div',{key:i,className:'card ofeature-card'},
      React.createElement('span',{className:'ofeature-icon'},React.createElement(Icon,{name:c.icon,size:20})),
      React.createElement('h3',{className:'ofeature-title'},c.title),
      React.createElement('p',{className:'ofeature-desc'},c.desc),
      React.createElement(Button,{variant:'secondary',size:'md',trailingIcon:React.createElement(Icon,{name:c.href?'arrow-right':'download',size:16}),
        onClick:()=>{if(c.href)window.location.href=c.href;}},c.cta)
    ))
  );
}

function ListSection({data,year,setYear,showAll,setShowAll}){
  const months=data.months||[];
  const [month,setMonth]=React.useState(months[0]||'all');
  // แต่ละปีมีรอบเดือนของตัวเอง — เปลี่ยนปีแล้วต้องกลับไปที่รอบล่าสุดของปีนั้น
  React.useEffect(()=>{setMonth((data.months||[])[0]||'all');},[year]);
  const items=data.items
    .filter(it=>showAll||it.dept===window.SLA_OWN_UNIT)
    .filter(it=>month==='all'||it.month===month);
  return React.createElement('div',{className:'card olist-card'},
    React.createElement('div',{className:'olist-head'},
      React.createElement('div',{className:'olist-head-title'},
        React.createElement('h3',null,showAll?'รายการ SLA ทุกหน่วยงาน':'รายการ SLA ของหน่วยงานฉัน'),
        React.createElement('span',{className:'olist-scope-note'},showAll?'แสดงทุกหน่วยงานในองค์กร':window.SLA_OWN_UNIT)
      ),
      React.createElement('div',{className:'olist-head-actions'},
        React.createElement(Button,{variant:showAll?'secondary':'tertiary',size:'sm',leadingIcon:React.createElement(Icon,{name:showAll?'corner-up-left':'building',size:15}),onClick:()=>setShowAll(v=>!v)},showAll?'กลับไปหน่วยงานของฉัน':'ดูหน่วยงานอื่น')
      )
    ),
    React.createElement('div',{className:'oslacycle'},
      React.createElement('span',{className:'oslacycle-label'},
        React.createElement(Icon,{name:'calendar',size:15}),
        'รอบรายงาน'
      ),
      React.createElement(window.SelectMenu,{style:{width:'220px'},value:month,onChange:setMonth,
        options:[{value:'all',label:'ทุกรอบเดือน'},...months.map(mo=>({value:mo,label:'รอบเดือน'+mo+' '+year}))]}),
      React.createElement('div',{className:'oyear-filter'},
        window.SLA_OVERVIEW_YEARS.map(y=>React.createElement('button',{key:y,className:'oyear-btn'+(y===year?' is-active':''),onClick:()=>setYear(y)},'ปี '+y))
      ),
      React.createElement('span',{className:'oslacycle-count'},'ทั้งหมด '+items.length+' รายการ')
    ),
    items.length===0?React.createElement('div',{className:'olist-empty'},'ไม่มีข้อมูล SLA ของหน่วยงานนี้ในรอบที่เลือก'):
    React.createElement('div',{className:'oslatable-scroll'},
      React.createElement('table',{className:'oslatable'},
        React.createElement('thead',null,React.createElement('tr',null,
          ['รหัส','กระบวนการ','ข้อตกลงการให้บริการ (SLA)','หน่วยงานที่รับผิดชอบ','ผู้บันทึกข้อมูล','วันที่ดำเนินการ','สถานะ',''].map((h,i)=>React.createElement('th',{key:i},h))
        )),
        React.createElement('tbody',null,
          items.map((it,i)=>{
            const st=STATUS_MAP[it.status];
            // ทั้งแถวกดได้ ปุ่มท้ายแถวเป็นแค่ตัวบอกว่ากดดูรายละเอียดได้
            const openDetail=()=>{window.location.href='/sla-report-form';};
            return React.createElement('tr',{key:i,className:'oslatable-row',onClick:openDetail},
              React.createElement('td',null,React.createElement('span',{className:'ba-tag'},it.code)),
              React.createElement('td',{className:'oslatable-process'},it.process),
              React.createElement('td',{className:'oslatable-sla'},it.sla),
              React.createElement('td',null,it.dept),
              React.createElement('td',null,it.recorder),
              React.createElement('td',{className:'oslatable-date'},it.date||'-'),
              React.createElement('td',null,React.createElement(Badge,{label:st.label,type:'pill-color',color:st.color,size:'sm'})),
              React.createElement('td',{className:'oslatable-action'},
                React.createElement('button',{type:'button',className:'oslatable-view',title:'ดูรายละเอียด','aria-label':'ดูรายละเอียด',
                  onClick:e=>{e.stopPropagation();openDetail();}},
                  React.createElement(Icon,{name:'file-search-02',size:16})
                )
              )
            );
          })
        )
      )
    )
  );
}

function App(){
  const [year,setYear]=React.useState(window.SLA_OVERVIEW_YEARS[0]);
  const [showAll,setShowAll]=React.useState(false);
  const data=window.SLA_OVERVIEW_BY_YEAR[year];
  return React.createElement(React.Fragment,null,
    React.createElement(window.PageHeader,{
      backHref:'/',
      systemSubtitle:'ภาพรวมการรายงานผล SLA',
      breadcrumb:[{label:'หน้าหลัก',href:'/'},{label:'ภาพรวมการรายงานผล SLA'}],
      title:'ภาพรวมการรายงานผล SLA',
      subtitle:'สรุปผลการดำเนินงาน SLA ของหน่วยงานคุณ กดดูหน่วยงานอื่นเพื่อดูภาพรวมทั้งองค์กร',
      actions:React.createElement(React.Fragment,null,
        SO_IS_ADMIN&&React.createElement(Button,{variant:'secondary',size:'md',trailingIcon:React.createElement(Icon,{name:'download',size:16})},'Export Excel'),
        React.createElement(Button,{variant:'primary',size:'md',leadingIcon:React.createElement(Icon,{name:'file-text',size:16}),onClick:()=>{window.location.href='/sla-report-form';}},'รายงานผล SLA')
      )
    }),
    React.createElement('main',{className:'ocontent'},
      React.createElement(KpiCards,{data,showAll}),
      !SO_IS_ADMIN&&React.createElement(FeatureCards),
      React.createElement(ListSection,{data,year,setYear,showAll,setShowAll})
    )
  );
}

export default App;
