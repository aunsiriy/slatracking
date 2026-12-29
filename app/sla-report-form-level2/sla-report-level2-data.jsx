const SLA_REPORT_L2_PERIOD={name:'กรกฎาคม 2569',deadline:'15 ส.ค. 2569'};
const SLA_REPORT_L2_DEPT={name:'กองบริการลูกค้า 1 (เขต 1 ภาคเหนือ)'};
const SLA_REPORT_L2_RECORDER='ธีรเดช มั่นคง';
const SLA_REPORT_L2_RECORDER_ID='60638'; // รหัสพนักงานของผู้บันทึกข้างบน ใช้อ้างอิงในประวัติการแก้ไขของรอบย้อนหลัง

// Level 2 (กอง) only reports monthly — there is no quarterly process-metric report at this level.
// โมเดลการ์ดรอบรายงานเหมือนหน้าระดับฝ่ายทุกอย่าง (ดู sla-report-data.jsx):
// opens = วันเปิดให้บันทึกของรอบนั้น = วันที่ 1 ของ "เดือนถัดจากเดือนที่รายงาน" เสมอ
// (รอบ ก.ย. เปิด 1 ต.ค. กำหนดส่ง 15 ต.ค.) เพราะผลของเดือนหนึ่งสรุปได้ก็ต่อเมื่อเดือนนั้นจบแล้ว
// วันที่ 16 ไม่ใช่วันเปิดรอบถัดไป แต่เป็นวันที่รอบเดิมกลายเป็น "เลยกำหนด" (ยังส่งได้ ระบบระบุว่าส่งช้า)
//   status 'done' = ยืนยันส่งครบแล้ว (การ์ดจึงแสดงผล SLA เขียว/แดงได้)
//          'open' = ถึงรอบแล้วแต่ยังไม่ได้ยืนยันส่ง (แสดงความคืบหน้าการกรอก)
//          'upcoming' = ยังไม่ถึงรอบ (ดูฟอร์มได้อย่างเดียว)
//   overdue      = เลยกำหนดส่งแล้ว (สีส้ม) เกิดพร้อม 'open' ได้
// ส่วนการล็อก "ยืนยันส่ง" ของเดือนที่ต้องรอเดือนก่อนหน้า คำนวณในหน้าฟอร์มตามลำดับเดือน
const SLA_REPORT_L2_PERIODS_MONTHLY=[
{key:'jan',label:'ม.ค.',full:'มกราคม 2569',due:'15 ก.พ.',dueFull:'15 ก.พ. 2569',opens:'1 ก.พ.',status:'done'},
{key:'feb',label:'ก.พ.',full:'กุมภาพันธ์ 2569',due:'15 มี.ค.',dueFull:'15 มี.ค. 2569',opens:'1 มี.ค.',status:'done'},
{key:'mar',label:'มี.ค.',full:'มีนาคม 2569',due:'15 เม.ย.',dueFull:'15 เม.ย. 2569',opens:'1 เม.ย.',status:'done'},
{key:'apr',label:'เม.ย.',full:'เมษายน 2569',due:'15 พ.ค.',dueFull:'15 พ.ค. 2569',opens:'1 พ.ค.',status:'done'},
{key:'may',label:'พ.ค.',full:'พฤษภาคม 2569',due:'15 มิ.ย.',dueFull:'15 มิ.ย. 2569',opens:'1 มิ.ย.',status:'done'},
{key:'jun',label:'มิ.ย.',full:'มิถุนายน 2569',due:'15 ก.ค.',dueFull:'15 ก.ค. 2569',opens:'1 ก.ค.',status:'open',overdue:true},
{key:'jul',label:'ก.ค.',full:'กรกฎาคม 2569',due:'15 ส.ค.',dueFull:'15 ส.ค. 2569',opens:'1 ส.ค.',status:'open',isCurrent:true},
{key:'aug',label:'ส.ค.',full:'สิงหาคม 2569',due:'15 ก.ย.',dueFull:'15 ก.ย. 2569',opens:'1 ก.ย.',status:'upcoming'},
{key:'sep',label:'ก.ย.',full:'กันยายน 2569',due:'15 ต.ค.',dueFull:'15 ต.ค. 2569',opens:'1 ต.ค.',status:'upcoming'},
{key:'oct',label:'ต.ค.',full:'ตุลาคม 2569',due:'15 พ.ย.',dueFull:'15 พ.ย. 2569',opens:'1 พ.ย.',status:'upcoming'},
{key:'nov',label:'พ.ย.',full:'พฤศจิกายน 2569',due:'15 ธ.ค.',dueFull:'15 ธ.ค. 2569',opens:'1 ธ.ค.',status:'upcoming'},
{key:'dec',label:'ธ.ค.',full:'ธันวาคม 2569',due:'15 ม.ค.',dueFull:'15 ม.ค. 2570',opens:'1 ม.ค. 2570',status:'upcoming'}
];

const MONTH_HISTORY_LABELS=['ม.ค. 2569','ก.พ. 2569','มี.ค. 2569','เม.ย. 2569','พ.ค. 2569','มิ.ย. 2569'];
// one deliberately negative slot (มี.ค.) so the "มีรายการไม่ผ่าน SLA" card has a real example
const HISTORY_VARIANTS=[1,2,-5,3,1,2];

// กำหนดส่งของรอบหนึ่ง คือ วันที่ 15 ของเดือนถัดไป (ดูกติกาข้อ 6)
const SLA_DUE_DAY_OF_MONTH=15;
// วันที่ของเดือนถัดไปที่กดยืนยันส่งรอบนั้น เกินวันที่ 15 คือส่งล่าช้า
// ผสมทั้งตรงเวลาและล่าช้าไว้ เพื่อให้สถานะ "ผ่านเกณฑ์ SLA เลยกำหนดรายงาน" มีตัวอย่างจริง
const CONFIRM_DAY_VARIANTS=[12,16,9,14,15,18];
const MONTH_HISTORY_MONTHNUM=[1,2,3,4,5,6];
const HISTORY_DETAIL_TEXT='ดำเนินการตามแผนงานประจำเดือนนี้ครบถ้วน ตรวจสอบและบันทึกผลตามรอบที่กำหนด';
const HISTORY_IMPROVEMENT_TEXT='ทบทวนสาเหตุร่วมกับทีมปฏิบัติการ และเร่งรัดงานค้างให้แล้วเสร็จภายในรอบถัดไป';

// บวกวันจากเวลา "ยืนยันครั้งแรก" แล้วคืนเป็น ISO โซนไทยตรง ๆ (ไม่พึ่ง timezone ของเครื่องที่เปิดหน้า)
function shiftIso(iso,days,hour,minute){
 if(!iso)return iso;
 const d=new Date(iso.slice(0,10)+'T00:00:00Z');
 d.setUTCDate(d.getUTCDate()+days);
 const p=n=>String(n).padStart(2,'0');
 return d.getUTCFullYear()+'-'+p(d.getUTCMonth()+1)+'-'+p(d.getUTCDate())+'T'+p(hour)+':'+p(minute)+':00+07:00';
}

// ร่างแรกของช่อง "รายละเอียดการดำเนินงาน" ก่อนถูกแก้ให้ละเอียดขึ้นภายหลัง — ใช้เป็นค่าเดิม
// ในบรรทัด diff ของประวัติการแก้ไข จะได้เห็นว่าข้อความถูกขยายความทีหลังจริง ๆ
const DETAIL_FIRST_DRAFT='ดำเนินการตามแผนงานประจำเดือนตามปกติ (อยู่ระหว่างตรวจสอบข้อมูลประกอบเพิ่มเติม)';

// สคริปต์ตัวอย่างการแก้ไขหลังยืนยันส่ง เลือกตาม seed เพื่อให้แต่ละรายการและแต่ละรอบมีร่องรอย
// ไม่ซ้ำกัน แผง "ประวัติการแก้ไข" จึงมีตัวอย่างจริงให้ดูว่าใครแก้อะไรเมื่อไหร่ ไม่ใช่แค่บรรทัด
// ยืนยันครั้งแรก  —  delta = ค่าที่เปลี่ยนไปตอนแก้ (ค่าปัจจุบัน = ค่าตอนยืนยันแรก + delta)
// bySelf = ผู้กรอกคนเดิมแก้เอง, ไม่ใส่ = ผู้มีสิทธิ์กรอกอีกคนในรายการนั้นเป็นคนแก้
const EDIT_STORIES=[
 {revisions:[]},
 {revisions:[{field:'result',days:1,hour:9,minute:40,delta:-2}]},
 {revisions:[{field:'detail',days:2,hour:14,minute:20,bySelf:true},{field:'result',days:3,hour:11,minute:5,delta:1}]},
 {revisions:[{field:'improvement',days:2,hour:16,minute:35}]},
 {revisions:[{field:'result',days:1,hour:10,minute:15,delta:-3,bySelf:true},{field:'detail',days:4,hour:15,minute:50}]}
];

// สร้าง audit log ของรายการที่ยืนยันส่งไปแล้ว: บรรทัดแรกคือตอนยืนยันครั้งแรก (ค่าเดิมว่าง)
// ตามด้วยการแก้ไขภายหลังตาม EDIT_STORIES โดยบรรทัดสุดท้ายของแต่ละช่องต้องลงท้ายด้วย
// ค่าปัจจุบันของรายการเสมอ ประวัติจึงไม่ขัดกับข้อมูลที่แสดงอยู่บนฟอร์ม
function genEditLog(ctx){
 if(!ctx.confirmedAt)return [];
 const current={result:String(ctx.result||''),detail:ctx.detail||'',improvement:ctx.improvement||''};
 const story=EDIT_STORIES[ctx.seed%EDIT_STORIES.length];
 const revisions=(story.revisions||[]).filter(r=>!!current[r.field]);
 const original={...current};
 revisions.forEach(r=>{
  if(r.field==='result')original.result=String(Number(current.result)-r.delta);
  if(r.field==='detail')original.detail=DETAIL_FIRST_DRAFT;
  if(r.field==='improvement')original.improvement='';
 });
 const others=(ctx.authorizedPreparers||[]).filter(id=>id!==ctx.preparer);
 const log=[];
 ['result','detail','improvement'].forEach(f=>{
  if(original[f])log.push({field:f,oldValue:'',newValue:original[f],editedBy:ctx.preparer,editedAt:ctx.confirmedAt});
 });
 revisions.forEach(r=>{
  log.push({field:r.field,oldValue:original[r.field],newValue:current[r.field],
   editedBy:(r.bySelf||!others.length)?ctx.preparer:others[0],
   editedAt:shiftIso(ctx.confirmedAt,r.days,r.hour,r.minute)});
 });
 return log;
}

function genHistory(item){
 const target=Number(item.target);
 return MONTH_HISTORY_LABELS.map((period,i)=>{
  const result=Math.max(0,Math.min(100,target+HISTORY_VARIANTS[i%HISTORY_VARIANTS.length]));
  // รายงานผลของเดือนหนึ่งทำได้หลังเดือนนั้นจบแล้ว วันที่ยืนยันส่งจึงอยู่ในเดือนถัดไปเสมอ
  const confirmMonth=MONTH_HISTORY_MONTHNUM[i%MONTH_HISTORY_MONTHNUM.length]+1;
  const confirmDay=CONFIRM_DAY_VARIANTS[i%CONFIRM_DAY_VARIANTS.length];
  const confirmedAt='2026-'+String(confirmMonth).padStart(2,'0')+'-'+String(confirmDay).padStart(2,'0')+'T10:00:00+07:00';
  const late=confirmDay>SLA_DUE_DAY_OF_MONTH;
  const outcome=result>=target?'pass':'fail';
  const improvement=outcome==='fail'?HISTORY_IMPROVEMENT_TEXT:'';
  return {period,result,target,outcome,recorder:SLA_REPORT_L2_RECORDER,reported:true,confirmedAt,late,
   detail:HISTORY_DETAIL_TEXT,improvement,
   editLog:genEditLog({result:String(result),detail:HISTORY_DETAIL_TEXT,improvement,
    preparer:SLA_REPORT_L2_RECORDER_ID,authorizedPreparers:item.authorizedPreparers,confirmedAt,seed:item.id*3+i})};
 });
}

// Report-status model: exactly 3 values — not_reported / overdue / submitted (ยังไม่รายงาน /
// รายงานเกินกำหนด / รายงานแล้ว). There is no separate "returned/ถูกคืนแก้ไข" status: a
// confirmed item can simply be edited again by anyone on its authorizedPreparers list — see
// ReportPanel's edit-after-confirm flow. Pass/fail (ผลลัพธ์) stays a wholly separate axis,
// computed from result vs target, never folded into this status.
const SLA_REPORT_L2_ITEMS_RAW=[
{id:1,level0:'S1',level0Label:'ระบบงานบริการลูกค้า',level1:'S1.3',level1Label:'กระบวนการติดตั้งมิเตอร์ใหม่',level2:'S1.3.1',level2Label:'งานตรวจสอบพื้นที่ติดตั้ง',
 slaName:'ระยะเวลาตรวจสอบพื้นที่ติดตั้งไม่เกิน 2 วันทำการ',customer:'ผู้ขอใช้ไฟรายใหม่ (ครัวเรือน/ธุรกิจ)',
 target:93,source:'ระบบ PEA Smart Service (Log งานภาคสนาม)',status:'not_reported',result:'',detail:'',improvement:'',preparer:'',
 authorizedPreparers:['60638'],first_confirmed_at:null,historyLog:[],
 dueDate:'15 ส.ค. 2569'},
{id:2,level0:'S1',level0Label:'ระบบงานบริการลูกค้า',level1:'S1.3',level1Label:'กระบวนการติดตั้งมิเตอร์ใหม่',level2:'S1.3.2',level2Label:'งานติดตั้งอุปกรณ์วัดฟ้า',
 slaName:'ระยะเวลาติดตั้งอุปกรณ์วัดฟ้าไม่เกิน 3 วันทำการหลังตรวจสอบพื้นที่',customer:'ผู้ขอใช้ไฟรายใหม่ (ครัวเรือน/ธุรกิจ)',
 target:90,source:'ระบบ PEA Smart Service (รายงานอัตโนมัติ)',status:'submitted',result:'84',
 detail:'ติดตั้งได้ตามแผนส่วนใหญ่ แต่มีความล่าช้าจากพื้นที่ห่างไกล 2 กรณี',
 improvement:'ปรับแผนจัดสรรทีมช่างเพิ่มเติมสำหรับพื้นที่ห่างไกล และนัดหมายล่วงหน้ากับผู้ขอใช้ไฟ',preparer:'60638',
 authorizedPreparers:['60638'],first_confirmed_at:'2026-07-15T13:40:00+07:00',
 dueDate:'15 ส.ค. 2569'},
{id:3,level0:'S1',level0Label:'ระบบงานบริการลูกค้า',level1:'S1.1',level1Label:'กระบวนการวางแผนกลยุทธ์และพัฒนาธุรกิจ',level2:'S1.1.2',level2Label:'งานวางกลยุทธ์และสนับสนุนการเปิดเสรีกิจการไฟฟ้า',
 slaName:'ร้อยละความสำเร็จของแผนสนับสนุนการเปิดเสรีกิจการไฟฟ้าตามกำหนด',customer:'ผู้บริหารฝ่ายและหน่วยงานกำกับนโยบาย',
 target:85,source:'รายงานผลการศึกษาและแผนดำเนินงาน (สรุปรายเดือน)',status:'not_reported',result:'',detail:'',improvement:'',preparer:'',
 authorizedPreparers:['60638'],first_confirmed_at:null,historyLog:[],
 dueDate:'15 ส.ค. 2569'},
{id:4,level0:'S2',level0Label:'ระบบงานปฏิบัติการระบบไฟฟ้า',level1:'S2.1',level1Label:'กระบวนการบำรุงรักษาระบบจำหน่าย',level2:'S2.1.4',level2Label:'งานตรวจสอบสายส่งประจำเดือน',
 slaName:'อัตราความครบถ้วนของการตรวจสอบสายส่งตามแผน',customer:'หน่วยงานปฏิบัติการภายในกอง',
 target:97,source:'แผนตรวจสอบสายส่งประจำเดือน (Checklist)',status:'submitted',result:'98',
 detail:'ตรวจสอบสายส่งครบตามแผนทุกจุดในพื้นที่รับผิดชอบของกอง',improvement:'',preparer:'60638',
 authorizedPreparers:['60638','602385'],first_confirmed_at:'2026-07-14T08:50:00+07:00',
 dueDate:'15 ส.ค. 2569'},
{id:5,level0:'S2',level0Label:'ระบบงานปฏิบัติการระบบไฟฟ้า',level1:'S2.1',level1Label:'กระบวนการบำรุงรักษาระบบจำหน่าย',level2:'S2.1.2',level2Label:'งานบำรุงรักษาหม้อแปลงไฟฟ้าประจำเดือน',
 slaName:'อัตราการบำรุงรักษาหม้อแปลงไฟฟ้าตามแผนประจำเดือน',customer:'ผู้ใช้ไฟในพื้นที่รับผิดชอบของกอง',
 target:95,source:'แผนบำรุงรักษาหม้อแปลงไฟฟ้า (PM Checklist)',status:'submitted',result:'96',
 detail:'บำรุงรักษาหม้อแปลงไฟฟ้าครบตามแผนในพื้นที่รับผิดชอบ',improvement:'',preparer:'60638',
 authorizedPreparers:['60638','602385'],first_confirmed_at:'2026-07-13T10:15:00+07:00',
 dueDate:'15 ส.ค. 2569'},
{id:6,level0:'S3',level0Label:'ระบบงานบริหารลูกค้าสัมพันธ์',level1:'S3.2',level1Label:'กระบวนการตอบข้อร้องเรียน',level2:'S3.2.1',level2Label:'งานบันทึกและติดตามข้อร้องเรียนในกอง',
 slaName:'อัตราการบันทึกข้อร้องเรียนเข้าระบบภายใน 1 วันทำการ',customer:'ลูกค้าที่ยื่นข้อร้องเรียนในพื้นที่ของกอง',
 target:90,source:'ระบบบริหารข้อร้องเรียน (CRM)',status:'submitted',result:'82',
 detail:'บันทึกข้อร้องเรียนส่วนใหญ่ได้ตามกำหนด แต่ช่วงปลายเดือนมีเคสสะสมจากงานภาคสนาม',
 improvement:'ปรับผู้รับผิดชอบบันทึกข้อมูลเพิ่มอีก 1 คนในช่วงปลายเดือน',preparer:'60638',
 authorizedPreparers:['60638','602385'],first_confirmed_at:'2026-07-16T15:05:00+07:00',
 dueDate:'15 ส.ค. 2569'}
];

const SLA_REPORT_L2_ITEMS=SLA_REPORT_L2_ITEMS_RAW.map(it=>{
 const withHistory={...it,history:genHistory(it)};
 if(withHistory.status==='submitted'&&!withHistory.historyLog){
  withHistory.historyLog=genEditLog({result:withHistory.result,detail:withHistory.detail,improvement:withHistory.improvement,
   preparer:withHistory.preparer,authorizedPreparers:withHistory.authorizedPreparers,
   confirmedAt:withHistory.first_confirmed_at,seed:withHistory.id});
 }
 return withHistory;
});
// ประวัติการรายงานของทุกรายการต้องเป็น "ส่งแล้วต่อเนื่องจากต้นปี แล้วตามด้วยรอบที่ยังไม่ส่งท้ายสุด" เท่านั้น
// เพราะยืนยันส่งเดือนถัดไปไม่ได้จนกว่าเดือนก่อนหน้าจะส่งครบ (กติกาข้อ 23) ช่องว่างกลางทางจึงเกิดขึ้นจริงไม่ได้
// (เคย seed ให้รอบ มี.ค. เป็น "ยังไม่รายงาน" ทั้งที่ เม.ย./พ.ค. ส่งแล้ว ซึ่งขัดกับกติกาตัวเอง — เอาออกแล้ว)
// มิ.ย. 2569 เป็นรอบที่ค้างส่ง — ยังไม่เคยยืนยันส่ง จึงต้องลบผลออกจากประวัติของทุกรายการ
// ไม่งั้นตารางประวัติจะบอกว่ารายงานไปแล้ว ทั้งที่การ์ดรอบบอกว่ายังค้างอยู่
SLA_REPORT_L2_ITEMS.forEach(it=>{it.history[5]={...it.history[5],reported:false,confirmedAt:null};});

// ร่างที่กรอกค้างไว้ของรอบ มิ.ย. (2 จาก 6 รายการ) ทำให้การ์ดรอบแสดง "บันทึกแล้ว 2/6"
const L2_JUN_DRAFTS={
 4:{result:'98',detail:'ตรวจสอบสายส่งครบตามแผนทุกจุดในพื้นที่รับผิดชอบของกองในเดือนมิถุนายน'},
 5:{result:'96',detail:'บำรุงรักษาหม้อแปลงไฟฟ้าครบตามแผนประจำเดือนมิถุนายน'}
};
const SLA_REPORT_L2_ITEMS_JUN=SLA_REPORT_L2_ITEMS.map(it=>{
 const d=L2_JUN_DRAFTS[it.id];
 return {...it,status:'overdue',dueDate:'15 ก.ค. 2569',preparer:'',first_confirmed_at:null,historyLog:[],
  result:d?d.result:'',detail:d?d.detail:'',improvement:''};
});

// ชุดรายการของแต่ละรอบที่ยังเปิดให้กรอก (status:'open') — รอบที่ส่งไปแล้วดึงจาก history แทน
const SLA_REPORT_L2_OPEN_ROUNDS={jun:SLA_REPORT_L2_ITEMS_JUN,jul:SLA_REPORT_L2_ITEMS};

Object.assign(window,{SLA_REPORT_L2_PERIOD,SLA_REPORT_L2_DEPT,SLA_REPORT_L2_RECORDER,SLA_REPORT_L2_RECORDER_ID,
 SLA_REPORT_L2_PERIODS_MONTHLY,SLA_REPORT_L2_ITEMS,SLA_REPORT_L2_OPEN_ROUNDS});
