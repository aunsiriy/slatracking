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

// เรียงเดือนตามปฏิทิน ไม่ใช่ตามลำดับที่บังเอิญอยู่ในข้อมูล เพื่อให้ไล่อ่านได้เหมือนแบบฟอร์มจริง
const SLA_MONTH_INDEX={};
SLA_MONTHS_TH.forEach((m,i)=>{SLA_MONTH_INDEX[m]=i;});

// ผ่าน/ไม่ผ่าน คำนวณจากผลการดำเนินงานเทียบค่าเป้าหมายของเดือนนั้น ไม่ได้เก็บซ้ำไว้ในข้อมูล
// ยังไม่รายงานผล = ยังตัดสินไม่ได้ จึงแสดงขีด
function slaPerf(it){
  if(it.result===null||it.result===undefined)return null;
  return it.result>=it.target?'pass':'fail';
}

// รวม "ยังไม่รายงาน" ไว้ในคอลัมน์เดียวกับ ทันเวลา/ไม่ทันเวลา เพราะทั้งสามค่าเป็นคำตอบ
// ของคำถามเดียวกันว่า "ส่งรายงานเดือนนี้หรือยัง และทันกำหนดไหม"
const REPORT_STATUS={
  reported:{label:'ทันเวลา',color:'success'},
  overdue:{label:'ไม่ทันเวลา',color:'error'},
  not_reported:{label:'ยังไม่รายงาน',color:'gray'}
};
const PERF_STATUS={pass:{label:'ผ่าน',color:'success'},fail:{label:'ไม่ผ่าน',color:'error'}};

function dash(){return React.createElement('span',{className:'oslatable-dash'},'-');}
function orDash(v){return v?v:dash();}
// ช่อง Level 0-2 แสดงรหัสกับชื่อคู่กันเหมือนแบบฟอร์มจริง
function baCell(code,name){
  if(!code)return dash();
  return React.createElement(React.Fragment,null,
    React.createElement('span',{className:'ba-tag'},code),
    React.createElement('span',{className:'oslatable-ba-name'},name)
  );
}

function ListSection({data,year,setYear,showAll,setShowAll}){
  // ดูรายละเอียดรายรายการได้เฉพาะหน่วยงานของตัวเอง — มุมมอง "ดูหน่วยงานอื่น" เปิดรายละเอียดได้เฉพาะ กนอ.
  const canOpenDetail=SO_IS_ADMIN||!showAll;
  // ค่าตั้งต้นคือทุกรอบเดือน เพื่อให้เห็นครบทุกเดือนในหน้าเดียว ตัวกรองไว้ใช้ตอนอยากดูเฉพาะเดือน
  const [month,setMonth]=React.useState('all');
  React.useEffect(()=>{setMonth('all');},[year]);
  const items=data.items
    .filter(it=>showAll||it.dept===window.SLA_OWN_UNIT)
    .filter(it=>month==='all'||it.month===month);
  // จัดเป็นบล็อกรายเดือน มีแถบหัวเดือนคั่น เหมือนแบบฟอร์มรายงานผลที่ใช้กันอยู่
  const groups=SLA_MONTHS_TH
    .map(mo=>({month:mo,rows:items.filter(it=>it.month===mo)}))
    .filter(g=>g.rows.length>0);
  const colCount=15+(canOpenDetail?1:0);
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
      React.createElement('span',{className:'oslacycle-count'},
        month==='all'?('ทั้งหมด '+items.length+' รายการ · '+groups.length+' รอบเดือน'):('ทั้งหมด '+items.length+' รายการ'))
    ),
    items.length===0?React.createElement('div',{className:'olist-empty'},'ไม่มีข้อมูล SLA ของหน่วยงานนี้ในรอบที่เลือก'):
    React.createElement('div',{className:'oslatable-scroll'},
      React.createElement('table',{className:'oslatable oslatable--matrix'},
        // หัวตารางสองชั้น: ชั้นบนรวม "หน่วยงานรับผิดชอบ" ไว้ ชั้นล่างแยก สายงาน/ฝ่าย/กอง
        React.createElement('thead',null,
          React.createElement('tr',null,
            React.createElement('th',{rowSpan:2},'Level 0: กระบวนการทำงานที่สำคัญ (Key Work Process)'),
            React.createElement('th',{rowSpan:2},'Level 1: กระบวนการทำงาน (Work Process)'),
            React.createElement('th',{rowSpan:2},'Level 2: งาน (Job)'),
            React.createElement('th',{rowSpan:2},'ข้อตกลงการให้บริการ (SLA)'),
            React.createElement('th',{colSpan:3,className:'oslatable-th-group'},'หน่วยงานรับผิดชอบ'),
            React.createElement('th',{rowSpan:2},'เดือน'),
            React.createElement('th',{rowSpan:2},'ค่าเป้าหมายการดำเนินงาน'),
            React.createElement('th',{rowSpan:2},'ผลการดำเนินงาน'),
            React.createElement('th',{rowSpan:2},'สถานะการดำเนินงาน (ผ่าน/ไม่ผ่าน)'),
            React.createElement('th',{rowSpan:2},'สถานะการรายงาน (ทันเวลา/ไม่ทันเวลา)'),
            React.createElement('th',{rowSpan:2},'แนวทางการปรับปรุงกระบวนการ (QIR)'),
            React.createElement('th',{rowSpan:2},'ผู้บันทึกข้อมูล'),
            React.createElement('th',{rowSpan:2},'วันที่ดำเนินการ'),
            canOpenDetail&&React.createElement('th',{rowSpan:2})
          ),
          React.createElement('tr',null,
            React.createElement('th',{className:'oslatable-th-sub'},'สายงาน'),
            React.createElement('th',{className:'oslatable-th-sub'},'ฝ่าย'),
            React.createElement('th',{className:'oslatable-th-sub'},'กอง')
          )
        ),
        groups.map(g=>React.createElement('tbody',{key:g.month},
          React.createElement('tr',{className:'oslatable-monthband'},
            React.createElement('td',{colSpan:colCount},
              // ตารางเลื่อนแนวนอนได้ ป้ายเดือนจึงต้องเกาะขอบซ้ายไว้ ไม่งั้นพอเลื่อนไปดูคอลัมน์ขวา
              // แถบคั่นจะกลายเป็นแถบเปล่า ไม่รู้ว่ากำลังอ่านเดือนไหนอยู่
              React.createElement('span',{className:'oslatable-monthband-inner'},
                React.createElement('span',{className:'oslatable-monthband-name'},'เดือน '+g.month+' '+year),
                React.createElement('span',{className:'oslatable-monthband-count'},g.rows.length+' รายการ')
              )
            )
          ),
          g.rows.map((it,i)=>{
            const perf=slaPerf(it);
            const rep=REPORT_STATUS[it.status];
            // ทั้งแถวกดได้ ปุ่มท้ายแถวเป็นแค่ตัวบอกว่ากดดูรายละเอียดได้
            const openDetail=()=>{window.location.href='/sla-report-form';};
            return React.createElement('tr',{key:i,className:canOpenDetail?'oslatable-row':'oslatable-row oslatable-row--static',
              onClick:canOpenDetail?openDetail:undefined},
              React.createElement('td',{className:'oslatable-ba'},baCell(it.l0,it.l0name)),
              React.createElement('td',{className:'oslatable-ba'},baCell(it.code,it.process)),
              React.createElement('td',{className:'oslatable-ba'},baCell(it.l2,it.l2name)),
              React.createElement('td',{className:'oslatable-sla'},it.sla),
              React.createElement('td',{className:'oslatable-unit'},orDash(it.line)),
              React.createElement('td',{className:'oslatable-unit'},orDash(it.fai)),
              React.createElement('td',{className:'oslatable-unit'},orDash(it.kong)),
              React.createElement('td',{className:'oslatable-month'},it.month),
              React.createElement('td',{className:'oslatable-num'},'ร้อยละ '+it.target),
              React.createElement('td',{className:'oslatable-num'},
                (it.result===null||it.result===undefined)?dash():('ร้อยละ '+it.result)),
              React.createElement('td',null,perf?React.createElement(Badge,{label:PERF_STATUS[perf].label,type:'pill-color',color:PERF_STATUS[perf].color,size:'sm'}):dash()),
              React.createElement('td',null,React.createElement(Badge,{label:rep.label,type:'pill-color',color:rep.color,size:'sm'})),
              React.createElement('td',{className:'oslatable-qir'},orDash(it.qir)),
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
              canOpenDetail&&React.createElement('td',{className:'oslatable-action'},
                React.createElement('button',{type:'button',className:'oslatable-view',title:'ดูรายละเอียด','aria-label':'ดูรายละเอียด',
                  onClick:e=>{e.stopPropagation();openDetail();}},
                  React.createElement(Icon,{name:'file-search-02',size:16})
                )
              )
            );
          })
        ))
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
