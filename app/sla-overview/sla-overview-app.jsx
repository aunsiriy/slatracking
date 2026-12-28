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

// หน่วยงานที่ขึ้นตรงผู้ว่าการไม่มีสายงานในผังจริง (เช่น ฝ่ายเลขานุการองค์กร) แต่ก็ต้องมีผลรวมให้ดู
const NO_LINE='ไม่สังกัดสายงาน';
function lineKey(it){return it.line||NO_LINE;}

// เรียงตามเวลาเหมือนตาราง: ปีก่อน แล้วเดือนตามปฏิทิน
function byTime(a,b){
  return (Number(a.year)-Number(b.year))||(SLA_MONTH_INDEX[a.month]-SLA_MONTH_INDEX[b.month]);
}

// ผลรวมร้อยละการดำเนินงานของสายงาน — ช่องสุดท้ายของแบบฟอร์มรายงานผล SLA รายเดือน
//   ความครบถ้วนของการรายงาน = รายการที่รายงานแล้ว (ทันเวลาหรือไม่ก็นับ) ÷ รายการทั้งหมดของสายงานในเดือนนั้น
//   การบรรลุค่าเป้าหมาย    = รายการที่ผลถึงค่าเป้าหมาย ÷ รายการทั้งหมด (รายการที่ยังไม่รายงานนับเป็นยังไม่บรรลุ
//                            ไม่ได้ตัดออกจากตัวหาร ไม่งั้นยิ่งไม่รายงานยิ่งได้คะแนนดี)
//   ผลรวม = ค่าเฉลี่ยน้ำหนักเท่ากัน 50/50 ของสองค่าข้างบน
// ฐานคือทุกรายการของสายงานนั้น ไม่ขึ้นกับว่ากำลังกรองหน่วยงานใดอยู่ ตัวเลขจึงไม่เปลี่ยนตามมุมมอง
// prototype คำนวณในหน้าจอเพื่อให้เห็นภาพ ระบบจริงต้องให้ฝั่ง server สรุปมา
function slaLineScore(rows){
  const total=rows.length;
  if(!total)return null;
  const completeness=rows.filter(it=>it.status!=='not_reported').length/total*100;
  const achievement=rows.filter(it=>slaPerf(it)==='pass').length/total*100;
  return {total,completeness,achievement,score:(completeness+achievement)/2};
}
function pctText(n){
  const r=Math.round(n*10)/10;
  return (r===Math.round(r)?String(Math.round(r)):r.toFixed(1))+'%';
}

// ตารางสรุป สายงาน × รอบเดือน วางไว้เหนือตารางรายการ เพราะตารางรายการกว้างเกิน 2,000px
// ถ้าไปอยู่เป็นคอลัมน์สุดท้ายของตารางนั้นจะต้องเลื่อนแนวนอนจนสุดถึงจะเห็น
function LineSummary({periodItems,showAll,ownLines,year}){
  const periods=[];
  const seen={};
  periodItems.slice().sort(byTime).forEach(it=>{
    const k=it.year+'|'+it.month;
    if(!seen[k]){seen[k]=true;periods.push({key:k,year:it.year,month:it.month});}
  });
  const present=[...new Set(periodItems.map(lineKey))];
  // มุมมองหน่วยงานของฉันแสดงเฉพาะสายงานต้นสังกัด แต่ตัวเลขยังคิดจากทุกรายการของสายงานนั้น
  const lines=(showAll?present:present.filter(l=>ownLines.indexOf(l)>=0))
    .sort((a,b)=>a===NO_LINE?1:b===NO_LINE?-1:a.localeCompare(b,'th'));
  if(!lines.length||!periods.length)return null;
  return React.createElement('div',{className:'olinesum'},
    React.createElement('div',{className:'olinesum-head'},
      React.createElement('h4',null,'ผลรวมร้อยละการดำเนินงานของสายงาน'),
      React.createElement('span',{className:'olinesum-note'},
        '(ความครบถ้วนของการรายงาน + การบรรลุค่าเป้าหมาย) ÷ 2 · คิดจากทุกรายการของสายงานในเดือนนั้น ไม่ว่ากำลังดูหน่วยงานใดอยู่')
    ),
    React.createElement('div',{className:'olinesum-scroll'},
      React.createElement('table',{className:'olinesum-table'},
        React.createElement('thead',null,
          React.createElement('tr',null,
            React.createElement('th',{className:'olinesum-line'},'สายงาน'),
            periods.map(pd=>React.createElement('th',{key:pd.key},pd.month+' '+pd.year))
          )
        ),
        React.createElement('tbody',null,
          lines.map(l=>React.createElement('tr',{key:l},
            React.createElement('td',{className:'olinesum-line'},l),
            periods.map(pd=>{
              const sc=slaLineScore(periodItems.filter(it=>lineKey(it)===l&&it.year===pd.year&&it.month===pd.month));
              return React.createElement('td',{key:pd.key,className:'olinesum-cell'},
                sc?React.createElement(React.Fragment,null,
                  React.createElement('div',{className:'olinesum-score'},pctText(sc.score)),
                  React.createElement('div',{className:'olinesum-parts'},
                    'ครบ '+pctText(sc.completeness)+' · ผ่าน '+pctText(sc.achievement)+' · '+sc.total+' รายการ')
                ):dash()
              );
            })
          ))
        )
      )
    )
  );
}

function ListSection({data,year,setYear,showAll,setShowAll}){
  // ดูรายละเอียดรายรายการได้เฉพาะหน่วยงานของตัวเอง — มุมมอง "ดูหน่วยงานอื่น" เปิดรายละเอียดได้เฉพาะ กนอ.
  const canOpenDetail=SO_IS_ADMIN||!showAll;
  // ค่าตั้งต้นคือทุกรอบเดือน เพื่อให้เห็นครบทุกเดือนในหน้าเดียว ตัวกรองไว้ใช้ตอนอยากดูเฉพาะเดือน
  const [month,setMonth]=React.useState('all');
  React.useEffect(()=>{setMonth('all');},[year]);
  const allYears=year==='all';
  // แยกสองชั้น: periodItems = ทุกหน่วยงานในรอบเวลาที่เลือก (ใช้เป็นฐานของผลรวมรายสายงาน)
  // items = ชั้นที่กรองหน่วยงานแล้ว ใช้กับตารางรายการ
  const periodItems=data.items.filter(it=>month==='all'||it.month===month);
  const items=periodItems.filter(it=>showAll||it.dept===window.SLA_OWN_UNIT);
  const ownLines=[...new Set(data.items.filter(it=>it.dept===window.SLA_OWN_UNIT).map(lineKey))];
  // ไล่ตามเวลาจากเก่าไปใหม่ทั้งตาราง (ปี แล้วเดือนตามปฏิทิน) กฎเดียวกันทั้งมุมมองปีเดียวและทุกปี
  // ไม่มีแถบคั่นหัวเดือนแล้ว เพราะมีคอลัมน์เดือนอยู่ในตาราง
  const rows=items.slice().sort(byTime);
  // มุมมองทุกปี เดือนชื่อเดียวกันคนละปีถือเป็นคนละรอบ จึงนับคู่ ปี+เดือน
  const monthCount=new Set(items.map(it=>it.year+'-'+it.month)).size;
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
      React.createElement(window.SelectMenu,{style:{width:'150px'},value:year,onChange:setYear,
        options:[{value:'all',label:'ทุกปี'},...window.SLA_OVERVIEW_YEARS.map(y=>({value:y,label:'ปี '+y}))]}),
      // เลือกทุกปีแล้วชื่อเดือนห้ามมีปีต่อท้าย ไม่งั้นจะอ่านเหมือนกรองปีไปในตัว
      React.createElement(window.SelectMenu,{style:{width:'220px'},value:month,onChange:setMonth,
        options:[{value:'all',label:'ทุกรอบเดือน'},...SLA_MONTHS_TH.map(mo=>({value:mo,label:'รอบเดือน'+mo+(allYears?'':' '+year)}))]}),
      React.createElement('span',{className:'oslacycle-count'},
        month==='all'?('ทั้งหมด '+items.length+' รายการ · '+monthCount+' รอบเดือน'):('ทั้งหมด '+items.length+' รายการ'))
    ),
    React.createElement(LineSummary,{periodItems,showAll,ownLines,year}),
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
        React.createElement('tbody',null,
          rows.map((it,i)=>{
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
              React.createElement('td',{className:'oslatable-month'},allYears?(it.month+' '+it.year):it.month),
              React.createElement('td',{className:'oslatable-num'},'ร้อยละ '+it.target),
              React.createElement('td',{className:'oslatable-num'},
                (it.result===null||it.result===undefined)?dash():('ร้อยละ '+it.result)),
              React.createElement('td',null,perf?React.createElement(Badge,{label:PERF_STATUS[perf].label,type:'pill-color',color:PERF_STATUS[perf].color,size:'sm'}):dash()),
              React.createElement('td',null,React.createElement(Badge,{label:rep.label,type:'pill-color',color:rep.color,size:'sm'})),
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
        )
      )
    )
  );
}

// ผูกปีไว้กับทุกรายการตั้งแต่ชั้นข้อมูล เพื่อให้ตารางอ้างถึง it.year ได้เหมือนกันทั้งสองมุมมอง
function slaYearItems(y){
  return window.SLA_OVERVIEW_BY_YEAR[y].items.map(it=>Object.assign({},it,{year:y}));
}
// "ทุกปี" รวมรายการทุกปีเข้าด้วยกัน และบวก KPI ของแต่ละปีเข้าหากัน
// (ข้อมูลชุดนี้เป็น mock ของ prototype ระบบจริงต้องให้ฝั่ง server สรุปมาให้)
function slaDataFor(year){
  if(year!=='all')return Object.assign({},window.SLA_OVERVIEW_BY_YEAR[year],{items:slaYearItems(year)});
  const years=window.SLA_OVERVIEW_YEARS;
  const sum=f=>years.reduce((s,y)=>s+f(window.SLA_OVERVIEW_BY_YEAR[y]),0);
  return {
    kpiTotal:sum(d=>d.kpiTotal),pass:sum(d=>d.pass),fail:sum(d=>d.fail),
    ownKpi:{kpiTotal:sum(d=>d.ownKpi.kpiTotal),pass:sum(d=>d.ownKpi.pass),fail:sum(d=>d.ownKpi.fail)},
    items:years.reduce((acc,y)=>acc.concat(slaYearItems(y)),[])
  };
}

function App(){
  const [year,setYear]=React.useState(window.SLA_OVERVIEW_YEARS[0]);
  const [showAll,setShowAll]=React.useState(false);
  const data=React.useMemo(()=>slaDataFor(year),[year]);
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
