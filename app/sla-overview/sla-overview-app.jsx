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

// สองมุมมองนี้เป็นคนละชุดข้อมูลกัน (ของหน่วยงานตัวเอง / ทั้งองค์กร) ไม่ใช่ตัวกรองของกันและกัน
// จึงใช้แท็บแบบเดียวกับหน้าตั้งค่า SLA Master แทนปุ่มสลับ — เห็นตั้งแต่แรกว่ามีสองมุมมองให้เลือก
const OVERVIEW_TABS=[
{key:'own',icon:'building',label:'SLA ของหน่วยงานฉัน'},
{key:'all',icon:'layout-grid',label:'ดู SLA ทุกหน่วยงาน'}
];
function TopTabs({active,setActive}){
  return React.createElement('nav',{className:'top-tabs'},
    OVERVIEW_TABS.map(t=>React.createElement(Button,{key:t.key,variant:'tertiary',size:'md',
      className:'top-tab'+(active===t.key?' is-active':''),
      leadingIcon:React.createElement(Icon,{name:t.icon,size:18}),onClick:()=>setActive(t.key)},t.label))
  );
}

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

// สามช่องหน่วยงานรับผิดชอบ ย้ายตำแหน่งได้ทั้งชุดตามมุมมอง จึงสร้างจากที่เดียว
function unitCells(it){
  return [
    React.createElement('td',{key:'u-line',className:'oslatable-unit'},orDash(it.line)),
    React.createElement('td',{key:'u-fai',className:'oslatable-unit'},orDash(it.fai)),
    React.createElement('td',{key:'u-kong',className:'oslatable-unit'},orDash(it.kong))
  ];
}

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
// แสดงเฉพาะมุมมอง "หน่วยงานของฉัน" — มุมมองทุกหน่วยงานไม่มีการ์ดนี้ (ดูที่จุดเรียกใช้)
function LineSummary({periodItems,ownLines,year,month}){
  // มุมมองนี้มีสายงานต้นสังกัดไม่กี่สายงาน ตารางจึงสั้นพอที่จะกางไว้เลย
  // ปุ่มย่อยังมีไว้ให้กดเก็บ ตอนอยากเลื่อนลงไปดูตารางรายการ SLA เร็ว ๆ
  const [open,setOpen]=React.useState(true);
  const allYears=year==='all';
  // คอลัมน์เดือนแสดงครบทั้ง 12 เดือนของปีที่เลือกเสมอ ไม่ใช่เฉพาะเดือนที่มีข้อมูล
  // เพราะช่องว่างคือข้อมูลอย่างหนึ่ง — บอกว่าเดือนนั้นยังไม่มีหน่วยงานใดรายงานเข้ามาเลย
  // ถ้ากรองเลือกเดือนเดียวจากตัวกรองด้านบน ก็เหลือคอลัมน์เดียวตามที่เลือก
  const monthCols=month==='all'?SLA_MONTHS_TH:[month];
  // แสดงเฉพาะสายงานต้นสังกัดของผู้ใช้ แต่ตัวเลขยังคิดจากทุกรายการของสายงานนั้น
  const lines=[...new Set(periodItems.map(lineKey))].filter(l=>ownLines.indexOf(l)>=0)
    .sort((a,b)=>a===NO_LINE?1:b===NO_LINE?-1:a.localeCompare(b,'th'));
  // มุมมอง "ทุกปี" ต้องแยกปีเป็นคนละแถว ไม่งั้นคอลัมน์ "มกราคม" จะเอา ม.ค. ของหลายปีมารวมช่องเดียว
  const rows=[];
  lines.forEach(l=>{
    const ys=allYears?[...new Set(periodItems.filter(it=>lineKey(it)===l).map(it=>it.year))].sort():[year];
    ys.forEach(y=>rows.push({key:l+'|'+y,line:l,year:y}));
  });
  if(!rows.length)return null;
  // ตอนหุบอยู่บอกไว้ว่าข้างในมีอะไร จะได้ไม่ต้องกดเปิดเพื่อเดา
  const shortNote=rows.length+(allYears?' แถว (สายงาน × ปี)':' สายงาน')+' · '+(allYears?'ทุกปี':'ปี '+year)+' · '+(month==='all'?'12 เดือน':month);
  return React.createElement('div',{className:'olinesum'+(open?' is-open':'')},
    React.createElement('button',{type:'button',className:'olinesum-toggle','aria-expanded':open,onClick:()=>setOpen(v=>!v)},
      React.createElement(Icon,{name:'chevron-down',size:16,className:'olinesum-chevron'}),
      React.createElement('div',{className:'olinesum-head'},
        React.createElement('h4',null,'ผลรวมร้อยละการดำเนินงานของสายงาน'),
        React.createElement('span',{className:'olinesum-note'},
          open?'(ความครบถ้วนของการรายงาน + การบรรลุค่าเป้าหมาย) ÷ 2 · คิดจากทุกรายการของสายงานในเดือนนั้น รวมหน่วยงานอื่นในสายงานเดียวกันด้วย · เดือนที่ยังไม่มีรายงานแสดงเป็น -':shortNote)
      ),
      React.createElement('span',{className:'olinesum-toggle-label'},open?'ย่อ':'ขยาย')
    ),
    open&&React.createElement('div',{className:'olinesum-scroll'},
      React.createElement('table',{className:'olinesum-table'},
        React.createElement('thead',null,
          React.createElement('tr',null,
            React.createElement('th',{className:'olinesum-line'},'สายงาน'),
            // ปีอยู่ที่ตัวกรองด้านบน (หรือที่ชื่อแถวในมุมมองทุกปี) หัวคอลัมน์จึงเหลือแค่ชื่อเดือน
            monthCols.map(mo=>React.createElement('th',{key:mo},mo))
          )
        ),
        React.createElement('tbody',null,
          rows.map(r=>React.createElement('tr',{key:r.key},
            React.createElement('td',{className:'olinesum-line'},
              r.line,
              allYears&&React.createElement('div',{className:'olinesum-line-year'},'ปี '+r.year)
            ),
            monthCols.map(mo=>{
              const sc=slaLineScore(periodItems.filter(it=>lineKey(it)===r.line&&it.year===r.year&&it.month===mo));
              return React.createElement('td',{key:mo,className:'olinesum-cell'+(sc?'':' is-empty'),
                title:sc?('ครบ '+pctText(sc.completeness)+' · ผ่าน '+pctText(sc.achievement)+' · '+sc.total+' รายการ'):'ยังไม่มีรายงานของสายงานนี้ในเดือนนั้น'},
                // ในช่องเหลือแค่ตัวเลขรวม ส่วนที่มาของตัวเลข (ครบ/ผ่าน/จำนวนรายการ) อ่านได้จาก tooltip
                sc?React.createElement('div',{className:'olinesum-score'},pctText(sc.score)):dash()
              );
            })
          ))
        )
      )
    )
  );
}

// แถบตัวกรอง: ช่องเลือกโผล่ให้เห็นตลอด ไม่ต้องกดเปิดแผงก่อน แล้วกด "ค้นหา" จึงมีผลกับตาราง
// (ถ้ากรองสดทุกครั้งที่เลือก ปุ่ม "ค้นหา" จะกลายเป็นปุ่มที่กดแล้วไม่มีอะไรเกิดขึ้น)
// ไม่มีช่องพิมพ์ค้นหา — ทุกอย่างเป็น dropdown
function FilterBar({showAll,draft,setDraftField,applyDraft,lineOptions,faiOptions,kongOptions}){
  const field=(label,node)=>React.createElement('div',{key:label,className:'ofilter-field'},
    React.createElement('span',{className:'ofilter-field-label'},label),node);
  const menu=(key,options)=>React.createElement(window.SelectMenu,{style:{width:'100%'},value:draft[key],
    onChange:v=>setDraftField(key,v),options});
  return React.createElement('div',{className:'ofilter-bar'},
    field('ปี',menu('year',[{value:'all',label:'ทุกปี'},...window.SLA_OVERVIEW_YEARS.map(y=>({value:y,label:'ปี '+y}))])),
    // เลือกทุกปีแล้วชื่อเดือนห้ามมีปีต่อท้าย ไม่งั้นจะอ่านเหมือนกรองปีไปในตัว
    field('รอบเดือน',menu('month',[{value:'all',label:'ทุกรอบเดือน'},
      ...SLA_MONTHS_TH.map(mo=>({value:mo,label:'รอบเดือน'+mo+(draft.year==='all'?'':' '+draft.year)}))])),
    // หน่วยงานไล่ตามผังองค์กร สายงาน → ฝ่าย → กอง ตัวเลือกชั้นล่างจำกัดตามชั้นบนที่เลือกไว้
    showAll&&field('สายงาน',menu('line',[{value:'all',label:'ทุกสายงาน'},...lineOptions.map(l=>({value:l,label:l}))])),
    showAll&&field('ฝ่าย',menu('fai',[{value:'all',label:'ทุกฝ่าย'},...faiOptions.map(f=>({value:f,label:f}))])),
    showAll&&field('กอง',menu('kong',[{value:'all',label:'ทุกกอง'},...kongOptions.map(k=>({value:k,label:k}))])),
    React.createElement('div',{className:'ofilter-apply'},
      React.createElement(Button,{variant:'primary',size:'md',
        leadingIcon:React.createElement(Icon,{name:'search',size:15}),onClick:applyDraft},'ค้นหา'))
  );
}

function ListSection({data,year,setYear,showAll}){
  // ดูรายละเอียดรายรายการได้เฉพาะหน่วยงานของตัวเอง — มุมมอง "ดูหน่วยงานอื่น" เปิดรายละเอียดได้เฉพาะ กนอ.
  const canOpenDetail=SO_IS_ADMIN||!showAll;
  // ค่าตั้งต้นคือทุกรอบเดือน เพื่อให้เห็นครบทุกเดือนในหน้าเดียว ตัวกรองไว้ใช้ตอนอยากดูเฉพาะเดือน
  const [month,setMonth]=React.useState('all');
  // ตัวกรองหน่วยงาน ใช้เฉพาะมุมมองทุกหน่วยงาน — มุมมองหน่วยงานของฉันถูกกรองด้วยหน่วยงานตัวเองอยู่แล้ว
  const [line,setLine]=React.useState('all');
  const [fai,setFai]=React.useState('all');
  const [kong,setKong]=React.useState('all');
  // ค่าที่กำลังเลือกในแถบตัวกรอง เก็บแยกจากค่าที่ใช้จริง ตารางยังไม่ขยับจนกว่าจะกด "ค้นหา"
  const [draft,setDraft]=React.useState({year,month,line,fai,kong});
  // ค่าที่ใช้จริงเปลี่ยนทางอื่นได้ด้วย (สลับมุมมอง) ต้องดึงกลับเข้าแถบตัวกรองให้ตรงกันเสมอ
  React.useEffect(()=>{setDraft({year,month,line,fai,kong});},[year,month,line,fai,kong]);
  function setDraftField(k,v){
    setDraft(d=>{
      const next={...d,[k]:v};
      // เปลี่ยนปีแล้วรอบเดือนเดิมอาจไม่มีข้อมูล ส่วนหน่วยงานเป็นลำดับชั้น เปลี่ยนชั้นบนต้องล้างชั้นล่าง
      // ไม่งั้นจะเหลือฝ่าย/กองที่ไม่ได้อยู่ใต้สายงานที่เลือก แล้วตารางจะว่างโดยไม่รู้สาเหตุ
      if(k==='year')next.month='all';
      if(k==='line'){next.fai='all';next.kong='all';}
      if(k==='fai')next.kong='all';
      return next;
    });
  }
  function applyDraft(){setYear(draft.year);setMonth(draft.month);setLine(draft.line);setFai(draft.fai);setKong(draft.kong);}
  // ออกจากมุมมองทุกหน่วยงานแล้วล้างตัวกรองทิ้ง จะได้ไม่มีตัวกรองที่มองไม่เห็นค้างอยู่ตอนกลับเข้ามาใหม่
  React.useEffect(()=>{if(!showAll){setLine('all');setFai('all');setKong('all');}},[showAll]);
  const allYears=year==='all';
  // แยกสองชั้น: periodItems = ทุกหน่วยงานในรอบเวลาที่เลือก (ใช้เป็นฐานของผลรวมรายสายงาน)
  // items = ชั้นที่กรองหน่วยงานแล้ว ใช้กับตารางรายการ
  const periodItems=data.items.filter(it=>month==='all'||it.month===month);
  // ตัวเลือกของตัวกรองคิดจากทั้งปีที่เลือก ไม่ใช่เฉพาะเดือนที่กรองอยู่ จะได้ไม่มีตัวเลือกหายไปมา
  const lineOptions=[...new Set(data.items.map(lineKey))].sort((a,b)=>a===NO_LINE?1:b===NO_LINE?-1:a.localeCompare(b,'th'));
  const faiOptions=[...new Set(data.items.filter(it=>draft.line==='all'||lineKey(it)===draft.line).map(it=>it.fai).filter(Boolean))]
    .sort((a,b)=>a.localeCompare(b,'th'));
  const kongOptions=[...new Set(data.items
    .filter(it=>(draft.line==='all'||lineKey(it)===draft.line)&&(draft.fai==='all'||it.fai===draft.fai))
    .map(it=>it.kong).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'th'));
  function matchesUnit(it){
    return (line==='all'||lineKey(it)===line)&&(fai==='all'||it.fai===fai)&&(kong==='all'||it.kong===kong);
  }
  const items=periodItems.filter(it=>showAll?matchesUnit(it):it.dept===window.SLA_OWN_UNIT);
  const ownLines=[...new Set(data.items.filter(it=>it.dept===window.SLA_OWN_UNIT).map(lineKey))];
  // ไล่ตามเวลาจากเก่าไปใหม่ทั้งตาราง (ปี แล้วเดือนตามปฏิทิน) กฎเดียวกันทั้งมุมมองปีเดียวและทุกปี
  // ไม่มีแถบคั่นหัวเดือนแล้ว เพราะมีคอลัมน์เดือนอยู่ในตาราง
  const rows=items.slice().sort(byTime);
  return React.createElement('div',{className:'card olist-card'},
    React.createElement('div',{className:'olist-head'},
      React.createElement('div',{className:'olist-head-title'},
        React.createElement('h3',null,showAll?'รายการ SLA ทุกหน่วยงาน':'รายการ SLA ของหน่วยงานฉัน'),
        React.createElement('span',{className:'olist-scope-note'},
          showAll?('แสดงทุกหน่วยงานในองค์กร'+(canOpenDetail?'':' · ดูได้อย่างเดียว ไม่สามารถเปิดรายละเอียดของหน่วยงานอื่นได้')):window.SLA_OWN_UNIT)
      ),
    ),
    // การ์ด KPI อยู่ในแท็บ ไม่ใช่เหนือแท็บ เพราะตัวเลขคนละชุดกันในแต่ละมุมมอง
    React.createElement(KpiCards,{data,showAll}),
    React.createElement(FilterBar,{showAll,draft,setDraftField,applyDraft,lineOptions,faiOptions,kongOptions}),
    // มุมมองทุกหน่วยงานตัดการ์ดนี้ทิ้ง — ผู้ใช้กำลังดูข้ามหน่วยงานอยู่แล้ว
    // ผลรวมของ "สายงานต้นสังกัดฉัน" จึงไม่ใช่สิ่งที่กำลังหา และกินพื้นที่เหนือตารางรายการเปล่า ๆ
    !showAll&&React.createElement(LineSummary,{periodItems,ownLines,year,month}),
    items.length===0?React.createElement('div',{className:'olist-empty'},'ไม่มีข้อมูล SLA ของหน่วยงานนี้ในรอบที่เลือก'):
    React.createElement('div',{className:'oslatable-scroll'},
      React.createElement('table',{className:'oslatable oslatable--matrix'},
        // หัวตารางสองชั้น: ชั้นบนรวม "หน่วยงานรับผิดชอบ" ไว้ ชั้นล่างแยก สายงาน/ฝ่าย/กอง
        React.createElement('thead',null,
          React.createElement('tr',null,
            // เดือนมาก่อนทุกคอลัมน์ เพราะตารางนี้เรียงตามเวลา และกว้างเกินหน้าจอ
            // ถ้าเดือนไปอยู่กลางตารางจะต้องเลื่อนแนวนอนก่อนถึงจะรู้ว่าแถวนั้นเป็นรอบไหน
            React.createElement('th',{key:'month',rowSpan:2},'เดือน'),
            // มุมมองทุกหน่วยงานเอา "หน่วยงานรับผิดชอบ" มาไว้ต้นตาราง เพราะเป็นสิ่งที่ใช้แยกแถวออกจากกัน
            // ส่วนมุมมองหน่วยงานของฉันทุกแถวเป็นหน่วยงานเดียวกันอยู่แล้ว จึงคงลำดับเดิมตามแบบฟอร์ม กฟภ.
            showAll&&React.createElement('th',{key:'unit',colSpan:3,className:'oslatable-th-group'},'หน่วยงานรับผิดชอบ'),
            React.createElement('th',{key:'l0',rowSpan:2},'Level 0: กระบวนการทำงานที่สำคัญ (Key Work Process)'),
            React.createElement('th',{key:'l1',rowSpan:2},'Level 1: กระบวนการทำงาน (Work Process)'),
            React.createElement('th',{key:'l2',rowSpan:2},'Level 2: งาน (Job)'),
            React.createElement('th',{key:'sla',rowSpan:2},'ข้อตกลงการให้บริการ (SLA)'),
            !showAll&&React.createElement('th',{key:'unit',colSpan:3,className:'oslatable-th-group'},'หน่วยงานรับผิดชอบ'),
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
              React.createElement('td',{key:'month',className:'oslatable-month'},allYears?(it.month+' '+it.year):it.month),
              // ลำดับของสามช่องนี้ต้องตรงกับหัวตารางด้านบน (ดูคอมเมนต์ที่ thead)
              ...(showAll?unitCells(it):[]),
              React.createElement('td',{key:'l0',className:'oslatable-ba'},baCell(it.l0,it.l0name)),
              React.createElement('td',{key:'l1',className:'oslatable-ba'},baCell(it.code,it.process)),
              React.createElement('td',{key:'l2',className:'oslatable-ba'},baCell(it.l2,it.l2name)),
              React.createElement('td',{key:'sla',className:'oslatable-sla'},it.sla),
              ...(showAll?[]:unitCells(it)),
              React.createElement('td',{className:'oslatable-num'},'ร้อยละ '+it.target),
              React.createElement('td',{className:'oslatable-num'},
                (it.result===null||it.result===undefined)?dash():('ร้อยละ '+it.result)),
              React.createElement('td',null,perf?React.createElement(Badge,{label:PERF_STATUS[perf].label,type:'pill-color',color:PERF_STATUS[perf].color,size:'sm'}):dash()),
              React.createElement('td',null,React.createElement(Badge,{label:rep.label,type:'pill-color',color:rep.color,size:'sm'})),
              React.createElement('td',{className:'oslatable-person'},(()=>{
                // ชื่อผู้บันทึก พร้อมสังกัดและเบอร์โทร เพื่อให้ติดต่อกลับได้โดยไม่ต้องไปเปิดทะเบียนพนักงาน
                const meta=window.slaRecorderMeta?window.slaRecorderMeta(it.recorder):null;
                return React.createElement(React.Fragment,null,
                  React.createElement('div',{className:'oslatable-person-name'},it.recorder),
                  meta&&React.createElement('div',{className:'oslatable-person-unit'},meta.pos+' / '+window.slaUnitLabel(meta)),
                  meta&&React.createElement('div',{className:'oslatable-person-ext'},'เบอร์โทร '+meta.ext)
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
      subtitle:'สรุปผลการดำเนินงาน SLA ของหน่วยงานคุณ สลับแท็บเพื่อดูภาพรวมทั้งองค์กร',
      tabs:React.createElement(TopTabs,{active:showAll?'all':'own',setActive:k=>setShowAll(k==='all')}),
      actions:React.createElement(React.Fragment,null,
        React.createElement(Button,{variant:'secondary',size:'md',trailingIcon:React.createElement(Icon,{name:'download',size:16})},'Export Excel'),
        React.createElement(Button,{variant:'primary',size:'md',leadingIcon:React.createElement(Icon,{name:'plus',size:16}),onClick:()=>{window.location.href='/sla-report-form';}},'รายงานผล SLA')
      )
    }),
    React.createElement('main',{className:'ocontent'},
      React.createElement(ListSection,{data,year,setYear,showAll})
    )
  );
}

export default App;
