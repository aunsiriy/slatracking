const {Button,Badge}=window.DesignSystem_cbd181;

// ทุก role เห็นหน้านี้หน้าตาเดียวกัน — ทางเข้า SLA Tracking และแบบฟอร์มรายงานมีอยู่บน top bar
// และหน้าหลักของทุก role อยู่แล้ว หน้านี้จึงไม่ต้องมีการ์ดทางลัดซ้ำ เหลือแค่ Export Excel
// ที่อยู่กับปุ่มรายงานผลบนหัวข้อหน้า
// ต่างกันจุดเดียว: เฉพาะ กนอ. (admin) เท่านั้นที่กดเข้าไปดูรายละเอียดของหน่วยงานอื่นได้
// role สายงาน/ฝ่าย/เขต ดูตารางภาพรวมของหน่วยงานอื่นได้อย่างเดียว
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

// ให้เลือกได้ครบทั้ง 12 เดือน ไม่ใช่เฉพาะเดือนที่มีข้อมูลอยู่แล้ว
// เดือนที่ยังไม่มีรายการจะขึ้นสถานะว่างตามปกติ
const SLA_MONTHS_TH=['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน',
  'กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'];

function ListSection({data,year,setYear,showAll,setShowAll}){
  // ดูรายละเอียดรายรายการได้เฉพาะหน่วยงานของตัวเอง — มุมมอง "ดูหน่วยงานอื่น" เปิดรายละเอียดได้เฉพาะ กนอ.
  const canOpenDetail=SO_IS_ADMIN||!showAll;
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
        React.createElement('span',{className:'olist-scope-note'},
          showAll?('แสดงทุกหน่วยงานในองค์กร'+(canOpenDetail?'':' · ดูได้อย่างเดียว ไม่สามารถเปิดรายละเอียดของหน่วยงานอื่นได้')):window.SLA_OWN_UNIT)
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
        options:[{value:'all',label:'ทุกรอบเดือน'},...SLA_MONTHS_TH.map(mo=>({value:mo,label:'รอบเดือน'+mo+' '+year}))]}),
      React.createElement('div',{className:'oyear-filter'},
        window.SLA_OVERVIEW_YEARS.map(y=>React.createElement('button',{key:y,className:'oyear-btn'+(y===year?' is-active':''),onClick:()=>setYear(y)},'ปี '+y))
      ),
      React.createElement('span',{className:'oslacycle-count'},'ทั้งหมด '+items.length+' รายการ')
    ),
    items.length===0?React.createElement('div',{className:'olist-empty'},'ไม่มีข้อมูล SLA ของหน่วยงานนี้ในรอบที่เลือก'):
    React.createElement('div',{className:'oslatable-scroll'},
      React.createElement('table',{className:'oslatable'},
        React.createElement('thead',null,React.createElement('tr',null,
          ['รหัสกระบวนการตาม BA','ชื่อกระบวนการตาม BA','ข้อตกลงการให้บริการ (SLA)','หน่วยงานที่รับผิดชอบ','ผู้บันทึกข้อมูล','วันที่ดำเนินการ','สถานะ']
            .concat(canOpenDetail?['']:[]).map((h,i)=>React.createElement('th',{key:i},h))
        )),
        React.createElement('tbody',null,
          items.map((it,i)=>{
            const st=STATUS_MAP[it.status];
            // ทั้งแถวกดได้ ปุ่มท้ายแถวเป็นแค่ตัวบอกว่ากดดูรายละเอียดได้
            const openDetail=()=>{window.location.href='/sla-report-form';};
            return React.createElement('tr',{key:i,className:canOpenDetail?'oslatable-row':'oslatable-row oslatable-row--static',
              onClick:canOpenDetail?openDetail:undefined},
              React.createElement('td',null,React.createElement('span',{className:'ba-tag'},it.code)),
              React.createElement('td',{className:'oslatable-process'},it.process),
              React.createElement('td',{className:'oslatable-sla'},it.sla),
              React.createElement('td',null,it.dept),
              React.createElement('td',{className:'oslatable-person'},(()=>{
                // ชื่อผู้บันทึก พร้อมสังกัดและเบอร์ภายใน เพื่อให้ติดต่อกลับได้โดยไม่ต้องไปเปิดทะเบียนพนักงาน
                const meta=window.slaRecorderMeta?window.slaRecorderMeta(it.recorder):null;
                return React.createElement(React.Fragment,null,
                  React.createElement('div',{className:'oslatable-person-name'},it.recorder),
                  meta&&React.createElement('div',{className:'oslatable-person-unit'},meta.pos+' / '+window.slaUnitLabel(meta)),
                  meta&&React.createElement('div',{className:'oslatable-person-ext'},'เบอร์ '+meta.ext)
                );
              })()),
              React.createElement('td',{className:'oslatable-date'},it.date||'-'),
              React.createElement('td',null,React.createElement(Badge,{label:st.label,type:'pill-color',color:st.color,size:'sm'})),
              canOpenDetail&&React.createElement('td',{className:'oslatable-action'},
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
        React.createElement(Button,{variant:'secondary',size:'md',trailingIcon:React.createElement(Icon,{name:'download',size:16})},'Export Excel'),
        React.createElement(Button,{variant:'primary',size:'md',leadingIcon:React.createElement(Icon,{name:'file-text',size:16}),onClick:()=>{window.location.href='/sla-report-form';}},'รายงานผล SLA')
      )
    }),
    React.createElement('main',{className:'ocontent'},
      React.createElement(KpiCards,{data,showAll}),
      React.createElement(ListSection,{data,year,setYear,showAll,setShowAll})
    )
  );
}

export default App;
